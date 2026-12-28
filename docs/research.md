# CHITTI Research Lab

## Run a comparison

Complete onboarding, save a provider in Settings, then open Research Lab in either edition. Select **Load example** or supply up to five questions and optional reference answers. Import a text PDF or paste notes to enable retrieval. Leave notes empty to establish a baseline. Select one or two providers, or enter a second installed Ollama tag alongside the configured one. Review the indicated call count before running.

Use the **View passage** links under each response to check its evidence. Record unsupported claims, missing facts and proposed changes in the review notes. Save the Markdown report before leaving the page or starting another run. The desktop window needs a relaunch to recognize Markdown downloads after upgrading. Copy report is also available.

The notes, questions and run results are temporary. The local server receives the source, extracts passages and calls only the models selected for that run. Each model receives the question and selected passages. References, user profile and unrelated personal records are excluded. A passage may contain private material. Review it before using a cloud provider or sharing a report.

## Pipeline and limits

1. POST `/api/research/source` accepts a multipart file named `file`. PDF text extraction is local. Limits are 10 MB, 200 pages and 120,000 characters. Image-only PDFs use local English OCR for up to ten pages.
2. POST `/api/research` accepts `configId`, `model`, `question` and optional `source` and `reference` strings. The UI schedules one request per question and model, sequentially. One attempt has a 120-second timeout.
3. Passage retrieval uses lexical BM25 ranking over paragraphs split into windows of up to 125 words with a 20-word overlap. The server includes up to three passages. A source with no lexical match skips generation. IDs identify extracted passages, not PDF page numbers. Lexical matching can miss paraphrases. The model is instructed to cite evidence but can still misquote or ignore it.
4. Each trial returns the answer, passages, elapsed model time and token F1, or an error. Scores compare lowercased token multisets after removing citation markers. The mean includes scored successes only. Latency excludes retrieval and includes loading and generation. Compare the number of failures alongside the means.

## Local proof of concept

One synthetic question asked where the school telescope was stored. The reference was “east lab”. The retrieved passage said the telescope was stored in the east lab. A separate passage about cows was excluded.

| Ollama model | Answer | Token F1 | Elapsed |
| --- | --- | ---: | ---: |
| llama3.2 | The school telescope is stored in the east lab. [S1] | 36% | 42.800 s |
| qwen3:4b-instruct | The telescope is stored in the east lab [S1]. | 40% | 34.518 s |

Both answers were correct on manual inspection. The extra words reduced overlap. A single example cannot establish which model is better. For a stronger study, fix a held-out question set, run with and without retrieval, repeat with alternating model order, and have reviewers score factual accuracy, citation support and appropriate abstention independently.

## Internship responsibility check

Based on the supplied responsibility list. This is a personal project evaluation and makes no claim of employer approval or deployment.

| Area | Evidence and remaining work |
| --- | --- |
| 1. AI, ML and deep learning research | LLM inference and retrieval experiments. AI Studio adds local output-layer LoRA tuning and ridge regression. Workbench compares logistic regression with a two-hidden-layer neural net. |
| 2. Application development | Working Windows and browser workspaces, AI chat, study tools and practice. |
| 3. Proofs of concept | Course-note QA and a two-model example above. |
| 4. Experiment pipelines | Sequential test sets, scoring, latency, failures and manual review. Save scored experiments in [Research Workbench](workbench.md). |
| 5. APIs and production readiness | Versioned local health, retrieval and run APIs with validation and conflict detection. Authentication, deployment controls, load testing and monitoring remain open. |
| 6. Emerging methods | Lexical RAG and benchmarking. AI Studio adds a study agent and local embedding search. Workbench benchmarks hybrid rank fusion. |
| 7. Collaboration | Assignments and selected experiments can be exchanged with teammates via JSON packets. Evidence of actual teamwork would require team records. |
| 8. Documentation | README, technical method and generated reports. |
| 9. Reviews | Activity logs support comments, requests for changes and approvals. Actual peer review requires reviewer participation. |
| 10. Improvement | Repeatable experiments support iteration. Compare matching runs by score and time against a chosen threshold. Company impact requires independent evidence. |

Run `npm test` for predictor and research unit tests, and `npm run check` for TypeScript validation.
