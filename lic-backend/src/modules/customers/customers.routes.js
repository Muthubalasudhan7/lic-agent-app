// src/modules/customers/customers.routes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./customers.controller');
const { authenticate, requireRole } = require('../../middleware/auth');

router.use(authenticate);

router.get   ('/',    ctrl.list);
router.get   ('/:id', ctrl.getOne);
router.post  ('/',    ctrl.createOne);
router.put   ('/:id', ctrl.updateOne);
router.delete('/:id', requireRole(['agent']), ctrl.removeOne);

module.exports = router;
