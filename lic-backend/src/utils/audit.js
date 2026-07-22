// src/utils/audit.js
// Best-effort audit logging. Never throws — auditing must not break a request.

const logger = require('../config/logger');

/**
 * Records an accountability entry.
 * @param {Pool}   pool
 * @param {number} userId
 * @param {'create'|'update'|'delete'} action
 * @param {string} entityType  e.g. 'customer' | 'policy' | 'payment'
 * @param {number} entityId
 */
async function audit(pool, userId, action, entityType, entityId) {
  try {
    await pool.query(
      'INSERT INTO audit_log (user_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)',
      [userId ?? null, action, entityType, entityId ?? null]
    );
  } catch (err) {
    logger.warn('Audit log write failed', { action, entityType, entityId, error: err.message });
  }
}

module.exports = { audit };
