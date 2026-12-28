@echo off
title Spotify - Native App Launcher
cd /d "%~dp0"

:: 1. If native Spotify.exe is present, launch it directly for 100% silent printing with zero preview
if exist "%~dp0Spotify.exe" (
    start "" "%~dp0Spotify.exe"
    exit
)
if exist "%LOCALAPPDATA%\Spotify\Spotify.exe" (
    start "" "%LOCALAPPDATA%\Spotify\Spotify.exe"
    exit
)

:: 2. If running via local web server, launch Node server
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    start "" /b node server.js
    timeout /t 1 /nobreak >nul
    set "TARGET_URL=http://localhost:3000"
) else (
    set "TARGET_URL=file:///%~dp0index.html"
)

:: 3. Enforce isolated profile so Chromium NEVER ignores --kiosk-printing
set "KIOSK_PROFILE=%LOCALAPPDATA%\Spotify\kiosk_profile"
if not exist "%KIOSK_PROFILE%" mkdir "%KIOSK_PROFILE%"

:: Launch Microsoft Edge with guaranteed isolated silent kiosk printing
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --user-data-dir="%KIOSK_PROFILE%" --kiosk-printing --app="%TARGET_URL%" --start-maximized
    exit
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --user-data-dir="%KIOSK_PROFILE%" --kiosk-printing --app="%TARGET_URL%" --start-maximized
    exit
)

:: Or Google Chrome with guaranteed isolated silent kiosk printing
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --user-data-dir="%KIOSK_PROFILE%" --kiosk-printing --app="%TARGET_URL%" --start-maximized
    exit
)
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" --user-data-dir="%KIOSK_PROFILE%" --kiosk-printing --app="%TARGET_URL%" --start-maximized
    exit
)

start "" "%TARGET_URL%"
exit
