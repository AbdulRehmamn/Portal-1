@echo off
setlocal
cd /d "%~dp0"

echo ================================================
echo        CONFIGURE TELNYX ENVIRONMENT
echo ================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\configure-telnyx.ps1"
if errorlevel 1 (
  echo.
  echo Configuration was not saved.
  pause
  exit /b 1
)

echo.
echo Configuration saved successfully.
echo You can now run START_PORTAL.bat.
pause
exit /b 0
