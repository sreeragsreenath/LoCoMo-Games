@echo off
title LoCoMo Games
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo LoCoMo Games needs Node.js. Install it from https://nodejs.org, then try again.
) else (
  node server.js
)
pause
