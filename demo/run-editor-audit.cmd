@echo off
setlocal
cd /d "%~dp0"
node editor-audit.cjs --project .. --channel msedge --pause 1200 %*
if errorlevel 1 pause
endlocal
