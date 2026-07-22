// src/middleware/auth.js
// Reads Bearer token from Authorization header.
// Attaches decoded user to req.user on success.

const { verifyToken } = require('../config/jwt');
const { unauthorized, forbidden } = require('../utils/response');
const logger = require('../config/logger');

function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorized(res, 'No token provided');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, name, mobile, email, role }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Session expired — please login again');
    }
    logger.warn('Invalid token attempt', { error: err.message, ip: req.ip });
    return unauthorized(res, 'Invalid token');
  }
}

/**
 * Role guard — call after authenticate().
 * allowedRoles: array of role strings, e.g. ['agent'] or ['agent','assistant']
 *
 * Usage:
 *   router.delete('/customers/:id', authenticate, requireRole(['agent']), handler)
 */
function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) return unauthorized(res);
    if (!allowedRoles.includes(req.user.role)) {
      return forbidden(res, 'Access denied');
    }
    next();
  };
}

// Role constants
const ROLES = { AGENT: 'agent', ASSISTANT: 'assistant' };

module.exports = { authenticate, requireRole, ROLES };
