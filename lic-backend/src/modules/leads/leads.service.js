// src/modules/leads/leads.service.js
const { pool } = require('../../config/db');

const LEAD_FIELDS = ['customer_id', 'name', 'mobile', 'purpose', 'status', 'commitment_date', 'notes'];
const MEET_FIELDS = ['meet_date', 'status', 'remarks'];

function pick(dto, fields) {
  const row = {};
  for (const f of fields) if (dto[f] !== undefined) row[f] = dto[f] === '' ? null : dto[f];
  return row;
}

// ── LEADS ─────────────────────────────────────────────────────────────────
async function list({ ownerId, q = '', status = '' }) {
  const params = [ownerId];
  let where = 'l.owner_user_id = ? AND l.is_delete = 0';
  if (q && q.trim()) {
    where += ' AND (l.name LIKE ? OR l.mobile LIKE ?)';
    const like = `%${q.trim()}%`;
    params.push(like, like);
  }
  if (status && status.trim()) { where += ' AND l.status = ?'; params.push(status.trim()); }

  const [rows] = await pool.query(
    `SELECT l.*, c.full_name AS customer_name,
            (SELECT MIN(m.meet_date) FROM lead_meetings m
              WHERE m.lead_id = l.id AND m.status = 'Planned' AND m.meet_date >= CURDATE()) AS next_meet_date
     FROM leads l
     LEFT JOIN customers c ON c.id = l.customer_id
     WHERE ${where}
     ORDER BY l.updated_at DESC`,
    params
  );
  return rows;
}

async function getById(ownerId, id) {
  const [rows] = await pool.query(
    `SELECT l.*, c.full_name AS customer_name
     FROM leads l LEFT JOIN customers c ON c.id = l.customer_id
     WHERE l.id = ? AND l.owner_user_id = ? AND l.is_delete = 0 LIMIT 1`,
    [id, ownerId]
  );
  if (rows.length === 0) return null;
  const [meetings] = await pool.query(
    'SELECT * FROM lead_meetings WHERE lead_id = ? ORDER BY meet_date DESC, id DESC',
    [id]
  );
  return { ...rows[0], meetings };
}

async function create(ownerId, dto) {
  const row = pick(dto, LEAD_FIELDS);
  row.owner_user_id = ownerId;
  if (!row.name && row.customer_id) {
    const [[c]] = await pool.query('SELECT full_name FROM customers WHERE id = ? AND owner_user_id = ?', [row.customer_id, ownerId]);
    if (c) row.name = c.full_name;
  }
  const [res] = await pool.query('INSERT INTO leads SET ?', [row]);
  return getById(ownerId, res.insertId);
}

async function update(ownerId, id, dto) {
  const row = pick(dto, LEAD_FIELDS);
  if (Object.keys(row).length === 0) return getById(ownerId, id);
  const [res] = await pool.query(
    'UPDATE leads SET ? WHERE id = ? AND owner_user_id = ? AND is_delete = 0',
    [row, id, ownerId]
  );
  if (res.affectedRows === 0) return null;
  return getById(ownerId, id);
}

async function softDelete(ownerId, id) {
  const [res] = await pool.query(
    'UPDATE leads SET is_delete = 1 WHERE id = ? AND owner_user_id = ? AND is_delete = 0',
    [id, ownerId]
  );
  return res.affectedRows > 0;
}

// ── MEETINGS ────────────────────────────────────────────────────────────────
async function ownsLead(ownerId, leadId) {
  const [rows] = await pool.query(
    'SELECT id FROM leads WHERE id = ? AND owner_user_id = ? AND is_delete = 0 LIMIT 1',
    [leadId, ownerId]
  );
  return rows.length > 0;
}

async function addMeeting(ownerId, leadId, dto) {
  if (!(await ownsLead(ownerId, leadId))) return { error: 'FORBIDDEN' };
  const row = pick(dto, MEET_FIELDS);
  row.lead_id = leadId;
  const [res] = await pool.query('INSERT INTO lead_meetings SET ?', [row]);
  // Nudge lead status forward when a meeting is planned.
  if ((row.status || 'Planned') === 'Planned') {
    await pool.query(`UPDATE leads SET status = 'Meeting Scheduled' WHERE id = ? AND status IN ('New','Contacted')`, [leadId]);
  } else if (row.status === 'Met') {
    await pool.query(`UPDATE leads SET status = 'Met' WHERE id = ? AND status NOT IN ('Converted','Not Interested')`, [leadId]);
  }
  const [[m]] = await pool.query('SELECT * FROM lead_meetings WHERE id = ?', [res.insertId]);
  return { meeting: m };
}

async function updateMeeting(ownerId, meetingId, dto) {
  const [rows] = await pool.query(
    `SELECT m.id FROM lead_meetings m JOIN leads l ON l.id = m.lead_id
     WHERE m.id = ? AND l.owner_user_id = ? LIMIT 1`, [meetingId, ownerId]);
  if (rows.length === 0) return { error: 'NOT_FOUND' };
  const row = pick(dto, MEET_FIELDS);
  await pool.query('UPDATE lead_meetings SET ? WHERE id = ?', [row, meetingId]);
  const [[m]] = await pool.query('SELECT * FROM lead_meetings WHERE id = ?', [meetingId]);
  return { meeting: m };
}

async function deleteMeeting(ownerId, meetingId) {
  const [res] = await pool.query(
    `DELETE m FROM lead_meetings m JOIN leads l ON l.id = m.lead_id
     WHERE m.id = ? AND l.owner_user_id = ?`, [meetingId, ownerId]);
  return res.affectedRows > 0;
}

// ── FOLLOW-UPS (dashboard) ───────────────────────────────────────────────────
// Planned meetings and commitment dates due within `days`, plus overdue.
async function followUps(ownerId, days = 7) {
  const [meetings] = await pool.query(
    `SELECT m.id AS meeting_id, m.meet_date AS date, m.remarks, l.id AS lead_id,
            l.name, l.mobile, l.purpose, 'meeting' AS kind
     FROM lead_meetings m JOIN leads l ON l.id = m.lead_id
     WHERE l.owner_user_id = ? AND l.is_delete = 0 AND m.status = 'Planned'
       AND m.meet_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
     ORDER BY m.meet_date ASC`,
    [ownerId, Number(days)]
  );
  const [commitments] = await pool.query(
    `SELECT l.id AS lead_id, l.commitment_date AS date, l.name, l.mobile, l.purpose,
            l.notes AS remarks, 'commitment' AS kind
     FROM leads l
     WHERE l.owner_user_id = ? AND l.is_delete = 0
       AND l.status NOT IN ('Converted','Not Interested')
       AND l.commitment_date IS NOT NULL
       AND l.commitment_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
     ORDER BY l.commitment_date ASC`,
    [ownerId, Number(days)]
  );

  const items = [...meetings, ...commitments];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const bucket = { overdue: [], today: [], week: [] };
  for (const it of items) {
    const d = new Date(it.date); d.setHours(0, 0, 0, 0);
    if (d < today) bucket.overdue.push(it);
    else if (d.getTime() === today.getTime()) bucket.today.push(it);
    else bucket.week.push(it);
  }
  const byDate = (a, b) => new Date(a.date) - new Date(b.date);
  bucket.overdue.sort(byDate); bucket.today.sort(byDate); bucket.week.sort(byDate);
  bucket.count = items.length;
  return bucket;
}

module.exports = {
  list, getById, create, update, softDelete,
  addMeeting, updateMeeting, deleteMeeting, followUps,
};
