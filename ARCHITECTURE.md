# Application architecture

```mermaid
flowchart LR
  B[Browser] --> N[Local Next.js server]
  Q[Qt workspace and floating robot] --> N
  N --> P[Prisma]
  P --> D[(SQLite profile)]
  N --> A[Provider router]
  A --> L[Ollama or custom endpoint]
  A --> C[Selected cloud provider]
  N --> R[Python recovery and study tools]
  R --> D
```

The installed shell starts a private loopback server and passes the profile paths and port to the bundled runtime. The desktop panel uses the same task and chat APIs as the workspace. Personal and Student packages have distinct profile folders and application identities. Switching tools within one installation preserves that profile.

| Responsibility | Code |
|---|---|
| Launch, tray and process cleanup | desktop/bundled.py, desktop/Chitti.pyw |
| Local request policy | proxy.ts |
| Profile and records | prisma/schema.prisma, lib/db.ts |
| Context preferences, spending and routing | lib/privacy.ts, lib/guard.ts, lib/llm/ |
| Recovery and migration tests | scripts/recovery.py, scripts/rehearse.py |
| Packaging and installation tests | windows/, .github/workflows/build-editions.yml |

See [local API](docs/API.md), [Windows build](windows/BUILD.md) and [future design](ROADMAP.md).
