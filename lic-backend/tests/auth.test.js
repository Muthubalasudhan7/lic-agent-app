// tests/auth.test.js
// Unit tests that do not require a live database.
// Run: npm test
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const test   = require('node:test');
const assert = require('node:assert');
const bcrypt = require('bcryptjs');

const { toSafeUser } = require('../src/modules/auth/auth.service');
const { signToken, verifyToken } = require('../src/config/jwt');

test('toSafeUser strips password_hash and keeps role', () => {
  const row = {
    id: 1, name: 'Agent', mobile: '9999999999',
    email: 'a@b.com', role: 'agent', password_hash: 'secret-hash', status: 1,
  };
  const safe = toSafeUser(row);
  assert.strictEqual(safe.password_hash, undefined, 'password_hash must not be exposed');
  assert.strictEqual(safe.role, 'agent');
  assert.strictEqual(safe.mobile, '9999999999');
});

test('signToken → verifyToken round-trips the payload', () => {
  const token = signToken({ id: 7, name: 'X', mobile: '8888888888', email: 'x@y.com', role: 'agent' });
  const decoded = verifyToken(token);
  assert.strictEqual(decoded.id, 7);
  assert.strictEqual(decoded.role, 'agent');
  assert.ok(decoded.exp > Math.floor(Date.now() / 1000), 'token should have a future expiry');
});

test('bcrypt compare succeeds for the right password and fails for the wrong one', async () => {
  const hash = await bcrypt.hash('agent@123', 10);
  assert.strictEqual(await bcrypt.compare('agent@123', hash), true);
  assert.strictEqual(await bcrypt.compare('wrong', hash), false);
});
