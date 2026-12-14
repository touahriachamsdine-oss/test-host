<# 
Al Mulhim - one-command local/server host (Windows/Docker)
- Checks/installs Docker Desktop (via winget) if missing
- Creates .env with generated secrets (if missing)
- Asks for the domain name to be hosted
- Starts the full stack (web + PostgreSQL + local AI/Ollama) with ALL data auto-loaded

Run:
  powershell -ExecutionPolicy Bypass -File .\host.ps1
Or double-click host.bat
#>

$ErrorActionPreference = "Stop"

function Write-Info($msg)  { Write-Host "`n[almulhim] $msg" -ForegroundColor Green }
function Write-Warn2($msg) { Write-Host "`n[almulhim] $msg" -ForegroundColor Yellow }
function Write-Err($msg)   { Write-Host "`n[almulhim] $msg" -ForegroundColor Red }

function New-RandomBase64([int]$bytes = 32) {
  $b = New-Object byte[] $bytes
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  return [Convert]::ToBase64String($b)
}
function New-RandomHex([int]$bytes = 32) {
  $b = New-Object byte[] $bytes
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  return ($b | ForEach-Object { $_.ToString("x2") }) -join ""
}
function New-RandomPassword([int]$len = 24) {
  $chars = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  $b = New-Object byte[] $len
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  $out = ""
  foreach ($x in $b) { $out += $chars[$x % $chars.Length] }
  return $out
}

function Set-EnvValue([string]$file, [string]$key, [string]$value) {
  $lines = @()
  if (Test-Path $file) { $lines = @(Get-Content $file -Encoding UTF8) }
  $found = $false
  $out = foreach ($line in $lines) {
    if ($line -match "^\s*$([regex]::Escape($key))=") { $found = $true; "$key=$value" }
    else { $line }
  }
  if (-not $found) { $out = @($out) + "$key=$value" }
  Set-Content -Path $file -Value $out -Encoding UTF8
}

function Get-EnvValue([string]$file, [string]$key) {
  if (-not (Test-Path $file)) { return "" }
  $m = Select-String -Path $file -Pattern "^\s*$([regex]::Escape($key))=(.*)$" | Select-Object -First 1
  if ($null -eq $m) { return "" }
  return $m.Matches[0].Groups[1].Value
}

function Test-DockerReady {
  try {
    $null = & docker version --format '{{.Server.Version}}' 2>$null
    if ($LASTEXITCODE -ne 0) { return $false }
    $null = & docker compose version 2>$null
    if ($LASTEXITCODE -ne 0) { return $false }
    return $true
  } catch { return $false }
}

function Ensure-Docker {
  $dockerCmd = Get-Command docker -ErrorAction SilentlyContinue
  if (-not $dockerCmd) {
    Write-Warn2 "Docker is not installed."
    $winget = Get-Command winget -ErrorAction SilentlyContinue
    if ($winget) {
      $ans = Read-Host "Install Docker Desktop now via winget? (y/n) [y]"
      if ($ans -eq "" -or $ans -eq "y" -or $ans -eq "Y") {
        Write-Info "Installing Docker Desktop (this may take a few minutes)..."
        & winget install -e --id Docker.DockerDesktop --accept-package-agreements --accept-source-agreements
        Write-Warn2 "Docker Desktop was installed. IMPORTANT: start Docker Desktop, wait until it says 'Running', then run this script again."
        Read-Host "Press Enter to exit"
        exit 0
      }
    } else {
      Write-Err "winget not found. Install Docker Desktop manually: https://www.docker.com/products/docker-desktop/"
      Read-Host "Press Enter to exit"
      exit 1
    }
  }

  if (-not (Test-DockerReady)) {
    Write-Warn2 "Docker is installed but not running / not ready."
    Write-Host "Start Docker Desktop and wait until it shows 'Running', then re-run this script." -ForegroundColor Yellow
    $dockerDesktop = "$Env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    if (Test-Path $dockerDesktop) {
      $ans = Read-Host "Start Docker Desktop now? (y/n) [y]"
      if ($ans -eq "" -or $ans -eq "y" -or $ans -eq "Y") {
        Start-Process -FilePath $dockerDesktop | Out-Null
        Write-Info "Docker Desktop starting... waiting up to 120s for engine..."
        for ($i=0; $i -lt 60; $i++) {
          Start-Sleep -Seconds 2
          if (Test-DockerReady) { Write-Info "Docker is ready."; return }
        }
        Write-Warn2 "Docker is still not ready. Wait for Docker Desktop to finish starting, then re-run this script."
        Read-Host "Press Enter to exit"
        exit 0
      }
    }
    Read-Host "Press Enter to exit"
    exit 1
  }
}

# ---------------- main ----------------
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

Write-Info "Al Mulhim local/server hosting setup (Windows)"
Write-Host "This will install/start: web app + local PostgreSQL (auto-loads ALL migrated data) + local AI (Ollama/Qwen)."
Write-Host "No cloud AI / no Groq key required."

Ensure-Docker

if (-not (Test-Path ".env.docker.example")) {
  Write-Err ".env.docker.example not found. Run this script from the package root (where docker-compose.yml is)."
  Read-Host "Press Enter to exit"
  exit 1
}

if (-not (Test-Path ".env")) {
  Write-Info "Creating .env from .env.docker.example ..."
  Copy-Item ".env.docker.example" ".env"
} else {
  Write-Info ".env already exists - keeping it (will update domain/auth settings you confirm)."
}

# Generate secrets if placeholders remain
$pg = Get-EnvValue ".env" "POSTGRES_PASSWORD"
if ([string]::IsNullOrWhiteSpace($pg) -or $pg -eq "change-me-strong-password") {
  $pg = New-RandomPassword 24
  Set-EnvValue ".env" "POSTGRES_PASSWORD" $pg
  Set-EnvValue ".env" "DATABASE_URL" "postgresql://almulhim:$pg@db:5432/almulhim?schema=public"
  Write-Info "Generated POSTGRES_PASSWORD and updated DATABASE_URL."
}

$auth = Get-EnvValue ".env" "AUTH_SECRET"
if ([string]::IsNullOrWhiteSpace($auth) -or $auth -eq "replace-with-a-long-random-secret") {
  $auth = New-RandomBase64 32
  Set-EnvValue ".env" "AUTH_SECRET" $auth
  Write-Info "Generated AUTH_SECRET."
}

$ai = Get-EnvValue ".env" "AI_API_KEY"
if ([string]::IsNullOrWhiteSpace($ai) -or $ai -eq "replace-with-a-long-random-key") {
  $ai = New-RandomHex 32
  Set-EnvValue ".env" "AI_API_KEY" $ai
  Write-Info "Generated AI_API_KEY."
}

Write-Host ""
Write-Host "============================================================"
Write-Host "Enter the domain name this will be hosted on."
Write-Host "Examples: almulhim.example.dz   OR   localhost (local only)"
Write-Host "============================================================"
$domain = Read-Host "Domain name [localhost]"
if ([string]::IsNullOrWhiteSpace($domain)) { $domain = "localhost" }
$domain = $domain.Trim().ToLower()
$domain = $domain -replace '^https?://',''
$domain = $domain -replace '/.*$',''
$domain = $domain.Trim()

$useHttps = "false"
if ($domain -eq "" -or $domain -eq "localhost") {
  $domain = "localhost"
  $authUrl = "http://localhost:3000"
  $useHttps = "false"
  Set-EnvValue ".env" "AUTH_URL" $authUrl
  Set-EnvValue ".env" "AUTH_USE_SECURE_COOKIES" "false"
} else {
  $httpsAns = Read-Host "Use HTTPS for this domain? (true/false) [true]"
  if ([string]::IsNullOrWhiteSpace($httpsAns)) { $httpsAns = "true" }
  if ($httpsAns -eq "true") {
    $useHttps = "true"
    $authUrl = "https://$domain"
    Set-EnvValue ".env" "AUTH_URL" $authUrl
    Set-EnvValue ".env" "AUTH_USE_SECURE_COOKIES" "true"
  } else {
    $useHttps = "false"
    $authUrl = "http://$domain"
    Set-EnvValue ".env" "AUTH_URL" $authUrl
    Set-EnvValue ".env" "AUTH_USE_SECURE_COOKIES" "false"
  }
}

Write-Info "Domain: $domain"
Write-Info "AUTH_URL: $authUrl"

Write-Info "Starting Docker services (first run downloads images + ~2GB AI model and auto-loads DB data)..."
& docker compose up -d --build
if ($LASTEXITCODE -ne 0) {
  Write-Err "docker compose failed. See the error above."
  Read-Host "Press Enter to exit"
  exit 1
}

Write-Info "Waiting for web app to respond..."
$ready = $false
for ($i=0; $i -lt 60; $i++) {
  try {
    $r = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:3000/en" -TimeoutSec 3 -ErrorAction Stop
    if ($r.StatusCode -ge 200) { $ready = $true; break }
  } catch { }
  Start-Sleep -Seconds 2
}
if ($ready) { Write-Info "Web app is responding." } else { Write-Warn2 "Web app did not respond yet (it may still be starting). Check: docker compose logs -f web" }

if ($domain -ne "localhost") {
  Write-Host ""
  Write-Warn2 "Domain setup note (manual step for real domain):"
  Write-Host "  1) Point DNS A/AAAA record for $domain to this server's public IP."
  Write-Host "  2) Open ports 80/443 (and 3000 only if you are NOT using a reverse proxy)."
  Write-Host "  3) Put a reverse proxy (Caddy / IIS / nginx) in front: $domain -> http://127.0.0.1:3000"
  Write-Host "  4) Use HTTPS in production (then AUTH_URL/AUTH_USE_SECURE_COOKIES are already set for HTTPS)."
  Write-Host ""
  Write-Host "Example Caddyfile (Caddy for Windows):"
  Write-Host "  $domain {"
  Write-Host "      reverse_proxy localhost:3000"
  Write-Host "  }"
}

Write-Host ""
Write-Info "DONE"
Write-Host "Local URL:  http://localhost:3000"
Write-Host "Health:     http://localhost:3000/api/ai/chat   (expect {`"ok`":true,...})"
Write-Host "Data:       auto-loaded on FIRST DB start from db/schema.sql + db/seed.sql"
Write-Host "AI model:   pulling in background on first run (check: docker compose logs -f ollama-pull)"
if ($domain -ne "localhost") { Write-Host "Public URL: $authUrl  (after DNS/reverse-proxy is configured)" }
Write-Host ""
Write-Host "Useful commands:"
Write-Host "  docker compose ps"
Write-Host "  docker compose logs -f web"
Write-Host "  docker compose logs -f ollama-pull"
Write-Host "  docker compose down        (keeps data)"
Write-Host "  docker compose down -v     (DANGEROUS: deletes DB+model data)"
Write-Host ""
Read-Host "Press Enter to close"
