// src/modules/auth/auth.service.js
// Auth against the `users` table. bcrypt hashing is always on.
// Login accepts either mobile number or email as the identifier.

const crypto     = require('crypto');
const bcrypt     = require('bcryptjs');
const { pool }   = require('../../config/db');
const { signToken } = require('../../config/jwt');
const logger     = require('../../config/logger');

// Shape a DB row into a safe user object (never expose password_hash).
function toSafeUser(row) {
  return {
    id:     row.id,
    name:   row.name,
    mobile: row.mobile,
    email:  row.email,
    role:   row.role,
  };
}

// ── LOGIN ───────────────────────────────────────────────────────────────────
// identifier = mobile number OR email.
async function login(identifier, password) {
  const [rows] = await pool.query(
    `SELECT id, name, mobile, email, password_hash, role, status
     FROM users
     WHERE (mobile = ? OR email = ?)
     LIMIT 1`,
    [identifier, identifier]
  );

  if (rows.length === 0) {
    return { success: false, message: 'Invalid login or password' };
  }

  const user = rows[0];

  if (user.status !== 1) {
    return { success: false, message: 'Your account is disabled. Contact the administrator.' };
  }

  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    return { success: false, message: 'Invalid login or password' };
  }

  const token = signToken(user);
  return {
    success: true,
    data: { token, expires_in: process.env.JWT_EXPIRES_IN || '6h', user: toSafeUser(user) },
  };
}

// ── GET USER BY ID ────────────────────────────────────────────────────────────
async function getUser(id) {
  const [rows] = await pool.query(
    'SELECT id, name, mobile, email, role, status, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows.length ? toSafeUser(rows[0]) : null;
}

// ── CHANGE PASSWORD ───────────────────────────────────────────────────────────
async function changePassword(id, old_password, new_password) {
  const [rows] = await pool.query('SELECT password_hash FROM users WHERE id = ?', [id]);
  if (rows.length === 0) return { success: false, message: 'User not found' };

  const match = await bcrypt.compare(old_password, rows[0].password_hash);
  if (!match) return { success: false, message: 'Old password is incorrect' };

  const hash = await bcrypt.hash(new_password, 10);
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]);
  return { success: true };
}

// ── FORGOT PASSWORD ───────────────────────────────────────────────────────────
// Creates a one-time reset token, stores it, and emails a reset link.
// Always resolves silently (no account enumeration).
async function forgotPassword(email) {
  const [rows] = await pool.query(
    'SELECT id FROM users WHERE email = ? AND status = 1 LIMIT 1',
    [email]
  );
  if (rows.length === 0) return;

  const token   = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

  await pool.query(
    'INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)',
    [email, token, expires]
  );

  const link = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/reset?token=${token}`;

  try {
    const nodemailer  = require('nodemailer');
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: parseInt(process.env.MAIL_PORT) || 587,
      auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
    });
    await transporter.sendMail({
      from:    process.env.MAIL_FROM,
      to:      email,
      subject: 'LIC Agent App — Password Reset',
      text:    `Reset your password using this link (valid 30 minutes):\n${link}\n\nIf you did not request this, ignore this email.`,
      html:    `<p>Reset your password using this link (valid 30 minutes):</p>
                <p><a href="${link}">${link}</a></p>
                <p>If you did not request this, ignore this email.</p>`,
    });
  } catch (err) {
    // Log the link so reset still works in dev without SMTP configured.
    logger.error('Failed to send reset email', { email, error: err.message });
    logger.info('Password reset link (dev fallback)', { link });
  }
}

// ── RESET PASSWORD ────────────────────────────────────────────────────────────
async function resetPassword(token, new_password) {
  const [rows] = await pool.query(
    'SELECT id, email, expires_at, used FROM password_resets WHERE token = ? LIMIT 1',
    [token]
  );
  if (rows.length === 0)                     return { success: false, message: 'Invalid or expired link' };

  const record = rows[0];
  if (record.used)                           return { success: false, message: 'This link was already used' };
  if (new Date(record.expires_at) < new Date()) return { success: false, message: 'This link has expired' };

  const hash = await bcrypt.hash(new_password, 10);
  await pool.query('UPDATE users SET password_hash = ? WHERE email = ?', [hash, record.email]);
  await pool.query('UPDATE password_resets SET used = 1 WHERE id = ?', [record.id]);

  return { success: true };
}

module.exports = { login, getUser, changePassword, forgotPassword, resetPassword, toSafeUser };
