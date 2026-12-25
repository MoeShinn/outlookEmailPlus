@echo off
cd /d "%~dp0"
if not exist .venv-desktop py -3 -m venv .venv-desktop || goto :error
call .venv-desktop\Scripts\activate.bat
python -m pip install -r requirements.txt -r requirements-desktop.txt || goto :error
pyinstaller --noconfirm desktop.spec || goto :error
echo.
echo DONE: dist\OutlookEmailPlus\OutlookEmailPlus.exe
pause
exit /b 0
:error
echo BUILD FAILED
pause
exit /b 1
