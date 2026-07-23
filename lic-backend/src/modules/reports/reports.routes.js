// src/modules/reports/reports.routes.js
const express = require('express');
const multer  = require('multer');
const router  = express.Router();
const ctrl    = require('./reports.controller');
const { authenticate } = require('../../middleware/auth');

// CSV import held in memory (small files); 2 MB cap.
const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const okName = /\.csv$/i.test(file.originalname);
    const okType = ['text/csv', 'application/vnd.ms-excel', 'application/octet-stream', 'text/plain'].includes(file.mimetype);
    cb(null, okName || okType);
  },
});

router.use(authenticate);
router.get ('/customers.csv', ctrl.exportCustomers);
router.get ('/template.csv',  ctrl.template);
router.post('/import',        csvUpload.single('file'), ctrl.importCustomers);

module.exports = router;
