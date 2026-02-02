@echo off
title Forex Bootcamp Server
cd /d "%~dp0server"
echo.
echo Starting Forex Bootcamp server...
echo.
echo When you see "Forex Bootcamp server running", open your browser to:
echo   http://localhost:3001
echo.
echo Keep this window open while using the site.
echo Press Ctrl+C to stop the server.
echo.
node server.js
pause
