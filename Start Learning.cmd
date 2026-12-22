@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is missing. Install it from https://nodejs.org and try again. & pause & exit /b 1)
start "Learn Accelerated - close this to stop the app" /min node server.js --open
