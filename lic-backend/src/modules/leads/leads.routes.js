// src/modules/leads/leads.routes.js
const express = require('express');
const router  = express.Router();
const ctrl    = require('./leads.controller');
const { authenticate, requireRole } = require('../../middleware/auth');

router.use(authenticate);

router.get   ('/follow-ups', ctrl.followUps);          // dashboard reminders
router.get   ('/',           ctrl.list);               // ?q= &status=
router.get   ('/:id',        ctrl.getOne);
router.post  ('/',           ctrl.createOne);
router.put   ('/:id',        ctrl.updateOne);
router.delete('/:id',        requireRole(['agent']), ctrl.removeOne);

// Meetings (per lead)
router.post  ('/:id/meetings',            ctrl.addMeeting);
router.put   ('/meetings/:meetingId',     ctrl.updateMeeting);
router.delete('/meetings/:meetingId',     requireRole(['agent']), ctrl.deleteMeeting);

module.exports = router;
