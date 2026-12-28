# CHITTI Research Workbench

Finish onboarding in either edition, open Research Lab and choose Open Research Workbench. The browser and Windows application use the same SQLite store. Use synthetic or anonymized evaluation data. Runs are saved immediately. History displays the 60 most recently created runs. Settings export includes all runs and reset removes them.

## Experiments

1. Model training accepts 8–500 rows of attendance percentage, quiz percentage and pass indicator (0/1). The last quarter, rounded up, is reserved for evaluation. The browser trains logistic regression and a 2–6–4–1 network using deterministic initialization, tanh hidden layers, sigmoid output and stochastic gradient descent with learning rate 0.06. Compare accuracy at threshold 0.5. Time covers training and evaluation. Avoid repeated students across splits. The small synthetic example demonstrates mechanics only. Never use it to make grading decisions.
2. API checks tests the database and history routes. Provider selected means a default exists. Use Settings to test model connectivity.
3. Retrieval benchmarks 2–20 question and correct passage pairs, one per line separated by a vertical bar. Run ollama pull nomic-embed-text before first use. Each question has one designated correct passage. BM25 and cosine search each return up to three candidates. Reciprocal rank fusion adds 1/(60 + rank) across the lists with ties resolved by first occurrence. The hybrid time includes both sequential retrieval passes. Repeat cold and warm trials separately.
4. Team handoff records an assignment. Choose Prepare packet, copy the JSON and share it manually. A teammate can paste it into Team handoff, import, review, then prepare a return packet. Re-importing merges distinct note IDs and rejects conflicting content. Packets include the selected experiment data and full discussion. Inspect them before sharing. Names and imported results are unverified.
5. Technical review records comments, requests for changes and approvals. Include a commit or design reference, findings, reproduction steps and recommended changes. The activity log preserves earlier decisions.
6. Improvement compares results with identical stored evaluation data and metric. Choose a baseline and candidate, set a minimum gain and record the conclusion. Positive latency change means slower. Compare timings on the same hardware. Research Lab can save scored LLM comparisons with complete references. Token F1 measures wording overlap. Source excerpts are excluded from saved scores, so check source equivalence separately and keep the Markdown report for audit.

## Local v1 API

Keep the server on loopback. No login, verified identity, network deployment or multi-tenant access controls are provided.

| Method | URL | Behavior |
| --- | --- | --- |
| GET | /api/v1/health | Database readiness, elapsed milliseconds, default selection. Returns 503 on database failure. |
| GET | /api/v1/runs | Most recent 60 packets, newest first. |
| POST | /api/v1/runs | Send application/json and x-chitti header set to workbench. Use a prepared packet as the contract. New records return 201, merges 200, invalid content 400, conflicts 409, oversized packets 413 and unsupported headers 415. Maximum 500000 bytes and 100 notes per run. |
| POST | /api/v1/retrieval | JSON object with data containing evaluation pairs. Uses local Ollama. Returns method, score, ms and detail for each ranking. |

See lib/workbench.ts for packet validation. Run npm test and npm run check before changing this contract. The app supports research and team processes. Evidence of independent review, product deployment and impact must come from real use.
