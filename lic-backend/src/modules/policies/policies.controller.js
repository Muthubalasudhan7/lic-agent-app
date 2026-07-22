// src/modules/policies/policies.controller.js
const service = require('./policies.service');
const { pool } = require('../../config/db');
const { audit } = require('../../utils/audit');
const validate = require('../../utils/validate');
const { ok, created, badRequest, notFound, forbidden, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

async function listByCustomer(req, res) {
  try {
    const rows = await service.listByCustomer(req.user.id, req.query.customer_id);
    if (rows === null) return notFound(res, 'Customer not found');
    return ok(res, { policies: rows });
  } catch (err) {
    logger.error('Policy list error', { error: err.message });
    return serverError(res);
  }
}

async function createOne(req, res) {
  try {
    const errors = {};
    if (validate.required(req.body, ['customer_id']).length) errors.customer_id = 'Customer is required';
    if (validate.required(req.body, ['policy_number']).length) errors.policy_number = 'Policy number is required';
    if (Object.keys(errors).length) return badRequest(res, 'Please fix the highlighted fields', errors);

    const result = await service.create(req.user.id, req.body);
    if (result.error === 'FORBIDDEN') return forbidden(res, 'Not your customer');

    await audit(pool, req.user.id, 'create', 'policy', result.policy.id);
    return created(res, { policy: result.policy }, 'Policy added');
  } catch (err) {
    logger.error('Policy create error', { error: err.message });
    return serverError(res);
  }
}

async function updateOne(req, res) {
  try {
    const result = await service.update(req.user.id, req.params.id, req.body);
    if (result.error === 'NOT_FOUND') return notFound(res, 'Policy not found');
    await audit(pool, req.user.id, 'update', 'policy', result.policy.id);
    return ok(res, { policy: result.policy }, 'Policy updated');
  } catch (err) {
    logger.error('Policy update error', { error: err.message });
    return serverError(res);
  }
}

async function removeOne(req, res) {
  try {
    const okDel = await service.softDelete(req.user.id, req.params.id);
    if (!okDel) return notFound(res, 'Policy not found');
    await audit(pool, req.user.id, 'delete', 'policy', Number(req.params.id));
    return ok(res, {}, 'Policy deleted');
  } catch (err) {
    logger.error('Policy delete error', { error: err.message });
    return serverError(res);
  }
}

module.exports = { listByCustomer, createOne, updateOne, removeOne };
