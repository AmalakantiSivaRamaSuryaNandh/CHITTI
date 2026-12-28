@echo off
cd /d "%~dp0"
if not exist .next\BUILD_ID goto setup
if not exist desktop\webengine\PySide6 goto setup
if not exist .env goto setup
start "" pythonw.exe "%~dp0desktop\Chitti.pyw"
exit /b
:setup
echo Run Setup Windows.cmd before starting this copy of CHITTI.
pause
exit /b 1
