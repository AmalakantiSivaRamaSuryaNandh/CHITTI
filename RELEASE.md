# CHITTI 1.0.0 Beta 1

[Privacy policy](https://amalakantisivaramasuryanandh.github.io/CHITTI/privacy.html) · [Code signing policy](https://amalakantisivaramasuryanandh.github.io/CHITTI/code-signing.html) · [Windows builds and tests](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/actions/workflows/build-editions.yml)


Personal and Student are available together. Pick one on first launch and switch in Settings. Shared tasks and chat history stay on the same machine.

**Windows 10/11 x64** — [Download the one-click installer](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/releases/download/v1.0.0-beta.1-windows/CHITTI-Setup-1.0.0-beta.1-x64.exe). Run it once. It installs under your Windows account and opens CHITTI with Node.js, Python and Qt included. This beta EXE is unsigned. Windows Smart App Control and managed devices may block it. If blocked, use the source version or wait for a signed release. Do not disable security protections. Verify its SHA-256 against the matching checksum. Exit via the tray before reinstalling.

The installed app uses its own local profile. Use JSON export and Restore backup to transfer older records. Uninstall keeps your records in `%LOCALAPPDATA%\CHITTI\Data`. Use Open in browser inside the desktop app for the same workspace.

**[Original source beta](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/releases/tag/v1.0.0-beta.1)** — For development only. It requires Node.js 22 and Python 3.12. The EXE above is the simpler Windows installation.

**Browser** — With Node.js 22 and Python 3.12 installed, run npm ci, npm run setup, npm run build and npm start in order. Open http://127.0.0.1:3000.

**Before use** — Keep the app on loopback and use one local user. Back up an existing installation before upgrading. AI is optional. Use local Ollama or configure your own provider. Paid calls start disabled. OCR, embeddings and adapter training need optional dependencies described in docs/studio.md.

**Scope** — Teacher, Institution and Company remain planned. This beta is for evaluation on personal devices. It has no shared accounts, school access controls or verified grading. Check AI output before relying on it. Never include private notes, keys or database files in bug reports.
