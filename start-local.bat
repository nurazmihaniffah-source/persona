@echo off
title PERSONA - Localhost Server
echo.
echo Menyiapkan dan menjalankan PERSONA di http://localhost:3000 ...
echo.
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo [ERROR] Node.js belum terpasang di komputer Anda.
  echo Silakan download dan install Node.js 22 LTS di https://nodejs.org terlebih dahulu.
  pause
  exit /b 1
)
node scripts/start-local.mjs
pause
