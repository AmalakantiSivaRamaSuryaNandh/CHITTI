@echo off
cd /d "%~dp0"
set NEXT_TELEMETRY_DISABLED=1
echo CHITTI - Student and Personal setup
echo Install Node.js 22.13+ and Python 3.12 first. Internet is needed for setup.
node -e "if(+process.versions.node.split('.')[0]<22)process.exit(1)" || goto fail
python -c "import sys; assert sys.version_info[:2]==(3,12)" || goto fail
call npm.cmd ci --no-fund --no-audit || goto fail
call npm.cmd run setup || goto fail
python -m pip install --only-binary=:all: --target desktop/webengine -r desktop/requirements.txt || goto fail
call npm.cmd run build || goto fail
echo Setup complete. Open Start CHITTI.cmd.
pause
exit /b 0
:fail
echo Setup stopped. See the message above and README.md. No reset was requested.
pause
exit /b 1
