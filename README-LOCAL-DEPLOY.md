# Al Mulhim - local hosting (quick start)

**Full step-by-step guide (Windows + Linux, written for a non-technical person): [DEPLOY_PERSONAL_SERVER.md](./DEPLOY_PERSONAL_SERVER.md)**  
It includes: automatic data load, verification, troubleshooting, and **server specs for multiple students**.

### Windows or Linux?
**Both.** Docker path works on Windows 10/11 (Docker Desktop) and Linux (Docker Engine + Compose). See the full guide.

### Will the data be there automatically?
**Yes (Docker path).** On the first start, the database auto-loads `db/schema.sql` + `db/seed.sql` (all migrated data). No manual import. (Only on a fresh/empty database volume.)

### Simplest path (Docker) - summary
1. Install Docker (Desktop on Windows / Engine on Linux) and make sure it is running.
2. Copy `.env.docker.example` to `.env` and set `POSTGRES_PASSWORD`, `AUTH_SECRET`, `AI_API_KEY`, `AUTH_URL`.
3. In a terminal, inside this folder:
   ```bash
   docker compose up -d --build
   docker compose logs -f ollama-pull   # wait for the ~2GB model download (first time)
   ```
4. Open http://localhost:3000  (AI health: http://localhost:3000/api/ai/chat should show `"ok":true`)

No Docker? Use **Path B (native, Windows & Linux)** in [DEPLOY_PERSONAL_SERVER.md](./DEPLOY_PERSONAL_SERVER.md).

> The package contains `db/seed.sql` / `db/local-data.json` (account password hashes / migrated data). Transfer encrypted.
