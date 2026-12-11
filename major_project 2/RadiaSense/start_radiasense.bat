@echo off
title RadiaSense Medical Imaging Assistant
echo ============================================================
echo      Starting RadiaSense AI Diagnostic Imaging Assistant     
echo ============================================================
echo.

set PYTHON_PATH="C:\Users\manju\AppData\Local\Python\bin\python.exe"

echo [1/2] Launching FastAPI Backend on http://localhost:8000 ...
start "RadiaSense Backend" cmd /k "cd /d %~dp0 && %PYTHON_PATH% -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/2] Launching React Frontend on http://localhost:5173 ...
start "RadiaSense Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ============================================================
echo   RadiaSense is running!
echo   Frontend: http://localhost:5173
echo   Backend API Docs: http://localhost:8000/docs
echo ============================================================
pause
