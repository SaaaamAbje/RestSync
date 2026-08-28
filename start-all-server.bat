@echo off
title RestSync - All Servers (Dev & Recording)
echo ========================================================
echo   RestSync Funeral Service Booking and Management System
echo ========================================================
echo.
echo Starting Development Server on Port 3000...
start "RestSync - Dev Server (Port 3000)" cmd /k "cd /d \"%~dp0\" && node server.js"

timeout /t 2 /nobreak > nul

echo Starting Clean Recording Server on Port 4000...
start "RestSync - Recording Server (Port 4000)" cmd /k "cd /d \"%~dp0recording\" && node server.js"

timeout /t 2 /nobreak > nul

echo.
echo Opening websites in your default browser...
start http://127.0.0.1:3000
start http://127.0.0.1:4000

echo.
echo ========================================================
echo   Servers are now running!
echo   - Dev Prototype (with screen buttons): http://127.0.0.1:3000
echo   - Clean Recording Prototype:          http://127.0.0.1:4000
echo ========================================================
echo Press any key to close this launcher window (servers stay open in separate windows).
pause > nul
