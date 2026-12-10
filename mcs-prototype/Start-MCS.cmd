@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo MCS requires Node.js 24 or newer. Install it from https://nodejs.org and try again.
  pause
  exit /b 1
)
node scripts\local.mjs
if errorlevel 1 pause
