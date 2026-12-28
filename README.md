# CHITTI

[Improvement tracker](IMPROVEMENTS.md) · [Architecture](ARCHITECTURE.md) · [API](docs/API.md) · [Support](SUPPORT.md) · [Report a security issue](SECURITY.md)

[Contribute](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Brand](TRADEMARK.md) · [Changes](CHANGELOG.md) · [Citation](CITATION.cff)

### Privacy in the updated source

Open **Settings → AI providers → Privacy and AI memory** to choose which records and earlier messages can accompany model requests. These options start off. All providers in the installation use these choices. Review [what gets sent](PRIVACY.md) before connecting an external service. Existing beta installers still use the earlier automatic context behavior.

[Privacy policy](https://amalakantisivaramasuryanandh.github.io/CHITTI/privacy.html) · [Code signing policy](https://amalakantisivaramasuryanandh.github.io/CHITTI/code-signing.html) · [Windows builds and tests](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/actions/workflows/build-editions.yml)


[**Website and illustrated setup guide**](https://amalakantisivaramasuryanandh.github.io/CHITTI/) · [Personal EXE](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/releases/download/v1.0.0-beta.1-editions/CHITTI-Personal-Setup-1.0.0-beta.1-x64.exe) · [Student EXE](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/releases/download/v1.0.0-beta.1-editions/CHITTI-Student-Setup-1.0.0-beta.1-x64.exe)

Unsigned Windows x64 betas. Smart App Control may block installation. Keep protections enabled. Each edition has its own shortcuts, settings and data. You can switch tools within a profile or install both to keep records separate.

[Open the VS Code setup and M1 recovery guide](docs/M1.md)

**One space to think, plan & learn.**

## What is Chitti?

CHITTI (Collaborative Hybrid Intelligence for Teachers & Institutions) is an open-source AI teacher for daily life and study. Switch between Personal and Student editions while keeping your records on the same computer.

## The problem Chitti solves

A plan can depend on tasks, spending, deadlines and exam results scattered across multiple tools. Chitti brings these records together and supplies relevant context to the model you choose, so you can ask for a realistic plan without retyping everything.

## Features

- Both editions include saved streaming chats, shared tasks, dark and light themes, JSON export and a full reset.
- Personal includes monthly income and spending charts, goal tracking, a mood journal and context-aware reflection prompts.
- Student includes manual and PDF syllabus import, topic progress, weighted exams, marks trends, grade prediction, summaries, Q&A, flashcards, quizzes and timed practice with review history.

- [Research Lab](docs/research.md) supports document questions, model comparisons and Markdown reports in both editions.

- [AI Studio](docs/studio.md) includes adapter training, a study agent, semantic search, score forecasts, rubric feedback and English OCR.

- [Research Workbench](docs/workbench.md) adds classifier experiments, API checks, hybrid retrieval, team handoffs, reviews and improvement tracking. Open it from Research Lab.

## Run the beta

This local, single-user beta includes **Personal** and **Student**. Switch in Settings → Profile & edition. Teacher, Institution and Company are planned. There is no hosted account or mobile app. You can use tasks, manual study tracking and personal tools without a model.

### Windows 10/11 x64

[Original combined beta for Windows](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/releases/download/v1.0.0-beta.1-windows/CHITTI-Setup-1.0.0-beta.1-x64.exe)

Run the EXE once. Setup installs for your Windows account and opens CHITTI. Node.js, Python and Qt are included. No separate runtime installation or administrator access is needed. The beta installer is unsigned and Windows may display a publisher warning or block it under application control. Keep your security settings in place and use the source version if blocked. Check its SHA-256 against the release checksum.

Choose Personal or Student. Click the robot to open its panel, drag it to move it, or open the workspace from the tray. Use **Open in browser** for the same data. Exit from the tray before reinstalling. The installed app keeps its own records in `%LOCALAPPDATA%\CHITTI\Data`. To move from the source version, export your JSON first and choose **Restore backup** in the installed app. Re-enter provider credentials after import. Removing the program leaves this data on your computer.

AI remains optional. Ollama, provider access, model weights and Tesseract are separate. [Windows build and test instructions](windows/BUILD.md).

### Browser and VS Code

Open CHITTI.code-workspace or use a terminal in the extracted folder with Node 22, npm and Python 3.12 available. For browser-only use you can skip Qt.

```sh
npm ci
npm run setup
npm run build
npm start
```

Open [CHITTI](http://127.0.0.1:3000). Use only one server on port 3000. For development, use npm run dev instead of building and starting. Before upgrading, back up both editions. See [recovery and testing](docs/M1.md).

## Browser companion

Open [the companion](http://127.0.0.1:3000/companion) in desktop Edge or Chrome and choose **Float Chitti**. Keep the original tab open. The window starts with just the robot. Click More or the robot to show the floating panel. Click the robot or × to collapse it. Small windows scroll within the tools area. Tasks share the web app database. Finish onboarding before using chat. Plan and Ideate prepare editable prompts. The arrow sends the message to your active provider. Replies and the full task list stay inside the floating window. Dictation requires local browser speech support. Windows voice typing is an optional alternative.

The timer and reminder run in memory while the companion is open. The browser supplies the floating window frame.

## Configure a model

1. Open Settings → AI providers → Add.
2. For Ollama, run Ollama locally with a downloaded chat model. Use `http://localhost:11434`, select **Find installed models** and enter or pick the exact model tag. For offline use, install dependencies and download your model first.
3. For OpenAI, Anthropic or Gemini, enter your provider API key and an available model ID. For Custom, enter the OpenAI-compatible base URL including its API prefix (usually `/v1`). Use HTTPS for remote services.
4. Save and test the connection. A test sends a short message and may incur provider charges. Choose **Make default** to enable chat and generation. You can edit the configuration to disable it.

Cloud calls are disabled by the initial $0 estimated allowance. Configure AI usage limits before testing paid services. Local Ollama does not require a paid allowance.

## Data and limitations

This release has no login. Run on loopback only and keep your workspace private. Records live in `prisma/dev.db`. Provider keys use AES-256-GCM with a separate local `.chiti-key` file. Protect both files. Export includes encrypted credentials, excludes the encryption key and may contain private text. Reset deletes both editions and the local key.

Only use trusted providers. Model calls include your name and edition. Personal adds active goals, recent tasks and monthly totals. Finance prompts add category totals and journal reflection sends the past seven days of entries. Student adds subjects, progress and exam details. PDF import sends extracted text to your model. Cloud providers may bill your account. No operator key is required. Scanned PDFs need OCR first. Smaller models may struggle with JSON or long documents.

Use one currency for all transactions. Grade forecasts assume weights total 100% and use unassigned weight as remaining work. The range is a history-based estimate, not a guarantee. Stay on the practice page during a timed attempt. Only submitted scores and weak topics are persisted.

## Next steps

See [ROADMAP.md](ROADMAP.md).

---

## Why Chitti exists

Chitti is built by **Amalakanti Siva Rama Surya Nandh**.

Its story begins in a school classroom.

Back then, projects were everything. The competition for marks was relentless — every assignment felt like a battle for 10 out of 10. Students didn't share resources with each other. Grades were treated as a zero-sum game: a classmate who did well was a classmate who ranked above you. So we all held our notes close, kept our best references to ourselves, and stayed quiet when someone asked for help. That was the culture.

One classmate — a kind, sincere person, strict with herself and generous with others — once asked if she could use my project resources for her own work. I said no. Not out of cruelty, but out of the same selfishness that ran through the whole classroom. I didn't help her.

That moment stayed with me.

Chitti is dedicated to her. If we had been close, "Chitti" is the name I would have called her. We live separate lives now, with our own responsibilities, and we are no longer in touch — but the lesson she taught me without ever meaning to is built into every part of this project:

> **Knowledge is for sharing, not hoarding.**
> **Learning multiplies when we help each other.**

Chitti is not a friend. Not a companion. It is a **teacher** — the kind of generous, patient, principled helper she always was, and the kind I wasn't when it mattered.

If Chitti helps even one student get the help I once refused to give, it will have been worth building.

— Amalakanti Siva Rama Surya Nandh

---

## License

[Apache License 2.0](LICENSE)

## Author

Amalakanti Siva Rama Surya Nandh
