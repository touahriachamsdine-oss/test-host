# Al Mulhim - local deployment quick start

Full instructions: **[DEPLOY_PERSONAL_SERVER.md](./DEPLOY_PERSONAL_SERVER.md)** (includes verification steps + troubleshooting).

Fastest path (Docker):

```powershell
Copy-Item .env.docker.example .env      # then set POSTGRES_PASSWORD, AUTH_SECRET, AI_API_KEY, AUTH_URL
docker compose up -d --build            # first boot loads db/schema.sql + db/seed.sql and pulls qwen2.5:3b
docker compose logs -f ollama-pull       # wait for the model download to finish (first boot)
# open http://localhost:3000
curl http://localhost:3000/api/ai/chat   # expect {"ok":true,"provider":"ollama",...}
```

No Docker? Use Path B in [DEPLOY_PERSONAL_SERVER.md](./DEPLOY_PERSONAL_SERVER.md) (native PostgreSQL + Node + Ollama).

Rebuild this handoff package:
`powershell -ExecutionPolicy Bypass -File scripts\package-for-gov.ps1 [-BundleOllamaModels]`

> The package contains `db/seed.sql` / `db/local-data.json` (account password hashes / migrated data). Transfer encrypted.
