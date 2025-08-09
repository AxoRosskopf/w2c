$ErrorActionPreference = "Stop"

$frontendPath = Join-Path $PSScriptRoot "front"
$backendPath = Join-Path $PSScriptRoot "back"

Write-Host "Installing frontend dependencies..."
Push-Location $frontendPath
try{
    npm install
    Write-Host "Frontend dependencies installed successfully." -ForegroundColor Green
}
catch {
    Write-Host "Failed to install frontend dependencies." -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host "Installing backend dependencies..."
Push-Location $backendPath
if(-Not (Test-Path .venv)) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv .venv
    Write-Host "Virtual environment created successfully." -ForegroundColor Green
}

Write-Host "Activating virtual environment and installing backend dependencies..."

try{
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    Write-Host "Backend dependencies installed successfully." -ForegroundColor Green
    deactivate
}
catch {
    Write-Host "Failed to install backend dependencies." -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

deactivate
Set-Location ..
