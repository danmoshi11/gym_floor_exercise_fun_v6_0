@echo off
setlocal
cd /d "%~dp0"
node performance-flow.cjs --project .. --channel msedge --pause 900 %*
if errorlevel 1 pause
endlocal
