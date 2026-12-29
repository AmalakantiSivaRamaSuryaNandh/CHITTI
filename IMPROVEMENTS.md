# CHITTI improvement tracker

**72 checked items out of 265 planned slots.** The checklist supplied 255 descriptions. Category 24 reserves ten unspecified items. Checked items reflect repository settings, implementation or documented evidence in this branch. Open items include partial implementations and items still awaiting validation. This count is not a security or commercial readiness score.

## Release priorities

1. Privacy and licensing. Review the [data flow](PRIVACY.md), [incident response](SECURITY.md) and [component records](THIRD_PARTY_NOTICES.md). Complete independent review of actual distribution terms, unexplained native components and child privacy before school use.
2. Quality and release integrity. Verify the Windows tests, get trusted signing approval, test signed artifacts, and rehearse version-to-version upgrades. Keep existing beta checksums stable.
3. Personal and Student. Measure startup, resource use, accessibility, AI output reliability and recovery using synthetic data before adding hosted features.
4. Longer term. Use the [roadmap](ROADMAP.md) for research, plugins, education and hosting milestones. Keep unpublished research, credentials and future proprietary work outside this repository.

## Evidence and limits

- Phase 3 adds 10 indexes and limits dashboard rows and fields. Run npm run rehearse to check four SQLite query plans, migration recovery and repeated desktop startup. The browser tests stop a simulated provider stream in both editions and check saved history. The Windows workflow tests clean installs and upgrades from beta 1 in separate profiles.
- [Phase 2 coverage](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/actions/runs/52409329406) reports exercised library files only. Each release check uploads a report for 14 days.

- [Phase 2 checks](CONTRIBUTING.md#phase-2-checks) include 27 library tests, a targeted accessibility smoke test and [Windows tests for each edition](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/actions/runs/52409324278). The release checks use disposable records. Provider outage tests use simulated failures. Installer signatures and review of third-party redistribution terms are pending.

- GitHub reported secret scanning, push protection, private reporting and Dependabot security updates enabled. Main requires the GitHub Actions verify check, an up-to-date pull request and resolved conversations. It blocks deletion and force pushes. A second reviewer is not required for this solo project.
- Six branches were checked before opening this review. Main contained the history of release/edition-build and release/editions (both d38b0ce), release/personal-student-beta-1 (79e5550) and release/windows-beta-1 (ca105be). The gh-pages branch publishes the site. All six were retained.
- [Earlier installer tests](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/actions/runs/52392551108) exercised installation, profile persistence on a same-version reinstall and uninstall. [Current Windows run](https://github.com/AmalakantiSivaRamaSuryaNandh/CHITTI/actions/runs/52401285421) checks this branch's source build and inventories. Neither is a cross-version upgrade test.
- Contact masking is approximate. A loopback endpoint can forward data. The content security policy currently limits forms, frames, plugins and base URLs. Further hardening, backup encryption, audit work, legal clearance and trusted signing are open.

## 1. Source quality (3/10)

[Evidence](tsconfig.json)

- [ ] Remove duplicate code
- [ ] Remove unused dependencies and functions
- [x] Enable strict TypeScript checks
- [x] Add ESLint and Ruff
- [ ] Standardize naming
- [ ] Improve modularity
- [ ] Introduce service and repository layers
- [ ] Improve error handling
- [ ] Standardize logging
- [x] Add pre-commit checks

## 2. Application security (5/12)

[Evidence](SECURITY.md)

- [ ] Review Git history for exposed secrets
- [x] Enable secret scanning
- [x] Enable push protection
- [ ] Enable CodeQL
- [ ] Review API access controls
- [ ] Enforce actual request body sizes
- [x] Add a content security policy
- [ ] Test CSRF and origin protections
- [ ] Review custom provider endpoints
- [ ] Independent security assessment
- [x] Create a threat model
- [x] Define incident response procedures

## 3. Privacy and data protection (2/10)

[Evidence](PRIVACY.md)

- [x] Publish privacy policy
- [x] Require consent for sensitive context
- [ ] Mask personal information
- [ ] Encrypt portable backups
- [ ] Improve deletion controls
- [ ] Define retention policies
- [ ] Protect local databases
- [ ] Provide local-only AI modes
- [ ] Add export controls
- [ ] Review student and child privacy requirements

## 4. Licensing (3/11)

[Evidence](THIRD_PARTY_NOTICES.md)

- [x] Keep Apache 2.0 for community code
- [ ] Review npm licenses
- [ ] Review Python licenses
- [ ] Review Qt and PySide redistribution
- [ ] Review Chromium and WebEngine notices
- [x] Add third-party notices
- [ ] Ship applicable license texts
- [x] Generate software bill of materials
- [ ] Review model licenses
- [ ] Review dataset licenses
- [ ] Document commercial licensing strategy

## 5. Intellectual property (3/10)

[Evidence](TRADEMARK.md)

- [ ] Clear CHITTI trademark
- [ ] Review registration
- [ ] Document code ownership
- [ ] Protect logo and mascot rights
- [x] Create brand guidelines
- [ ] Separate future proprietary modules
- [x] Document contributor rights
- [ ] Evaluate patent eligibility before disclosure
- [ ] Protect unpublished research
- [x] Maintain asset register

## 6. System architecture (3/10)

[Evidence](ARCHITECTURE.md)

- [ ] Separate shared and edition features
- [x] Define service boundaries
- [ ] Introduce background processing
- [ ] Add beneficial caching
- [ ] Standardize API responses
- [x] Introduce API versioning
- [x] Document architecture diagram
- [ ] Define plugin interfaces
- [ ] Add feature flags
- [ ] Separate local and hosted configurations

## 7. Database and storage (5/10)

[Evidence](scripts/rehearse.py)

- [ ] Review schema and relations
- [x] Improve indexes
- [x] Test migration rollback
- [x] Check database integrity
- [ ] Review finance precision
- [ ] Rotate automatic backups
- [x] Version backup format
- [x] Test corrupted backups
- [ ] Design PostgreSQL architecture
- [ ] Design tenant isolation

## 8. Authentication before hosting (0/9)

- [ ] Design authentication
- [ ] Implement sessions
- [ ] Add roles
- [ ] Add MFA
- [ ] Support account recovery
- [ ] Manage device sessions
- [ ] Isolate tenants
- [ ] Define administrator permissions
- [ ] Add security audit events

## 9. Artificial intelligence (1/12)

[Evidence](lib/privacy.ts)

- [ ] Improve provider routing
- [ ] Check provider health
- [ ] Implement cancellation
- [ ] Control retries
- [ ] Track actual tokens
- [ ] Track model costs
- [ ] Benchmark models
- [ ] Validate structured outputs
- [x] Customize AI memory
- [ ] Improve multilingual generation
- [ ] Detect capabilities
- [ ] Create model cards

## 10. AI safety (0/10)

- [ ] Improve prompt injection defenses
- [ ] Set document trust boundaries
- [ ] Limit agent permissions
- [ ] Confirm sensitive actions
- [ ] Evaluate multilingual safety
- [ ] Improve harmful-content handling
- [ ] Measure hallucinations
- [ ] Indicate uncertainty
- [ ] Require human educational oversight
- [ ] Test age-appropriate behavior

## 11. Research and knowledge (2/10)

[Evidence](docs/workbench.md)

- [ ] Improve retrieval
- [ ] Verify citations
- [x] Evaluate hybrid retrieval
- [ ] Track source provenance
- [x] Track experiments
- [ ] Make workflows reproducible
- [ ] Version datasets
- [ ] Organize papers
- [ ] Export bibliographies
- [ ] Create evaluation datasets

## 12. Personal (0/10)

- [ ] Improve tasks
- [ ] Recurring tasks
- [ ] Habit tracking
- [ ] Goal improvements
- [ ] Calendar integration
- [ ] Expense categories
- [ ] Financial reporting
- [ ] Journal privacy
- [ ] Weekly and monthly reviews
- [ ] Custom dashboards

## 13. Student (0/12)

- [ ] Syllabus parsing
- [ ] Multilingual syllabus
- [ ] Spaced repetition
- [ ] Flashcard scheduling
- [ ] Adaptive tests
- [ ] Grade calibration
- [ ] Weak topics
- [ ] Study timetable
- [ ] Answer explanations
- [ ] Learning analytics
- [ ] Source citations
- [ ] Offline study materials

## 14. Teacher and institution (0/10)

- [ ] Classrooms
- [ ] Assignments
- [ ] Progress dashboards
- [ ] Teacher reviews
- [ ] School access controls
- [ ] Parent access
- [ ] Institution reporting
- [ ] Attendance integrations
- [ ] Organization settings
- [ ] Education privacy validation

## 15. Desktop (0/10)

- [ ] Startup performance
- [ ] WebEngine permissions
- [ ] Process lifecycle
- [ ] Multiple monitors
- [ ] Tray behavior
- [ ] Accessibility
- [ ] Notifications
- [ ] Sleep and resume
- [ ] Low-memory devices
- [ ] Workspace isolation

## 16. Windows installation (4/11)

[Evidence](windows/BUILD.md)

- [ ] Sign installers
- [x] Publish versioned checksums
- [ ] Add release attestations
- [x] Test clean install
- [ ] Test upgrades between versions
- [ ] Test rollback
- [x] Test uninstall
- [ ] Improve error reporting
- [ ] Review bundled runtimes
- [x] Publish installer notices
- [ ] Independent binary verification

## 17. Frontend and UX (0/11)

- [ ] Design consistency
- [ ] Onboarding
- [ ] Empty states
- [ ] Loading states
- [ ] Error recovery
- [ ] Responsive layouts
- [ ] Keyboard navigation
- [ ] Screen readers
- [ ] Contrast
- [ ] Reduced motion
- [ ] Multilingual UI

## 18. Performance (1/10)

- [ ] Cold start
- [ ] Idle memory
- [x] Database query optimization
- [ ] Lazy loading
- [ ] Bundle size
- [ ] AI latency
- [ ] Python profiling
- [ ] OCR optimization
- [ ] Job limits
- [ ] Performance regression benchmarks

## 19. Quality assurance (8/12)

[Evidence](tests/privacy.test.ts)

- [x] Expand unit tests
- [ ] API integration tests
- [x] End-to-end tests
- [ ] Security regression tests
- [x] Accessibility tests
- [x] Migration tests
- [x] Backup and restore tests
- [x] Installer lifecycle tests
- [ ] AI evaluation tests
- [x] Provider outages
- [x] Publish coverage
- [ ] Release acceptance automation

## 20. DevOps (5/10)

[Evidence](.github/workflows/build-editions.yml)

- [x] Automate builds
- [x] Automate linting
- [x] Automate dependency scanning
- [ ] Automate license scanning
- [x] Pin CI actions
- [x] Restrict token permissions
- [ ] Protect publishing environments
- [ ] Sign artifacts
- [ ] Release provenance
- [ ] Reproducible builds

## 21. Repository (8/10)

[Evidence](.github/dependabot.yml)

- [x] Protect main
- [x] Review six existing branches
- [x] Enable Dependabot
- [x] Pull request template
- [x] Issue templates
- [x] Enable private reporting
- [x] Establish semantic versioning
- [ ] Separate proprietary repositories
- [ ] Improve release organization
- [x] Add repository topics

## 22. Documentation (15/15)

[Evidence](README.md)

- [x] Improve README
- [x] Security policy
- [x] Privacy policy
- [x] Attribution notice
- [x] Third-party notices
- [x] Trademark guidance
- [x] Contributor guide
- [x] Code of conduct
- [x] Changelog
- [x] Architecture
- [x] Threat model
- [x] Support guide
- [x] Citation file
- [x] API documentation
- [x] Troubleshooting

## 23. Mobile and cloud (0/10)

- [ ] Validate Android demand
- [ ] Design secure sync
- [ ] Offline-first sync
- [ ] Conflict handling
- [ ] Account deletion
- [ ] Cloud APIs
- [ ] Monitoring and alerts
- [ ] Disaster recovery
- [ ] Availability targets
- [ ] Evaluate iOS

## 24. Business and monetization (0/10)

- [ ] Unspecified business task 1
- [ ] Unspecified business task 2
- [ ] Unspecified business task 3
- [ ] Unspecified business task 4
- [ ] Unspecified business task 5
- [ ] Unspecified business task 6
- [ ] Unspecified business task 7
- [ ] Unspecified business task 8
- [ ] Unspecified business task 9
- [ ] Unspecified business task 10

## 25. Marketing and community (4/10)

[Evidence](site/index.html)

- [x] Improve website
- [x] Publish screenshots
- [ ] Demo videos
- [x] GitHub discovery
- [x] Public roadmap
- [ ] Opt-in feedback
- [ ] Community discussions
- [ ] Technical articles
- [ ] Academic collaboration
- [ ] Release announcements
