@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
    python tools\local_server.py
) else (
    py tools\local_server.py
)
pause
