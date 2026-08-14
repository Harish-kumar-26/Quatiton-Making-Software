@echo off
title Vedavakya Activation Key Generator
echo Loading Key Generator...
echo.

:: Activate the backend virtual environment and run the script
cd ..\backend
call venv\Scripts\activate.bat
cd ..\KeyGen
python keygen.py

pause
