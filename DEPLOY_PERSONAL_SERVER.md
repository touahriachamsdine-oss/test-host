# Al Mulhim - Local / Personal-Server Hosting Guide (step by step)

This package runs **everything on one computer/server, offline after setup**:
- the website (Next.js, Node.js)
- a local PostgreSQL database (already filled with the migrated website data)
- a local AI model (Qwen via Ollama) for the per-project chat

No cloud AI key is needed. No Groq/external AI is used.

---

## Quick answers

- **Will hosting it locally put all the data in automatically?**  
  **Yes, if you follow the Docker path below on a fresh install.** On the first start, PostgreSQL automatically loads `db/schema.sql` and `db/seed.sql` (all migrated catalogue data: 12,664 startups, 25,320 translations, users/teams, etc.). You do not import anything manually.  
  *Important:* this automatic load happens only the **first time** the database is created (empty database volume). If you start it again later, your existing local data is kept. If you delete the database volume, the next start will load the data again from `db/seed.sql`.
- **Is this “one click” for someone who never used a PC?**  
  Honestly: **not fully one-click**. The Docker path is the simplest and is mostly copy/paste, but it still requires installing Docker Desktop, editing one settings file, and running a few commands. The guide below is written as a detailed checklist for a non-technical operator. If possible, have an IT person do the first install once; after that, daily use is just opening the web address.

---

## What you need

- A Windows 10/11 PC or server (8 GB RAM recommended; 4 GB minimum). 15 GB free disk.
- Internet connection for the **first setup only** (to download Docker images + the ~2 GB AI model). After that it can run offline. (For a fully offline server, see “Air-gapped / no internet”.)
- The package folder/zip extracted to a simple location, for example: `C:\AlMulhim`  
  (avoid putting it inside a very deep path.)
- About 30-60 minutes for the first install (most of it is downloading).

What the package contains:
- `db/schema.sql` + `db/seed.sql` = the database structure + **all migrated data** (auto-loaded on first Docker start)
- `docker-compose.yml` + `Dockerfile` = runs the site + database + AI
- `.env.docker.example` = the settings file you will copy and fill in
- `DEPLOY_PERSONAL_SERVER.md` = this guide

> WARNING: `db/seed.sql` contains migrated account password hashes / personal data. Keep the package private and transfer it encrypted (password-protected zip/drive). Do not upload it publicly.

---

## Part A - Recommended (Docker). Automatic data load

### Step 1 - Install Docker Desktop (one time)
1. Open a browser and go to: https://www.docker.com/products/docker-desktop/
2. Download **Docker Desktop for Windows** and run the installer.
3. If it asks to enable **WSL 2**, allow it (click OK/Yes). If Windows asks to restart, restart the computer.
4. Start **Docker Desktop** from the Start menu.
5. Wait until Docker Desktop says it is **running** (the whale icon in the bottom-right tray stops animating). This can take a minute on first start.

If Docker Desktop says virtualization/WSL is disabled, an IT person must enable “Virtualization” in BIOS and/or install WSL 2 (`wsl --install` in PowerShell as Administrator), then restart.

### Step 2 - Put the package in a simple folder
1. If you have the zip, right-click it -> **Extract All...** -> extract to `C:\AlMulhim` (or another simple folder).
2. Confirm you can see `docker-compose.yml` and `.env.docker.example` inside that folder.

### Step 3 - Create your settings file (.env)
1. Open the folder `C:\AlMulhim` in File Explorer.
2. Find the file `.env.docker.example`.
3. Copy it and rename the copy to `.env` (just `.env`, no `.txt`).  
   - Easiest way: right-click `.env.docker.example` -> Copy -> Paste -> rename the pasted file to `.env`.
   - If Windows hides file extensions: in File Explorer click **View** -> **Show** -> **File name extensions**, then rename.
4. Open `.env` with Notepad (right-click -> Open with -> Notepad).

### Step 4 - Fill in the secrets in .env
In Notepad, replace the placeholder values. You can generate strong random values.

**Option 1 (easy, copy/paste commands):**
1. Press the Windows key, type `PowerShell`, open **Windows PowerShell**.
2. Run these commands one by one and copy each result into the matching line in `.env`:

```powershell
# generate AUTH_SECRET (paste into AUTH_SECRET=...)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# generate AI_API_KEY (paste into AI_API_KEY=...)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

3. Set a strong database password yourself for `POSTGRES_PASSWORD=` (long random text).
4. Set `AUTH_URL=` to the address people will use:
   - only on this same PC: `AUTH_URL=http://localhost:3000`
   - other PCs on the same network: `AUTH_URL=http://YOUR-SERVER-IP:3000` (example `http://192.168.1.50:3000`)
   - real domain with HTTPS (recommended for real use): `AUTH_URL=https://your-domain`

**Important rules:**
- Do NOT keep `change-me` / `replace-with` values.
- `DATABASE_URL` must use the same password as `POSTGRES_PASSWORD`.
- Save the `.env` file (Ctrl+S) and close Notepad.

### Step 5 - Start the system (this loads the data automatically)
1. Open **Windows PowerShell**.
2. Go to the package folder:
```powershell
cd C:\AlMulhim
```
3. Start everything:
```powershell
docker compose up -d --build
```

What happens now (automatic):
- Docker downloads the needed images (first time only).
- PostgreSQL starts and **automatically loads `db/schema.sql` + `db/seed.sql`** (all website data). No manual import.
- Ollama starts and downloads the AI model `qwen2.5:3b` (~2 GB, first time only).
- The web app starts.

This can take several minutes the first time. Wait until the command finishes.

### Step 6 - Wait for the AI model download (first time)
In the same PowerShell window, run:
```powershell
docker compose logs -f ollama-pull
```
Wait until it finishes pulling the model (no more progress / it exits). Press `Ctrl+C` to stop watching logs.

(You can use the website while the model downloads; the project chat will become available after the model is ready.)

### Step 7 - Open the site
Open a browser and go to:
- http://localhost:3000

You should see the Al Mulhim site with the catalogue data already there.

To check from PowerShell:
```powershell
curl http://localhost:3000/api/ai/chat
```
Expected answer includes: `"ok":true` and `"provider":"ollama"` and `"model":"qwen2.5:3b"`.

A real project page to test: http://localhost:3000/en/startup/01-ai (the chat panel should answer questions about that project).

### Step 8 - Daily use (after install)
- Start (if stopped): open PowerShell in `C:\AlMulhim` and run `docker compose start`
- Stop: `docker compose stop`
- Full restart: `docker compose down` then `docker compose up -d` (this keeps data)
- View status: `docker compose ps`

**Do NOT run** `docker compose down -v` unless you intentionally want to wipe the database (the `-v` deletes the data volume). A normal `down` / `stop` keeps all data.

---

## Part B - Native install (no Docker, manual)

Use this only if Docker cannot be used. This requires more technical steps (installing PostgreSQL/Node/Ollama and running commands). The data load is still simple (one `psql` command per file) but not fully automatic.

1. Install PostgreSQL 15+ (https://www.postgresql.org/download/), Node.js 20+ LTS (https://nodejs.org/), Ollama (https://ollama.com/download).
2. Pull the AI model:
   ```powershell
   ollama pull qwen2.5:3b
   ```
3. Create DB and load data (adjust passwords/paths):
   ```powershell
   $env:PGPASSWORD = '<postgres-superuser-password>'
   $psql = "C:\Program Files\PostgreSQL\15\bin\psql.exe"
   & $psql -U postgres -h localhost -c "CREATE ROLE almulhim LOGIN PASSWORD '<strong-password>';"
   & $psql -U postgres -h localhost -c "CREATE DATABASE almulhim OWNER almulhim;"
   & $psql -U postgres -h localhost -d almulhim -v ON_ERROR_STOP=1 -f db\schema.sql
   & $psql -U postgres -h localhost -d almulhim -v ON_ERROR_STOP=1 -f db\seed.sql
   ```
4. Configure and run the app:
   ```powershell
   Copy-Item .env.docker.example .env.local
   # edit .env.local: set DATABASE_URL (localhost), OLLAMA_BASE_URL=http://127.0.0.1:11434, OLLAMA_MODEL=qwen2.5:3b, AUTH_SECRET, AI_API_KEY
   npm ci
   npm run build
   npm start
   ```
The site will be at http://localhost:3000.

---

## Air-gapped / no internet on the server

The first Docker setup needs internet (images + model). For a server with no internet:
1. On an internet-connected machine: install Ollama and run `ollama pull qwen2.5:3b`. Copy `%USERPROFILE%\.ollama\models` to the server.
2. Transfer Docker images (`docker save` / `docker load`) or install Docker images on-site.
3. Mount/copy the model folder into the Ollama volume used by compose.
This requires an IT person.

---

## Make it reachable from other PCs (same network)

1. Find the server IP (PowerShell: `ipconfig` -> IPv4 Address, e.g. 192.168.1.50).
2. In `.env` set `AUTH_URL=http://192.168.1.50:3000` (use the real IP) and restart: `docker compose up -d`.
3. Allow port 3000 in Windows Firewall (Inbound rule -> TCP port 3000 -> Allow). Keep 5432 and 11434 NOT exposed (they are already bound to 127.0.0.1).
4. Other PCs open: `http://192.168.1.50:3000`.

For real/production use, put HTTPS in front (Caddy/nginx/IIS reverse proxy), then set `AUTH_URL=https://...` and `AUTH_USE_SECURE_COOKIES=true`.

---

## Security checklist (do before real use)

- [ ] Replaced all `change-me` / `replace-with` values in `.env`.
- [ ] `AUTH_SECRET` and `AI_API_KEY` are long random values.
- [ ] Postgres (5432) and Ollama (11434) are NOT exposed to the public (defaults keep them on 127.0.0.1).
- [ ] Only port 3000 (or your HTTPS proxy) is reachable.
- [ ] Using HTTPS for real users (`AUTH_USE_SECURE_COOKIES=true`, correct `AUTH_URL`).
- [ ] The package/`.env`/DB dump stored encrypted; copies deleted after handoff.
- [ ] A backup is scheduled (`scripts/backup-db.ps1`).

---

## Verification (how to confirm it works)

```powershell
curl http://localhost:3000/en                  # site loads
curl http://localhost:3000/en/browse           # catalogue loads (data is there)
curl http://localhost:3000/api/ai/chat         # {"ok":true,"provider":"ollama","model":"qwen2.5:3b"}
```

Chat end-to-end test:
```powershell
curl -X POST http://localhost:3000/api/ai/chat -H "Content-Type: application/json" -H "Origin: http://localhost:3000" -d "{\"startupId\":\"01-ai\",\"locale\":\"en\",\"messages\":[{\"role\":\"user\",\"content\":\"What is this project?\"}]}"
```
Expected: HTTP 200 and a real answer about that project.

You can also open http://localhost:3000/en/startup/01-ai and use the chat panel.

## What "working" means (evidence for this package)
This exact build was verified before handoff: TypeScript check clean, 18 test files / 104 tests passed, production build succeeded, the local DB contains the migrated data (12,664 startups / 25,320 translations), and the per-project chat returned HTTP 200 in English and Arabic grounded to the project record. So if something fails on the server, it is almost always installation/environment (Docker not running, model not pulled, .env not set, DB not loaded), not missing code/data.

---

## If something shows an "error" (troubleshooting)

Ask for the **exact error text / screenshot** and which step failed. Common causes:

| What you see | Why | What to do |
| --- | --- | --- |
| Chat says "AI unavailable" but the site works | Ollama/model not ready | Wait for model download (`docker compose logs -f ollama-pull`), or run `ollama pull qwen2.5:3b`. Check `curl http://localhost:3000/api/ai/chat` shows ok:true. |
| `docker` is not recognized | Docker Desktop not installed / not running | Install/start Docker Desktop (Step 1). |
| `docker compose up` fails pulling images | No internet / blocked network | Need internet for first setup, or use the air-gapped method. |
| Site opens but no projects / empty catalogue | DB did not load (wrong env, or volume reused badly) | Check `.env` `DATABASE_URL`. Confirm first boot used a fresh volume. To reload from scratch: `docker compose down -v` then `docker compose up -d --build` (WARNING: wipes DB data). |
| Can't log in / auth errors | `AUTH_SECRET`/`AUTH_URL` wrong | Set a real `AUTH_SECRET`, set `AUTH_URL` to the exact site URL. Use secure cookies only with HTTPS. |
| Page says it can't reach DB | Postgres not ready / wrong password | `docker compose ps` to confirm db is healthy; make sure `POSTGRES_PASSWORD` matches `DATABASE_URL`. |
| Port already in use | Another app uses 3000/5432/11434 | Change the port in `.env` (e.g. `PORT=3001`) and restart. |
| Works on server but not from other PCs | Firewall / wrong URL | Open port 3000 in firewall; use the server IP; set `AUTH_URL` to that IP/URL. |

If a report is vague ("bad / full of errors") with no screenshot or exact message, run the Verification checks above first - they show whether it's a real defect or just setup.
