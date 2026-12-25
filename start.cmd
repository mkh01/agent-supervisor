@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 47832 -State Listen -ErrorAction SilentlyContinue)) { Start-Process -FilePath node -ArgumentList 'server.mjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden }; for ($i=0;$i -lt 30;$i++) { try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:47832/' -TimeoutSec 2; if ($r.Content.Contains('Agent Supervisor')) { Start-Process 'http://127.0.0.1:47832/'; exit 0 } } catch {}; Start-Sleep -Milliseconds 400 }; exit 1"
if errorlevel 1 (
 echo Start fehlgeschlagen. Bitte Node.js und Port 47832 pruefen.
 pause
)
