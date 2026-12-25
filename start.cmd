@echo off
where node >nul 2>nul || (
 echo Node.js 22.18 or newer is required: https://nodejs.org/
 pause
 exit /b 1
)
node "%~dp0cli.mjs" start %*
if errorlevel 1 pause
