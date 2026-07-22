// src/modules/documents/documents.controller.js
const fs = require('fs');
const service = require('./documents.service');
const { pool } = require('../../config/db');
const { audit } = require('../../utils/audit');
const { ok, created, badRequest, notFound, forbidden, serverError } = require('../../utils/response');
const logger = require('../../config/logger');

async function list(req, res) {
  try {
    const rows = await service.listByCustomer(req.user.id, req.query.customer_id);
    if (rows === null) return notFound(res, 'Customer not found');
    return ok(res, { documents: rows });
  } catch (err) {
    logger.error('Document list error', { error: err.message });
    return serverError(res);
  }
}

// Runs after the multer middleware. On any rejection we clean up the temp file.
async function upload(req, res) {
  try {
    if (!req.file) return badRequest(res, 'A file is required (jpg, png or pdf, max 5MB)');

    const { customer_id, doc_type } = req.body;
    if (!customer_id) {
      fs.promises.unlink(req.file.path).catch(() => {});
      return badRequest(res, 'customer_id is required');
    }

    const result = await service.add(req.user.id, { customer_id, doc_type, file: req.file });
    if (result.error === 'FORBIDDEN') {
      fs.promises.unlink(req.file.path).catch(() => {});
      return forbidden(res, 'Not your customer');
    }

    await audit(pool, req.user.id, 'create', 'document', result.doc.id);
    return created(res, { document: result.doc }, 'Document uploaded');
  } catch (err) {
    if (req.file) fs.promises.unlink(req.file.path).catch(() => {});
    logger.error('Document upload error', { error: err.message });
    return serverError(res);
  }
}

// Streams the file only to the authenticated owner.
async function streamFile(req, res) {
  try {
    const doc = await service.getOwned(req.user.id, req.params.id);
    if (!doc) return notFound(res, 'Document not found');

    const full = service.absolutePath(doc.stored_path);
    if (!fs.existsSync(full)) return notFound(res, 'File missing on server');

    res.setHeader('Content-Type', doc.mime_type);
    const disposition = req.query.download ? 'attachment' : 'inline';
    res.setHeader('Content-Disposition',
      `${disposition}; filename="${encodeURIComponent(doc.original_name)}"`);
    fs.createReadStream(full).pipe(res);
  } catch (err) {
    logger.error('Document stream error', { error: err.message });
    return serverError(res);
  }
}

async function remove(req, res) {
  try {
    const okDel = await service.remove(req.user.id, req.params.id);
    if (!okDel) return notFound(res, 'Document not found');
    await audit(pool, req.user.id, 'delete', 'document', Number(req.params.id));
    return ok(res, {}, 'Document deleted');
  } catch (err) {
    logger.error('Document delete error', { error: err.message });
    return serverError(res);
  }
}

// Translates multer errors into clean 400s.
function handleUploadErrors(err, _req, res, next) {
  if (!err) return next();
  if (err.message === 'INVALID_TYPE') return badRequest(res, 'Only JPG, PNG or PDF files are allowed');
  if (err.code === 'LIMIT_FILE_SIZE') return badRequest(res, 'File is too large (max 5 MB)');
  logger.error('Upload middleware error', { error: err.message });
  return badRequest(res, 'Upload failed');
}

module.exports = { list, upload, streamFile, remove, handleUploadErrors };
