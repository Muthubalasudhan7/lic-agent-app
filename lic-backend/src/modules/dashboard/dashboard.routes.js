// src/modules/dashboard/dashboard.routes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./dashboard.controller');
const { authenticate } = require('../../middleware/auth');

router.use(authenticate);
router.get('/summary', ctrl.summary);
router.get('/due',     ctrl.due);

module.exports = router;
