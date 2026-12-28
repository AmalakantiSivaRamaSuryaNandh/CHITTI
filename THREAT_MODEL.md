# Local beta threat model

Protect the user's profile, chats, journal, grades, financial records, source documents, recovery files, provider credentials and release integrity.

| Boundary | Risk | Existing control | Remaining work |
|---|---|---|---|
| Browser and Qt → local server | Unintended operations | Loopback binding, Host and Origin checks, route-specific headers, response security headers | Local processes are trusted. Check actual streamed byte counts independently of declared lengths. |
| SQLite → export or backup | Private records copied elsewhere | Local profile, credential encryption and explicit export | Encrypt portable backups and test recovery without the original Windows account. |
| Document → AI | Untrusted content influences output | Explicit context choices, output schemas and prompt guidance | Validate citations and require human review before educational decisions. |
| Model request → provider | Unintended context disclosure or spending | Opt-in categories, limits and optional loopback restriction | A selected service can retain content. Review preferences before changing provider. |
| Source → Windows distribution | Changed dependencies or binaries | Pinned CI actions, build input hashes, inventories and isolated install tests | Trusted signing and independent verification are pending. |

A shared computer account, hosted server or multi-tenant school deployment changes these assumptions. Require isolation, identity controls and appropriate privacy review before deploying in those environments. See [incident response](SECURITY.md).
