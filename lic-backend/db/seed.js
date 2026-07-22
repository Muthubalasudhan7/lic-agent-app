// db/seed.js
// Inserts one default agent user with a bcrypt-hashed password.
// Idempotent: updates the row if the mobile already exists.
// Usage: node db/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mysql  = require('mysql2/promise');

async function run() {
  const {
    DB_HOST = '127.0.0.1', DB_PORT = 3306, DB_USER = 'root',
    DB_PASSWORD = '', DB_NAME = 'lic_agent',
    SEED_AGENT_NAME = 'LIC Agent',
    SEED_AGENT_MOBILE = '9999999999',
    SEED_AGENT_EMAIL = 'agent@example.com',
    SEED_AGENT_PASSWORD = 'agent@123',
  } = process.env;

  const conn = await mysql.createConnection({
    host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD, database: DB_NAME,
  });

  const hash = await bcrypt.hash(SEED_AGENT_PASSWORD, 10);

  await conn.query(
    `INSERT INTO users (name, mobile, email, password_hash, role, status)
     VALUES (?, ?, ?, ?, 'agent', 1)
     ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email),
                             password_hash = VALUES(password_hash), status = 1`,
    [SEED_AGENT_NAME, SEED_AGENT_MOBILE, SEED_AGENT_EMAIL, hash]
  );

  const [[agent]] = await conn.query(
    'SELECT id, name, mobile, email, role FROM users WHERE mobile = ?',
    [SEED_AGENT_MOBILE]
  );
  await conn.end();

  console.log('Seed complete. Default agent login:');
  console.log('  mobile:  ' + SEED_AGENT_MOBILE);
  console.log('  email:   ' + SEED_AGENT_EMAIL);
  console.log('  password:' + SEED_AGENT_PASSWORD);
  console.log('  db row:  ', agent);
}

run().catch(err => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
