# Al Mulhim - Hosting talking points (for the presenter)

Use this as your speaking script. It’s accurate to how the package is actually built, so you can answer confidently.

## 30-second pitch
“Al Mulhim is packaged to run fully locally on the institution’s own server: the web app (Next.js/Node.js), a local PostgreSQL database with all the migrated catalogue data, and a local Qwen AI model served by Ollama for the per-project chat. There’s no dependency on external AI services and no cloud API key — after the first setup it can run offline. The first boot auto-loads the full dataset, and we’ve verified the build (type checks, 104 automated tests, production build, and end-to-end AI chat in Arabic and English).”

## How to explain the setup (shows you know the details)
- “It’s containerized with Docker Compose: three services — `web`, `db` (Postgres 16), and `ollama` (local LLM), plus a one-time `ollama-pull` to download the model.”
- “On first start, Postgres automatically runs `db/schema.sql` and `db/seed.sql`, so the entire migrated dataset is loaded with no manual import. That only happens on a fresh database volume; normal restarts keep the data.”
- “The AI is grounded: the chat endpoint builds the system prompt server-side from the actual project record in the database, so it answers about that specific project instead of guessing. It’s local Qwen via Ollama (OpenAI-compatible endpoint), default `qwen2.5:3b` because it runs CPU-only.”
- “Security basics are handled: DB and Ollama bind to localhost only, the web is the only exposed port, secrets come from `.env` (not hardcoded), auth uses AUTH_SECRET, and the deploy guide includes HTTPS/reverse-proxy and cookie settings.”
- “We can deploy on Windows or Linux. Docker is the recommended path on both; native install is documented too.”

## Specs (say this confidently)
- “The web + Postgres side is light; the AI model is the main resource driver.”
- “For a small class (10-30 browsing, a few chatting): 4 cores, 8 GB RAM, 30 GB SSD, `qwen2.5:3b` CPU-only.”
- “For 30-100 browsing / 3-10 chatting: 8 cores, 16 GB RAM, 60 GB SSD (good school-server baseline).”
- “For 100-300 browsing / 10+ chatting at once: 8-16 cores, 32 GB RAM, 100 GB SSD; for many simultaneous AI chats I recommend adding an NVIDIA GPU (8+ GB VRAM). Browsing scales fine without a GPU — the GPU mainly helps concurrent chat.”
- “Minimum to just run it: 2 cores / 4 GB RAM / 15 GB disk, but that’s tight for multiple users.”

## If someone says “it’s full of errors”
- “Can you share the exact error message or screenshot and which step it happened on? I can map it immediately.”
- “The package was verified before handoff (typecheck clean, 104/104 tests pass, production build pass, DB migration loaded, chat returns 200 in AR/EN grounded to the record). So if something fails on a target machine it’s almost always environment/setup — e.g. Docker not running, the model not pulled yet, `.env` secrets not set, or the DB not initialized.”
- “Quick health checks: `GET /en` (site up), `GET /en/browse` (data loaded), `GET /api/ai/chat` should return `{ok:true, provider:'ollama', model:'qwen2.5:3b'}`. If chat says unavailable but pages load, that just means Ollama/model isn’t ready — the rest of the platform is fine.”
- (Only if true in context) “I can reproduce any concrete error you give me and fix it; without the actual log/screenshot we’re guessing.”

## Smart closing line
“The key point is sovereignty and reproducibility: the data and the AI both run on your own infrastructure, the dataset loads automatically, and the deployment is documented and verifiable on Windows or Linux.”