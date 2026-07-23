// tests/csv.test.js
const test   = require('node:test');
const assert = require('node:assert');
const { toCsv, parseCsv } = require('../src/utils/csv');

test('toCsv quotes fields with commas and doubles inner quotes', () => {
  const csv = toCsv([{ a: 'x,y', b: 'she said "hi"' }], ['a', 'b']);
  assert.strictEqual(csv, 'a,b\n"x,y","she said ""hi"""');
});

test('parseCsv handles quoted commas and newlines', () => {
  const text = 'name,note\n"Kumar, R","line1\nline2"\nAsha,ok';
  const { headers, rows } = parseCsv(text);
  assert.deepStrictEqual(headers, ['name', 'note']);
  assert.strictEqual(rows.length, 2);
  assert.strictEqual(rows[0][0], 'Kumar, R');
  assert.strictEqual(rows[0][1], 'line1\nline2');
  assert.strictEqual(rows[1][0], 'Asha');
});

test('round-trip preserves values', () => {
  const cols = ['full_name', 'mobile'];
  const csv = toCsv([{ full_name: 'A "B", C', mobile: '9999999999' }], cols);
  const { rows } = parseCsv(csv);
  assert.strictEqual(rows[0][0], 'A "B", C');
  assert.strictEqual(rows[0][1], '9999999999');
});
