// src/modules/policies/policies.service.js
const { pool } = require('../../config/db');
const { derive } = require('../../utils/policyStatus');

const FIELDS = [
  'policy_number', 'plan_name', 'sum_assured', 'premium_amount', 'payment_mode',
  'start_date', 'policy_term', 'premium_paying_term', 'next_due_date', 'maturity_date',
  'nominee_name', 'nominee_relationship', 'nominee_dob', 'branch_code', 'agent_code', 'status',
];

function pick(dto) {
  const row = {};
  for (const f of FIELDS) if (dto[f] !== undefined) row[f] = dto[f] === '' ? null : dto[f];
  return row;
}

// Confirm the customer belongs to this agent (ownership gate).
async function ownsCustomer(ownerId, customerId) {
  const [rows] = await pool.query(
    'SELECT id FROM customers WHERE id = ? AND owner_user_id = ? AND is_delete = 0 LIMIT 1',
    [customerId, ownerId]
  );
  return rows.length > 0;
}

async function ownsPolicy(ownerId, policyId) {
  const [rows] = await pool.query(
    `SELECT p.id, p.customer_id FROM policies p
     JOIN customers c ON c.id = p.customer_id
     WHERE p.id = ? AND c.owner_user_id = ? AND p.is_delete = 0 LIMIT 1`,
    [policyId, ownerId]
  );
  return rows[0] || null;
}

async function listByCustomer(ownerId, customerId) {
  if (!(await ownsCustomer(ownerId, customerId))) return null;
  const [rows] = await pool.query(
    'SELECT * FROM policies WHERE customer_id = ? AND is_delete = 0 ORDER BY created_at DESC',
    [customerId]
  );
  return rows;
}

async function getById(ownerId, id) {
  const owned = await ownsPolicy(ownerId, id);
  if (!owned) return null;
  const [rows] = await pool.query('SELECT * FROM policies WHERE id = ?', [id]);
  return rows[0];
}

async function create(ownerId, dto) {
  if (!(await ownsCustomer(ownerId, dto.customer_id))) return { error: 'FORBIDDEN' };
  const row = pick(dto);
  row.customer_id = dto.customer_id;
  row.status = derive(row);
  const [res] = await pool.query('INSERT INTO policies SET ?', [row]);
  return { policy: await getById(ownerId, res.insertId) };
}

async function update(ownerId, id, dto) {
  const owned = await ownsPolicy(ownerId, id);
  if (!owned) return { error: 'NOT_FOUND' };
  const row = pick(dto);
  // Recompute status from the merged view of current + incoming dates.
  const [cur] = await pool.query('SELECT next_due_date, maturity_date, status FROM policies WHERE id = ?', [id]);
  row.status = derive({ ...cur[0], ...row });
  await pool.query('UPDATE policies SET ? WHERE id = ?', [row, id]);
  return { policy: await getById(ownerId, id) };
}

async function softDelete(ownerId, id) {
  const owned = await ownsPolicy(ownerId, id);
  if (!owned) return false;
  await pool.query('UPDATE policies SET is_delete = 1 WHERE id = ?', [id]);
  return true;
}

module.exports = { listByCustomer, getById, create, update, softDelete, ownsPolicy };
