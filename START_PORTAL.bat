@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"

echo ================================================
echo     TECHNOVATE REALTIME SMS PORTAL
echo ================================================
echo.

set "NEEDS_TELNYX_CONFIG=0"
set "TELNYX_KEY_VALUE="

if not exist ".env" set "NEEDS_TELNYX_CONFIG=1"

if exist ".env" (
  for /f "tokens=1,* delims==" %%A in ('findstr /B /C:"TELNYX_API_KEY=" ".env"') do set "TELNYX_KEY_VALUE=%%B"
  if not defined TELNYX_KEY_VALUE set "NEEDS_TELNYX_CONFIG=1"
  if /I "!TELNYX_KEY_VALUE:~0,6!"=="PASTE_" set "NEEDS_TELNYX_CONFIG=1"
  if /I "!TELNYX_KEY_VALUE:~0,5!"=="YOUR_" set "NEEDS_TELNYX_CONFIG=1"
)

if "!NEEDS_TELNYX_CONFIG!"=="1" (
  echo Telnyx configuration is missing or incomplete.
  call "%~dp0CONFIGURE_TELNYX.bat"
  if errorlevel 1 exit /b 1
)

echo Installing/checking packages...
call npm install
if errorlevel 1 (
  echo.
  echo npm install failed.
  pause
  exit /b 1
)

echo.
echo Starting frontend + Node.js backend...
echo Backend: http://localhost:5000
echo Frontend: normally http://localhost:5173
echo.
call npm run dev

pause
