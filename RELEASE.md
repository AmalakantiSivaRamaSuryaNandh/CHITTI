# CHITTI 1.0.0 Beta 1

Personal and Student are available together. Pick one on first launch and switch in Settings. Shared tasks and chat history stay on the same machine.

**Windows desktop** — Install Node.js 22 and Python 3.12, extract the source ZIP to a new writable folder, run Setup Windows.cmd once, then Start CHITTI.cmd. Internet is required during setup. This beta includes setup scripts, not a signed standalone executable.

**Browser** — With Node.js 22 and Python 3.12 installed, run npm ci, npm run setup, npm run build and npm start in order. Open http://127.0.0.1:3000.

**Before use** — Keep the app on loopback and use one local user. Back up an existing installation before upgrading. AI is optional. Use local Ollama or configure your own provider. Paid calls start disabled. OCR, embeddings and adapter training need optional dependencies described in docs/studio.md.

**Scope** — Teacher, Institution and Company remain planned. This beta is for evaluation on personal devices. It has no shared accounts, school access controls or verified grading. Check AI output before relying on it. Never include private notes, keys or database files in bug reports.
