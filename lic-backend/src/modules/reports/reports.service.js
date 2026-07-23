// src/modules/reports/reports.service.js
const { pool } = require('../../config/db');
const { toCsv, parseCsv } = require('../../utils/csv');
const { derive } = require('../../utils/policyStatus');
const validate = require('../../utils/validate');

// Columns shared by export and the import template.
const COLUMNS = [
  'full_name', 'dob', 'gender', 'aadhar', 'pan', 'mobile', 'alt_mobile', 'email',
  'address', 'village_town', 'occupation',
  'policy_number', 'plan_name', 'sum_assured', 'premium_amount', 'payment_mode',
  'start_date', 'next_due_date', 'maturity_date', 'nominee_name', 'nominee_relationship',
  'status',
];

const CUSTOMER_FIELDS = ['full_name', 'dob', 'gender', 'aadhar', 'pan', 'mobile',
  'alt_mobile', 'email', 'address', 'village_town', 'occupation'];
const POLICY_FIELDS = ['policy_number', 'plan_name', 'sum_assured', 'premium_amount',
  'payment_mode', 'start_date', 'next_due_date', 'maturity_date', 'nominee_name', 'nominee_relationship'];

function fmtDate(d) { return d ? new Date(d).toISOString().slice(0, 10) : ''; }

// ── EXPORT ────────────────────────────────────────────────────────────────
// One row per policy; customers with no policy get a single row.
async function exportCsv(ownerId) {
  const [rows] = await pool.query(
    `SELECT c.full_name, c.dob, c.gender, c.aadhar, c.pan, c.mobile, c.alt_mobile,
            c.email, c.address, c.village_town, c.occupation,
            p.policy_number, p.plan_name, p.sum_assured, p.premium_amount, p.payment_mode,
            p.start_date, p.next_due_date, p.maturity_date, p.nominee_name, p.nominee_relationship,
            p.status
     FROM customers c
     LEFT JOIN policies p ON p.customer_id = c.id AND p.is_delete = 0
     WHERE c.owner_user_id = ? AND c.is_delete = 0
     ORDER BY c.full_name ASC, p.id ASC`,
    [ownerId]
  );
  const clean = rows.map(r => ({
    ...r,
    dob: fmtDate(r.dob), start_date: fmtDate(r.start_date),
    next_due_date: fmtDate(r.next_due_date), maturity_date: fmtDate(r.maturity_date),
  }));
  return toCsv(clean, COLUMNS);
}

function templateCsv() {
  return toCsv([], COLUMNS.filter(c => c !== 'status'));
}

// ── IMPORT ────────────────────────────────────────────────────────────────
async function importCsv(ownerId, text) {
  const { headers, rows } = parseCsv(text);
  const idx = {};
  headers.forEach((h, i) => { idx[h] = i; });

  const get = (row, key) => {
    const i = idx[key];
    const v = i === undefined ? '' : (row[i] ?? '').trim();
    return v === '' ? null : v;
  };

  let created = 0, skipped = 0;
  const errors = [];

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const lineNo = r + 2; // + header + 1-based
    try {
      const full_name = get(row, 'full_name');
      if (!full_name) { skipped++; errors.push({ row: lineNo, message: 'full_name is required' }); continue; }

      const pan = get(row, 'pan');
      if (pan && !validate.isPan(pan)) { skipped++; errors.push({ row: lineNo, message: 'invalid PAN' }); continue; }
      const mobile = get(row, 'mobile');
      if (mobile && !validate.isMobile(mobile)) { skipped++; errors.push({ row: lineNo, message: 'invalid mobile' }); continue; }

      const cust = { owner_user_id: ownerId };
      for (const f of CUSTOMER_FIELDS) cust[f] = get(row, f);
      const [res] = await pool.query('INSERT INTO customers SET ?', [cust]);
      const customerId = res.insertId;

      const policy_number = get(row, 'policy_number');
      if (policy_number) {
        const pol = { customer_id: customerId };
        for (const f of POLICY_FIELDS) pol[f] = get(row, f);
        pol.status = derive(pol);
        await pool.query('INSERT INTO policies SET ?', [pol]);
      }
      created++;
    } catch (err) {
      skipped++;
      errors.push({ row: lineNo, message: err.code || err.message });
    }
  }

  return { created, skipped, errors };
}

module.exports = { exportCsv, templateCsv, importCsv, COLUMNS };
