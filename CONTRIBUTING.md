# Contributing to CHITTI

Start with an issue describing one user-visible outcome. For sensitive reports use [private reporting](SECURITY.md). Read the [architecture](ARCHITECTURE.md) before changing shared services.

1. Create a branch from main. Use synthetic records and a disposable database. Keep credentials, exports, databases, client materials and unreleased research out of Git.
2. Follow the existing strict TypeScript and Python style. Include tests for failure handling and privacy defaults. For a new dependency, record its purpose, license and any native binaries.
3. Run `npm ci`, `npm run setup`, `npm run verify` and `npm run build` using a fresh checkout. Test relevant Windows behavior using [the release guide](windows/BUILD.md).
4. Open a pull request with test results and migration or rollback notes. A maintainer reviews outside contributions. Resolve review conversations and pass the required check before merging.

Submit only work you have the right to contribute. Contributions to this community repository follow [Apache 2.0](LICENSE). Preserve attribution and identify third-party assets. See the [code of conduct](CODE_OF_CONDUCT.md).
