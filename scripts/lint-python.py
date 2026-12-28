from pathlib import Path
import subprocess
import sys

local = Path("work/quality/bin/ruff.exe")
command = [str(local)] if local.is_file() else [sys.executable, "-m", "ruff"]
subprocess.run([*command, "check", "--no-cache", "ai", "desktop", "scripts", "windows"], check=True)
