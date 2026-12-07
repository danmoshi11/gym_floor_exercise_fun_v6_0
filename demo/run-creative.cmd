@echo off
cd /d "%~dp0"
call npm run creative -- --channel msedge --pause 900
pause
