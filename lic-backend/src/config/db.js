// src/config/db.js
// Connects to your EXISTING production MariaDB — no schema changes.
// Uses mysql2 promise pool for async/await support.

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:    10,       // max concurrent connections
  queueLimit:         0,        // unlimited queue
  timezone:           '+05:30', // IST — matches your existing data
  charset:            'utf8mb4',
});

// Test connection on startup
async function testConnection() {
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.query('SELECT VERSION() AS version');
    conn.release();
    return rows[0].version;
  } catch (err) {
    throw new Error(`DB connection failed: ${err.message}`);
  }
}

module.exports = { pool, testConnection };
