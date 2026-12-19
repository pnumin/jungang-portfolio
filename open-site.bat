@echo off
cd /d "%~dp0"
where python >nul 2>nul || (start "" index.html & exit /b)
start "" http://localhost:8000/
python -m http.server 8000
