// tests/policyStatus.test.js
const test   = require('node:test');
const assert = require('node:assert');
const { derive } = require('../src/utils/policyStatus');

const NOW = new Date('2026-07-23T10:00:00');
const daysFrom = n => {
  const d = new Date(NOW); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10);
};

test('overdue when next_due_date is in the past', () => {
  assert.strictEqual(derive({ next_due_date: daysFrom(-1) }, NOW), 'Overdue');
});

test('due soon when due within 7 days', () => {
  assert.strictEqual(derive({ next_due_date: daysFrom(5) }, NOW), 'Due Soon');
  assert.strictEqual(derive({ next_due_date: daysFrom(0) }, NOW), 'Due Soon');
});

test('active when due more than 7 days out', () => {
  assert.strictEqual(derive({ next_due_date: daysFrom(30) }, NOW), 'Active');
});

test('matured when maturity date has passed', () => {
  assert.strictEqual(derive({ maturity_date: daysFrom(-10), next_due_date: daysFrom(5) }, NOW), 'Matured');
});

test('agent-set terminal status is preserved', () => {
  assert.strictEqual(derive({ status: 'Surrendered', next_due_date: daysFrom(-100) }, NOW), 'Surrendered');
  assert.strictEqual(derive({ status: 'Claim Settled' }, NOW), 'Claim Settled');
});
