@echo off
title OptiPay-Backend [DO NOT CLOSE]
color 05
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%\backend"
if exist "%ROOT%\backend\venv\Scripts\activate.bat" call "%ROOT%\backend\venv\Scripts\activate.bat"
echo  [Backend] http://localhost:8000  |  Docs: http://localhost:8000/docs
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
