// src/modules/payments/payments.service.js
const { pool } = require('../../config/db');
const { ownsPolicy } = require('../policies/policies.service');

const FIELDS = ['date_paid', 'amount', 'receipt_number', 'mode', 'late_fee'];

function pick(dto) {
  const row = {};
  for (const f of FIELDS) if (dto[f] !== undefined) row[f] = dto[f] === '' ? null : dto[f];
  return row;
}

async function listByPolicy(ownerId, policyId) {
  if (!(await ownsPolicy(ownerId, policyId))) return null;
  const [rows] = await pool.query(
    'SELECT * FROM payments WHERE policy_id = ? ORDER BY date_paid DESC, id DESC',
    [policyId]
  );
  return rows;
}

async function create(ownerId, dto) {
  if (!(await ownsPolicy(ownerId, dto.policy_id))) return { error: 'FORBIDDEN' };
  const row = pick(dto);
  row.policy_id = dto.policy_id;
  if (row.late_fee == null) row.late_fee = 0;
  const [res] = await pool.query('INSERT INTO payments SET ?', [row]);

  // Optionally advance the policy's next due date if supplied.
  if (dto.next_due_date) {
    await pool.query('UPDATE policies SET next_due_date = ? WHERE id = ?', [dto.next_due_date, dto.policy_id]);
  }

  const [rows] = await pool.query('SELECT * FROM payments WHERE id = ?', [res.insertId]);
  return { payment: rows[0] };
}

async function remove(ownerId, id) {
  const [rows] = await pool.query(
    `SELECT pay.id, pay.policy_id FROM payments pay
     JOIN policies p ON p.id = pay.policy_id
     JOIN customers c ON c.id = p.customer_id
     WHERE pay.id = ? AND c.owner_user_id = ? LIMIT 1`,
    [id, ownerId]
  );
  if (rows.length === 0) return false;
  await pool.query('DELETE FROM payments WHERE id = ?', [id]);
  return true;
}

module.exports = { listByPolicy, create, remove };
