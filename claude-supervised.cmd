@echo off
setlocal
if not exist "%~dp0runtime\key" (
 echo Bitte zuerst Agent Supervisor starten.
 exit /b 1
)
set /p SUPERVISOR_KEY=<"%~dp0runtime\key"
set /p SUPERVISOR_PROOF=<"%~dp0runtime\proof"
call claude --plugin-dir "%~dp0mod" %*
endlocal
