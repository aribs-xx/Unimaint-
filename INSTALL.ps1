# UniMaint Setup Script for Windows PowerShell
# Run this file once to install all dependencies

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   UniMaint - Installing dependencies" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Install backend
Write-Host "Installing backend packages..." -ForegroundColor Cyan
Set-Location backend
npm install
Write-Host "Backend ready!" -ForegroundColor Green

# Install frontend
Write-Host ""
Write-Host "Installing frontend packages..." -ForegroundColor Cyan
Set-Location ../frontend
npm install
Write-Host "Frontend ready!" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   Setup complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Now run START.ps1 to launch the app" -ForegroundColor Yellow
Write-Host ""

Set-Location ..
