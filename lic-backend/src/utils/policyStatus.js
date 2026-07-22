// src/utils/policyStatus.js
// Derives a policy's live status from its dates. Terminal statuses set by the
// agent (Lapsed, Surrendered, Claim Settled, Matured) are preserved as-is.

const TERMINAL = ['Lapsed', 'Surrendered', 'Claim Settled', 'Matured'];
const DAY = 24 * 60 * 60 * 1000;

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

/**
 * @param {{ next_due_date?: string|Date, maturity_date?: string|Date, status?: string }} p
 * @param {Date} [now]
 * @returns {string} one of the 7 statuses
 */
function derive(p, now = new Date()) {
  // Respect agent-set terminal states.
  if (p.status && TERMINAL.includes(p.status)) return p.status;

  const today = startOfDay(now);

  if (p.maturity_date && startOfDay(p.maturity_date) <= today) return 'Matured';

  if (p.next_due_date) {
    const due = startOfDay(p.next_due_date);
    const diffDays = Math.round((due - today) / DAY);
    if (diffDays < 0)  return 'Overdue';
    if (diffDays <= 7) return 'Due Soon';
  }
  return 'Active';
}

module.exports = { derive, TERMINAL };
