// src/modules/payments/payments.controller.js
const service = require('./payments.service');
const { pool } = require('../../config/db');
const { audit } = require('../../utils/audit');
const validate = require('../../utils/validate');
const { ok, created, badRequest, notFound, forbidden, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

async function listByPolicy(req, res) {
  try {
    const rows = await service.listByPolicy(req.user.id, req.query.policy_id);
    if (rows === null) return notFound(res, 'Policy not found');
    return ok(res, { payments: rows });
  } catch (err) {
    logger.error('Payment list error', { error: err.message });
    return serverError(res);
  }
}

async function createOne(req, res) {
  try {
    const errors = {};
    if (validate.required(req.body, ['policy_id']).length) errors.policy_id = 'Policy is required';
    if (validate.required(req.body, ['date_paid']).length) errors.date_paid = 'Date paid is required';
    if (validate.required(req.body, ['amount']).length) errors.amount = 'Amount is required';
    if (Object.keys(errors).length) return badRequest(res, 'Please fix the highlighted fields', errors);

    const result = await service.create(req.user.id, req.body);
    if (result.error === 'FORBIDDEN') return forbidden(res, 'Not your policy');

    await audit(pool, req.user.id, 'create', 'payment', result.payment.id);
    return created(res, { payment: result.payment }, 'Payment recorded');
  } catch (err) {
    logger.error('Payment create error', { error: err.message });
    return serverError(res);
  }
}

async function removeOne(req, res) {
  try {
    const okDel = await service.remove(req.user.id, req.params.id);
    if (!okDel) return notFound(res, 'Payment not found');
    await audit(pool, req.user.id, 'delete', 'payment', Number(req.params.id));
    return ok(res, {}, 'Payment deleted');
  } catch (err) {
    logger.error('Payment delete error', { error: err.message });
    return serverError(res);
  }
}

module.exports = { listByPolicy, createOne, removeOne };
