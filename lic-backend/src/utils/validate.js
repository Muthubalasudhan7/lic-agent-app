// src/utils/validate.js
// Small, pure validation helpers. No dependencies, easy to unit-test.

// Returns the list of field names that are missing/empty in `obj`.
function required(obj, fields) {
  return fields.filter(f => {
    const v = obj[f];
    return v === undefined || v === null || String(v).trim() === '';
  });
}

const isMobile = v => /^[0-9]{10}$/.test(String(v || '').trim());
const isPan    = v => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(String(v || '').trim().toUpperCase());
const isAadhar = v => /^[0-9]{12}$/.test(String(v || '').replace(/\s/g, ''));
const isEmail  = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

module.exports = { required, isMobile, isPan, isAadhar, isEmail };
