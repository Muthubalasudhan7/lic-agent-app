// src/modules/dashboard/dashboard.buckets.js
// Pure helper: split policies into urgency buckets by next_due_date.
const { derive } = require('../../utils/policyStatus');

const DAY = 24 * 60 * 60 * 1000;
function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

/**
 * @param {Array} policies rows with next_due_date/maturity_date/status
 * @param {Date} now
 * @returns {{ overdue:Array, due_soon:Array, upcoming:Array }}
 */
function bucketByUrgency(policies, now = new Date()) {
  const today = startOfDay(now);
  const out = { overdue: [], due_soon: [], upcoming: [] };

  for (const p of policies) {
    const status = derive(p, now);
    const item = { ...p, status };
    if (status === 'Overdue') { out.overdue.push(item); continue; }
    if (status === 'Due Soon') { out.due_soon.push(item); continue; }
    // Everything else with a future due date is "upcoming".
    if (p.next_due_date && startOfDay(p.next_due_date) >= today) out.upcoming.push(item);
  }

  const byDue = (a, b) => new Date(a.next_due_date) - new Date(b.next_due_date);
  out.overdue.sort(byDue); out.due_soon.sort(byDue); out.upcoming.sort(byDue);
  return out;
}

module.exports = { bucketByUrgency };
