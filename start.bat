@echo off
title Vedavakya - Local Mode
color 0A

echo.
echo  ==========================================
echo     VEDAVAKYA - Starting on This PC Only
echo  ==========================================
echo.

cd /d "%~dp0"

if not exist "backend\output" mkdir "backend\output"

echo  [1/2] Starting Backend...
cd backend
call venv\Scripts\activate.bat
start /B uvicorn main:app --host 127.0.0.1 --port 8000 --reload
cd ..

timeout /t 3 /nobreak >nul

echo  [2/2] Starting Frontend...
echo.
echo  App will open at: http://localhost:5173
echo  Press Ctrl+C to stop.
echo.

cd frontend
npm run dev -- --open
