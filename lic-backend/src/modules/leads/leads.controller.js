// src/modules/leads/leads.controller.js
const service = require('./leads.service');
const { pool } = require('../../config/db');
const { audit } = require('../../utils/audit');
const validate = require('../../utils/validate');
const { ok, created, badRequest, notFound, forbidden, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

async function list(req, res) {
  try {
    const { q, status } = req.query;
    return ok(res, { leads: await service.list({ ownerId: req.user.id, q, status }) });
  } catch (err) { logger.error('Lead list error', { error: err.message }); return serverError(res); }
}

async function getOne(req, res) {
  try {
    const lead = await service.getById(req.user.id, req.params.id);
    if (!lead) return notFound(res, 'Lead not found');
    return ok(res, { lead });
  } catch (err) { logger.error('Lead get error', { error: err.message }); return serverError(res); }
}

async function createOne(req, res) {
  try {
    const errors = {};
    if (validate.required(req.body, ['name']).length && !req.body.customer_id) errors.name = 'Name is required';
    if (req.body.mobile && !validate.isMobile(req.body.mobile)) errors.mobile = 'Enter a valid 10-digit mobile';
    if (Object.keys(errors).length) return badRequest(res, 'Please fix the highlighted fields', errors);

    const lead = await service.create(req.user.id, req.body);
    await audit(pool, req.user.id, 'create', 'lead', lead.id);
    return created(res, { lead }, 'Lead added');
  } catch (err) { logger.error('Lead create error', { error: err.message }); return serverError(res); }
}

async function updateOne(req, res) {
  try {
    const lead = await service.update(req.user.id, req.params.id, req.body);
    if (!lead) return notFound(res, 'Lead not found');
    await audit(pool, req.user.id, 'update', 'lead', lead.id);
    return ok(res, { lead }, 'Lead updated');
  } catch (err) { logger.error('Lead update error', { error: err.message }); return serverError(res); }
}

async function removeOne(req, res) {
  try {
    const okDel = await service.softDelete(req.user.id, req.params.id);
    if (!okDel) return notFound(res, 'Lead not found');
    await audit(pool, req.user.id, 'delete', 'lead', Number(req.params.id));
    return ok(res, {}, 'Lead deleted');
  } catch (err) { logger.error('Lead delete error', { error: err.message }); return serverError(res); }
}

// ── Meetings ────────────────────────────────────────────────────────────────
async function addMeeting(req, res) {
  try {
    if (validate.required(req.body, ['meet_date']).length) return badRequest(res, 'Meeting date is required', { meet_date: 'required' });
    const result = await service.addMeeting(req.user.id, req.params.id, req.body);
    if (result.error === 'FORBIDDEN') return forbidden(res, 'Not your lead');
    await audit(pool, req.user.id, 'create', 'meeting', result.meeting.id);
    return created(res, { meeting: result.meeting }, 'Meeting saved');
  } catch (err) { logger.error('Meeting add error', { error: err.message }); return serverError(res); }
}

async function updateMeeting(req, res) {
  try {
    const result = await service.updateMeeting(req.user.id, req.params.meetingId, req.body);
    if (result.error === 'NOT_FOUND') return notFound(res, 'Meeting not found');
    return ok(res, { meeting: result.meeting }, 'Meeting updated');
  } catch (err) { logger.error('Meeting update error', { error: err.message }); return serverError(res); }
}

async function deleteMeeting(req, res) {
  try {
    const okDel = await service.deleteMeeting(req.user.id, req.params.meetingId);
    if (!okDel) return notFound(res, 'Meeting not found');
    return ok(res, {}, 'Meeting deleted');
  } catch (err) { logger.error('Meeting delete error', { error: err.message }); return serverError(res); }
}

async function followUps(req, res) {
  try {
    const days = req.query.days ? Number(req.query.days) : 7;
    return ok(res, await service.followUps(req.user.id, days));
  } catch (err) { logger.error('Follow-ups error', { error: err.message }); return serverError(res); }
}

module.exports = { list, getOne, createOne, updateOne, removeOne, addMeeting, updateMeeting, deleteMeeting, followUps };
