# Al Mulhim — Local / Personal-Server Deployment

Everything in this package runs **on one machine, offline after setup**: the Next.js web
app (Node.js), a local PostgreSQL database pre-loaded with all catalogue data, and a
local Qwen AI model served by Ollama. No cloud services are contacted at runtime.

```
┌────────────────────────────── one server ──────────────────────────────┐
│  Browser ──► web (Next.js, :3000)                                      │
│                 ├──► PostgreSQL (:5432, localhost only) — all data     │
│                 └──► Ollama (:11434, localhost only) — Qwen model      │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 0. What's in the package

| Path | Purpose |
| --- | --- |
| `db/schema.sql` | Full database schema (12 tables) — created automatically on first boot |
| `db/seed.sql` | **All live website data** (12,664 startups, 25,320 translations, users, teams, …) |
| `db/local-data.json` | Same data as JSON — used by the import script (alternative load path) |
| `scripts/import-local-data.mjs` | Loads `local-data.json` into a running Postgres |
| `scripts/export-live-data.mjs` | Re-exports the source DB (for future refreshes) |
| `docker-compose.yml` + `Dockerfile` | One-command Docker deployment |
| `.env.docker.example` | Environment template — copy to `.env` |
| `scripts/package-for-gov.ps1` | Rebuilds this zip from the source repo |

> ⚠️ `db/seed.sql` and `db/local-data.json` contain **real account rows (bcrypt
> password hashes)**. Store the package encrypted and never publish it.

---

## 1. Choose a deployment path

- **Path A — Docker Compose** (recommended; needs Docker Desktop and internet for the
  first `docker compose up`).
- **Path B — Native Windows/Linux** (no Docker; uses the PostgreSQL + Node + Ollama
  installers directly — matches how this was validated on the dev machine).

---

## 2. Path A — Docker Compose

1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2. Copy the template and set secrets:
   ```powershell
   Copy-Item .env.docker.example .env
   # Edit .env:
   #   POSTGRES_PASSWORD  → long random password
   #   AUTH_SECRET        → node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   #   AI_API_KEY         → node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   #   AUTH_URL           → http://<server-ip>:3000  (or the real https URL)
   ```
3. Start everything:
   ```powershell
   docker compose up -d --build
   ```
   First boot: Postgres auto-creates the schema and loads `db/seed.sql`; the
   `ollama-pull` service downloads `qwen2.5:3b` (~2 GB). Watch progress with
   `docker compose logs -f ollama-pull`.
4. Open `http://localhost:3000` — the site is fully populated from the local DB.

Model choice: `qwen2.5:3b` works CPU-only. On a 16 GB+ / GPU machine set
`OLLAMA_MODEL` + `OLLAMA_PULL_MODEL` to `qwen2.5:7b-instruct` or `qwen2.5:14b`.

### Air-gapped servers (no internet at all)

On any internet machine: install Ollama, run `ollama pull qwen2.5:3b`, then copy the
model store `%USERPROFILE%\.ollama\models` to the server (e.g. `D:\ollama\models`) and
point the compose file's ollama volume / `OLLAMA_MODELS` at it before `up`. See §5.

---

## 3. Path B — Native install (validated on Windows 10/11)

1. **PostgreSQL 15+** — [installer](https://www.postgresql.org/download/). Remember the
   superuser password.
2. **Node.js 20+ LTS** — [nodejs.org](https://nodejs.org/).
3. **Ollama** — [ollama.com/download](https://ollama.com/download), then:
   ```powershell
   ollama pull qwen2.5:3b
   ```
4. Create the database (PowerShell, adjust paths/passwords):
   ```powershell
   $env:PGPASSWORD = '<postgres-superuser-password>'
   $psql = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
   & $psql -U postgres -h localhost -c "CREATE ROLE almulhim LOGIN PASSWORD '<strong-password>';"
   & $psql -U postgres -h localhost -c "CREATE DATABASE almulhim OWNER almulhim;"
   & $psql -U postgres -h localhost -d almulhim -v ON_ERROR_STOP=1 -f db\schema.sql
   & $psql -U postgres -h localhost -d almulhim -v ON_ERROR_STOP=1 -f db\seed.sql
   ```
5. Configure and run the app:
   ```powershell
   Copy-Item .env.docker.example .env.local
   # Edit .env.local for native mode:
   #   DATABASE_URL=postgresql://almulhim:<password>@localhost:5432/almulhim?schema=public
   #   OLLAMA_BASE_URL=http://127.0.0.1:11434
   #   OLLAMA_MODEL=qwen2.5:3b
   #   AUTH_SECRET / AI_API_KEY → fresh random values
   npm ci
   npm run build
   npm start          # serves on PORT (default 3000)
   ```
   (Alternative load path if `seed.sql` was not shipped: `node scripts/import-local-data.mjs db/local-data.json` with `DATABASE_URL` set.)

---

## 4. The AI chat feature

Every startup page now includes a **project chat panel** next to the existing
"copy prompt" block. It answers questions strictly from that project's record
(name, country, domain, technology, history, team, product issues, difficulty…)
and replies in the visitor's language (Arabic/French/English).

- Endpoint: `POST /api/ai/chat` with `{ startupId, locale, messages }`.
- The system prompt is built **server-side** from the database record; clients cannot
  override it. Without `startupId` the endpoint requires a staff login or `AI_API_KEY`.
- `AI_CHAT_REQUIRE_AUTH=false` (default): the per-project chat is public but grounded.
  Set `true` to require a signed-in staff account for all AI chat.
- Health check: `GET /api/ai/chat` → `{ ok, provider: "ollama", model }`.

---

## 5. Security checklist before handoff

- [ ] Replace **every** `change-me` / `replace-with` value in `.env` (DB password,
      `AUTH_SECRET`, `AI_API_KEY`).
- [ ] Serve over **HTTPS** in front of the app (IIS/Caddy/nginx reverse proxy), then
      set `AUTH_USE_SECURE_COOKIES=true` and `AUTH_URL=https://…`.
- [ ] Keep Postgres (5432) and Ollama (11434) bound to `127.0.0.1` — only :3000 (or the
      reverse proxy) is exposed. The defaults in `.env.docker.example` already do this.
- [ ] Windows Firewall / security policy: allow inbound only on the web port.
- [ ] Store the package (which contains `db/seed.sql` with password hashes) on
      encrypted media; delete local copies after handoff.
- [ ] Rotate `AUTH_SECRET` and DB password if the package was shared beyond the
      receiving team.
- [ ] Backups: `scripts/backup-db.ps1` (pg_dump wrapper) — schedule daily.
- [ ] Updates/re-exports: `SOURCE_DATABASE_URL=… node scripts/export-live-data.mjs` then
      `DATABASE_URL=… node scripts/import-local-data.mjs db/local-data.json`.

---

## 6. Verify the deployment

```powershell
curl http://localhost:3000/api/ai/chat          # {"ok":true,"provider":"ollama",...}
curl http://localhost:3000/en                   # catalogue home, 200
curl http://localhost:3000/en/browse            # browse, 200
# open http://localhost:3000/en/startup/<any-id> → chat panel answers from the record
```

Log in at `/admin/login` with an existing staff account (accounts came over in the
migration; use "forgot password"/DB reset flow if credentials must be re-issued).
