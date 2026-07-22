// tests/validate.test.js
const test   = require('node:test');
const assert = require('node:assert');
const v = require('../src/utils/validate');

test('required returns only the missing fields', () => {
  assert.deepStrictEqual(v.required({ a: 1, b: '' }, ['a', 'b', 'c']), ['b', 'c']);
  assert.deepStrictEqual(v.required({ a: 'x' }, ['a']), []);
});

test('isMobile accepts 10 digits only', () => {
  assert.strictEqual(v.isMobile('9999999999'), true);
  assert.strictEqual(v.isMobile('99999'), false);
  assert.strictEqual(v.isMobile('99999999999'), false);
});

test('isPan validates ABCDE1234F format (case-insensitive)', () => {
  assert.strictEqual(v.isPan('ABCDE1234F'), true);
  assert.strictEqual(v.isPan('abcde1234f'), true);
  assert.strictEqual(v.isPan('ABC1234F'), false);
});

test('isAadhar accepts 12 digits, ignoring spaces', () => {
  assert.strictEqual(v.isAadhar('1234 5678 9012'), true);
  assert.strictEqual(v.isAadhar('12345'), false);
});

test('isEmail basic validation', () => {
  assert.strictEqual(v.isEmail('a@b.com'), true);
  assert.strictEqual(v.isEmail('nope'), false);
});
