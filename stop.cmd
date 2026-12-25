@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$saved=Get-Content -LiteralPath 'runtime/pid' -ErrorAction SilentlyContinue; $listener=Get-NetTCPConnection -LocalPort 47832 -LocalAddress 127.0.0.1 -State Listen -ErrorAction SilentlyContinue; if ($saved -and $listener.OwningProcess -eq [int]$saved) { $proc=Get-CimInstance Win32_Process -Filter ('ProcessId='+[int]$saved); if ($proc.Name -eq 'node.exe' -and $proc.CommandLine.Trim() -match '\sserver\.mjs$') { Stop-Process -Id $proc.ProcessId } }"
