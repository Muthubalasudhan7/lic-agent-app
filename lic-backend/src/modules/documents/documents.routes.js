// src/modules/documents/documents.routes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./documents.controller');
const { authenticate, requireRole } = require('../../middleware/auth');
const { upload } = require('../../config/upload');

router.use(authenticate);

router.get   ('/',          ctrl.list);                 // ?customer_id=NN
router.get   ('/:id/file',  ctrl.streamFile);           // ?download=1 to force download
router.post  ('/',          upload.single('file'), ctrl.handleUploadErrors, ctrl.upload);
router.delete('/:id',       requireRole(['agent']), ctrl.remove);

module.exports = router;
