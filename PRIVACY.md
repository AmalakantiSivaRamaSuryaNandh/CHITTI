# Privacy in CHITTI

Read the [public policy](https://amalakantisivaramasuryanandh.github.io/CHITTI/privacy.html). This guide covers the updated source code. Existing Windows beta releases may send workspace context automatically.

## Before connecting a provider

Open Settings → AI providers → Privacy and AI memory. Save the form after choosing any optional fields. Choices are shared across providers in that installation. Check them again before switching from a local model to a remote one.

| Setting | Default | Effect |
|---|---|---|
| Earlier messages, name and profile categories | Off | Only selected context is added to ordinary chat. Disabling history does not delete chat records. |
| Contact masking | On | Attempts to mask common email and international phone formats before model calls. Names, document content and other identifiers can remain. |
| Loopback-only model calls | Off | When enabled, the router restricts model calls to loopback Ollama or custom endpoints. A process on this machine may forward requests. |
| Daily remote allowance | Zero | Remote requests require a positive allowance and sufficient remaining budget. This estimate does not control provider billing. |

Prompts, requested document extraction and selected research passages can still go to the chosen provider. Local embeddings, browser microphone services and model downloads have separate data flows. Avoid sensitive personal or student information. This product has no school-wide consent or access management.

## Retention and removal

Records stay in the local profile until removed. JSON exports include private records and encrypted provider configurations. Recovery snapshots and database files are sensitive. Store them in a protected location. Settings can reset a profile. Remove separate exports or downloaded models yourself. Uninstall preserves the profile. Contact the remote service separately regarding its retained data.
