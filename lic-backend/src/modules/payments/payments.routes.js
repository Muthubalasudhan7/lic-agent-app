// src/modules/payments/payments.routes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./payments.controller');
const { authenticate, requireRole } = require('../../middleware/auth');

router.use(authenticate);

router.get   ('/',    ctrl.listByPolicy);  // ?policy_id=NN
router.post  ('/',    ctrl.createOne);
router.delete('/:id', requireRole(['agent']), ctrl.removeOne);

module.exports = router;
