// src/modules/policies/policies.routes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./policies.controller');
const { authenticate, requireRole } = require('../../middleware/auth');

router.use(authenticate);

router.get   ('/',    ctrl.listByCustomer);  // ?customer_id=NN
router.post  ('/',    ctrl.createOne);
router.put   ('/:id', ctrl.updateOne);
router.delete('/:id', requireRole(['agent']), ctrl.removeOne);

module.exports = router;
