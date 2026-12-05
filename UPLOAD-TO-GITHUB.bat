@echo off
setlocal
cd /d "%~dp0"
set REPO=https://github.com/universityquran2027-lang/MMY.YE1.git

where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed. Download it from https://git-scm.com/download/win then run this file again.
  pause
  exit /b 1
)

if not exist ".git" git init
git add -A
git commit -m "MMY.YE v1.9.0" 
git branch -M main
git remote remove origin >nul 2>nul
git remote add origin %REPO%
git pull --no-rebase origin main --allow-unrelated-histories -X ours --no-edit
git push -u origin main
if errorlevel 1 (
  echo.
  echo Upload failed. A GitHub sign-in window may have been closed, or the repo address is wrong.
  pause
  exit /b 1
)
echo.
echo Done. Open the Actions tab on GitHub and run "Build Windows + Android".
pause
