const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '..', '.env.local');
for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (!m) continue;
  let v = m[2].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  process.env[m[1]] = v;
}
const { Client } = require('pg');
(async () => {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  const sql = `
    SELECT s.id, s.name, s.domain, s.short_description, s.technology, s.country,
           s.hq_city, s.year_founded, s.priority, s.difficulty_score,
           t.name AS ar_name, t.short_description AS ar_desc, t.technology AS ar_tech,
           t.hq_city AS ar_city
    FROM startups s
    LEFT JOIN startup_translations t ON t.startup_id = s.id AND t.locale = 'ar'
    WHERE s.status = 'verified'
      AND s.short_description IS NOT NULL
      AND s.hq_city IS NOT NULL
      AND s.year_founded IS NOT NULL
      AND s.priority = 'A'
    ORDER BY (t.name IS NOT NULL) DESC, s.year_founded DESC
    LIMIT 8`;
  const r = await c.query(sql);
  console.log(JSON.stringify(r.rows, null, 1));
  await c.end();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
