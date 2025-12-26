@echo off
echo Starting SpendSmart Application...

echo.
echo Killing any existing processes on ports 8080 and 8081...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8080') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :8081') do taskkill /f /pid %%a >nul 2>&1

echo.
echo Starting Backend Server...
cd backend
start "Backend Server" cmd /k "mvn spring-boot:run"

echo.
echo Waiting for backend to start...
timeout /t 30 /nobreak > nul

echo.
echo Starting Frontend Server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo Application is starting...
echo Backend: http://localhost:8081
echo Frontend: http://localhost:5173
echo.
echo Login with:
echo Email: test@example.com
echo Password: password123
echo.
echo The application should open automatically in your browser.
echo If not, manually open: http://localhost:5173
echo.
pause
