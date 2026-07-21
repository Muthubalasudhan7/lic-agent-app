// src/config/jwt.js
// Access token only. Default 6h validity; user re-logs in after expiry.

const jwt = require('jsonwebtoken');

const SECRET     = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '6h';

/**
 * Signs a JWT for a row from the `users` table.
 * Payload carries only what the frontend + RBAC middleware need.
 */
function signToken(user) {
  return jwt.sign(
    {
      id:     user.id,
      name:   user.name,
      mobile: user.mobile,
      email:  user.email,
      role:   user.role, // 'agent' | 'assistant'
    },
    SECRET,
    { expiresIn: EXPIRES_IN }
  );
}

/** Verifies token, returns decoded payload. Throws on failure. */
function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

module.exports = { signToken, verifyToken };
