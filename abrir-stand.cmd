@echo off
setlocal
title PROMOCION TEAM - Stand de Promocion de la Salud

set "HERE=%~dp0"
set "URL=file:///%HERE%index.html"
set "URL=%URL:\=/%"
set "PROFILE=%TEMP%\promocion-team-kiosk"

set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"

if exist "%CHROME%" (
  echo Abriendo Promocion Team en modo kiosco...
  start "" "%CHROME%" --kiosk --start-fullscreen --no-first-run --no-default-browser-check ^
    --disable-pinch --overscroll-history-navigation=0 --autoplay-policy=no-user-gesture-required ^
    --user-data-dir="%PROFILE%" "%URL%"
) else (
  echo No se encontro Chrome ni Edge. Abriendo con el navegador predeterminado...
  start "" "%URL%"
)
