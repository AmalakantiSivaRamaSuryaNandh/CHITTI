# CHITTI development roadmap

[See the improvement checklist and verification evidence](IMPROVEMENTS.md).

**One space to think, plan & learn.**
Amalakanti Siva Rama Surya Nandh · Apache 2.0

This roadmap combines the desktop and platform specification with the solo developer plan. It replaces the previous phase list. It describes proposed work, not a release announcement. M1 is in beta testing. Next, prove the student workflow in **M2–M4** before taking on hosted services.

## Starting point

The current project uses Next.js, TypeScript, Prisma and SQLite with a Windows Python/Qt shell and a floating robot. Personal and Student share onboarding, chat, tasks, focus, reminders, settings and provider selection. Personal adds finance, goals and journaling. Student adds syllabus import, marks, grade prediction, generated materials and practice.

Keep [AI Studio](docs/studio.md), [Research Lab](docs/research.md) and [Research Workbench](docs/workbench.md). They already cover local adapter training, task proposals, document retrieval, OCR, score estimates, rubric feedback, model comparisons, run history and review packets. Earlier Windows and Edge smoke tests used sample data. They establish a baseline for regression tests. They do not establish readiness for school deployment, student outcomes or independent peer review.

## Decisions that reconcile the specifications

| Question | Proposed decision |
| --- | --- |
| Name and identity | Use **CHITTI** throughout. Keep the purple C and star, white robot, dedication and tagline. Use a patient teaching voice, explain reasoning, invite the learner to try, acknowledge uncertainty and avoid emotional dependency. |
| Two proposed rewrites | Extend the working app. Test Tauri 2 as a packaging alternative against Qt at M3. Switch only if the same database, tray, accessibility, float, local API, update and recovery tests pass and benchmarks justify migration. Maintain one desktop shell after the decision. |
| Local or hosted | Keep a free, account-free local path with SQLite, Ollama or user-selected keys. Offer accounts, managed inference, sync and school services separately. Never silently send local prompts to a cloud fallback. |
| Editions or modules | Personal and Student remain the default choices. Add Teacher after the learner pilot. Institution manages groups and policy. Parent is a limited linked role. Company is an optional later expansion. Users can hide modules without deleting records. |
| Languages and voice | Ship English first. Prioritize Telugu, Telugu-English transliteration (called Tanglish in the solo notes), Hindi and Hinglish. Confirm the display name with speakers and distinguish Tamil-English. Label Tamil, Kannada, Malayalam and other incomplete packs beta. Track interface, transcription and speech quality separately. |
| Scope and estimates | Treat code examples, quoted costs, prices, adoption targets and completion percentages as proposals. Use measured tests, pilot feedback and reviewed budgets to decide releases. |

## M1 · Recoverable local release

**Depends on** the current app. **First deliverable** is a complete backup and restore rehearsal with disposable data.

1. Inventory stored records, desktop preferences, provider secrets, attachments, experiment packets and model assets. Document what export includes. Add versioned import, automatic rotating backups, pre-migration snapshots, rollback and a recovery flow for credentials. Test corrupt, duplicate, older and interrupted imports. Preserve existing user data and the local key during upgrades.
2. Protect local credentials with the OS vault where available. Restrict desktop commands and origins, validate files and model outputs, cap upload sizes, redact logs and ask before sensitive actions. Add audit events without storing raw prompts. Test hostile instructions in documents, multilingual safety responses, crisis support, bullying and abuse reports with qualified reviewers before student pilots.
3. Add provider timeouts, cancellation, rate and spend limits, retry controls and explicit fallback choices. Show offline, busy, empty and error states. Let users install an Ollama model after showing disk and download requirements. Keep pending questions editable until sending is approved.
4. Add automated regression checks for both editions, APIs, migration and reset. Record cold-start, idle memory and inference latency on a named low-end Windows laptop. Target an interactive home in under four seconds with models loaded on demand.

**Exit test** — Restore an upgraded copy, compare record counts and sample content, recover from a failed migration and run offline with no external requests. Verify a denied action has no side effect.

## M2 · Daily use and accessible teaching

**Depends on M1.** Keep the first screen focused on Ask, Add task and Focus. Put secondary modules under More.

- Synchronize robot-only mode, click-to-open panel, drag position, monitor bounds, tray, shortcuts, themes and speech bubbles. Cover idle, focus, reminder, completion, sleep and listening. Show current task or timer, snooze, reset and progress after restart. Add opt-in morning briefs, daily plans and weekly summaries.
- Add guided onboarding for goals, weak subjects, language and provider. Include contextual help, a command palette, keyboard navigation, screen-reader labels, reduced motion, contrast, undo and clear confirmations. Lazy-load heavy screens. Reduce effects on battery and low-memory devices.
- Unify notes, tags, search, bookmarks and material previews. Add chat attachments, image support where available, edit, branch, retry, saved prompts and session resumption. Make memory inspectable, editable and removable. Keep finances, journals and student records separate by default.
- Extend Personal with habits, recurring tasks, calendar views, budget and goal reviews, reflection prompts and optional Kanban or timeline views. Keep coaching and cosmetic rewards optional.

**Exit test** — A new learner can set a task, focus, ask a question and find a note within five minutes. Check keyboard-only use, theme switching without flashing and offline restart in Edge and Windows.

## M3 · Study quality, languages and installation

**Depends on M2.** Deliver in small releases in the order below.

| Slice | Scope | Acceptance evidence |
| --- | --- | --- |
| Study loop | Notes and PDF chat with page citations, image scanning, OCR correction, syllabus-weighted exam plans, summaries, quizzes, viva, flashcards, spaced repetition, mistake journal, weak-topic views and adaptive revision. | A scanned lesson becomes a reviewed topic, practice attempt and scheduled revision. Unsupported questions produce an uncertainty response. Show sample size and limitations on predictions. |
| Research quality | Compare direct answers, lexical, embedding and hybrid retrieval on held-out multilingual questions. Track model version, source snapshot, prompt, latency, cost, citation accuracy, abstentions and human feedback. Test agents with reversible, approved actions. | Publish a reproducible report with baseline, failures and decision. Keep token overlap separate from correctness. Repeat tuning tests on unseen examples. |
| Language and calls | Translate UI, notifications and help. Add optional local Whisper recognition and Piper speech with push-to-talk, silence detection, interruption, stop, microphone indicator and text fallback. Test mixed-language explanations, viva and pronunciation. | Speakers review each supported language on representative hardware. Denying microphone access preserves typed chat. Offline voice works after optional model installation on supported devices. |
| Windows distribution | Compare Qt and Tauri, package the chosen runtime, database migrations and optional voice sidecar. Add signing, integrity checks, staged updates, rollback, opt-in crash reports and uninstall choices. | Install on a clean Windows account without developer tools. Upgrade, interrupt an update, recover, then uninstall while preserving an opted-in backup. |

## M4 · Ten-learner pilot

**Depends on M3 and consent arrangements.** Prepare a plain-language privacy notice, deletion instructions, support channel, feedback form and issue severity guide. Use synthetic data for the internal rehearsal. Obtain appropriate permissions before recruiting learners.

Observe first launch and the five-minute workflow. Run seven days of study tasks across mixed languages and devices. Record installation failures, independent task completion, wrong answers, time to first useful response, return use and accessibility barriers. Collect minimal opt-in metrics without chat, note or journal content.

**Exit test** — Publish an anonymized pilot summary with denominators, outstanding issues and a retest log. Resolve data loss, unsafe disclosures and blocking failures before expansion. Revisit feature cuts if onboarding fails.

## M5 · Optional accounts, sync and Android

**Depends on M4.** Start with the smallest cross-device workflow. Continue local-only releases independently.

- Choose a hosted or self-hosted backend after comparing PostgreSQL with managed options such as Supabase. Add identity, revocable sessions, per-user isolation, explicit local-to-account import, deletion and export. Keep secrets server-side. Add versioned schemas, conflict review, offline queues, deletion markers and retry-safe writes.
- Build an Android companion for tasks, notes, flashcards, reminders, practice, study progress and optional chat. Support permission denial and offline use. Treat overlay bubbles as optional. Defer iOS until Android usage justifies maintenance.
- Add versioned API documentation, integration tests, quotas, health and latency dashboards, incident procedures and recovery drills. Separate user-provided inference from a possible hosted gateway.

**Exit test** — Install a real APK on a low-end phone. Create, edit, conflict and delete records across Windows, browser and phone while offline. Reconnect without duplicates or resurrected records. Verify one account cannot access another and the local app still works signed out.

## M6 · Teacher, family and institution pilots

**Depends on M4 for local Teacher tools and M5 for shared data.**

1. **Teacher** — Add lesson plans, differentiated worksheets, reusable classroom packs, classroom presentation, attendance trends, gradebook and reviewed grading suggestions. Add class codes, assignment files, submissions, feedback and resubmission. Keep final grades and academic integrity decisions with the teacher.
2. **Parent** — Require an approved, revocable link. Show permitted progress, strengths, weak topics and exportable weekly reports. Exclude private chats, journals, finances and raw voice data.
3. **Institution** — Add school administration, roster import, staff roles, SSO, policies, audit and retention controls, aggregate reporting, backups and restore. Provide a Docker deployment, upgrade guide and self-hosting runbook. Pilot one class before a whole school.
4. **Team review** — Extend portable packets to authenticated discussions, ownership, version history, independent approval and issue closure. Track changes through a repeat benchmark and reviewer sign-off.

**Exit test** — Demonstrate assignment through feedback and parent report with separate accounts. Test invalid join codes, revoked links, cross-class and cross-school access denial, account removal and institution restore. Obtain teacher review of educational outputs.

## M7 · Public launch and optional paid services

**Depends on M4 for public local distribution, M5 for hosted plans and M6 for school offerings.** Public release and billing are separate decisions.

- Publish downloads, supported-device limits, setup guides, accessibility notes, changelog, help, privacy, terms, account deletion, refund and contact pages. Review applicable obligations before collecting student data or charging.
- If managed AI is viable, test free and paid entitlements, usage budgets, server-side enforcement, signed payment notifications, duplicate events, cancellation and refunds in a sandbox. Evaluate Razorpay and hosted inference providers against actual cost and support needs. Preserve the free local path.
- Treat **100 learners** as a supervised college pilot, **1,000** as an Android distribution and capacity review, and **10,000** as a school support, staffing and exam-season load scenario. These are planning checkpoints. At each checkpoint review retention, incidents, support backlog, unit costs, translation needs and recovery capacity before expansion.

**Exit test** — Produce a go/no-go record with pilot evidence, load and recovery results, support ownership and a rollback plan. Require successful sandbox reconciliation and reviewed policies before enabling live billing.

## M8 · Extensions and longer-term research

Prioritize these independently against user demand. Each item needs an owner, a small prototype and a stop criterion.

| Track | Candidate work | Entry condition |
| --- | --- | --- |
| Portability | Anki, Markdown, Obsidian, Notion, calendar and iCal, Drive, email reminders, GitHub, Slack, Discord and webhooks. | Scoped consent, revocation, retry tests and clear export previews. |
| Distribution | Chrome, Firefox and Edge extensions, macOS and Linux installers, Python and npm clients, documented plugin API and installable module marketplace. | Stable API contracts, minimal extension permissions, signed releases and isolated plugin permissions. |
| Learning and community | Mind maps, session replay, reflection, study paths, prompt coaching, optional focus blocking, exam practice mode, skills badges, missions, cosmetic skins, classmate help, peer tutoring, shared galleries, teacher following, annotations and live study. | Validate learning benefit first. Require consent, moderation, reporting and safety review for sharing. Avoid public student profiles by default. |
| Advanced research | Multi-agent studies, personal adapters, shared knowledge graphs, isolated code execution and consented, de-identified research datasets. Explore wearables or AR/VR only after a demonstrated use case. | Establish a baseline, resource budget, isolation plan and independent evaluation. |
| Company edition | Document QA with citations, onboarding, skills, training, meetings, team knowledge and compliance workflows. | Validate distinct demand and separate organizational access from student records. |

## Release checklist

For each milestone, record the build, dataset version, responsible person, supported devices, expected behavior, result, known failures and rollback steps. Run `npm test` and `npm run check`. Repeat affected end-to-end workflows in Windows and a browser with an isolated database. Test the floating robot where applicable. Add actual-device and role-isolation tests when those surfaces ship. Mark untested platforms explicitly.

## Source map

| Planning input | Where the work landed |
| --- | --- |
| *Build a complete, production-ready.txt* — identity, editions, desktop, platform and Company proposals | Baseline, decisions, M1–M3, M5–M8 |
| Same file, topics 1–16, 17–28, 29–36 and 37–45 | Reliability and safety in M1, UX and data in M2, model workflows in M2–M3 |
| Same file, topics 46–55, 56–62, 63–72, 73–80 and 81–94 | Study in M3, teaching in M6, integrations and community in M8, research and hosting in M3 and M5–M8 |
| *chiti solo version.txt* — repeated implementation drafts and versions 11–20 | Onboarding and storage in M1–M2, voice and design in M2–M3, accounts and dashboards in M5–M6, analytics and launch in M4 and M7 |
| Solo “Start” checklists 1–6, 7, 8 and 9–11 | Installer, localization, performance and recovery in M1–M3, payment review in M7, mobile and roles in M5–M6, pilot in M4, growth in M7 |
| Previous repository phases 2–10 | Teacher, institution and Docker in M6, desktop packaging in M3, Android in M5, marketplace, extensions, packages and plugins in M8 |
