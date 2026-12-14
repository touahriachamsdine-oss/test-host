#!/usr/bin/env bash
set -euo pipefail

# Al Mulhim - one-command local/server host (Linux/Docker)
# - Installs Docker + Compose plugin if missing (Ubuntu/Debian/Rocky/RHEL/CentOS/Fedora)
# - Creates .env with generated secrets (if missing)
# - Asks for the domain name to be hosted
# - Starts the full stack (web + PostgreSQL + local AI/Ollama) with ALL data auto-loaded
# - Optionally installs/configures Caddy as HTTPS reverse proxy for the domain

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  SUDO="sudo"
else
  SUDO=""
fi

log()  { printf '\n\033[1;32m[almulhim]\033[0m %s\n' "$*"; }
warn() { printf '\n\033[1;33m[almulhim]\033[0m %s\n' "$*"; }
err()  { printf '\n\033[1;31m[almulhim]\033[0m %s\n' "$*" >&2; }

need_cmd() { command -v "$1" >/dev/null 2>&1; }

rand_b64() {
  if need_cmd openssl; then openssl rand -base64 32
  elif need_cmd python3; then python3 -c "import secrets; print(secrets.token_urlsafe(32))"
  else head -c 32 /dev/urandom | base64 | tr -d '\n'; fi
}
rand_hex() {
  if need_cmd openssl; then openssl rand -hex 32
  elif need_cmd python3; then python3 -c "import secrets; print(secrets.token_hex(32))"
  else head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n'; fi
}
rand_pass() {
  if need_cmd openssl; then openssl rand -base64 24 | tr -d '=+/\n' | cut -c1-24
  else rand_hex | cut -c1-24; fi
}

install_docker() {
  if need_cmd docker && docker compose version >/dev/null 2>&1; then
    log "Docker and Docker Compose are already installed."
    return
  fi
  log "Installing Docker Engine + Compose plugin..."
  if need_cmd apt-get; then
    $SUDO apt-get update
    $SUDO apt-get install -y ca-certificates curl gnupg lsb-release
    $SUDO install -m 0755 -d /etc/apt/keyrings
    . /etc/os-release
    local distro="${ID:-ubuntu}"
    local codename="${VERSION_CODENAME:-}"
    if [ "$distro" = "debian" ]; then
      $SUDO curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
      echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian ${codename} stable" | $SUDO tee /etc/apt/sources.list.d/docker.list >/dev/null
    else
      $SUDO curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
      echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${codename} stable" | $SUDO tee /etc/apt/sources.list.d/docker.list >/dev/null
    fi
    $SUDO apt-get update
    $SUDO apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    $SUDO systemctl enable --now docker
  elif need_cmd dnf || need_cmd yum; then
    local PM="dnf"
    need_cmd dnf || PM="yum"
    $SUDO $PM -y install dnf-plugins-core curl ca-certificates || true
    if [ -f /etc/os-release ]; then . /etc/os-release; fi
    local repo_url="https://download.docker.com/linux/centos/docker-ce.repo"
    if [ "${ID:-}" = "fedora" ]; then
      repo_url="https://download.docker.com/linux/fedora/docker-ce.repo"
    elif [ "${ID:-}" = "rhel" ]; then
      repo_url="https://download.docker.com/linux/rhel/docker-ce.repo"
    fi
    $SUDO $PM config-manager --add-repo "$repo_url" 2>/dev/null || $SUDO $PM config-manager --add-repo=$repo_url
    $SUDO $PM -y install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    $SUDO systemctl enable --now docker
  else
    err "Automatic Docker install supports Ubuntu/Debian (apt) and Rocky/RHEL/CentOS/Fedora (dnf/yum). Install Docker manually: https://docs.docker.com/engine/install/ then re-run."
    exit 1
  fi

  if [ "${EUID:-$(id -u)}" -ne 0 ]; then
    $SUDO usermod -aG docker "$USER" || true
    warn "Added $USER to the docker group. If docker permissions fail, run: newgrp docker  (or log out/in) then re-run this script."
  fi
}

set_env_kv() {
  local file="$1" key="$2" value="$3"
  local tmp
  tmp="$(mktemp)"
  awk -v k="$key" -v v="$value" 'BEGIN{done=0} $0 ~ "^"k"=" {print k"="v; done=1; next} {print} END{if(!done) print k"="v}' "$file" > "$tmp"
  mv "$tmp" "$file"
}

prompt() {
  local var="$1" text="$2" def="${3:-}" val=""
  if [ -n "$def" ]; then
    read -r -p "$text [$def]: " val || true
    val="${val:-$def}"
  else
    read -r -p "$text: " val || true
  fi
  printf -v "$var" '%s' "$val"
}

install_caddy() {
  local domain="$1" use_https="$2"
  if ! need_cmd caddy; then
    log "Installing Caddy..."
    if need_cmd apt-get; then
      $SUDO apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl gnupg
      curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | $SUDO gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
      curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | $SUDO tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
      $SUDO apt-get update
      $SUDO apt-get install -y caddy
    elif need_cmd dnf || need_cmd yum; then
      local PM="dnf"; need_cmd dnf || PM="yum"
      $SUDO $PM install -y 'dnf-command(copr)' 2>/dev/null || true
      $SUDO $PM copr enable -y @caddy/caddy 2>/dev/null || true
      $SUDO $PM install -y caddy || {
        warn "Could not auto-install Caddy via $PM. Install manually: https://caddyserver.com/docs/install#fedora-redhat-centos then proxy $domain -> localhost:3000"
        return
      }
    else
      warn "Could not auto-install Caddy. Install Caddy manually and proxy $domain -> localhost:3000."
      return
    fi
  fi

  local site
  if [ "$use_https" = "true" ]; then
    site="$domain"
  else
    site="http://$domain"
  fi

  log "Writing Caddy config for $site -> localhost:3000"
  $SUDO tee /etc/caddy/Caddyfile >/dev/null <<CADDY
${site} {
    reverse_proxy localhost:3000
    encode zstd gzip
    header {
        X-Content-Type-Options nosniff
        X-Frame-Options SAMEORIGIN
        Referrer-Policy strict-origin-when-cross-origin
    }
}
CADDY

  $SUDO systemctl enable --now caddy
  $SUDO systemctl reload caddy || $SUDO systemctl restart caddy
  log "Caddy configured. Ensure DNS for $domain points to this server and ports 80/443 are open."
}

main() {
  log "Al Mulhim local/server hosting setup (Linux - Rocky/Ubuntu/Debian)"
  echo "This will install/start: web app + local PostgreSQL (auto-loads ALL migrated data) + local AI (Ollama/Qwen)."
  echo "No cloud AI / no Groq key required."

  install_docker

  if ! need_cmd docker; then err "Docker is not installed. Install Docker and re-run."; exit 1; fi
  if ! docker compose version >/dev/null 2>&1; then err "Docker Compose plugin not found. Install docker-compose-plugin and re-run."; exit 1; fi

  if [ ! -f .env.docker.example ]; then
    err ".env.docker.example not found. Run this script from the package root (where docker-compose.yml is)."
    exit 1
  fi

  if [ ! -f .env ]; then
    log "Creating .env from .env.docker.example ..."
    cp .env.docker.example .env
  else
    log ".env already exists - keeping it (will update domain/auth settings you confirm)."
  fi

  # Generate secrets if placeholders remain
  local pg_pass auth_secret ai_key
  pg_pass="$(grep '^POSTGRES_PASSWORD=' .env | head -n1 | cut -d= -f2- || true)"
  if [ -z "${pg_pass}" ] || [ "${pg_pass}" = "change-me-strong-password" ]; then
    pg_pass="$(rand_pass)"
    set_env_kv .env POSTGRES_PASSWORD "$pg_pass"
    set_env_kv .env DATABASE_URL "postgresql://almulhim:${pg_pass}@db:5432/almulhim?schema=public"
    log "Generated POSTGRES_PASSWORD and updated DATABASE_URL."
  fi

  auth_secret="$(grep '^AUTH_SECRET=' .env | head -n1 | cut -d= -f2- || true)"
  if [ -z "${auth_secret}" ] || [ "${auth_secret}" = "replace-with-a-long-random-secret" ]; then
    auth_secret="$(rand_b64)"
    set_env_kv .env AUTH_SECRET "$auth_secret"
    log "Generated AUTH_SECRET."
  fi

  ai_key="$(grep '^AI_API_KEY=' .env | head -n1 | cut -d= -f2- || true)"
  if [ -z "${ai_key}" ] || [ "${ai_key}" = "replace-with-a-long-random-key" ]; then
    ai_key="$(rand_hex)"
    set_env_kv .env AI_API_KEY "$ai_key"
    log "Generated AI_API_KEY."
  fi

  echo
  echo "============================================================"
  echo "Enter the domain name this will be hosted on."
  echo "Examples: almulhim.example.dz   OR   localhost (local only)"
  echo "============================================================"
  local DOMAIN USE_HTTPS AUTH_URL SETUP_CADDY
  prompt DOMAIN "Domain name" "localhost"
  DOMAIN="${DOMAIN#http://}"
  DOMAIN="${DOMAIN#https://}"
  DOMAIN="${DOMAIN%%/*}"
  DOMAIN="$(echo "$DOMAIN" | tr '[:upper:]' '[:lower:]' | sed 's/[[:space:]]//g')"

  if [ -z "$DOMAIN" ] || [ "$DOMAIN" = "localhost" ]; then
    DOMAIN="localhost"
    AUTH_URL="http://localhost:3000"
    USE_HTTPS="false"
    set_env_kv .env AUTH_URL "$AUTH_URL"
    set_env_kv .env AUTH_USE_SECURE_COOKIES "false"
  else
    prompt USE_HTTPS "Use HTTPS for this domain? (true/false)" "true"
    if [ "$USE_HTTPS" = "true" ]; then
      AUTH_URL="https://${DOMAIN}"
      set_env_kv .env AUTH_URL "$AUTH_URL"
      set_env_kv .env AUTH_USE_SECURE_COOKIES "true"
    else
      AUTH_URL="http://${DOMAIN}"
      set_env_kv .env AUTH_URL "$AUTH_URL"
      set_env_kv .env AUTH_USE_SECURE_COOKIES "false"
    fi
  fi

  log "Domain: $DOMAIN"
  log "AUTH_URL: $AUTH_URL"

  log "Starting Docker services (first run downloads images + ~2GB AI model and auto-loads DB data)..."
  $SUDO docker compose up -d --build

  log "Waiting for web app to respond..."
  for i in $(seq 1 60); do
    if curl -fsS http://localhost:3000/api/ai/chat >/dev/null 2>&1 || curl -fsS http://localhost:3000/en >/dev/null 2>&1; then
      log "Web app is responding."
      break
    fi
    sleep 2
  done

  if [ "$DOMAIN" != "localhost" ]; then
    echo
    prompt SETUP_CADDY "Install/configure Caddy reverse proxy for $DOMAIN now? (y/n)" "y"
    if [ "$SETUP_CADDY" = "y" ] || [ "$SETUP_CADDY" = "Y" ]; then
      install_caddy "$DOMAIN" "$USE_HTTPS"
    else
      warn "Skipped Caddy. Point your reverse proxy to http://127.0.0.1:3000 and set DNS A/AAAA for $DOMAIN to this server."
    fi
  fi

  echo
  log "DONE"
  echo "Local URL:  http://localhost:3000"
  echo "Health:     curl http://localhost:3000/api/ai/chat   (expect {\"ok\":true,...})"
  echo "Data:       auto-loaded on FIRST DB start from db/schema.sql + db/seed.sql"
  echo "AI model:   pulling in background on first run (check: docker compose logs -f ollama-pull)"
  if [ "$DOMAIN" != "localhost" ]; then
    echo "Public URL: ${AUTH_URL}  (after DNS points to this server; open ports 80/443 for Caddy/HTTPS)"
  fi
  echo
  echo "Useful commands:"
  echo "  docker compose ps"
  echo "  docker compose logs -f web"
  echo "  docker compose logs -f ollama-pull"
  echo "  docker compose down        (keeps data)"
  echo "  docker compose down -v     (DANGEROUS: deletes DB+model data)"
}

main "$@"
