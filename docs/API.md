# Local API quick reference

Keep the server on loopback. Use the origin displayed by Open in browser. The installed port changes between sessions. Use synthetic records during development. No external service contract or account authentication is provided.

| Method and path | Purpose |
|---|---|
| GET /api/v1/health | Returns readiness, database connectivity, configured status and timing. Avoid publishing the instance identifier. |
| GET /api/v1/runs | Reads up to 60 recent research packets. |
| POST /api/v1/runs | Accepts a versioned packet. Returns 201 on creation, 200 on merge, 409 on conflicts or 413 if too large. |
| POST /api/v1/retrieval | Accepts a JSON data string of 2–20 newline-separated question and passage pairs separated by a vertical bar. Compares lexical, embedding and hybrid retrieval. |
| POST /api/chat | Streams plain text for a session UUID and a messages array. The server loads history according to local settings. |
| GET /api/export | Returns a sensitive JSON backup. Never attach it to a public issue. |

Use the existing app client for mutations. See [research workflows](workbench.md) for review packets. Treat generated content and retrieved text as untrusted. Do not rely on an HTTP success code alone to confirm that a streamed response finished.
