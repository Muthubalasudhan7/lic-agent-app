// src/modules/customers/customers.service.js
const { pool } = require('../../config/db');

// Columns a client may set on a customer.
const FIELDS = [
  'full_name', 'dob', 'gender', 'aadhar', 'pan', 'mobile', 'alt_mobile',
  'email', 'address', 'village_town', 'occupation',
];

function pick(dto) {
  const row = {};
  for (const f of FIELDS) if (dto[f] !== undefined) row[f] = dto[f] === '' ? null : dto[f];
  return row;
}

// ── LIST (paginated + optional search) ───────────────────────────────────────
async function list({ ownerId, q = '', page = 1, limit = 20 }) {
  const offset = (Math.max(1, page) - 1) * limit;
  const params = [ownerId];
  let where = 'c.owner_user_id = ? AND c.is_delete = 0';

  if (q && q.trim()) {
    where += ' AND (c.full_name LIKE ? OR c.mobile LIKE ?)';
    const like = `%${q.trim()}%`;
    params.push(like, like);
  }

  const [rows] = await pool.query(
    `SELECT c.id, c.full_name, c.mobile, c.village_town, c.occupation,
            (SELECT COUNT(*) FROM policies p WHERE p.customer_id = c.id AND p.is_delete = 0) AS policy_count
     FROM customers c
     WHERE ${where}
     ORDER BY c.full_name ASC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit), Number(offset)]
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM customers c WHERE ${where}`,
    params
  );

  return { items: rows, total, page: Number(page), limit: Number(limit) };
}

// ── GET BY ID (with policies) ────────────────────────────────────────────────
async function getById(ownerId, id) {
  const [rows] = await pool.query(
    'SELECT * FROM customers WHERE id = ? AND owner_user_id = ? AND is_delete = 0 LIMIT 1',
    [id, ownerId]
  );
  if (rows.length === 0) return null;

  const customer = rows[0];
  const [policies] = await pool.query(
    'SELECT * FROM policies WHERE customer_id = ? AND is_delete = 0 ORDER BY created_at DESC',
    [id]
  );
  return { ...customer, policies };
}

// ── CREATE ────────────────────────────────────────────────────────────────────
async function create(ownerId, dto) {
  const row = pick(dto);
  row.owner_user_id = ownerId;
  const [res] = await pool.query('INSERT INTO customers SET ?', [row]);
  return getById(ownerId, res.insertId);
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
async function update(ownerId, id, dto) {
  const row = pick(dto);
  if (Object.keys(row).length === 0) return getById(ownerId, id);
  const [res] = await pool.query(
    'UPDATE customers SET ? WHERE id = ? AND owner_user_id = ? AND is_delete = 0',
    [row, id, ownerId]
  );
  if (res.affectedRows === 0) return null;
  return getById(ownerId, id);
}

// ── SOFT DELETE ───────────────────────────────────────────────────────────────
async function softDelete(ownerId, id) {
  const [res] = await pool.query(
    'UPDATE customers SET is_delete = 1 WHERE id = ? AND owner_user_id = ? AND is_delete = 0',
    [id, ownerId]
  );
  return res.affectedRows > 0;
}

module.exports = { list, getById, create, update, softDelete };
