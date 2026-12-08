<#
.SYNOPSIS
  Builds the government handoff zip for Al Mulhim (web + local DB data + local AI setup).

.DESCRIPTION
  Stages the repository (source, scripts, db/schema.sql, db/seed.sql, db/local-data.json,
  docker files, deployment docs) while excluding secrets (.env*, .env.neon.backup),
  build artifacts (node_modules, .next) and VCS/history. The staged tree is zipped to
  the output path. Optionally bundles the local Ollama model store for air-gapped
  servers (-BundleOllamaModels).

  SENSITIVE: the package contains db/seed.sql and db/local-data.json with real account
  rows (bcrypt password hashes). Store and transfer it encrypted.

.PARAMETER OutputPath
  Zip output path. Relative paths resolve against the repo root. Default: ..\almulhim-gov-package.zip

.PARAMETER BundleOllamaModels
  Also copy %USERPROFILE%\.ollama\models into ollama-models\ inside the package so an
  air-gapped server can load the Qwen model without internet.

.PARAMETER OllamaModelsDir
  Alternate Ollama models directory (defaults to the standard user location).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\package-for-gov.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\package-for-gov.ps1 -BundleOllamaModels -OutputPath D:\handoff\almulhim.zip
#>
param(
  [string]$OutputPath = "..\almulhim-gov-package.zip",
  [switch]$BundleOllamaModels,
  [string]$OllamaModelsDir = "$env:USERPROFILE\.ollama\models"
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot

# Resolve output (relative paths resolve against the repo root, not CWD)
if ([System.IO.Path]::IsPathRooted($OutputPath)) {
  $resolvedOutput = $OutputPath
} else {
  $resolvedOutput = Join-Path $repo $OutputPath
}
$outDir = Split-Path -Parent $resolvedOutput
if ($outDir) { New-Item -ItemType Directory -Force -Path $outDir | Out-Null }

# Safety: the Docker first-boot path needs the data payload
if (-not (Test-Path (Join-Path $repo 'db\seed.sql'))) {
  Write-Warning "db\seed.sql not found - the Docker image would boot with an empty database. Run scripts\make-seed-sql.mjs first or continue with the import-script path."
}

$stage = Join-Path $env:TEMP ("almulhim-pkg-" + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $stage | Out-Null

Write-Host "Staging repository -> $stage"
$excludeDirs = @(
  'node_modules', '.next', '.git', '.github', 'backups',
  'translation-cache', 'translation-work', 'coverage', '.turbo', '.vercel', 'test-results'
)
$excludeFiles = @(
  '.env', '.env.local', '.env.neon.backup',
  '*.log', 'tmp-*.cjs', 'tmp-*.log', '*.tmp', '~$*',
  '*.DOCX', '*.docx'
)
robocopy $repo $stage /E /XD @excludeDirs /XF @excludeFiles /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with exit code $LASTEXITCODE" }
$LASTEXITCODE = 0

if ($BundleOllamaModels) {
  if (Test-Path $OllamaModelsDir) {
    Write-Host "Bundling Ollama models from $OllamaModelsDir"
    Copy-Item $OllamaModelsDir (Join-Path $stage 'ollama-models') -Recurse -Force
  } else {
    Write-Warning "Ollama models directory not found at $OllamaModelsDir - skipping bundle."
  }
}

Write-Host "Creating zip -> $resolvedOutput"
if (Test-Path $resolvedOutput) { Remove-Item $resolvedOutput -Force }
tar.exe -a -c -f $resolvedOutput -C $stage .

$size = [math]::Round((Get-Item $resolvedOutput).Length / 1MB, 1)
Write-Host "Done: $resolvedOutput ($size MB)"
Write-Host "REMINDER: package contains db/seed.sql (account password hashes). Transfer encrypted; delete copies after handoff."

Remove-Item $stage -Recurse -Force
