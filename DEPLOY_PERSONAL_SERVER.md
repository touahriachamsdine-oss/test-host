# Al Mulhim - Local / Personal-Server Hosting Guide (Windows + Linux)

This package runs **everything on one computer/server, offline after setup**:
- the website (Next.js, Node.js)
- a local PostgreSQL database (already filled with the migrated website data)
- a local AI model (Qwen via Ollama) for the per-project chat

No cloud AI key is needed. No Groq/external AI is used. The same package works on **Windows or Linux** (Docker path recommended on both).

---

## Quick answers

- **Windows or Linux?** Both. The recommended Docker deployment works on Windows 10/11 (Docker Desktop) and Linux (Docker Engine + Compose plugin). A native (no-Docker) path is documented for both.
- **Will hosting it locally put all the data in automatically?**  
  **Yes, if you follow the Docker path on a fresh install.** On the first start, PostgreSQL automatically loads `db/schema.sql` and `db/seed.sql` (all migrated catalogue data: 12,664 startups, 25,320 translations, users/teams, etc.). You do not import anything manually.  
  *Important:* this automatic load happens only the **first time** the database is created (empty database volume). If you start it again later, your existing local data is kept. If you delete the database volume, the next start will load the data again from `db/seed.sql`.
- **Is this “one click” for someone who never used a PC?**  
  Honestly: **not fully one-click**. The Docker path is the simplest and is mostly copy/paste, but it still requires installing Docker, editing one settings file (`.env`), and running a few commands. The guide below is a detailed checklist. Best approach: an IT person does the first install once (30–60 min, mostly downloads); after that daily use is just starting the service and opening the web address.

---

## What you need

- A Windows 10/11 PC/server or a Linux server (Ubuntu 22.04+ / Debian 12+ recommended).
- Internet for the **first setup only** (to download Docker images + the ~2 GB AI model). After that it runs offline. (For a fully offline server, see “Air-gapped / no internet”.)
- The package extracted to a simple location, e.g. `C:\AlMulhim` (Windows) or `/opt/almulhim` (Linux).
- About 30-60 minutes for the first install (most of it is downloading).

What the package contains:
- `db/schema.sql` + `db/seed.sql` = the database structure + **all migrated data** (auto-loaded on first Docker start)
- `docker-compose.yml` + `Dockerfile` = runs the site + database + AI
- `.env.docker.example` = the settings file you will copy and fill in

> WARNING: `db/seed.sql` contains migrated account password hashes / personal data. Keep the package private and transfer it encrypted (password-protected zip/drive). Do not upload it publicly.

---

## Server specs (for multiple students)

The catalogue (web + Postgres) is light. The **AI chat (Ollama/Qwen)** is the main resource consumer. Pick the model/size based on how many students will use chat at the same time.

| Use case | Concurrent users (browsing / using chat) | CPU | RAM | Disk (SSD) | AI model | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Demo / small class | 10-30 browsing, 1-3 chatting at once | 4 cores | 8 GB | 30 GB free | `qwen2.5:3b` (default) | CPU-only OK. Chat replies may take a few seconds; requests queue. |
| Medium (class/lab) | 30-100 browsing, 3-10 chatting at once | 8 cores | 16 GB | 60 GB free | `qwen2.5:3b` (or `7b` if comfortable) | Good default for a school server. 7b is better quality but needs more RAM/CPU. |
| Large (many students) | 100-300 browsing, 10+ chatting at once | 8-16 cores | 32 GB | 100 GB free | `qwen2.5:3b` / `7b` | Browsing scales fine. For many simultaneous AI chats, a **GPU** (NVIDIA, 8+ GB VRAM) is strongly recommended; otherwise chat will queue on CPU. |
| Heavy AI concurrency | many simultaneous chats | 8+ cores | 32+ GB | 100 GB+ | `qwen2.5:7b/14b` + GPU | Put a GPU on the server for smooth concurrent AI. |

Notes:
- **Minimum to run at all:** 2 cores, 4 GB RAM, 15 GB disk, `qwen2.5:3b` (works, but tight/slow for multiple users).
- Browsing the catalogue without chat is very cheap (even 2 cores / 4 GB is fine for dozens of readers).
- The model file is ~2 GB (3b) / ~4.7 GB (7b) / ~9 GB (14b) and is downloaded once.
- If the server has no GPU, keep `qwen2.5:3b` for the best CPU experience.

---

## Part A - Recommended (Docker). Automatic data load

### A1. Install Docker (one time)

#### Windows (Docker Desktop)
1. Download Docker Desktop: https://www.docker.com/products/docker-desktop/
2. Run the installer. If asked to enable **WSL 2**, allow it. Restart if prompted.
3. Start **Docker Desktop** and wait until it shows **Running** (whale icon in the system tray stops animating).
4. If it says virtualization/WSL is disabled: an IT person must enable Virtualization in BIOS and/or run `wsl --install` (PowerShell as Administrator), then restart.

#### Linux (Docker Engine + Compose plugin) — Ubuntu/Debian example
Run as a user with sudo:
```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo $VERSION_CODENAME) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
sudo usermod -aG docker $USER   # then log out/in so you can run docker without sudo
```
(For Debian, replace `ubuntu` with `debian` in the URL. For other distros see https://docs.docker.com/engine/install/.)

Verify: `docker --version` and `docker compose version`.

### A2. Put the package in a simple folder
- Windows: extract the zip to `C:\AlMulhim` (confirm you see `docker-compose.yml` and `.env.docker.example`).
- Linux: extract to `/opt/almulhim` (e.g. `sudo mkdir -p /opt/almulhim && sudo unzip almulhim-gov-package.zip -d /opt/almulhim`), then `cd /opt/almulhim`.

### A3. Create your settings file (.env)
Copy the template to `.env` (the real config file):

- Windows (PowerShell):
  ```powershell
  cd C:\AlMulhim
  Copy-Item .env.docker.example .env
  notepad .env
  ```
- Linux:
  ```bash
  cd /opt/almulhim
  cp .env.docker.example .env
  nano .env   # or vim .env
  ```

### A4. Fill in the secrets in .env
Replace the placeholder values (never keep `change-me` / `replace-with`).

Generate strong random values:
- Windows (PowerShell):
  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"  # -> AUTH_SECRET
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"     # -> AI_API_KEY
  ```
- Linux:
  ```bash
  openssl rand -base64 32   # -> AUTH_SECRET
  openssl rand -hex 32      # -> AI_API_KEY
  ```

Set these in `.env`:
- `POSTGRES_PASSWORD=` a long random password (and make sure `DATABASE_URL` uses the same password)
- `AUTH_SECRET=` (generated value)
- `AI_API_KEY=` (generated value)
- `AUTH_URL=` the address users will open:
  - only on this same machine: `http://localhost:3000`
  - other PCs on the same network: `http://YOUR-SERVER-IP:3000` (e.g. `http://192.168.1.50:3000`)
  - real domain with HTTPS (recommended): `https://your-domain.example`

Save the file.

### A5. Start the system (this loads the data automatically)
From the package folder:
```bash
docker compose up -d --build
```
(same command on Windows PowerShell and Linux)

What happens now (automatic):
- Docker downloads the needed images (first time only).
- PostgreSQL starts and **automatically loads `db/schema.sql` + `db/seed.sql`** (all website data). No manual import.
- Ollama starts and downloads the AI model `qwen2.5:3b` (~2 GB, first time only).
- The web app starts.

This can take several minutes the first time.

### A6. Wait for the AI model download (first time)
```bash
docker compose logs -f ollama-pull
```
Wait until the pull finishes, then press `Ctrl+C` to stop watching. (The website works while the model downloads; the project chat becomes ready once the model is pulled.)

### A7. Open the site
- http://localhost:3000

Health check:
```bash
curl http://localhost:3000/api/ai/chat
```
Expected: includes `"ok":true`, `"provider":"ollama"`, `"model":"qwen2.5:3b"`.

Test a real project page: http://localhost:3000/en/startup/01-ai (the chat panel should answer about that project).

### A8. Daily use / operations
```bash
docker compose start          # start (after stop)
docker compose stop           # stop
docker compose up -d          # start/recreate (keeps data)
docker compose down           # stop and remove containers (keeps data)
docker compose ps             # status
docker compose logs -f web    # app logs
```

**Do NOT run** `docker compose down -v` unless you intentionally want to wipe the database (the `-v` deletes the data volume). A normal `down` / `stop` keeps all data.

Make it start on boot: Docker Desktop (Windows) can "Start Docker Desktop when you sign in"; on Linux `systemctl enable docker` makes Docker start on boot and the compose services use `restart: unless-stopped` (so they come back up).

---

## Part B - Native install (no Docker)

Use this only if Docker cannot be used. Data load is one command per SQL file (not fully automatic like Docker first-boot).

### B1. Windows (native)
1. Install **PostgreSQL 15+** (https://www.postgresql.org/download/), **Node.js 20+ LTS** (https://nodejs.org/), **Ollama** (https://ollama.com/download).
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
4. Configure and run:
   ```powershell
   Copy-Item .env.docker.example .env.local
   # edit .env.local: DATABASE_URL=postgresql://almulhim:<password>@localhost:5432/almulhim?schema=public
   #   OLLAMA_BASE_URL=http://127.0.0.1:11434  OLLAMA_MODEL=qwen2.5:3b  AUTH_SECRET=...  AI_API_KEY=...
   npm ci
   npm run build
   npm start    # http://localhost:3000
   ```

### B2. Linux (native, Ubuntu/Debian example)
1. Install dependencies:
   ```bash
   sudo apt-get update
   sudo apt-get install -y postgresql postgresql-contrib curl ca-certificates
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs
   curl -fsSL https://ollama.com/install.sh | sh
   sudo systemctl enable --now ollama
   ollama pull qwen2.5:3b
   ```
2. Create DB and load data:
   ```bash
   sudo -u postgres psql -c "CREATE ROLE almulhim LOGIN PASSWORD '<strong-password>';"
   sudo -u postgres psql -c "CREATE DATABASE almulhim OWNER almulhim;"
   sudo -u postgres psql -d almulhim -v ON_ERROR_STOP=1 -f db/schema.sql
   sudo -u postgres psql -d almulhim -v ON_ERROR_STOP=1 -f db/seed.sql
   ```
3. Configure and run:
   ```bash
   cp .env.docker.example .env.local
   # edit .env.local: DATABASE_URL=postgresql://almulhim:<password>@localhost:5432/almulhim?schema=public
   #   OLLAMA_BASE_URL=http://127.0.0.1:11434  OLLAMA_MODEL=qwen2.5:3b  AUTH_SECRET=...  AI_API_KEY=...
   npm ci
   npm run build
   npm start    # http://localhost:3000
   ```
4. (Optional) run as a systemd service so it survives reboot — create `/etc/systemd/system/almulhim.service` pointing to `npm start` in `/opt/almulhim`, then `sudo systemctl enable --now almulhim`.

Alternative data-load path: `node scripts/import-local-data.mjs db/local-data.json` with `DATABASE_URL` set.

---

## Air-gapped / no internet on the server

The first Docker setup needs internet (images + model). For a server with no internet:
1. On an internet-connected machine: install Ollama and run `ollama pull qwen2.5:3b`. Copy the model store (`%USERPROFILE%\.ollama\models` on Windows, or `/usr/share/ollama/.ollama/models` / `~/.ollama/models` on Linux) to the server.
2. Transfer Docker images (`docker save` / `docker load`) or install images on-site.
3. Mount/copy the model folder into the Ollama volume used by compose.
This requires an IT person.

---

## Make it reachable from other PCs (same network)

1. Find the server IP:
   - Windows: `ipconfig` -> IPv4 Address (e.g. `192.168.1.50`)
   - Linux: `ip a` or `hostname -I`
2. Set `AUTH_URL=http://<SERVER-IP>:3000` in `.env` and restart (`docker compose up -d`).
3. Allow port 3000 in the firewall (keep 5432 and 11434 private — they are already bound to 127.0.0.1):
   - Windows (PowerShell as Admin): `New-NetFirewallRule -DisplayName "AlMulhim Web" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow`
   - Linux (ufw): `sudo ufw allow 3000/tcp` (and do NOT allow 5432/11434)
4. Other PCs open: `http://<SERVER-IP>:3000`.

For real/production use, put HTTPS in front (Caddy/nginx/IIS reverse proxy), then set `AUTH_URL=https://...` and `AUTH_USE_SECURE_COOKIES=true`.

---

## Security checklist (do before real use)

- [ ] Replaced all `change-me` / `replace-with` values in `.env`.
- [ ] `AUTH_SECRET` and `AI_API_KEY` are long random values.
- [ ] Postgres (5432) and Ollama (11434) are NOT exposed to the public (defaults keep them on 127.0.0.1).
- [ ] Only port 3000 (or your HTTPS proxy) is reachable.
- [ ] Using HTTPS for real users (`AUTH_USE_SECURE_COOKIES=true`, correct `AUTH_URL`).
- [ ] The package/`.env`/DB dump stored encrypted; copies deleted after handoff.
- [ ] A backup is scheduled (`scripts/backup-db.ps1` for Windows; or `pg_dump` via cron on Linux).

---

## Verification (how to confirm it works)

```bash
curl http://localhost:3000/en                  # site loads
curl http://localhost:3000/en/browse           # catalogue loads (data is there)
curl http://localhost:3000/api/ai/chat         # {"ok":true,"provider":"ollama","model":"qwen2.5:3b"}
```

Chat end-to-end test:
```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" -H "Origin: http://localhost:3000" \
  -d '{"startupId":"01-ai","locale":"en","messages":[{"role":"user","content":"What is this project?"}]}'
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
| `docker` is not recognized | Docker not installed / not running | Install/start Docker (Step A1). |
| `docker compose up` fails pulling images | No internet / blocked network | Need internet for first setup, or use the air-gapped method. |
| Site opens but no projects / empty catalogue | DB did not load (wrong env, or volume reused badly) | Check `.env` `DATABASE_URL`. Confirm first boot used a fresh volume. To reload from scratch: `docker compose down -v` then `docker compose up -d --build` (WARNING: wipes DB data). |
| Can't log in / auth errors | `AUTH_SECRET`/`AUTH_URL` wrong | Set a real `AUTH_SECRET`, set `AUTH_URL` to the exact site URL. Use secure cookies only with HTTPS. |
| Page says it can't reach DB | Postgres not ready / wrong password | `docker compose ps` to confirm db is healthy; make sure `POSTGRES_PASSWORD` matches `DATABASE_URL`. |
| Port already in use | Another app uses 3000/5432/11434 | Change the port in `.env` (e.g. `PORT=3001`) and restart. |
| Works on server but not from other PCs | Firewall / wrong URL | Open port 3000 in firewall; use the server IP; set `AUTH_URL` to that IP/URL. |

If a report is vague ("bad / full of errors") with no screenshot or exact message, run the Verification checks above first - they show whether it's a real defect or just setup.
