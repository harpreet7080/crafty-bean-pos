@echo off
title Spotify - Silent Kiosk Print Launcher
cd /d "%~dp0"
echo =======================================================
echo    SPOTIFY - SILENT THERMAL PRINT MODE (KIOSK)
echo =======================================================
echo All receipts and KOTs will print instantly to your
echo default thermal printer without dialog popups!
echo.

:: Check if node is installed
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    start "" /b node server.js
    timeout /t 1 /nobreak >nul
    set "TARGET_URL=http://localhost:3000"
) else (
    set "TARGET_URL=file:///%~dp0index.html"
)

:: Open in Microsoft Edge app mode with --kiosk-printing
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="%TARGET_URL%" --kiosk-printing --start-maximized
    exit
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="%TARGET_URL%" --kiosk-printing --start-maximized
    exit
)

:: Or Google Chrome app mode
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="%TARGET_URL%" --kiosk-printing --start-maximized
    exit
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --app="%TARGET_URL%" --kiosk-printing --start-maximized
    exit
)

:: Fallback
start "" "%TARGET_URL%"
exit
