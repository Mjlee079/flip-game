# Simple HTTP Server Startup Script
# This script tries multiple methods to start a local HTTP server

Write-Host "Starting HTTP Server for Memory Game..." -ForegroundColor Green
Write-Host ""

# Try Python 3 first
$python3 = Get-Command python3 -ErrorAction SilentlyContinue
if ($python3) {
    Write-Host "Starting server with Python 3 on http://localhost:8000" -ForegroundColor Yellow
    Write-Host "Open your browser and navigate to:" -ForegroundColor Cyan
    Write-Host "  http://localhost:8000/index_300x250.html" -ForegroundColor White
    Write-Host "  http://localhost:8000/index_300x600.html" -ForegroundColor White
    Write-Host "  http://localhost:8000/index_320x480.html" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    python3 -m http.server 8000
    exit
}

# Try Python
$python = Get-Command python -ErrorAction SilentlyContinue
if ($python) {
    Write-Host "Starting server with Python on http://localhost:8000" -ForegroundColor Yellow
    Write-Host "Open your browser and navigate to:" -ForegroundColor Cyan
    Write-Host "  http://localhost:8000/index_300x250.html" -ForegroundColor White
    Write-Host "  http://localhost:8000/index_300x600.html" -ForegroundColor White
    Write-Host "  http://localhost:8000/index_320x480.html" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    python -m http.server 8000
    exit
}

# Try Node.js http-server
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    Write-Host "Node.js found. Installing http-server..." -ForegroundColor Yellow
    npm install -g http-server 2>$null
    Write-Host "Starting server with http-server on http://localhost:8000" -ForegroundColor Yellow
    Write-Host "Open your browser and navigate to:" -ForegroundColor Cyan
    Write-Host "  http://localhost:8000/index_300x250.html" -ForegroundColor White
    Write-Host "  http://localhost:8000/index_300x600.html" -ForegroundColor White
    Write-Host "  http://localhost:8000/index_320x480.html" -ForegroundColor White
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    http-server -p 8000
    exit
}

Write-Host "Error: Could not find Python or Node.js to start a server." -ForegroundColor Red
Write-Host ""
Write-Host "Please install one of the following:" -ForegroundColor Yellow
Write-Host "  1. Python 3: https://www.python.org/downloads/" -ForegroundColor White
Write-Host "  2. Node.js: https://nodejs.org/" -ForegroundColor White
Write-Host ""
Write-Host "Alternatively, you can open the HTML files directly in your browser," -ForegroundColor Yellow
Write-Host "though some features may not work due to browser security restrictions." -ForegroundColor Yellow


