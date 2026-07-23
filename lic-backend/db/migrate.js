// db/migrate.js
// Creates the database (if missing) and runs schema.sql against it.
// Usage: node db/migrate.js
require('dotenv').config();
const fs    = require('fs');
const path  = require('path');
const mysql = require('mysql2/promise');

async function run() {
  const {
    DB_HOST = '127.0.0.1',
    DB_PORT = 3306,
    DB_USER = 'root',
    DB_PASSWORD = '',
    DB_NAME = 'lic_agent',
  } = process.env;

  // 1. Try to create the database. If the app user lacks the global CREATE
  //    privilege, that's fine as long as the DB already exists (e.g. created
  //    in MySQL Workbench) — we continue to the schema step below.
  try {
    const root = await mysql.createConnection({
      host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD,
      multipleStatements: true,
    });
    await root.query(
      `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await root.end();
  } catch (err) {
    console.warn(`Could not create database automatically (${err.code}). ` +
      `Assuming "${DB_NAME}" already exists and continuing…`);
  }

  // 2. Connect to the database and run the schema.
  const conn = await mysql.createConnection({
    host: DB_HOST, port: +DB_PORT, user: DB_USER, password: DB_PASSWORD,
    database: DB_NAME, multipleStatements: true,
  });
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await conn.query(sql);

  // Apply incremental migrations in db/migrations/ (sorted, idempotent).
  const migDir = path.join(__dirname, 'migrations');
  if (fs.existsSync(migDir)) {
    const files = fs.readdirSync(migDir).filter(f => f.endsWith('.sql')).sort();
    for (const f of files) {
      await conn.query(fs.readFileSync(path.join(migDir, f), 'utf8'));
      console.log(`Applied migration: ${f}`);
    }
  }

  const [tables] = await conn.query('SHOW TABLES');
  await conn.end();

  console.log(`Migration complete. Database "${DB_NAME}" now has ${tables.length} tables:`);
  tables.forEach(t => console.log('  - ' + Object.values(t)[0]));
}

run().catch(err => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
