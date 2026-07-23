// src/modules/reports/reports.controller.js
const service = require('./reports.service');
const { pool } = require('../../config/db');
const { audit } = require('../../utils/audit');
const { ok, badRequest, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

function sendCsv(res, filename, text) {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send('﻿' + text); // BOM so Excel reads UTF-8 (Tamil) correctly
}

async function exportCustomers(req, res) {
  try {
    const csv = await service.exportCsv(req.user.id);
    sendCsv(res, 'lic-customers.csv', csv);
  } catch (err) {
    logger.error('Export error', { error: err.message });
    return serverError(res);
  }
}

function template(_req, res) {
  sendCsv(res, 'lic-import-template.csv', service.templateCsv());
}

async function importCustomers(req, res) {
  try {
    if (!req.file) return badRequest(res, 'A CSV file is required');
    const text = req.file.buffer.toString('utf8').replace(/^﻿/, '');
    const result = await service.importCsv(req.user.id, text);
    await audit(pool, req.user.id, 'create', 'import', result.created);
    return ok(res, result, `Imported ${result.created} customer(s)`);
  } catch (err) {
    logger.error('Import error', { error: err.message });
    return serverError(res);
  }
}

module.exports = { exportCustomers, template, importCustomers };
