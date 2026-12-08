import { Pool } from 'pg';
import fs from 'node:fs';
import path from 'node:path';

const connectionString = process.env.SOURCE_DATABASE_URL || process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Set SOURCE_DATABASE_URL (or DATABASE_URL) to the live database.');
  process.exit(1);
}

const out = process.argv[2] || 'db/local-data.json';
const tables = [
  'users',
  'domain_meta',
  'teams',
  'startups',
  'startup_translations',
  'members',
  'saved_startups',
  'audit_log'
];

const ssl =
  process.env.SOURCE_DB_SSL === 'false'
    ? false
    : { rejectUnauthorized: process.env.SOURCE_DB_SSL_REJECT_UNAUTHORIZED === 'true' };

const pool = new Pool({ connectionString, ssl });

try {
  const data = { exportedAt: new Date().toISOString(), tables: {} };
  for (const table of tables) {
    const r = await pool.query(`SELECT * FROM ${table}`);
    data.tables[table] = r.rows;
    console.log(`${table}: ${r.rows.length}`);
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(data));
  console.log(`wrote ${out} (${fs.statSync(out).size} bytes)`);
} finally {
  await pool.end();
}
