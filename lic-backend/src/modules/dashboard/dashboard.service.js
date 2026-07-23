// src/modules/dashboard/dashboard.service.js
const { pool } = require('../../config/db');
const { bucketByUrgency } = require('./dashboard.buckets');

// Summary counts for the agent's own records.
async function summary(ownerId) {
  const [[{ total_customers }]] = await pool.query(
    'SELECT COUNT(*) AS total_customers FROM customers WHERE owner_user_id = ? AND is_delete = 0',
    [ownerId]
  );

  // Active (non-terminal) policies belonging to this agent.
  const baseJoin = `FROM policies p
    JOIN customers c ON c.id = p.customer_id
    WHERE c.owner_user_id = ? AND c.is_delete = 0 AND p.is_delete = 0
      AND p.status NOT IN ('Lapsed','Surrendered','Claim Settled','Matured')`;

  const [[{ due_this_month }]] = await pool.query(
    `SELECT COUNT(*) AS due_this_month ${baseJoin}
      AND p.next_due_date IS NOT NULL
      AND YEAR(p.next_due_date) = YEAR(CURDATE())
      AND MONTH(p.next_due_date) = MONTH(CURDATE())`,
    [ownerId]
  );

  const [[{ overdue }]] = await pool.query(
    `SELECT COUNT(*) AS overdue ${baseJoin}
      AND p.next_due_date IS NOT NULL AND p.next_due_date < CURDATE()`,
    [ownerId]
  );

  const [[{ maturing_soon }]] = await pool.query(
    `SELECT COUNT(*) AS maturing_soon ${baseJoin}
      AND p.maturity_date IS NOT NULL
      AND p.maturity_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 60 DAY)`,
    [ownerId]
  );

  return { total_customers, due_this_month, overdue, maturing_soon };
}

// Upcoming + overdue policies for the due-date list, bucketed by urgency.
async function dueList(ownerId, days = 30) {
  const [rows] = await pool.query(
    `SELECT p.id AS policy_id, p.customer_id, c.full_name AS customer_name,
            p.policy_number, p.premium_amount, p.next_due_date, p.maturity_date, p.status
     FROM policies p
     JOIN customers c ON c.id = p.customer_id
     WHERE c.owner_user_id = ? AND c.is_delete = 0 AND p.is_delete = 0
       AND p.status NOT IN ('Lapsed','Surrendered','Claim Settled','Matured')
       AND p.next_due_date IS NOT NULL
       AND p.next_due_date <= DATE_ADD(CURDATE(), INTERVAL ? DAY)
     ORDER BY p.next_due_date ASC`,
    [ownerId, Number(days)]
  );
  return bucketByUrgency(rows);
}

module.exports = { summary, dueList };
