// tests/dashboardBuckets.test.js
const test   = require('node:test');
const assert = require('node:assert');
const { bucketByUrgency } = require('../src/modules/dashboard/dashboard.buckets');

const NOW = new Date('2026-07-23T10:00:00');
const d = n => { const x = new Date(NOW); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };

test('policies sort into overdue / due_soon / upcoming', () => {
  const rows = [
    { policy_number: 'A', next_due_date: d(-2) },  // overdue
    { policy_number: 'B', next_due_date: d(3) },   // due soon
    { policy_number: 'C', next_due_date: d(20) },  // upcoming
  ];
  const out = bucketByUrgency(rows, NOW);
  assert.strictEqual(out.overdue.length, 1);
  assert.strictEqual(out.overdue[0].policy_number, 'A');
  assert.strictEqual(out.due_soon.length, 1);
  assert.strictEqual(out.due_soon[0].policy_number, 'B');
  assert.strictEqual(out.upcoming.length, 1);
  assert.strictEqual(out.upcoming[0].policy_number, 'C');
});

test('terminal-status policies are excluded from urgency buckets', () => {
  const rows = [{ policy_number: 'X', next_due_date: d(-5), status: 'Surrendered' }];
  const out = bucketByUrgency(rows, NOW);
  assert.strictEqual(out.overdue.length, 0);
  assert.strictEqual(out.due_soon.length, 0);
  assert.strictEqual(out.upcoming.length, 0);
});
