@echo off
setlocal
cd /d "%~dp0"
set "MEAL_NODE=node"
where node >nul 2>nul
if errorlevel 1 set "MEAL_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
"%MEAL_NODE%" -e "process.exit(Number(process.versions.node.split('.')[0]) < 18 ? 1 : 0)" >nul 2>nul
if errorlevel 1 (
  echo Node.js 18 or later is required.
  pause
  exit /b 1
)
echo Keep this window open while using the app.
"%MEAL_NODE%" server.mjs --open
if errorlevel 1 pause
