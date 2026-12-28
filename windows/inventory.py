"""Create installer notices and inventories from an already staged, clean build."""
from email.parser import Parser
from hashlib import file_digest
from pathlib import Path
import json
import os
import shutil
import sys

root = Path(__file__).resolve().parents[1]
pack = root / "work/pack"
payload = pack / "editions"
qt = Path(os.environ.get("CHITTI_QT", root / "desktop/webengine"))
report = pack / "inventory"
report.mkdir(exist_ok=True)
target = payload / "licenses"
if not (payload / "server.js").is_file():
    sys.exit("Stage the Windows server first")


def write(name, data):
    (report / name).write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")


def digest(path):
    with path.open("rb") as f:
        return file_digest(f, "sha256").hexdigest()


bom = json.loads((report / "npm.cdx.json").read_text(encoding="utf-8-sig"))
licenses = []
for component in bom["components"]:
    label = component.get("purl", component["name"])
    if not component.get("licenses"):
        sys.exit(f"Review missing npm license for {label}")
    licenses.append(f"{label} {json.dumps(component['licenses'])}")

wheels = []
for folder in (qt, pack / "extra"):
    for info in sorted(folder.glob("*.dist-info")):
        meta = Parser().parsestr((info / "METADATA").read_text(encoding="utf8"))
        name = meta["Name"]
        license_name = meta["License-Expression"] or meta["License"]
        if not license_name or '\n' in license_name:
            license_name = ", ".join(c for c in meta.get_all("Classifier", []) if c.startswith("License ::"))
        if not license_name:
            sys.exit(f"Review missing Python license for {name}")
        wheels.append({"name": name, "version": meta["Version"], "declared": license_name.splitlines()[0]})
        for file in info.rglob("*"):
            if file.is_file() and file.name.lower().startswith(("copying", "license", "notice", "authors")):
                dest = report / "python" / info.name / file.relative_to(info)
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(file, dest)
if len(wheels) != 5:
    sys.exit(f"Review wheel list before shipping: {len(wheels)} distributions")
write("python.json", wheels)
for required in ("runtime/LICENSE.txt", "licenses/node-license.txt", "licenses/GPL-3.0.txt",
                 "licenses/LGPL-3.0.txt", "LICENSE", "NOTICE.txt", "NOTICE", "THIRD_PARTY_NOTICES.md"):
    notice = payload / required
    if not notice.is_file() or not notice.stat().st_size:
        sys.exit(f"Missing release notice: {required}")
(report / "npm-licenses.txt").write_text("\n".join(sorted(licenses)) + "\n", encoding="utf8")
write("native.json", [
    {"path": p.relative_to(payload).as_posix(), "sha256": digest(p)}
    for p in sorted(payload.rglob("*"))
    if p.is_file() and p.suffix.lower() in {".dll", ".exe", ".pyd", ".node"}
])
if "--report-only" not in sys.argv:
    shutil.copytree(report, target / "inventory", dirs_exist_ok=True)
print(f"Recorded {len(licenses)} npm components and {len(wheels)} Python distributions")
