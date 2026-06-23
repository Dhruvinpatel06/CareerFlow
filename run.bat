@echo off
title CareerFlow Launcher
color 0B
cls

echo =========================================================
echo               CAREERFLOW JOB BOARD PLATFORM
echo =========================================================
echo.
echo [1/3] Checking Node.js installation...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/ first.
    pause
    exit /b 1
)
echo Node.js is installed.
echo.

echo [2/3] Checking and installing dependencies...
if not exist "backend\node_modules\" (
    echo Installing backend dependencies...
    cd backend && call npm install && cd ..
) else (
    echo Backend dependencies are already installed.
)

if not exist "frontend\node_modules\" (
    echo Installing frontend dependencies...
    cd frontend && call npm install && cd ..
) else (
    echo Frontend dependencies are already installed.
)
echo.

echo [3/3] Launching servers...
echo Starting Backend Server on http://localhost:5000...
start "CareerFlow Backend" cmd /k "cd backend && npm start"

echo Starting Frontend Server on http://localhost:5173...
start "CareerFlow Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo =========================================================
echo Success! Servers launched in separate windows.
echo.
echo - Frontend Client: http://localhost:5173
echo - Backend API:     http://localhost:5000
echo.
echo Opening browser to http://localhost:5173...
echo =========================================================
echo.

timeout /t 3 >nul
start http://localhost:5173

pause
