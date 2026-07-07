@echo off
cd /d "%~dp0"
echo Starting Weather App dev server...
echo Open in browser: http://localhost:3000
echo Test page: http://localhost:3000/test
call npm.cmd run dev
