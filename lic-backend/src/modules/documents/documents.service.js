// src/modules/documents/documents.service.js
const fs = require('fs');
const path = require('path');
const { pool } = require('../../config/db');
const { UPLOAD_DIR } = require('../../config/upload');

async function ownsCustomer(ownerId, customerId) {
  const [rows] = await pool.query(
    'SELECT id FROM customers WHERE id = ? AND owner_user_id = ? AND is_delete = 0 LIMIT 1',
    [customerId, ownerId]
  );
  return rows.length > 0;
}

async function listByCustomer(ownerId, customerId) {
  if (!(await ownsCustomer(ownerId, customerId))) return null;
  const [rows] = await pool.query(
    `SELECT id, customer_id, doc_type, original_name, mime_type, size_bytes, created_at
     FROM documents WHERE customer_id = ? ORDER BY created_at DESC`,
    [customerId]
  );
  return rows;
}

// Insert a metadata row for an already-saved file.
async function add(ownerId, { customer_id, doc_type, file }) {
  if (!(await ownsCustomer(ownerId, customer_id))) return { error: 'FORBIDDEN' };
  const [res] = await pool.query(
    `INSERT INTO documents (customer_id, doc_type, original_name, stored_path, mime_type, size_bytes, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [customer_id, doc_type || 'other', file.originalname, file.filename, file.mimetype, file.size, ownerId]
  );
  const [[row]] = await pool.query(
    'SELECT id, customer_id, doc_type, original_name, mime_type, size_bytes, created_at FROM documents WHERE id = ?',
    [res.insertId]
  );
  return { doc: row };
}

// Returns the owned document row (incl. stored_path) or null.
async function getOwned(ownerId, id) {
  const [rows] = await pool.query(
    `SELECT d.* FROM documents d
     JOIN customers c ON c.id = d.customer_id
     WHERE d.id = ? AND c.owner_user_id = ? LIMIT 1`,
    [id, ownerId]
  );
  return rows[0] || null;
}

async function remove(ownerId, id) {
  const doc = await getOwned(ownerId, id);
  if (!doc) return false;
  const full = path.join(UPLOAD_DIR, doc.stored_path);
  fs.promises.unlink(full).catch(() => {}); // best-effort; row removal is source of truth
  await pool.query('DELETE FROM documents WHERE id = ?', [id]);
  return true;
}

function absolutePath(storedPath) {
  return path.join(UPLOAD_DIR, storedPath);
}

module.exports = { listByCustomer, add, getOwned, remove, absolutePath };
