# Contributing to CHITTI

Start with an issue describing one user-visible outcome. For sensitive reports use [private reporting](SECURITY.md). Read the [architecture](ARCHITECTURE.md) before changing shared services.

1. Create a branch from main. Use synthetic records and a disposable database. Keep credentials, exports, databases, client materials and unreleased research out of Git.
2. Follow the existing strict TypeScript and Python style. Include tests for failure handling and privacy defaults. For a new dependency, record its purpose, license and any native binaries.
3. Run `npm ci`, `npm run setup`, `npm run verify` and `npm run build` using a fresh checkout. Test relevant Windows behavior using [the release guide](windows/BUILD.md).
4. Open a pull request with test results and migration or rollback notes. A maintainer reviews outside contributions. Resolve review conversations and pass the required check before merging.

## Phase 2 checks

Use Node 22.23.2, Python 3.12 and Microsoft Edge. Install the developer tools with `npm ci` and `python -m pip install --only-binary=:all: --no-deps ruff==0.14.10`. The installer does not require these developer tools.

- `npm run lint` checks TypeScript with ESLint and tracked Python source directories with Ruff. To opt in to local lint and test checks, run `npm run hooks:install` only if you have no existing Git hooks path.
- `npm run coverage` reports executed library code. GitHub Actions uploads the library report for 14 days. This metric excludes UI and native code.
- After setup and a production build, `npm run test:browser` tests both editions using temporary data and Edge without a model. The accessibility checks cover selected rules on onboarding and the dashboards. Perform separate screen-reader, contrast and keyboard checks before release.
- `npm run test:release` adds local Ollama chat and study material, recovery, and Qt checks. Install llama3.2 in Ollama and the dependencies from desktop/requirements.txt. Keep ports 3265, 3274, 3275 and 3276 available. Test fixtures belong under the ignored work folder.
- The Windows workflow installs each build on a fresh runner, checks the included notices, creates and verifies edition data, and repeats those checks after reinstall. Separate jobs start from each pinned beta 1 installer. Signing still requires a trusted publisher identity and independent verification.

## Phase 3 checks

- Run `npm run rehearse` to verify the packaged migration sequence, rollback on invalid SQL, repeated startup and four indexed query plans. Keep the original migration intact and append new steps.
- After a production build, run `npm run benchmark:editions` with Edge, local Ollama, llama3.2 and free port 3265. This starts a fresh server and disposable database for each edition. Each result measures first page load after server readiness, JavaScript heap after a short idle period and full local response time including storage. It excludes desktop startup, GPU and total process memory.
- The arithmetic check expects 4 on the first line. It records whether the entire response was one digit separately. An unexpected answer fails the check even if streaming and storage worked. Repeat measurements on the same machine before drawing performance conclusions.
- In both editions the browser and packaged desktop tests stop an in-progress loopback reply. They check that the connection closes and the partial text stays out of saved messages. Live cloud models are outside this test.

Submit only work you have the right to contribute. Contributions to this community repository follow [Apache 2.0](LICENSE). Preserve attribution and identify third-party assets. See the [code of conduct](CODE_OF_CONDUCT.md).
