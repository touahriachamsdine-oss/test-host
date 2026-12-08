import { Pool } from 'pg';
import fs from 'node:fs';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Set DATABASE_URL to the LOCAL database.');
  process.exit(1);
}

const input = process.argv[2] || 'db/local-data.json';
if (!fs.existsSync(input)) {
  console.error(`Missing ${input}. Run scripts/export-live-data.mjs first (with source DB access).`);
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(input, 'utf8'));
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
  process.env.DB_SSL === 'true'
    ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true' }
    : false;

const pool = new Pool({ connectionString, ssl });
const client = await pool.connect();

function cols(rows) {
  const set = new Set();
  for (const row of rows) for (const k of Object.keys(row)) set.add(k);
  return [...set];
}

async function jsonColumns(table) {
  const r = await client.query(
    `select column_name from information_schema.columns where table_schema='public' and table_name=$1 and data_type in ('json','jsonb')`,
    [table]
  );
  return new Set(r.rows.map((x) => x.column_name));
}

function normalizeValue(value, isJson) {
  if (value === undefined || value === null) return null;
  if (!isJson) return value;
  // pg expects a JSON string for json/jsonb params; source may give JS object/array/string/number.
  if (typeof value === 'string') {
    // already a JSON scalar string in source (jsonb string) -> keep as JSON string value
    // but pg will parse the param as JSON; a bare string like `Buddy...` is invalid JSON.
    // Detect if it's already valid JSON text; if not, JSON.stringify it.
    try {
      JSON.parse(value);
      return value;
    } catch {
      return JSON.stringify(value);
    }
  }
  return JSON.stringify(value);
}

try {
  await client.query('BEGIN');
  await client.query("SET session_replication_role = 'replica'");

  for (const table of [...tables].reverse()) {
    await client.query(`DELETE FROM ${table}`);
  }

  for (const table of tables) {
    const rows = data.tables[table] || [];
    if (rows.length === 0) {
      console.log(`${table}: 0 (skipped)`);
      continue;
    }
    const columns = cols(rows);
    const jsonCols = await jsonColumns(table);
    const batchSize = 500;
    for (let i = 0; i < rows.length; i += batchSize) {
      const batch = rows.slice(i, i + batchSize);
      const values = [];
      const placeholders = batch
        .map((row, rIdx) => {
          const rowPh = columns
            .map((c, cIdx) => {
              values.push(normalizeValue(row[c], jsonCols.has(c)));
              return `$${rIdx * columns.length + cIdx + 1}`;
            })
            .join(', ');
          return `(${rowPh})`;
        })
        .join(', ');
      const sql = `INSERT INTO ${table} (${columns.map((c) => `"${c}"`).join(', ')}) VALUES ${placeholders}`;
      await client.query(sql, values);
    }
    console.log(`${table}: ${rows.length}`);
  }

  await client.query("SELECT setval('audit_log_id_seq', COALESCE((SELECT MAX(id) FROM audit_log), 1))");
  await client.query("SET session_replication_role = 'origin'");
  await client.query('COMMIT');
  console.log('import complete');
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  client.release();
  await pool.end();
}
