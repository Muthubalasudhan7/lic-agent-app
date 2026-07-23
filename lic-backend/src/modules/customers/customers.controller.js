// src/modules/customers/customers.controller.js
const service = require('./customers.service');
const { pool } = require('../../config/db');
const { audit } = require('../../utils/audit');
const validate = require('../../utils/validate');
const { ok, created, badRequest, notFound, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

function validateDto(dto) {
  const errors = {};
  const missing = validate.required(dto, ['full_name']);
  if (missing.length) errors.full_name = 'Full name is required';
  if (dto.mobile && !validate.isMobile(dto.mobile)) errors.mobile = 'Enter a valid 10-digit mobile';
  if (dto.alt_mobile && !validate.isMobile(dto.alt_mobile)) errors.alt_mobile = 'Enter a valid 10-digit mobile';
  if (dto.pan && !validate.isPan(dto.pan)) errors.pan = 'Enter a valid PAN (ABCDE1234F)';
  if (dto.aadhar && !validate.isAadhar(dto.aadhar)) errors.aadhar = 'Enter a valid 12-digit Aadhar';
  if (dto.email && !validate.isEmail(dto.email)) errors.email = 'Enter a valid email';
  return errors;
}

async function list(req, res) {
  try {
    const { q, status, sort, page, limit } = req.query;
    const data = await service.list({ ownerId: req.user.id, q, status, sort, page: page || 1, limit: limit || 20 });
    return ok(res, data);
  } catch (err) {
    logger.error('Customer list error', { error: err.message });
    return serverError(res);
  }
}

async function getOne(req, res) {
  try {
    const customer = await service.getById(req.user.id, req.params.id);
    if (!customer) return notFound(res, 'Customer not found');
    return ok(res, { customer });
  } catch (err) {
    logger.error('Customer get error', { error: err.message });
    return serverError(res);
  }
}

async function createOne(req, res) {
  try {
    const errors = validateDto(req.body);
    if (Object.keys(errors).length) return badRequest(res, 'Please fix the highlighted fields', errors);

    const customer = await service.create(req.user.id, req.body);
    await audit(pool, req.user.id, 'create', 'customer', customer.id);
    return created(res, { customer }, 'Customer added');
  } catch (err) {
    logger.error('Customer create error', { error: err.message });
    return serverError(res);
  }
}

async function updateOne(req, res) {
  try {
    const errors = validateDto({ full_name: 'x', ...req.body }); // full_name optional on update unless provided
    delete errors.full_name;
    if (req.body.full_name !== undefined && String(req.body.full_name).trim() === '') {
      errors.full_name = 'Full name cannot be empty';
    }
    if (Object.keys(errors).length) return badRequest(res, 'Please fix the highlighted fields', errors);

    const customer = await service.update(req.user.id, req.params.id, req.body);
    if (!customer) return notFound(res, 'Customer not found');
    await audit(pool, req.user.id, 'update', 'customer', customer.id);
    return ok(res, { customer }, 'Customer updated');
  } catch (err) {
    logger.error('Customer update error', { error: err.message });
    return serverError(res);
  }
}

async function removeOne(req, res) {
  try {
    const okDel = await service.softDelete(req.user.id, req.params.id);
    if (!okDel) return notFound(res, 'Customer not found');
    await audit(pool, req.user.id, 'delete', 'customer', Number(req.params.id));
    return ok(res, {}, 'Customer deleted');
  } catch (err) {
    logger.error('Customer delete error', { error: err.message });
    return serverError(res);
  }
}

module.exports = { list, getOne, createOne, updateOne, removeOne };
