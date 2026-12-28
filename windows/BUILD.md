# CHITTI for Windows x64

The installer includes a production Next.js server, Node.js 22.23.2, Python 3.12.10, Qt 6.9.3, Prisma's Windows engine and local training libraries. It uses a private loopback port and a per-user database at %LOCALAPPDATA%\CHITTI\Data\chitti.db. This profile is separate from source checkouts. To transfer records, export JSON in the old app and use Restore backup in the new one. Re-enter provider keys after import.

Exit via the tray before reinstalling or uninstalling. Windows Settings → Apps removes the program. Records and recovery snapshots remain in the data directory. A local model or remote provider is optional. Ollama, model weights and Tesseract OCR are separate downloads. For optional training, put tokenizer.json and model.safetensors under %LOCALAPPDATA%\CHITTI\Data\models\smol.

## Rebuild

Use a clean checkout on Windows x64, PowerShell, Node 22, Python 3.12 and Inno Setup 6.5.4. Use only trusted runtimes. Verify the publisher signatures and package checksums. Do not reuse a staging directory containing user data.

1. Run npm ci and npm run setup. Set CHITTI_STANDALONE to 1 for npm run build. The normal browser build is unaffected.
2. Under work/pack unpack the official Python 3.12.10 Windows embeddable x64 distribution into python. Save the matching Node LICENSE as node-license.txt and the Qt LGPL-3.0-only and GPL-3.0-only license texts as LGPL-3.0.txt and GPL-3.0.txt.
3. Install the PySide6 wheels with python -m pip install --only-binary=:all: --target desktop/webengine -r desktop/requirements.txt. Install numpy==2.2.6 and tokenizers==0.21.4 with --only-binary=:all: --no-compile --no-deps --target work/pack/extra. Training uses the local tokenizer only.
4. Run python windows/stage.py runtime server. Review work/pack/payload, including licenses. Compile windows/installer.iss with ISCC. The installer is written under work/pack.
5. For tests use a disposable Windows profile. Install silently with /VERYSILENT /NORESTART /DIR pointing to a fresh directory. Set CHITTI_TEST_HOME to an empty folder under work. Use only the Windows system directories on PATH and run the installed runtime/python.exe -B with the absolute path to windows/smoke.py. The smoke test uses the local Edge browser, installed Ollama llama3.2 model and the checkout's Playwright driver. Repeat with --again to verify persistence, then uninstall the test copy. Verify SHA-256 after upload.

The installer is unsigned unless a distributor adds code signing. Never advise users to disable their Windows protections.
## Trusted Windows release

For a Windows certificate backed by a provider or hardware token, connect it to the Current User personal certificate store. Install the Windows SDK. Keep credentials and keys outside the checkout.

Run these commands from the repository root after staging. Review work/pack/native-signatures.csv for unsigned native modules and verify dependencies with their authors before release. The audit does not sign third-party binaries.

    ./windows/sign.ps1 -AuditOnly
    ./windows/sign.ps1 -Thumbprint YOUR_CERTIFICATE_THUMBPRINT

The second command uses Inno Setup to sign setup and uninstall with SHA-256 and RFC 3161 timestamping. Only use work/pack/signed after a successful build. The original developer build is unsigned. Check a returned installer independently with the expected signer thumbprint.

    ./windows/sign.ps1 -VerifyFile PATH_TO_EXE -Thumbprint EXPECTED_THUMBPRINT

A hosted signer such as SignPath requires its own provider integration after approval. Use the provider's supported Inno Setup signing process. Verify the setup and installed uninstaller signatures, test with Smart App Control on, repeat the Windows workflow with updated artifact ID and hashes, then publish a separate release and checksum. A valid local chain alone cannot guarantee public trust or acceptance by every device policy.

## Separate editions

From a clean checkout with the prerequisites above, set CHITTI_STANDALONE=1 for the production build. Stage a new clean directory using these PowerShell commands.

    python windows/stage.py runtime server --editions
    work/pack/compiler/ISCC.exe /DEdition=Personal windows/installer.iss
    work/pack/compiler/ISCC.exe /DEdition=Student windows/installer.iss

These commands produce unsigned beta packages. The signing helper above currently targets the combined installer. Each edition embeds its own edition.txt marker for onboarding, profile location, Windows app identity, tray and settings. Rebuild checksums and update pinned asset IDs and digests in the Windows workflow before running it for new releases.

The site directory contains static files only. Publish with git subtree push --prefix site origin gh-pages after checking the download links and screenshots.
