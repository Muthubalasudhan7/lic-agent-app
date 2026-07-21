// src/modules/auth/auth.controller.js
const service = require('./auth.service');
const { ok, badRequest, unauthorized, serverError } = require('../../utils/response');
const logger  = require('../../config/logger');

// ── POST /api/auth/login ─────────────────────────────────────────────────────
async function login(req, res) {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return badRequest(res, 'Login (mobile or email) and password are required');
    }

    const result = await service.login(String(identifier).trim(), password);
    if (!result.success) return unauthorized(res, result.message);

    logger.info('User logged in', { id: result.data.user.id, role: result.data.user.role });
    return ok(res, result.data, 'Login successful');
  } catch (err) {
    logger.error('Login error', { error: err.message });
    return serverError(res);
  }
}

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
async function me(req, res) {
  try {
    const user = await service.getUser(req.user.id);
    if (!user) return unauthorized(res, 'User not found');
    return ok(res, { user });
  } catch (err) {
    logger.error('Me error', { error: err.message });
    return serverError(res);
  }
}

// ── POST /api/auth/logout ────────────────────────────────────────────────────
async function logout(req, res) {
  logger.info('User logged out', { id: req.user.id });
  return ok(res, {}, 'Logged out successfully');
}

// ── PUT /api/auth/change-password ────────────────────────────────────────────
async function changePassword(req, res) {
  try {
    const { old_password, new_password } = req.body;
    if (!old_password || !new_password) {
      return badRequest(res, 'Both old and new password are required');
    }
    if (new_password.length < 6) {
      return badRequest(res, 'New password must be at least 6 characters');
    }

    const result = await service.changePassword(req.user.id, old_password, new_password);
    if (!result.success) return badRequest(res, result.message);

    logger.info('Password changed', { id: req.user.id });
    return ok(res, {}, 'Password changed successfully');
  } catch (err) {
    logger.error('Change password error', { error: err.message });
    return serverError(res);
  }
}

// ── POST /api/auth/forgot-password ──────────────────────────────────────────
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return badRequest(res, 'Email is required');

    await service.forgotPassword(String(email).trim().toLowerCase());
    // Always success — no account enumeration.
    return ok(res, {}, 'If this email is registered, a reset link has been sent');
  } catch (err) {
    logger.error('Forgot password error', { error: err.message });
    return serverError(res);
  }
}

// ── POST /api/auth/reset-password ───────────────────────────────────────────
async function resetPassword(req, res) {
  try {
    const { token, new_password } = req.body;
    if (!token || !new_password) {
      return badRequest(res, 'Reset token and new password are required');
    }
    if (new_password.length < 6) {
      return badRequest(res, 'New password must be at least 6 characters');
    }

    const result = await service.resetPassword(token, new_password);
    if (!result.success) return badRequest(res, result.message);

    return ok(res, {}, 'Password reset successfully');
  } catch (err) {
    logger.error('Reset password error', { error: err.message });
    return serverError(res);
  }
}

module.exports = { login, me, logout, changePassword, forgotPassword, resetPassword };
