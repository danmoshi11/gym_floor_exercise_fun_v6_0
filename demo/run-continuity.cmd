@echo off
cd /d "%~dp0"
call npm run continuity -- --channel msedge --pause 900
pause
