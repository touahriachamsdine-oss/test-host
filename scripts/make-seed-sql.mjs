import { Pool } from 'pg';
import fs from 'node:fs';

// Regenerate db/seed.sql from db/local-data.json.
// JSON/JSONB columns are detected from the target database (information_schema)
// and values are re-encoded with JSON.stringify, so JSON string scalars
// (e.g. product_issues = "text") round-trip correctly.
// Usage: DATABASE_URL=... node scripts/make-seed-sql.mjs [input.json] [output.sql]

const input = process.argv[2] || 'db/local-data.json';
const output = process.argv[3] || 'db/seed.sql';
const connectionString =
  process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/almulhim';

const data = JSON.parse(fs.readFileSync(input, 'utf8'));
const tables = [
  'users',
  'domain_meta',
  'teams',
  'startups',
  'startup_translations',
  'members',
  'saved_startups',
  'audit_log',
  'startup_interests',
  'startup_reports',
  'startup_flags',
  'page_views'
];

const pool = new Pool({ connectionString });

// Which columns are json/jsonb in the target schema
const { rows } = await pool.query(
  `SELECT table_name, column_name FROM information_schema.columns
   WHERE table_schema = 'public' AND data_type IN ('json', 'jsonb')`
);
await pool.end();

const jsonCols = new Map();
for (const r of rows) {
  if (!jsonCols.has(r.table_name)) jsonCols.set(r.table_name, new Set());
  jsonCols.get(r.table_name).add(r.column_name);
}

function sqlString(v) {
  return `'${v.replace(/'/g, "''")}'`;
}

function esc(table, col, v) {
  if (v === null || v === undefined) return 'NULL';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : 'NULL';
  const isJson = jsonCols.get(table)?.has(col);
  if (isJson) {
    // pg already decoded jsonb to JS values; re-encode to canonical JSON text
    return `${sqlString(JSON.stringify(v))}::jsonb`;
  }
  if (typeof v === 'object') return `${sqlString(JSON.stringify(v))}::jsonb`;
  return sqlString(String(v));
}

let out = '';
out += "BEGIN;\nSET session_replication_role = 'replica';\n";
for (const t of [...tables].reverse()) out += `DELETE FROM ${t};\n`;
for (const t of tables) {
  const tableRows = data.tables[t] || [];
  if (tableRows.length === 0) continue;
  const cols = [...new Set(tableRows.flatMap((r) => Object.keys(r)))];
  const colList = cols.map((c) => `"${c}"`).join(',');
  const batch = 500;
  for (let i = 0; i < tableRows.length; i += batch) {
    const chunk = tableRows.slice(i, i + batch);
    const vals = chunk
      .map((r) => '(' + cols.map((c) => esc(t, c, r[c])).join(',') + ')')
      .join(',\n');
    out += `INSERT INTO ${t} (${colList}) VALUES\n${vals};\n`;
  }
  console.error(`${t}: ${tableRows.length}`);
}
out += "SELECT setval('audit_log_id_seq', COALESCE((SELECT MAX(id) FROM audit_log), 1));\n";
out += "SET session_replication_role = 'origin';\nCOMMIT;\n";
fs.writeFileSync(output, out);
console.log(`wrote ${output} (${fs.statSync(output).size} bytes)`);
