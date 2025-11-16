@echo off
echo 🚖 Starting Taxi Booking Application...
echo.

echo 📦 Installing dependencies...
echo.

echo Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install server dependencies
    pause
    exit /b 1
)

echo.
echo Installing client dependencies...
cd ..\client
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install client dependencies
    pause
    exit /b 1
)

echo.
echo 🌱 Seeding database with initial data...
cd ..\server
call npm run seed
if %errorlevel% neq 0 (
    echo ⚠️ Warning: Failed to seed database. Make sure MongoDB is running.
)

echo.
echo 🚀 Starting development servers...
echo.
echo Starting backend server...
start "Backend Server" cmd /k "cd /d %cd% && npm run dev"

echo.
echo Starting frontend server...
cd ..\client
start "Frontend Server" cmd /k "cd /d %cd% && npm run dev"

echo.
echo ✅ Development servers are starting...
echo 📱 Frontend: http://localhost:5173
echo 🔧 Backend: http://localhost:5000
echo.
echo Press any key to exit...
pause > nul
