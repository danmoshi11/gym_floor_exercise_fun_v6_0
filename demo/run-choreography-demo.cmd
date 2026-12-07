@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 20 or later, then run this file again.
  pause
  exit /b 1
)
node -e "if(Number(process.versions.node.split('.')[0])<20)process.exit(1)"
if errorlevel 1 (
  echo Node.js 20 or later is required.
  pause
  exit /b 1
)
if not exist node_modules\playwright\package.json (
  call npm install
  if errorlevel 1 goto failed
)
call npx playwright install chromium
if errorlevel 1 goto failed
node choreography-flow.cjs %*
if errorlevel 1 goto failed
echo Demo completed. Open the newest demo-results folder for the video and report.
pause
exit /b 0
:failed
echo Demo did not pass. Read demo-results for the failing step.
pause
exit /b 1
