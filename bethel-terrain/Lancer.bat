@echo off
chcp 65001 >nul
title BETHEL Terrain
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js n'est pas installe sur cet ordinateur.
  echo Installez la version LTS depuis https://nodejs.org puis relancez ce fichier.
  echo.
  pause
  exit /b
)
if not exist node_modules (
  echo Premiere utilisation : installation en cours, patientez...
  call npm install
  if errorlevel 1 ( pause & exit /b )
)
if not exist donnees\terrain.db (
  echo Creation des donnees de demonstration...
  call npm run demo
)
echo.
echo L'application va s'ouvrir dans le navigateur : http://localhost:3000
echo NE FERMEZ PAS cette fenetre tant que vous utilisez l'application.
echo.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3000"
call npm start
pause
