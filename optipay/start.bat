@echo off
setlocal enabledelayedexpansion
title OptiPay Health AI - Locus Paygentic Hackathon #2
color 05

echo.
echo  ============================================================
echo    OPTIPAY HEALTH AI  x  LOCUS PAYGENTIC HACKATHON #2
echo    Health Pilot Mode  /  AI Auto-Select  /  Locus Pay
echo  ============================================================
echo.

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

python --version >nul 2>&1
if %errorlevel% neq 0 (echo [ERROR] Python not found - install from python.org & pause & exit /b 1)
echo [OK] Python
node --version >nul 2>&1
if %errorlevel% neq 0 (echo [ERROR] Node.js not found - install from nodejs.org & pause & exit /b 1)
echo [OK] Node.js
echo.

echo [1/4] Backend setup...
cd /d "%ROOT%\backend"
if not exist "venv" (
    python -m venv venv
    if %errorlevel% neq 0 (echo [ERROR] venv failed & pause & exit /b 1)
)
set VENV_ACTIVATE="%ROOT%\backend\venv\Scripts\activate.bat"
call %VENV_ACTIVATE%
pip install -r "%ROOT%\backend\requirements.txt" -q --disable-pip-version-check
echo [OK] Backend ready

echo [2/4] Frontend setup...
cd /d "%ROOT%\frontend"
if not exist "node_modules" (
    call npm install
    if %errorlevel% neq 0 (echo [ERROR] npm install failed & pause & exit /b 1)
) else (
    echo      Dependencies cached.
)
echo [OK] Frontend ready
echo.

echo [3/4] Starting backend (port 8000)...
set UVICORN_CMD=uvicorn main:app --host 0.0.0.0 --port 8000 --reload
start "OptiPay-Backend" /D "%ROOT%\backend" cmd /k "call %VENV_ACTIVATE% && %UVICORN_CMD%"
timeout /t 5 /nobreak >nul

echo [4/4] Starting frontend (port 5173)...
start "OptiPay-Frontend" /D "%ROOT%\frontend" cmd /k "npm run dev"
timeout /t 8 /nobreak >nul

echo.
echo  ============================================================
echo   RUNNING!
echo   App  : http://localhost:5173
echo   API  : http://localhost:8000
echo   Docs : http://localhost:8000/docs
echo.
echo   Demo mode: works immediately (no API key needed)
echo   Live mode: get key from app.paywithlocus.com
echo  ============================================================
echo.
start "" "http://localhost:5173"

echo  Press any key to STOP all services...
pause >nul

taskkill /FI "WINDOWTITLE eq OptiPay-Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq OptiPay-Frontend*" /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING" 2^>nul') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173" ^| find "LISTENING" 2^>nul') do taskkill /PID %%a /F >nul 2>&1
echo Done. Goodbye!
pause
