// src/utils/csv.js
// Minimal RFC-4180-ish CSV serialise/parse. No dependencies.

function escapeField(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

// rows: array of objects; columns: array of keys → CSV string with header.
function toCsv(rows, columns) {
  const header = columns.map(escapeField).join(',');
  const body = rows.map(r => columns.map(c => escapeField(r[c])).join(',')).join('\n');
  return body ? `${header}\n${body}` : header;
}

// Parses CSV text into { headers, rows }. Handles quoted fields with commas,
// newlines, and doubled quotes.
function parseCsv(text) {
  const records = [];
  let field = '';
  let record = [];
  let inQuotes = false;
  const s = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ',') { record.push(field); field = ''; }
      else if (ch === '\n') { record.push(field); records.push(record); field = ''; record = []; }
      else field += ch;
    }
  }
  // flush trailing field/record (unless the text ended with a newline)
  if (field !== '' || record.length) { record.push(field); records.push(record); }

  const nonEmpty = records.filter(r => !(r.length === 1 && r[0].trim() === ''));
  const headers = nonEmpty.shift() || [];
  return { headers: headers.map(h => h.trim()), rows: nonEmpty };
}

module.exports = { toCsv, parseCsv };
