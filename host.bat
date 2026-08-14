@echo off
title Vedavakya - Network Mode
color 0B

echo.
echo  ==========================================
echo     VEDAVAKYA - Hosting on Local Network
echo  ==========================================
echo.

cd /d "%~dp0"

set LOCAL_IP=
for /f "tokens=*" %%a in ('powershell -NoProfile -Command "Get-NetIPAddress -InterfaceIndex (Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Where-Object NextHop -ne '0.0.0.0' | Select-Object -First 1 -ExpandProperty InterfaceIndex) -AddressFamily IPv4 | Select-Object -ExpandProperty IPAddress" 2^>nul') do (
    set LOCAL_IP=%%a
)

if "%LOCAL_IP%"=="" (
    for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
        set RAW_IP=%%a
        goto FOUND_IP
    )
    :FOUND_IP
    for /f "tokens=1" %%b in ("%RAW_IP%") do set LOCAL_IP=%%b
)

echo  ==========================================
echo   Open on your PHONE: http://%LOCAL_IP%:5173
echo  ==========================================
echo.

if not exist "backend\output" mkdir "backend\output"

echo  [1/2] Starting Backend...
cd backend
call venv\Scripts\activate.bat
start /B uvicorn main:app --host 0.0.0.0 --port 8000 --reload
cd ..

timeout /t 3 /nobreak >nul

echo  [2/2] Starting Frontend...
echo.
echo  PC:    http://localhost:5173
echo  Phone: http://%LOCAL_IP%:5173
echo.
echo  Press Ctrl+C to stop.
echo.

cd frontend
npm run dev -- --host 0.0.0.0
