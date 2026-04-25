@echo off
setlocal

set "ROOT=%~dp0"
set "LAN_URL="

for /f "usebackq delims=" %%I in (`powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 ^| Where-Object { $_.IPAddress -like '192.168.*' -or $_.IPAddress -like '10.*' -or $_.IPAddress -like '172.16.*' -or $_.IPAddress -like '172.17.*' -or $_.IPAddress -like '172.18.*' -or $_.IPAddress -like '172.19.*' -or $_.IPAddress -like '172.20.*' -or $_.IPAddress -like '172.21.*' -or $_.IPAddress -like '172.22.*' -or $_.IPAddress -like '172.23.*' -or $_.IPAddress -like '172.24.*' -or $_.IPAddress -like '172.25.*' -or $_.IPAddress -like '172.26.*' -or $_.IPAddress -like '172.27.*' -or $_.IPAddress -like '172.28.*' -or $_.IPAddress -like '172.29.*' -or $_.IPAddress -like '172.30.*' -or $_.IPAddress -like '172.31.*' } ^| Select-Object -First 1 -ExpandProperty IPAddress"`) do set "LAN_URL=http://%%I:5173"

start "NC Frontend" cmd /k "cd /d ""%ROOT%frontend"" && npm run dev -- --host 0.0.0.0"

echo NC dev servers started:
echo   Frontend: http://127.0.0.1:5173
if defined LAN_URL echo   LAN:      %LAN_URL%

endlocal
