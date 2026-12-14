@echo off
setlocal
cd /d "%~dp0"
echo [almulhim] Starting Windows host setup...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0host.ps1"
if errorlevel 1 (
  echo.
  echo [almulhim] Setup failed. See the message above.
  pause
)
