// src/modules/dashboard/dashboard.controller.js
const service = require('./dashboard.service');
const { ok, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

async function summary(req, res) {
  try {
    return ok(res, await service.summary(req.user.id));
  } catch (err) {
    logger.error('Dashboard summary error', { error: err.message });
    return serverError(res);
  }
}

async function due(req, res) {
  try {
    const days = req.query.days ? Number(req.query.days) : 30;
    return ok(res, await service.dueList(req.user.id, days));
  } catch (err) {
    logger.error('Dashboard due error', { error: err.message });
    return serverError(res);
  }
}

module.exports = { summary, due };
