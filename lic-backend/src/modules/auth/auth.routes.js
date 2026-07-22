// src/modules/auth/auth.routes.js
const express  = require('express');
const router   = express.Router();
const ctrl     = require('./auth.controller');
const { authenticate } = require('../../middleware/auth');

// Public routes
router.post('/login',           ctrl.login);
router.post('/forgot-password', ctrl.forgotPassword);
router.post('/reset-password',  ctrl.resetPassword);

// Protected routes
router.get ('/me',              authenticate, ctrl.me);
router.post('/logout',          authenticate, ctrl.logout);
router.put ('/change-password', authenticate, ctrl.changePassword);

module.exports = router;
