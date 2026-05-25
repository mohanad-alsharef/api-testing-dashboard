# One-time dev setup for API Testing Dashboard
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot

Write-Host "=== Backend (Python venv) ===" -ForegroundColor Cyan
$backend = Join-Path $root "backend"
$venv = Join-Path $backend ".venv"
if (-not (Test-Path $venv)) {
    python -m venv $venv
}
& "$venv\Scripts\pip.exe" install -r "$backend\requirements.txt"
Write-Host "Backend ready. Activate: $venv\Scripts\Activate.ps1" -ForegroundColor Green

Write-Host "`n=== Frontend (npm) ===" -ForegroundColor Cyan
$frontend = Join-Path $root "frontend"
Set-Location $frontend
$env:NPM_CONFIG_CACHE = "$env:TEMP\npm-cache-p1"
npm install --no-fund --no-audit
Write-Host "Frontend ready." -ForegroundColor Green

Write-Host "`nRun dev servers: .\scripts\start-dev.ps1" -ForegroundColor Yellow
