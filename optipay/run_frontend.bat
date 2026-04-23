@echo off
title OptiPay-Frontend [DO NOT CLOSE]
color 0B
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"
cd /d "%ROOT%\frontend"
echo  [Frontend] http://localhost:5173
npm run dev
pause
