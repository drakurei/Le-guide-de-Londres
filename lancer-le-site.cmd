@echo off
rem Double-clic : installe si besoin, construit le site, lance l'apercu et ouvre le navigateur.
rem Option : "lancer-le-site.cmd dev" pour le mode developpement (rechargement automatique).
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installe Node.js 24 LTS, puis relance ce fichier.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Premiere utilisation : installation des dependances, versions figees par package-lock.json...
  call npm ci
  if errorlevel 1 (
    echo L'installation a echoue. Lis le message ci-dessus.
    pause
    exit /b 1
  )
)

if /i "%~1"=="dev" (
  echo Mode developpement : http://localhost:5173/  - Ctrl+C pour arreter.
  call npm run dev -- --open
  goto :fin
)

echo Construction du site...
call npm run build
if errorlevel 1 (
  echo La construction a echoue. Lis le message ci-dessus.
  pause
  exit /b 1
)

echo.
echo Site disponible sur http://localhost:4173/  - Ctrl+C pour arreter.
call npm run preview -- --open

:fin
endlocal
