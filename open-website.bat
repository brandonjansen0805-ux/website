@echo off
setlocal

set "CHROME_X86=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
set "CHROME_X64=C:\Program Files\Google\Chrome\Application\chrome.exe"

if exist "%CHROME_X86%" (
  start "" "%CHROME_X86%" --allow-file-access-from-files --new-window "%~dp0index.html"
  exit /b
)

if exist "%CHROME_X64%" (
  start "" "%CHROME_X64%" --allow-file-access-from-files --new-window "%~dp0index.html"
  exit /b
)

start "" "%~dp0index.html"
