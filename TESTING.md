# FreeDice Testing and Verification

Testing occurs throughout milestones; Milestone 07 is comprehensive final verification, not the start of testing. Statuses: **Passed**, **Failed**, **Pending**, **Blocked**, **Unverified**. Record only checks actually performed, with scope, date, environment, command or procedure, result, and evidence. Keep automated results separate from manual results.

## M01-B01 — Environment inspection

**Status: Passed (accepted).** Read-only inspection recorded: project directory `/Users/honey/Desktop/apps/freedice/freedice`; empty at inspection; macOS 26.6.2, arm64; Node.js v25.2.1; npm 11.6.2; Git 2.52.0. No Git repository existed at that time. No file or system changes were made during that batch.

## M01-B02 — Initialization checks

| Check | Status | Result |
|---|---|---|
| Master Plan file readable | Passed | Root `MASTER_PLAN.md`, 858 lines; preserved as supplied. |
| Git initialized on `main` | Passed | User initialized manually; Worker subsequently verified repository root and main. |
| Six authorized files present/readable | Passed | All six present/readable; Helper accepted M01-B02. |
| Full plan preserved | Passed | Supplied canonical plan retained; M01-B02 accepted. |
| Documentation consistency | Passed | M01-B02 accepted; historical Git blocker resolved. |
| No unapproved files/dependencies | Passed | Six authorized files were the only working-tree files in M01-B02. |
| Git working tree status | Passed | Six untracked authorized files, no commits or remotes, verified after manual initialization. |

## Automated test record

| Date | Scope / command | Status | Result / evidence |
|---|---|---|---|
| — | No automated application tests run in M01-B02; no application code or dependencies are in scope. | Pending | — |

## Manual test record

| Date | Device/browser | Procedure | Status | Result / evidence |
|---|---|---|---|---|
| — | — | No product-level manual tests run. | Pending | — |

## Approved testing responsibilities

Codex: unit and integration tests, type checking, build verification, headless physics, collision stress tests, 100,000-roll fairness testing, statistical analysis, bundle-size analysis, automated regression tests. User: dice appearance, realistic movement, swipe, camera, glass, sound, actual mobile experience, actual iOS Safari testing. ChatGPT: progress and report review. User: final approval. Codex may perform manual browser tests only when explicitly requested and tools/environment permit.


## M01-B03 — Automated verification (2026-11-26)

Environment: macOS ARM64, Node 25.2.1, npm 11.6.2. Verified within batch scope by Helper acceptance; outstanding compatibility checks below remain pending.

| Check / command | Status | Evidence |
|---|---|---|
| npm registry metadata | Passed | Stable tags, engines, licenses and exact versions recorded in DECISIONS.md. Initial sandbox DNS lookup failed; approved elevated npm access succeeded. |
| npm install | Passed | Exact direct pins installed; lockfile generated. |
| npm ci | Passed | Clean lockfile installation succeeded; no dependency changes required. |
| Exact-pin/lockfile assertion | Passed | Every direct version is numeric exact; package.json, root lockfile and resolved lockfile entries match. |
| npm run build | Passed | tsc --noEmit, Vite build, and declaration-only tsc passed, including after npm ci. |
| npm run smoke | Passed | Three.js r187 imported and vector math checked; Rapier 0.21.0 WASM initialized; compiled ESM marker imported and asserted. No physics simulation or rendering performed. |
| Build inspection | Passed | dist/freedice.js: 61 bytes; dist/index.d.ts: 45 bytes. Temporary marker only, no distribution/performance claims. |
| npm audit --json | Passed | Zero known vulnerabilities (all severities). No forced fixes applied. |
| License metadata inspection | Passed | Direct and transitive license identifiers reviewed; findings and remaining release obligations in DECISIONS.md. |
| Existing files | Passed | All six retained. MASTER_PLAN.md, AGENTS.md and .gitignore SHA-256 unchanged; three management records updated as authorized. |
| Git | Passed | main, no commits/remotes; authorized new files untracked; node_modules and dist ignored. |
| Node 24 LTS execution | Unverified | Baseline recommended, installed runtime unchanged. |
| Browser/WebGL, CDN and offline distribution | Pending | Node smoke does not establish browser support. Test Chrome/Firefox/Edge/Safari, iOS Safari and Android Chrome, WASM loading/CSP, real rendering and bundled offline integration in later authorized batches. |

No development server, lint framework, full test framework, dice functionality, commit, remote or publication was created.


## M01-B04 — Compatibility inspection (2026-11-26)

- Passed: read repository rules, plan structure and management records; established all eleven source module directories, demo, tests and docs. Entry point, existing smoke and build configurations unchanged.
- Blocked: typescript-eslint 8.74.0 registry peer range is TypeScript >=4.8.4 <6.1.0; installed TypeScript is 7.0.2. No unsupported install, peer override or dependency replacement performed.
- Candidate only: Vitest 4.1.12 supports Node >=24 and Vite ^8.0.0. Latest Vitest 5.1.2 excludes installed Node 25 in its engine range. ESLint 10.15.0 and @eslint/js 10.0.1 are candidate versions, not installed or selected as final pins.
- Pending: testing/linting setup, new dependency installation and lockfile update, reproducible install, lint/test execution and failure-detection checks, updated audit/license review, regression build/smoke verification. No results claimed for these checks in this batch.
- Node 24 baseline and real-browser/CDN/offline compatibility remain outstanding from M01-B03.


## M01-B04 continuation — Reusable routine workflow

M01-B04 implemented pending Helper review. The earlier TypeScript compatibility blocker is resolved by the authorized 6.0.3 selection. Testing tools: Vitest 4.1.12; ESLint 10.15.0; @eslint/js 10.0.1; typescript-eslint 8.74.0. See DECISIONS.md for requirements and rationale.

From a terminal:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm ci
npm run verify
```

`npm ci` installs exact locked dependencies and requires registry access or a populated cache. Routine verification itself uses local tools and requires no AI, paid services or external APIs. It does not change source or apply dependency fixes. Build regenerates ignored dist artifacts.

Individual checks:

| Command | Purpose / expected success |
|---|---|
| npm run lint | ESLint JS/TS recommended rules; zero errors or warnings; exit 0. No --fix. |
| npm run typecheck | Strict tsc --noEmit for source, TS configs and tests; exit 0. |
| npm run test | Vitest routine tests; currently 1 file / 1 test passed; exit 0. |
| npm run build | Strict typecheck, Vite production ESM build and declarations; exit 0. |
| npm run smoke | Run after build; PASS line for built marker, Three.js and Rapier WASM; exit 0. |
| npm run verify | Lint → build (includes typecheck once) → test → smoke; all pass; exit 0. |

Failure handling: any non-zero exit means verification failed. Read the first diagnostic, correct only the authorized issue, rerun the affected command, then run verify if changes warrant a full regression check. Do not use forced installs or automatic audit fixes to bypass incompatibilities. `echo $?` immediately after a command shows its exit status in the current macOS shell. Never mark a failed or unexecuted check passed. A missing build can cause smoke failure; build first. Future tests belong under tests/routine/*.test.ts (nested directories allowed); future expensive tests remain outside this include pattern and outside verify.

### Results — 2026-11-26, macOS ARM64 / Node 25.2.1 / npm 11.6.2

| Check | Status | Evidence |
|---|---|---|
| npm ci | Passed | Clean installation completed without peer conflicts. |
| Exact pins / lock consistency | Passed | All direct versions numeric exact and matching manifest, lockfile root/resolved entries and installed package versions. |
| npm run verify | Passed | One complete successful suite: lint, strict typecheck, JS/declaration build, 1 Vitest test, existing smoke. |
| Controlled lint/verify failure | Passed | Temporary unused variable caused verify exit 1 at lint; later stages stopped. |
| Controlled Vitest failure | Passed | Temporary true/false assertion caused targeted test exit 1. |
| Probe cleanup | Passed | Both newly created temporary files removed in finally blocks. No existing files changed by probes. |
| Output/regression checks | Passed | Existing marker and Three.js/Rapier checks passed. dist contains only freedice.js (61 bytes) and index.d.ts (45 bytes); no test/lint tooling bundled. |
| npm audit --json | Passed | Zero known vulnerabilities across all severities; no fixes applied. |
| License review | Passed within batch scope | Direct MIT/Apache-2.0 and transitive license metadata reviewed; obligations recorded in DECISIONS.md. Installed notices retained; final release packaging review pending. |
| Existing structure/files | Passed | All eleven source modules, demo/tests/docs retained; existing source entry, smoke and Vite build preserved; MASTER_PLAN.md unchanged. |

Node 24 baseline execution, actual browsers, WebGL, CDN and offline delivery remain unverified/pending as recorded for M01-B03. No dice behavior, extended simulations, server, commits, remotes or publication introduced. This batch does not verify future functional requirements.


## M01-B05 — Foundation acceptance and checkpoint (2026-11-26)

Helper clarified that Node 24 LTS execution is a pending compatibility check, not a Foundation acceptance criterion. Node 25.2.1 on macOS ARM64 passed the user-executed complete `npm run verify` (lint, strict typecheck, Vite build, 1 Vitest test, Three.js r187 import, Rapier 0.21.0 WASM initialization and built ESM import; approximately six seconds). No suite rerun in M01-B05. Prior `npm ci`, lock consistency, audit, failure probes and artifact inspection remain recorded under M01-B04.

Foundation acceptance reviewed: project/Git/documentation initialized; approved stack dependencies installed; build, lint and strict typecheck passed; local reproducible lockfile and modular source layout present. Node 24 compatibility remains pending. Browser/WebGL, CDN and offline distribution checks remain pending for later appropriate milestones. These pending checks do not block Milestone 01 acceptance per Helper clarification.
