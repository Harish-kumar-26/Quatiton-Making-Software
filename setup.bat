@echo off
title Vedavakya - Setup and Update
color 0B

echo.
echo  ==========================================
echo     VEDAVAKYA - Setup and Update
echo  ==========================================
echo.

cd /d "%~dp0"

echo  [1/4] Checking prerequisites...

:: Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  ERROR: Python is not installed or not in PATH.
    echo  Please install Python 3.10+ and try again.
    pause
    exit /b 1
)

:: Check for Node.js
call npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  ERROR: Node.js [npm] is not installed or not in PATH.
    echo  Please install Node.js and try again.
    pause
    exit /b 1
)

echo  Prerequisites found.
echo.

echo  [2/4] Setting up Backend environment...
cd backend
if exist "venv" (
    echo  Existing virtual environment found. Updating dependencies to latest...
) else (
    echo  Creating fresh virtual environment...
    python -m venv venv
    if %errorlevel% neq 0 (
        echo  ERROR: Failed to create virtual environment.
        pause
        exit /b 1
    )
)

echo  Activating environment and installing/updating Python dependencies...
call venv\Scripts\activate.bat
python -m pip install --upgrade pip >nul 2>&1
python -m pip install --upgrade -r requirements.txt
if %errorlevel% neq 0 (
    echo  ERROR: Failed to install Python dependencies.
    pause
    exit /b 1
)
echo  Backend setup/update complete!
cd ..
echo.

echo  [3/4] Setting up Frontend environment...
cd frontend
echo  Installing and updating Node dependencies [this may take a minute]...
call npm install
call npm update
if %errorlevel% neq 0 (
    echo  ERROR: Failed to update frontend dependencies.
    pause
    exit /b 1
)
echo  Frontend setup/update complete!
cd ..
echo.

echo  [4/4] Finalizing setup...
if not exist "backend\output" mkdir "backend\output"
if not exist "output" mkdir "output"

echo.
echo  ==========================================
echo     SETUP AND UPDATE COMPLETED SUCCESSFULLY!
echo  ==========================================
echo.
echo  You can now start the application by running:
echo  1. start.bat [To use on this PC only]
echo  2. host.bat  [To use on this PC and Mobile]
echo.
pause
