# Troubleshooting and support

| Symptom | First checks |
|---|---|
| Windows blocks setup | Keep protections enabled. Check the [signing policy](https://amalakantisivaramasuryanandh.github.io/CHITTI/code-signing.html) and use the documented source installation or wait for a signed release. |
| Missing tasks after switching packages | Check which shortcut was opened. Personal, Student and the original combined package each use a different profile. Export from the old installation first. |
| Robot visible but workspace closed | Open the tray menu and choose Open CHITTI. Exit from the tray before reinstalling. |
| Model does not respond | Check the default model and connection test. For Ollama, confirm the model is installed. For remote models, review loopback-only mode and budget. |
| Chat forgets earlier messages | Enable earlier conversation in Settings → AI providers → Privacy and AI memory and save. |
| Backup import fails | Preserve the original file, export the current profile and follow [recovery guidance](docs/M1.md). |

Use [GitHub Issues](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/issues) for redacted bug reports. Include the edition, version, Windows version, expected result and steps with invented records. Report security issues [privately](SECURITY.md).
