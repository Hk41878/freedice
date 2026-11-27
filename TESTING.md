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


## M02-B01 — 3D scene foundation

Foundation completion and checkpoint e044ab7 on main confirmed; initial working tree clean. User's independent Foundation verify success remains accepted. Node 24 LTS, actual-browser, CDN and offline compatibility remain pending.

Automated results: `npm run verify` passed (ESLint zero warnings, strict TypeScript including demo, library build/declarations, 2 test files / 4 tests, existing Three.js/Rapier/built-ESM smoke). New Node tests cover 45-degree camera/framing, explicit renderer failure, DPR cap and idempotent lifecycle cleanup with mocked renderer/DOM. They do not verify actual WebGL. Separate Vite demo bundling passed into a temporary directory; chunk-size warning recorded in DECISIONS.md. `git diff --check` passed. No browser automation performed.

### Manual demo — PENDING user confirmation

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev -- --port 5173 --strictPort
```

Open http://127.0.0.1:5173/demo/ locally. Stop the server with Ctrl+C. No server was launched by Worker.

- Confirm gray surface, blue box and brown sphere visible from a fixed elevated perspective, with legible lighting.
- Resize wide/narrow and portrait/landscape containers: check no stretched objects or clipped surface; canvas follows container.
- Check high-DPR display/zoom changes where available; no blank or distorted canvas.
- Press Stop, Start repeatedly, then Dispose: canvas removed, buttons disabled; reload initializes once again.
- Check browser console for unexpected errors; if WebGL is unavailable, confirm a readable initialization failure message instead of an uncaught exception.

Visual checks are pending. Temporary scene is static, so Stop has no visible motion difference. Camera remains fixed at 45-degree elevation; no transitions, physics, dice or gestures are implemented. Full context-loss recovery is pending. Batch implemented pending manual confirmation and Helper review.


## M02-B02 — Procedural D6 geometry and pips

M02-B01 partial manual verification recorded from user: surface/cube/sphere rendered, Start/Stop had no visible difference (static scene), Dispose removed objects. Automated results remain passed. Outstanding resize/aspect/DPR, error-console/unsupported-WebGL and repeated lifecycle checks remain pending; do not mark the whole batch verified. Helper authorized continuation.

M02-B02 automated verification: `npm run verify` PASS (lint zero warnings, strict typecheck including demo, production JS/declarations, 3 test files / 7 tests and existing Three.js/Rapier/compiled ESM smoke). New D6 tests check unique 1–6 values, opposite normals summing to 7, pip counts/unique positions within planar face boundaries, 16 mm bounding extents, finite vertex positions/unit curved normals, actual face-group normal alignment, resource sharing, independent transforms and idempotent disposal/creation rejection. They do not establish browser visuals. Separate Vite demo bundle PASS into /private/tmp; chunk-size warning documented. `git diff --check` PASS. No browser or LAN tests performed by Worker.

### Manual visual and LAN checklist — PENDING

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev:lan
```

Open http://172.20.10.5:3010/demo/ on a device on the same local network (Mac's supplied current address). Mac localhost alternative: http://127.0.0.1:3010/demo/. The IP is documentation only, not a library setting. Port conflicts produce an error instead of silently changing port; firewall permission/network isolation may affect reachability. Stop with Ctrl+C. Existing localhost-only command remains `npm run dev -- --port 5173 --strictPort` with http://127.0.0.1:5173/demo/.

- Confirm two identical white dice with rounded edges/corners, black circular pips and separate bottom-center positions. Floor is temporary; these are not final lighting/material choices.
- Select faces 1 through 6: both dice should show the selected pip count facing the camera, without missing/clipped/flickering pips. Confirm patterns: 1 center, 2 diagonal, 3 diagonal+center, 4 corners, 5 corners+center, 6 two columns of three. Opposite face pairs are 1–6, 2–5, 3–4.
- Select Starting pose: both dice return to bottom-center with face 1 upward. Selector resumes rendering after Stop; no roll is generated.
- Test narrow/wide and portrait/landscape sizing, display zoom/DPR, Start/Stop and Dispose. Stop has no visible movement difference in a static scene; Dispose removes canvas and disables controls. Reload restores the demo.
- Check console and mobile LAN access; report browser/device and observations. No unperformed browser checks count as passed.

Batch status: implemented pending Helper review and manual visual confirmation. Node 24 LTS, browser coverage, CDN and offline compatibility remain pending. No physics, swipe, randomness, result detection or camera transitions implemented; no server/public exposure started by Worker.


## M02-B03 — Physics and collision boundaries

M02-B02 partial verification from user: identical appearance, white bodies/black pips, rounded edges/corners, patterns 1–6 and bottom-center starting positions PASS. Resize remains pending. Helper authorized proceeding; B02 is not fully verified.

Final `npm run verify`: PASS (ESLint zero warnings, strict tsc, Vite library build/declarations, 4 files / 14 tests, existing Three.js/Rapier/built ESM smoke). Physics tests use actual WASM; no browser mocks for simulation. Added coverage: initialization failure and successful world creation, independent equal-mass/friction/restitution bodies with CCD, gravity and floor contacts, natural sleeping, containment at the supported maximum horizontal impulse in each of four directions with rotation, direct opposing-dice collision before floor contact, nonidentity transform synchronization, reset/cleared accumulator, idempotent disposal/use-after-dispose guard, equal 120/60 Hz partitions, bounded stalled-frame catch-up, invalid time handling and excessive-impulse rejection. Routine bounded scenarios only, no extended fairness simulation. Renderer/geometry regression tests also passed.

Demo bundle check PASS (temporary output under /private/tmp; chunk-size warning recorded in DECISIONS.md). Final cleanup/inspection-reset adjustment was strict-typechecked and tested by final verify; no actual browser execution performed. `git diff --check` PASS. No dependency installation, system change, server/public exposure, commit or publication performed.

### Manual mobile check — PENDING

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev:lan
```

Open http://172.20.10.5:3010/demo/ on the same LAN (current supplied Mac IP), or http://127.0.0.1:3010/demo/ on the Mac. Port remains strictly 3010. Stop with Ctrl+C.

- Wait for Physics ready; tap Roll. Confirm both dice fall from above, spin/bounce independently, collide naturally and remain within the gray surface boundaries. No result should appear.
- Repeat rolls once bodies sleep; watch for tunneling, persistent jitter, hovering, overlaps or escapes. Visual realism/calibration is pending until user feedback.
- During a roll, confirm Roll and face inspection are disabled. Reset should restore both dice to bottom-center immediately; repeat Reset, then Roll again.
- Press Stop during movement and Start to resume: no jump from replaying the paused interval. Background/resume should have bounded catch-up, not an unbounded burst.
- Once stopped/sleeping, inspect faces; inspection should not fight physics. Roll should restore the release pose, not continue the inspection transform.
- Resize/rotate the phone: verify aspect, canvas sizing and continued containment (this resolves the still-pending resize test only if user confirms). Check console, Dispose/reload, and report device/browser.

All mobile/LAN/visual tests in this checklist remain pending. Node 24 LTS, broad browser support, CDN and offline checks remain pending. No final result/settlement validity or fairness claim. Batch implemented pending manual confirmation and Helper review.


## M02-B04 — Swipe interaction and release

Tracking correction from Helper/user: all six M02-B02 visual checklist items, including responsive resize, PASS. Earlier B02 resize-pending statements are superseded. M02-B03 implementation/automated verification accepted by Helper; its manual checks remain pending. No Worker browser/manual tests were performed here. All remaining Milestone 02 manual checks below are assigned to M02-B06.

Final `npm run verify`: PASS — ESLint zero warnings, strict TypeScript, library ESM/declarations, 5 files / 23 tests, existing Three.js/Rapier/built-ESM smoke. An initial strict-check failure on an array-to-tuple assertion was fixed by explicitly constructing two typed poses; final suite passed. New tests cover gesture transitions, 18%/40px boundary, early cancellation/return gating, automatic release without up, sampled/interpolated velocity/direction, independent bounded impulses, duplicate prevention, primary/left-button ownership and secondary-pointer rejection, cancellation/lost capture/layout/blur handling, disposal/style/capture cleanup, perspective inversion at portrait/landscape sizes, and release-pose/impulse handoff into actual Rapier with no subsequent pointer ownership. Existing geometry/collision/fixed-step/reset tests remain passed.

Separate Vite demo bundling: PASS into a temporary directory; large-chunk warning retained/documented. Final HTML status moved outside the debug panel for visible errors/ready feedback; no logic change after successful suite. `git diff --check`: PASS. No dependencies installed, browser automation, extended simulations, commits or public exposure performed.

### M02-B06 — Consolidated remaining manual checklist (PENDING)

Run locally or on the authorized LAN:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev:lan
```

Open http://172.20.10.5:3010/demo/ (supplied current Mac LAN address) or http://127.0.0.1:3010/demo/ on the Mac. Strict port 3010; Ctrl+C stops the server. The existing localhost command remains available. No server was launched by Worker.

Record device/browser, action, expected/observed result and PASS/FAIL for each item during M02-B06:

- Touch and left-mouse drag from the outlined bottom-center dice area: both dice follow the finger/cursor with subtle independent wobble. Upward/diagonal travel changes direction, slower/faster motion changes force within bounds.
- Cross the dashed boundary while keeping the pointer down: immediate exactly-once release; further pointer motion cannot move dice or launch again. Check near-boundary motion, rapid repeated actions and overlapping attempts.
- Release early, drag sideways/downward, trigger pointercancel/lost capture, resize/rotate, blur/background the page: no unreleased gesture should launch; dice return smoothly. New gestures remain blocked during return. Confirm resize-aware hit area and ray mapping; prior B02 static resize PASS remains valid, new dynamic gesture resize is pending.
- Add a second finger/mixed input: no hijacking or duplicate release. Page scroll/normal controls outside the small grab area should work; dragging inside it should not scroll the page. Test actual Safari/iOS and Android behavior when available.
- After release: verify natural independent movement/rotation, floor/wall/dice contacts, containment, sleeping without persistent jitter/hovering/overlap. During rolling/settling no result should appear; once both dice have valid settled values, verify the 700 ms transition to top-down followed by the actual result.
- Open Temporary debug controls: Reset during drag/return/simulation restores start and permits another swipe; Debug Roll remains separate. Inspection cannot fight active drag/physics. After valid results, Continue must close the playing panel and Open dice must restore a new ready roll. Reset/inspection/Debug Roll are disabled during transition/result; debug Reset can abort rolling or recover from an error. Stop/Start pauses/resumes without replaying paused time.
- Dispose during interaction or async startup, reload and repeat: canvas/controls/listeners clean up; errors are shown visibly. Confirm console, WebGL/WASM failure behavior, high-DPR/zoom, and earlier pending M02-B01 lifecycle/error checks.

Historical status before the later M02-B06 consolidated session: no consolidated manual item had yet been marked passed. This status is superseded by the final user-reported regression results below. Node 24 LTS, broad browser/device coverage, CDN and offline compatibility remain pending separately. Initial thresholds and randomness remained provisional pending calibration; extended fairness remained outside that batch.


## M02-B05 — Settling, result detection and camera transition

M02-B04 implementation/automated verification accepted by Helper; all outstanding manual verification remains deferred to M02-B06. No manual/browser tests performed in this batch.

Automated results:

| Check | Status | Evidence |
|---|---|---|
| npm run verify | PASS | Lint zero warnings, strict TypeScript, Vite library ESM/declarations, 8 files / 37 tests, existing Three.js/Rapier/built-ESM smoke. |
| Face/stability logic | PASS | All six upward faces and quaternion sign; tilted/ambiguous/non-unit/non-finite orientations; velocity gates, sleeping/awake timing and anchored position/angular stability. |
| Recovery/lifecycle | PASS | No premature results, only invalid indices retried, valid preservation before retry, accepted pose-change error, stacked-die rejection, stuck watchdog, 3-attempt exhaustion without fabricated result, unique IDs, matching transition gate, exactly-once values/total, overlap rejection, reset/disposal invalidation. |
| Real physics integration | PASS | Accepted body's actual pose remains unchanged across three retries of the other die; reset restores dynamics. A nonzero linear/angular impulse roll settles through actual WASM; output matches measured orientations, and final transforms stay unchanged through camera transition/completion. |
| Camera | PASS | 700 ms timing, intermediate angle, duplicate-start rejection, resize preserving angle/framing, exact top-down direction, reset/disposal without stale completion. |
| Demo presenter | PASS | Individual values, counting to actual total, ID association, single Continue handling, reset and listener disposal using a lightweight DOM substitute. |
| Additional focused face assertions | PASS | Final results.test.ts run: 11 tests passed, including all six faces with additional yaw angles and a three-face corner ambiguity. |
| Demo production bundle | PASS with warning | Bundled into /private/tmp; existing >500 kB chunk warning remains, size documented in DECISIONS.md. |
| git diff --check | PASS | No whitespace errors. Master Plan and lockfile unchanged. |

An initial strict TS literal-union reduce inference error was fixed with an explicit numeric accumulator before final passing verification. No dependency installs, extended statistical testing, browser automation, server exposure, commits or publication occurred. Thresholds and retry policy remain provisional; routine tests do not establish fairness or visual realism.

### M02-B06 — Additional end-to-end manual checks (ALL PENDING)

Use the existing `npm run dev:lan` and http://172.20.10.5:3010/demo/ on the authorized LAN, or http://127.0.0.1:3010/demo/ locally. No server launched by Worker. This checklist is documentation only; M02-B06 testing has not started.

- Verify physical swipe release and all earlier consolidated gesture/physics checks. No result while either die moves; rolling/settling/recovery view stays at 45°.
- Once settled, compare each displayed die value to the visible actual upward pips; confirm sum 2–12 and smooth total counting. Check both slow and fast/diagonal throws without assuming particular outcomes.
- Watch any invalid/cocked/stacked resting state: only that die should be physically rerolled; an accepted die must keep its exact position, orientation and value. If retries exhaust, expect a readable error and no fabricated result; Reset should permit retry. No production control to force particular outcomes has been added.
- After both valid: verify a smooth 700 ms move to 90° top-down, no dice repositioning, legible framing and original bottom-center result placement on mobile/desktop. Resize/rotate during settling, transition and result display; no restart, duplicate result or malformed view.
- Try further swipes/Debug Roll/inspection/Reset during transition/result: no additional roll. Stop/Start may pause/resume the transition safely. Continue closes the playing panel; Open dice restores 45° and a fresh ready gesture/unique roll ID, with no stale result or count.
- Abort an active roll using debug Reset, cancel a pre-release gesture, dispose during physics/transition/result and reload. No delayed result should arrive. Check repeated Continue/Open cycles, console, resource behavior and actual Safari/iOS/Android inputs.

These checks extend and supersede earlier temporary 'no results/no transitions' expectations. All previously confirmed M02-B02 visual checks remain PASS, including static resize. New dynamic result/transition resize behavior is not yet verified. Node 24 LTS, broad browser coverage, CDN and offline compatibility remain pending. Batch status: implemented pending Helper review and M02-B06 manual verification.


## M02-B06 — Integrated verification and acceptance audit

### User manual report (pre-audit revision)

| Category | Reported result |
|---|---|
| Rendering and responsiveness | 6/6 PASS |
| Swipe interaction | 10/10 PASS |
| Physics | 8/8 PASS |
| Results and camera | 10/10 PASS |
| Stability and performance | 6/6 PASS |
| Total | 40/40 reported PASS |

These are user-reported aggregate results, not Worker browser observations or measured FPS. No device/browser/version/timing evidence was supplied. Conditional recovery testing is not proof that every invalid/stuck/retry/exhaustion scenario was observed manually; those scenarios remain manually unobserved/unverified unless specifically documented. Existing automated controlled/headless tests remain the evidence for them. Historical pending checklists above are superseded by this report only to the extent covered by the user's report. Node 24, broad browser coverage, CDN/offline and extended fairness work remain pending.

The user reports an intermittent unspecified glitch and confirms there is no repeatable sequence yet. The small playing-surface observation is recorded and deferred to M03 layout refinement; area dimensions are unchanged.

### Audit and regression evidence

Focused audit covered physics/render sync, frame timing, input handoff, penetration/boundaries, settling/recovery, camera and reset/resize/disposal. Regressions initially failed on two confirmed paths: approximately -0.000994 m minimum body vertex height during low horizontal wobble, and stale 2.0 camera aspect in a callback after resize to aspect 0.375. Both now pass after the support-height and resize-order fixes. Tests additionally cover cancellation-path body clearance, bounded catch-up followed by zero time, pause/resume delta reset and disposal during a frame. Fixed timing/physical coefficients were not changed.

Final `npm run verify`: PASS, ESLint zero warnings, strict TypeScript, production build/declarations, 9 files / 40 automated tests, existing smoke. These 40 automated tests are separate from the 40 manual checklist items. `integrationAudit.test.ts`: 3 focused tests PASS after two originally failed; the fixed-step check passed throughout. Remaining source audit and existing tests identified no other confirmed defect. This does not prove that the reported intermittent glitch is resolved. The optional benchmark script's Node globals were fixed with explicit imports; final script metadata additions were lint/syntax checked separately.

### Reproducible terminal baseline

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run build
node scripts/measure-baseline.mjs
```

Build first when source changes; the script measures existing dist, builds the current demo/physics into OS temp directories, prints JSON and starts no server. Optional stdout redirection may save a new report; preserve the existing baseline record. This benchmark stays outside `npm run verify` and does not set/enforce budgets or modify source. It requires only existing dependencies and local Node, no API/service.

Measured report: docs/performance-baseline-M02.json. Raw/gzip9/Brotli5 bytes: full demo 4,890,857 / 1,790,561 / 1,544,200; marker JS 61 / 80 / 62; all dist files including declarations 10,989 / 5,201 / 4,584. Embedded WASM decoded size 3,082,103 bytes, already included in bundled JS. Detailed artifact sizes/methodology are in DECISIONS.md and JSON. Default >500 kB demo warning remains.

Fresh-process Node package import median 23.13 ms, WASM init median 51.09 ms across 5 runs; process startup/network excluded, local caches possibly warm. Actual physics advance: 1,200 measured steps, 10 repeated first-second throw batches after warm-up; total 29.59 ms / mean 0.02466 ms per step, excluding render/snapshot/input/result work. No browser FPS, browser/network cold-start or numerical mobile measurements performed. User's stability/performance checklist PASS remains qualitative reported evidence.

### Remaining manual retests and glitch diagnosis (superseded by final user report below)

Run `npm run dev:lan` on the existing authorized LAN/strict port 3010 when ready; no server was started by Worker.

1. Low/sideways incomplete drag and early release: confirm rounded bodies stay above the floor during wobble and smooth return, with no unintended roll. Repeat using both pointer types when available.
2. Resize/rotate during drag/cancel, rolling, camera transition and result; verify hit area/projection/framing do not jump from a stale aspect. Check pause/resume and Dispose/Continue/Open.
3. If the original glitch recurs, record device/OS/browser/version, touch vs mouse, page zoom/orientation, screen recording from gesture through result, and the visible status/roll ID. Note whether the moment is drag, boundary release, collision, “Recovering die” re-drop, camera move or Reset. Copy any console errors with stack traces and the exact action sequence. Start with Reset→slow incomplete drag, Reset→gentle swipe, and Reset→fast diagonal swipe; stop when a repeatable case is captured rather than launching extended random roll tests. Recovery re-drop is intentional behavior and should not be confused with an unexplained transform jump without evidence.

At the time of this audit these post-fix retests were pending. The final user report below supersedes that status for the 13 checks actually reported; it does not establish every possible conditional recovery scenario.

### Actual Milestone 02 Definition of Done

| Master Plan criterion | Evidence / status |
|---|---|
| Two visible 3D dice | Satisfied: geometry tests and user-reported visual tests PASS, including final regression report. |
| Working swipe and automatic release | Satisfied: gesture/capture/physics tests and user-reported swipe regressions PASS. |
| Real physics and collisions | Satisfied: Rapier/WASM tests and user-reported physics regressions PASS. |
| Natural settling | Satisfied: stability/result tests and user-reported results regressions PASS. The report does not imply every possible invalid/stuck/recovery-exhaustion scenario was encountered. |
| Correct orientation-based result | Satisfied: all six orientations/invalid orientations and actual physics are covered by automated tests; user reports result regressions PASS. |
| Early physics and gesture tuning | Satisfied for the initial POC: provisional coefficients/thresholds implemented and tested; later calibration remains open. |
| Initial bundle size and performance benchmarks | Satisfied: terminal measurements are recorded with methodology and limitations above; browser/mobile metrics are not inferred. |
| Performance budgets established from measured results | Satisfied: user approved the provisional targets in `docs/performance-budget-proposal-M02.md`; local artifact/CPU targets are grounded in measured data. Browser targets remain approved but unmeasured. |

Milestone acceptance outcome: **VERIFIED**. The eight M02 Definition of Done criteria are satisfied based on implementation, automated checks, recorded terminal benchmarks, approved provisional budgets and user-confirmed manual testing. Browser-specific targets are not claimed as measured or passed. The full runtime size target remains a proxy until the reusable library package exists. Broad browser/mobile optimization and extended fairness remain later work. No commit, remote, dependency/system change, publication or M03 implementation.


## M02-B06 continuation — Targeted impulse fix and acceptance proposal

### New iPhone evidence

User reports a screenshot with both dice suspended above the release boundary and “Roll failed: Impulse outside supported bounds. Use Reset to try again.” Model/OS/browser/version and precise swipe sequence were not supplied. This is a newly identified release-stage failure, not a new report that all checks pass. Historical 40/40 aggregate PASS counts remain recorded for the earlier revision; they do not verify this fix. Conditional recovery observation caveats remain unchanged.

### Reproduction and automated regression

- A supported fast diagonal input with a seeded RNG produced norm 0.0030000000000000005, one representable increment over the unchanged 0.003 limit. Actual physics.launch rejected it with the reported message. Tests initially failed on 4 of 5 numerical cases before the normalization fix; detailed seed/vector are in DECISIONS.md.
- After the fix, final `npm run verify` PASS: lint zero warnings, strict types, JS/declarations build, 11 files / 47 tests and smoke. Final focused numerical test/lint also PASS after adding explicit one-ULP external rejection. No epsilon allowance in generated-vector norm assertions.
- Numerical regressions cover final post-randomization linear/angular bounds, seed sample 11, boundary RNG values, 64 seeded diagonal pairs and 612 additional velocity/RNG pairs, slow/zero/large/nonfinite velocity inputs, near-limit and huge finite vector clamps, exact axis-limit acceptance and continued oversized/nonfinite impulse rejection. No extended physical fairness simulations performed.
- Launch lifecycle regressions cover rejection→input reset→actual world reset→mesh synchronization→explicit error, no settled/result event, no duplicate result or automatic retry, subsequent valid start only after Reset, and explicit reporting if restoration fails. Existing camera/floor/capture/recovery tests remain passing.
- Demo bundle PASS with existing >500 kB warning; current complete demo including HTML is 4,891,562 raw /1,790,806 gzip-9 bytes. Prior baseline JSON is unchanged; no repeat timing measurements substituted for browser data.

### Approved provisional budgets — browser measurements pending

The user approved the complete target set in `docs/performance-budget-proposal-M02.md` as provisional budgets. Runtime ≤5,500,000 raw / ≤2,000,000 gzip-9 bytes; local Rapier initialization median ≤100 ms and max ≤150 ms; browser initialization P95 ≤500 ms desktop / ≤1,500 ms reference mobile; local physics mean ≤0.10 ms/step and worst 120-step batch ≤15 ms; capable-device target 60 FPS with average ≥55 and P95 frame interval ≤25 ms; weaker-device provisional floor average ≥30 and P95 ≤50 ms; production cold-start P95 ≤3 s desktop / ≤5 s mobile under the specified network profiles. Terminal-derived targets and actual measurements are distinguished in the budget document. Browser targets are unmeasured, not claimed as passes. Targets are not yet enforced by routine verify. The marker-only bundle is not treated as the complete runtime.

### Final user-confirmed manual regression — 13/13 PASS

The user reports all 13 final manual regression tests PASS after the impulse and rollback fixes. Coverage included:

- Slow, fast and diagonal swipes; automatic/unique release.
- 20 consecutive rolls without suspended dice.
- Floor clearance and incomplete-gesture cancellation.
- Responsive resizing through the lifecycle.
- Reset, Stop/Start, Continue/Open, and Dispose followed by browser reload.
- Rejected-launch recovery without a fabricated result.

These are user-confirmed manual results, not Worker-observed browser tests. The report supplies no per-case device/browser/version measurements. The iPhone screenshot and the code-level one-ULP reproduction remain documented as the original defect evidence. The manual recovery result confirms the reported rejected-launch path; it does not prove every conditional stuck/cocked-die or recovery-exhaustion scenario was observed. The earlier 40/40 count is retained as historical pre-fix testing, not added to the 13/13 result.

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev:lan
```

Use strict port 3010 and the existing authorized LAN demo (previously supplied IP 172.20.10.5, if still current), or http://127.0.0.1:3010/demo/ on the Mac. Worker did not start a server.

1. **iPhone impulse failure:** record model, OS and browser/version; try slow/fast upward and left/right diagonal swipes, including near-boundary movement and keeping the finger pressed after release. Verify exactly one physical roll with finite movement and no bounds error/suspension. A few ordinary trials are regression feedback, not exhaustive proof or fairness testing.
2. **Rejected launch recovery (conditional):** if any launch error occurs, verify the boundary disappears and both dice return to bottom-center automatically instead of staying airborne. No result/total should be fabricated. Reset must clear the error and permit a new valid roll. Record the exact message/sequence; if no error occurs, do not mark this forced-error path manually observed (automated coverage exists). Do not change physical limits to create an error.
3. **Floor fix:** low/sideways incomplete gestures and early releases should keep rounded bodies above the floor during wobble and smooth return. No roll/result from cancellation. Check both dice.
4. **Resize fix:** resize/rotate during drag, return, physics, camera transition and result display. Check matching grab region/projection, no stale-aspect jump, correct framing and no duplicate release/result.
5. **Affected lifecycle:** Reset during drag/return/error; pointer interruption/multitouch; Stop/Start; valid actual values/total; single 700 ms camera transition; Continue/Open; Dispose/reload. No extra roll while result is visible, no stale result after cancellation/disposal, no accepted die moved by a recovery. Record recovery cases only if actually encountered.

Current status: impulse fix, rollback path, automated verification and the 13 reported post-fix manual regressions PASS. M02 is verified against its eight-item Definition of Done. Node 24 execution, broader browser compatibility, CDN/offline delivery, statistical fairness, browser performance measurements and final runtime-package optimization remain pending in later scopes. No commit/checkpoint was created; manual checkpoint instructions are in the final report. No M03 work.

### Final M02 acceptance verification

User confirmed the approved provisional budget set and all 13 final manual regression tests PASS. The eight-item Master Plan M02 Definition of Done review is complete. Worker-run `npm run verify` on the current working tree: PASS — ESLint with zero warnings; strict TypeScript check; Vite production build and declaration build; Vitest 11 files / 47 tests; smoke check confirmed Three.js r187, Rapier 0.21.0 WASM initialization and built ESM import. Vite continues to report its existing large-chunk warning; this is retained as an open optimization item, not a failed build. Browser performance budgets remain unmeasured. Node 24, broader browser compatibility, CDN/offline, extended fairness and final reusable-package bundle checks remain pending and are not represented as M02 manual test failures.


## M03-B01 — Glass and responsive area verification

Baseline checkpoint `851d8e6` on main confirmed with clean starting tree. `npm run verify` PASS: ESLint zero warnings, strict TypeScript, library/declaration build, 12 files /49 Vitest tests and existing Three.js/Rapier/ESM smoke. Added tests project all floor/flight envelope corners through portrait/landscape aspects at 45/67.5/90-degree elevations, plus sustained blur degradation/stall rejection/no oscillation. Existing 47 physics/input/result/lifecycle regressions pass. Separate production demo build to OS temp directory PASS: JS 4,894.90 kB /Vite gzip 1,811.59 kB, CSS 1.67 kB and HTML 1.50 kB; existing >500kB chunk warning remains. Routine library marker is still not the complete runtime. Browser rendering, transparency and perceived area size are unverified.

Manual checklist (all pending; user reports required):

1. Run `npm run dev:lan`; open `http://172.20.10.5:3010/demo/` if that Mac LAN address remains current, or `http://127.0.0.1:3010/demo/`. Port 3010 strict enforcement preserved. Confirm exact external background loads behind transparent glass; dice/pips remain sharp and edges subtle.
2. iPhone portrait/landscape: full usable dynamic viewport, notch/home-indicator safe areas, browser chrome changes and rotation at drag/return/roll/transition/result stages. Confirm larger effective area without clipping dice, result or controls. No horizontal/page overflow.
3. Desktop narrow/wide: centered area capped at 600 CSS px. Override `--fd-max-width` on `.fd-glass` and confirm resize/projection/input track the new width. Review floor outline/collision alignment through ordinary swipes; invisible walls should match the visible projected floor edges.
4. Swipe slow/fast/diagonal, cancel early, hold after automatic release; verify starting position, floor clearance, no duplicate/suspended dice, collisions/settling/actual results, fixed rolling camera and 700ms top-down transition.
5. Continue/Open, Reset, Stop/Start, Dispose/reload and rejected-launch recovery remain functional. Debug controls stay visibly separate and collapsible. Open/close overlay reveals host background appropriately.
6. Check reduced-transparency preference and backdrop-filter disabled/unsupported: readable tint/border fallback, sharp dice. On real weaker devices inspect reduced/off blur without stutter or oscillation; do not treat cadence unit tests as device performance benchmarks.

No browser automation/server launched by Worker. External image availability and responsive design require user confirmation. Node 24, broad browser/CDN/offline, quantitative browser benchmarks, fairness and later optimization remain pending. Approved provisional performance budgets remain targets; no new performance pass is inferred. M03-B01 implemented pending Helper/manual review.


## M03-B01 design correction regression record

User reported 9/9 functional checks PASS on the previous implementation, while withholding visual approval. This is recorded as historical user evidence, not Worker browser testing or acceptance of the corrected design.

Corrected `npm run verify`: PASS, lint zero warnings, strict TS, production/declaration build, 13 files /52 tests and existing Three/Rapier/ESM smoke. Added projected full-floor/stand-anchor tests across portrait and landscape, actual Rapier landing and result acceptance beyond the stand, and scroll lock style/position restoration and idempotent cleanup. Existing gesture, impulse bounds, settling, selective recovery, results, transition and lifecycle tests preserved and passing. Separate demo production build PASS: JS 4,897.47kB (Vite gzip 1,812.55kB); CSS 1.82kB, HTML 1.50kB. Existing 500kB chunk warning remains; these are bundle sizes, not browser FPS/loading measurements.

Corrected manual visual/function checks — ALL PENDING:

1. Run `npm run dev:lan` (strict port 3010). Confirm a small bottom-center starting stand and a clearly much larger transparent rolling area filling the usable glass viewport; supplied background remains visible/blurred and dice sharp. Confirm 600px desktop cap and mobile safe areas.
2. Swipe from the stand: dice follow and release once, fall, collide and roll beyond the stand across the full area. Verify outer walls correspond to glass viewport edges rather than stand edges, actual results outside the stand, natural settling and preserved valid dice during selective recovery if encountered.
3. Slow/fast/diagonal release, cancellation, rejected launch/Reset, Continue/Open, Stop/Start and Dispose/reload. Confirm no suspended dice or fabricated result, actual face values, 700ms top-down transition and full-area framing.
4. Rotate/resize during dragging, rolling near walls, settling, transition and result. Inspect floor-wall contacts after sharp aspect changes, no escaped/trapped dice, correct screen mapping, preserved accepted dice and framing. Test particularly while touching boundaries.
5. Touch drag, blank-overlay swipe, repeated edge pulls and pinch/wheel: neither page nor overlay should scroll or rubber-band while open. Debug controls remain accessible inside their fixed bounded panel; scrolling that panel must not move the page. Continue/dispose restores original host scrolling; Open locks it again. Check real iPhone browser chrome and home/notch safe areas.

No manual corrected-layout test has been run by Worker. Design approval requires user confirmation. Node24, broader browser/CDN/offline, performance and fairness checks remain pending. No commit/publication/next batch.


## M03-B01 elevated spatial correction

User rejected previous visual implementations. Earlier 9/9 functional results are historical, not approval of this geometry. Read current dimensions and sample camera coordinates in DECISIONS.md.

`npm run verify` PASS: lint zero warnings, strict types, production/declaration build, 14 files /54 tests and Three.js/Rapier/compiled ESM smoke. New tests verify 0.258m ready centers on the physical pad, elevated falling without trapping, floor clearance and containment under independent bounded diagonal impulses, reset back onto the pad, actual camera descent through 700ms and 90-degree endpoint, constant FOV, both dice corners inside the final frame and unchanged die positions. Prior floor/gesture/impulse/recovery/lifecycle regressions remain passing. Demo production bundle PASS with existing >500kB chunk warning (approximately 4,898.29kB JS /1,812.80kB Vite gzip). Geometry example measurements are terminal calculations, not browser performance metrics.

Pending user manual checks for this revision:

1. At phone portrait/landscape and desktop, confirm full glass viewport is transparent floor, not a small table; only the small bottom-center pad is elevated. Inspect apparent 25cm drop with real 16mm dice; approve or reject perceived scale explicitly.
2. Both dice initially rest on pad; slow/fast/diagonal drag and early cancellation retain pad clearance. Release causes natural falling to Y=0, bounce and roll across full floor. Pad must not catch or trap released/recovering dice.
3. Camera remains stationary through drag/roll/settling (except responsive resize). After real valid results it rotates AND descends over 700ms, visibly enlarges the dice, retains both in frame and preserves physical positions/orientations. Test widely separated dice and narrow aspect ratios specifically.
4. Test boundary containment after elevated diagonal swipes and during rotation/resize near walls, correct actual results, selective recovery only if encountered, Continue/Open, Reset, Stop/Start and Dispose/reload. Check no duplicate/suspended dice or fabricated results.
5. Confirm safe areas, 600px desktop cap, exact background image, sharp dice over blur, no page/overlay scrolling or rubber-banding, and accessible bounded debug panel.

No corrected visual test marked PASS. Browser FPS/cold-start, Node24, broader browser/CDN/offline/fairness remain pending. No commit/publication/M03-B02 work.


## M03-B01 revised glass table and floating dice

All preceding visual implementations were rejected; their functional reports do not approve this revision. User visual review remains pending.

Final `npm run verify` PASS: zero-warning lint, strict TypeScript, production/declaration build, 14 files /56 tests and existing Three/Rapier/compiled ESM smoke. One interim run caught a one-ULP FOV equality issue, resolved by keeping the exact 45-degree FOV when widening is unnecessary. Tests cover exact projected table proportions and 80% floating anchor, actual Rapier fall/containment in the current close-camera footprint, reset to floating height, independent idle bob/rotation, pause during other ownership states, cancellation-phase reset, resume and disposal. Existing swipe cancellation/release, clamping, result/recovery and lifecycle coverage remains passing. Camera tests cover real descent/90-degree endpoint, unchanged dice and final framing, including close-camera/widely-separated cases. The prior elevated-pad test was migrated to floatingDice.test.ts because that feature was explicitly removed.

Separate demo production build PASS: JS 4,899.31kB /Vite gzip 1,813.13kB; CSS 1.82kB and HTML 1.50kB. Existing >500kB chunk warning remains. This is not browser timing/FPS evidence. Geometry numbers in DECISIONS.md are terminal calculations. No browser automation or server launched.

Manual visual review checklist — ALL PENDING:

1. `npm run dev:lan` (strict 3010), open authorized LAN demo or localhost /demo/. Portrait: near edge spans bottom width, centered far edge is ~55% wide at 30–32% down. Table looks like hard transparent 3D glass with subtle edges; background remains visible/blurred, no pad/red outline. Check mobile safe areas and 600px desktop cap.
2. Two clearly visible 16mm dice float near 80% down, with subtle independent smooth bob/rotation. Confirm perceived size/hover height and top debug/status panel do not interfere with gestures.
3. Grab floating dice, swipe slow/fast/diagonal, hold after boundary. Idle animation stops during interaction, actual release falls onto the table, independent collisions and actual settling/results remain correct. Check perimeter containment and no unsupported-release error.
4. Cancel incomplete gestures: smooth return then resumed floating without a roll or snap. Reset, rejected-launch recovery, Stop/Start, Continue/Open, inspection, Dispose/reload must preserve ownership and cleanup.
5. Camera stays fixed through roll/settle, then physically descends and rotates over 700ms with both dice visible; review secondary FOV widening for widely separated dice. Dice themselves must not move/scale during camera motion.
6. Resize/rotate in every lifecycle stage, especially near wall contact; verify table/body containment, framing and safe areas. No page/overlay scroll/rubber-band; top debug panel stays bounded and accessible.

No visual design marked approved. Node24, broader browser/CDN/offline, browser performance, extended fairness and final optimization remain pending. No commit/publication/next batch.


## M03-B01 swipe/slingshot refinement verification

Final `npm run verify` PASS: ESLint zero warnings, strict TypeScript, production/declaration build, 15 files /63 tests and existing Three/Rapier/compiled ESM smoke. Updated obsolete deliberate early-release cancellation expectation to retain tiny-gesture cancellation instead. Added short upward launch before boundary, automatic release, taps/jitter/too-short movement, locked backward charge/reversal handling, speed-independent distance strength, opposite diagonal direction, charge/force clamps, exactly-once release, cancellation/reset/disposal, increasing independent bounded shake, accepted constrained charging poses at the current mobile anchor and real Rapier handoff. Existing multitouch/lost capture/layout/blur, precision bounds, launch rollback, selective recovery, results, camera and lifecycle tests pass. An interim strict-type error and numerical-equality velocity assertion were corrected; final suite passed.

Demo production build PASS to OS temp output: JS 4,901.53kB /Vite gzip 1,813.82kB, CSS 1.82kB and HTML 1.50kB. Existing >500kB chunk warning remains. No browser/device test or measured FPS is inferred. No dependency install/new framework/server started.

Manual checks pending (user can run `npm run dev:lan`, strict port 3010, then open authorized LAN /demo/ or localhost):

1. One-handed phone portrait/landscape: 82% floating anchor and lower line feel reachable, clear safe areas and leave enough backward room. Top debug panel/glass/table retain current design. Approve/revise thresholds after use.
2. Deliberate short upward release below line launches once; crossing the line while held auto-launches once. Check slow/fast/diagonal swipes and delayed release. Simple taps, small jitter and accidental quick movements should cancel.
3. Pull down/back diagonally: mode locks, dice follow within visible bounds, independent smooth shaking grows with charge and continues while held. Release launches opposite the pull; equally distant slow/fast pulls should have similar strength. Excess pulling should saturate force without bounds errors, sudden jumps or clipped dice.
4. Retract/reverse charge, release near origin, pointercancel/lost capture, multi-touch, resize/rotation, Reset and Dispose during charging. No unintended/duplicate roll; valid cancellation returns smoothly and resumes floating.
5. Real floor collisions/containment, natural settling, selective recovery when observed, actual individual values/total, unchanged camera lifecycle, Continue/Open, Stop/Start, rejected-launch rollback and Dispose/reload. No page scrolling/rubber-banding.

This user-approved change intentionally departs from original early-release cancellation; Master Plan is unchanged. The direction is accepted by user but current feel/calibration is not yet manually verified. Broader browser/Node24/CDN/offline, quantitative performance and extended fairness checks remain pending. No commit/publication/next batch.


## M03-B01 accepted completion

User confirmed 13/13 final manual checks PASS. Prior accepted automated evidence: 15 files /63 tests, lint/types/build/smoke PASS. Mark B01 verified/completed for its final accepted glass/floating/swipe/slingshot revision; preceding rejected designs remain historical. This is user-reported manual evidence, not Worker browser observation or numerical mobile FPS. Do not infer every conditional recovery/exhaustion scenario occurred. User authorized the Phase 04 Master Plan amendment; reviewed diff is limited to approved interaction mechanics.

## M03-B02 verification — implemented, visual review pending

`npm run verify` PASS: zero-warning ESLint, strict TypeScript, library/declaration production build, 16 files /67 tests and Three.js/Rapier/compiled ESM smoke. Added appearance tests for shadow height response and bounded radius, independent shadow uniforms/table clipping planes, shared resource disposal, preserved white material and restrained idle orientation, and sampled camera continuity/descent/framing through 700ms. Tests exercise portrait and landscape and near/far dice separation at 5ms intervals. The intermediate clipping case failed before adding intermediate-bound checks and now passes; existing 63 gesture/physics/geometry/result/lifecycle tests remain passing.

Separate demo build PASS: JS 4,908.67kB /Vite gzip 1,815.81kB; CSS 1.82kB /HTML 1.50kB. Existing 500kB chunk warning remains. This is terminal bundling, not actual browser shader compilation, GPU timing or mobile FPS. Shadow shader and visual blending require browser review; no expensive browser automation or server started. `git diff --check` PASS.

Manual visual checklist (all new B02 checks PENDING):

1. Run `npm run dev:lan` (strict port 3010), open /demo/ on existing authorized LAN or localhost. Phone/desktop: white rounded dice and black pips remain crisp, readable and not overexposed/glossy. Review highlights against the exact existing background.
2. Idle, dragging, charging, falling and bouncing: each shadow follows the die, grows softer/lighter with elevation and tightens/darkens near contact. Check no hard quad, flicker, shadow outside table edges or opaque glass patch. Approximate soft shape should feel plausible in both rolling/top-down views.
3. Glass edges show subtle reflections/highlights without red outlines or obscuring background. Table near/far proportions, height/position, 600px cap, safe areas and top debug panel must remain approved.
4. Idle bob/rotation feel restrained and smooth; starting positions unchanged. Short upward release, auto-release, diagonal distance-charge, held slingshot shaking, cancellation, pointer interruption, reset and rollback still behave as accepted.
5. Camera stays fixed at 45 degrees through dragging/rolling/settling; 700ms result move physically descends/rotates without endpoint jerks or clipping either die, including widely separated pairs. Review any FOV adjustment. Check resize/rotation during transition/result and Continue/Open, Stop/Start, Dispose/reload. Dice physical poses must remain unchanged by camera movement.
6. On a real mobile device compare perceived smoothness, shader rendering and thermal/performance behavior through ordinary repeated rolls; record model/OS/browser if issues occur. This is qualitative review until future instrumented performance measurements.

New B02 visuals not marked PASS. Retain pending Node24, broad browser/CDN/offline, quantitative performance, fairness and optimization work. No physics coefficient, approved geometry/start/boundary/threshold/launch changes, dependencies, publication, commit or M03-B03 work.


### M03-B02 visual correction verification

B02 remains visually unapproved. Final npm run verify PASS: zero-warning lint, strict types, production/declaration build, 16 files /69 tests, existing smoke. New tests check external contact penumbra (>10% at the die side and >5% 1mm outside), height-dependent softness/fade, 16mm bounds, every visual rounded vertex contained by the unchanged physical collider, unchanged 1.5mm collider radius and pip-to-flat-face clearance. Existing geometry/face mapping, shadows/disposal, camera, gestures/slingshot, actual physics/results and lifecycle regressions pass. CPU alpha tests verify the intended profile, not actual GPU pixels.

Demo build PASS: JS 4,909.14kB /Vite gzip 1,815.99kB; CSS 1.82kB, HTML 1.50kB. Existing >500kB warning remains. Same two shadow draws, unchanged dice topology; Gaussian exponential replaced by rounded-distance/smoothstep work. No extra passes/lights/assets/dependencies or measured FPS claim. git diff --check PASS.

GPU audit limitation: Vite refused another server due to existing project server on 3010; headless Chrome exited 134 without a screenshot. Existing server preserved. No browser visual check passed.

Manual checks PENDING: reload existing LAN demo; confirm clear face shading/highlights and soft shadow visibility/height response during idle, drag, charge, fall, contact and top-down. Check rounder but still cubic corners and intact pips; no opaque patch, square quad, clipping or flicker over light/dark background regions. Inspect possible tiny corner/edge collider gap at contact. Confirm approved table/start/gestures/camera and mobile smoothness are preserved. Broader browser/Node24/CDN/offline/performance/fairness checks remain pending. No commit/publication/M03-B03.


### M03-B02 temporary radius control verification

Final npm run verify PASS: lint zero warnings, strict types, production/declaration build, 17 files /72 tests and existing smoke. Three controller tests cover immediate shared geometry replacement across selectable extrema, 16mm bounds, preserved pip groups/transforms and physical radius, busy-state/synthetic-input/reset guards, event propagation stop, reset to cached default, superseded-geometry disposal, final listener cleanup and idempotent owner disposal. Prior 69 appearance, gesture, physics, camera and lifecycle tests remain passing. After the passing suite, only a debug-only mismatch note was added to HTML; the final demo build included it.

Demo build PASS: JS 4,910.40kB /Vite gzip 1,816.44kB; CSS 2.00kB and HTML 1.92kB. Existing >500kB chunk warning remains. No new runtime work occurs unless the debug slider is edited, and no extra dice draw calls or dependencies were added. A custom geometry is allocated per changed input value and shared by both bodies; one cached default and at most one custom body geometry remain live. No GPU/browser or mobile FPS claim. git diff --check PASS.

Manual PENDING: reload existing LAN demo, expand top debug controls, drag the horizontal slider/keyboard arrows and check live one-decimal mm output and both dice changing together; test endpoints/reset 2.0mm and repeated scrubbing without stale geometry. Slider/reset must disable through drag, charge, return, rolling/settling and camera transition, then re-enable when idle; touching the panel must not start a dice gesture. Inspect pips above 3mm and contact mismatch below/above 1.5mm as documented in DECISIONS.md. Check Continue/Open, Reset, Stop/Start and Dispose/reload. B02 remains pending visual approval. No commit/publication/next batch.


### M03-B02 approved 2.5mm visual/physical default verification

Final npm run verify PASS: zero-warning lint, strict TypeScript, production/declaration build, 17 files /72 tests and Three.js/Rapier/compiled ESM smoke. Updated assertions require physical/visual radius=.0025m, geometry vertices on the matching rounded-cuboid surface, 16mm bounds and pip flat-face clearance. Slider default/reset tests now require 2.5mm while preserving busy guards, experimental geometry replacement/disposal and fixed collider radius. Existing actual Rapier mass/equal-properties, floor/containment, gesture/slingshot, settling/selective recovery, results, camera and lifecycle tests pass. No new tests/dependencies or physics coefficient changes. git diff --check PASS.

User approved radius selection; subsequent device physics behavior has not been manually reverified by Worker. New collider shape can affect edge contacts, mass distribution/inertia, tumbling and outcome distribution. Manual ordinary/diagonal/slingshot rolls, dice-to-dice/edge contacts, natural settling/recovery and reset remain appropriate; extended fairness remains pending in its authorized later scope. Experimental slider values differ from fixed 2.5mm physics except at default.

Known visual issue: table shadows remain insufficiently visible, explicitly accepted by user as DEFERRED for now. This is not a passed shadow-visibility check. Other browser/Node24/CDN/offline/performance/fairness limitations remain recorded. No commit/publication. Stop for Helper review.


## M03-B03 - Interaction regression record

Implemented pending manual/Helper review. New pose follower test verifies exact initial quaternion, continuous bounded convergence, matching results at different frame subdivisions, no mutation of initial poses and no writes after disposal. Existing short swipe, auto boundary, charge/diagonal/distance/clamp, duplicate, cancellation, real physics launch and rollback tests remain passing. Visual clock is separated from velocity timestamps and cancellation retains 220ms with smoother endpoints. No browser feel/continuity test marked passed.

## M03-B04 - Feedback regression record

Implemented pending audible/device/Helper review. Six new tests cover lazy activation, strength gain, differentiated timbres, cooldown/voice cap, node stop/context cleanup, unsupported/suspended/muted audio, rejected activation retry, independent sound/vibration UI settings and listener removal, opt-in charge/impact haptic throttling and unsupported/throwing vibration. Actual Rapier test generates both dice-to-dice and table impacts, drains/reset clears feedback, and checks no resting chatter after settling. Tests use mocked Web Audio/vibration and real physics; they do not establish actual sound quality, latency, autoplay behavior or physical vibration.

Browser references: [autoplay handling](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay), [navigator.vibrate](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate), [Safari/iOS compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json). Vibration requires supported hardware/API and user activation; Safari/iOS is currently marked unsupported. Lack of vibration there is an expected graceful limitation, not proof of failed physics.

## M03-B05 - Result regression record

Implemented pending visual/accessibility/Helper review. Existing actual values/count/Continue/disposal test preserved; added reduced-motion immediate completion, final announcement, focus, duplicate-show guard and single Continue consumption. Existing session tests cover all faces, invalid recovery/preservation/exhaustion, exactly-once ID delivery, no premature results and roll lockout. No new result authority or persistence. Actual screen reader, focus and responsive card layout remain manual checks.

## Combined B03/B04/B05 verification

Final npm run verify PASS: zero-warning lint, strict typecheck, library/declaration production build, 19 files /80 tests, Three.js/Rapier/compiled ESM smoke. Demo build PASS to OS temp directory: JS 4,915.89kB /Vite gzip 1,818.41kB; CSS 3.74kB, HTML 2.41kB. Existing >500kB chunk warning remains; marker-only dist is not the full runtime. git diff --check PASS. No dependencies installed, server started or expensive browser automation performed. B02 remains pending final manual physics review; shadow visibility remains DEFERRED with explicit user acceptance. No new browser/Node24/CDN/offline/fairness/performance guarantee.

### Consolidated manual B02-B05 checklist (ALL PENDING)

Run npm run dev:lan (strict port 3010), then /demo/ on the previously authorized Mac LAN address if current, or http://127.0.0.1:3010/demo/. Record device/OS/browser, steps and actual PASS/FAIL; do not mark conditional recovery paths observed unless they occur.

1. B02 physics: default/reset radius is 2.5mm and dice remain classic 16mm. Test ordinary, fast, diagonal and slingshot rolls, edge/corner and dice-to-dice contacts, natural settling, containment and actual values. Confirm final collider-radius behavior; weak shadows remain an accepted deferred issue, not fixed.
2. B03 smoothness: grab from arbitrary idle orientation, move/hold/charge/retract/release and cancel. No orientation snap at grab, no discontinuity or artificial repositioning at physics handoff, smooth return/resumed floating and independent bounded shake. Confirm approved 82% position/release line and thresholds.
3. B03 lifecycle: taps/jitter cancel, deliberate short upward release launches, auto release while held launches once. Multi-touch, pointer cancellation/lost capture, resize/rotation, Reset, Stop/Start, Dispose/reload do not produce stray or duplicate rolls.
4. B04 audio: first user gesture activates audio, collision sound distinguishes dice versus table/boundaries, stronger collisions sound louder, no excessive repeated/buzzing sounds at rest. Test sound OFF/ON and volume independently from vibration, silent volume zero, mute/Stop/Reset/Continue/Dispose cleanup. Listen on headphones initially at low volume. No external assets should load for sound.
5. B04 device fallback: test audio activation/retry on iPhone Safari and a desktop browser; test opt-in charge/impact vibration on supporting Android/hardware. No vibration on unsupported iOS Safari is expected. Disabled/unsupported/blocked feedback must never interrupt rolling or fabricate a result. Preference controls must be usable without moving the page.
6. B05 results: after both valid settled dice and unchanged 700ms camera transition, individual values and animated total match actual faces. Continue is obvious, keyboard focus is visible and repeated clicks close once. No new gesture/roll while result shown. Reopen resets current demo normally; M04 persistence is only a recorded future requirement.
7. B05 accessibility/layout: reduced-motion final total is immediate; screen reader announces the completed total once. Portrait/landscape/small desktop card stays within safe usable viewport, Continue remains reachable and top debug/preferences do not block review. Resize during camera/result, Continue/Open and Dispose/reload.
8. Qualitative performance: repeat ordinary rolls and charge/hold/release with audio/vibration ON/OFF; note stutter, latency, heat, glitches or console errors. No numeric FPS/cold-start or fairness acceptance inferred from qualitative passes.

M04 future persistence requirements are recorded in MASTER_PLAN/DECISIONS only. No storage implementation, commit, publication or M04 work. Stop for Helper review.


## Roll Duration target and isolated calibration

Final npm run verify PASS: zero-warning lint, strict TypeScript, library/declaration build, 20 files /83 tests, existing Three/Rapier/ESM smoke. New controller tests cover 3-8s bounds, half-second values, 5s reset, next-roll snapshot, busy/synthetic-input guards, event isolation, early/late physical completion measurement, exactly-once finish, cancellation and disposal. They deliberately confirm a roll can settle before 3s or after 8s; no time enforcement exists. Existing 80 B02-B05 regressions remain passing.

Demo build PASS: JS 4,917.76kB /Vite gzip 1,819.14kB; CSS 3.92kB, HTML 2.85kB. Existing >500kB chunk warning remains. Debug control adds no physics/render work beyond small time accumulation/reporting. Diagnostic scripts are outside routine verify and create isolated OS-temp builds, no server or dependency install. git diff --check PASS.

Calibration evidence: docs/roll-duration-investigation.md and four raw JSON reports. Initial 12 cases, 60 screening cases, 288 primary detailed cases and 144 refinements total 504 diagnostic launches, not extended fairness testing. Detailed cases cover swipe/slingshot x three strengths x left/vertical/right x four seeds; timing is fixed simulation seconds through actual stable valid settlement, excluding camera/count, including legitimate recoveries. Production defaults unchanged. All detailed cases settled and none showed escaped centers (1mm perimeter allowance) or center Y<.003m. Baseline recovered in 3/72 cases, all candidate detailed profiles in 0/72. Full distributions, limitations, coefficients and face counts retained, not summarized as a universal success rate.

Proposed candidates remain pending Helper activation review. Target-3 has 70/72 within +/-1s; refined-5 54/72; target-8 31/72. Tolerance is only an analysis aid, not an approved budget. Refined-8 worsened long tail near the 12s recovery watchdog. No intermediate target interpolation is validated. Coefficient changes substantially alter paired faces; no fairness acceptance claimed.

Manual pending: check slider range/default/reset, disabled states through gestures/roll/settle/camera and next-roll snapshot; confirm displayed actual settlement excludes camera/result and reports simulated versus elapsed time distinctly during Stop/Start/stalls; cancelled/failed launches must not fabricate completed timing. Existing production rolls should retain their current duration because experimental profiles are NOT activated. Any future live profile needs separate manual realism/contact/containment/recovery/audio/camera review and later fairness testing. Broader B02-B05 manual checklist remains intact. No commit/publication/M04.


## Experimental profile activation - routine verification and manual review

Final npm run verify PASS: zero-warning lint, strict typecheck, production/declaration build, 21 files /88 tests, Three.js/Rapier/ESM smoke. New tests cover Production startup, strict 3s/refined5s allowlist (8s rejected), busy/disallowed edits, pending preparation/failure/disposal guards, actual per-world friction/restitution/damping/5g mass/CCD and unchanged production constants. Real physics regression runs verify both experiments retain containment and reach valid orientation-based settlement, with no timer-based completion. Profile-aware settlement reporting is tested. Existing 83 tests remain passing.

Demo build PASS: JS 4,919.87kB /Vite gzip 1,819.95kB; CSS 3.98kB, HTML 3.23kB. Existing >500kB warning remains. Switching prepares one additional temporary world only while idle and frees the old one; no recurring profile-switch work or new rendering passes/dependencies. Actual browser timings/FPS not measured. git diff --check PASS.

Manual PENDING: reload and confirm Physics=Production. Choose EXPERIMENTAL 3-second candidate, then EXPERIMENTAL refined 5-second candidate from the existing top debug panel; compare slow/fast/vertical/diagonal swipes and slingshot pulls. Check actual profile-labelled simulated/elapsed settlement report, natural early/late settlement, contacts/containment, valid faces, recovery if encountered and unchanged camera/Continue. Verify selectors lock during gesture, charging, preparation, rolling/settling/result transition; Reset, Stop/Start, Continue/Open and Dispose/reload remain safe. Return to Production explicitly and confirm baseline feel; reload defaults to Production. Confirm no 8s physics option and no hidden mapping from the advisory duration slider. These checks are not yet passed and the prior duration sample is not a timing guarantee.

### Future comprehensive fairness plan - profile coverage (PLANNED ONLY)

Include three separately labelled configurations: production, experimental-3, experimental refined-5. Do not pool cohorts or treat the calibration sample as fairness validation. Preserve the Master Plan's extended 100,000 two-dice-roll target; approve allocation/statistical power and acceptance criteria for every cohort before execution. No extended runs are authorized or performed in this task.

For each profile, cover independent seeds/initial orientations, swipe/slingshot, strengths, vertical/diagonal directions, responsive table aspects and supported fixed/frame-time conditions. Report each die's face frequency, joint independence and total distribution against theoretical D6 probabilities; compare against baseline with appropriate multiple-comparison treatment. Record initial outcomes separately from accepted post-recovery outcomes, invalid/cocked/stacked/stuck rates, retries/exhaustion, escapes and timing distributions. Analyze profile-specific recovery/selection bias and preserve raw reproducible reports. Profile lifetimes must remain fixed across each roll/recovery; no forced deadline or corrective impulses. Repeat relevant real-device/contact reviews before any production promotion.

B02 manual physics review and deferred weak shadows remain unchanged; B03-B05 manual status retained. No commit/publication/M04.


## M03-B06 final integrated verification - 2026-11-27

### User manual evidence

User confirmed all 11 consolidated manual checks PASS. B02-B05 final manual review is therefore accepted within documented scope. Count is an aggregate user report, not Worker browser observation; device/browser versions and a per-item test record were not supplied. Do not invent a breakdown or infer every conditional invalid-die/recovery-exhaustion situation was encountered. The 11 count is distinct from earlier 13-check reports and 88 automated tests. Historical pending entries are superseded for the reviewed final revision only. Weak table shadows remain DEFERRED with explicit user acceptance. Unsupported vibration and broader device/browser coverage remain limitations, not failed manual physics checks.

### Commands and results

- npm run verify: PASS, exit 0; ESLint zero warnings, strict TypeScript, Vite library build/declarations, Vitest 21 files /88 tests, existing Three.js r187/Rapier 0.21.0 WASM/compiled ESM smoke.
- Separate Vite production demo build to /private/tmp/freedice-M03-B06-demo: PASS; JS 4,919.87kB /Vite gzip 1,819.95kB; CSS 3.98kB /gzip 1.42kB; HTML 3.23kB /gzip 1.27kB. Existing >500kB chunk warning retained. Public marker dist remains distinct from the actual runtime/demo bundle.
- git diff --check: PASS. Git main@851d8e6; empty index, implementation/documentation changes unstaged/untracked; no remotes. Ignore checks confirm node_modules, dist, .env and .DS_Store excluded. Targeted private-key/token signature scan in intended paths returned no matches; not an exhaustive security audit.

No fresh npm installation, dependency audit, extended fairness run, calibration sweep, real-browser automation or server launch performed in B06. No source changes made. Existing source/dependency/license records retained.

### Focused integration audit

| Area | Review/evidence | Result within scope |
|---|---|---|
| Lifecycle and ownership | Idle/drag/charge follower, cancellation return, transactional launch/rollback, Reset/Stop/Continue/Open and late disposed world guards; existing routine tests | PASS |
| Physics and containment | Production defaults, radius/mass, CCD/fixed step, floor/walls, actual collisions, independent bodies; default and allowed experimental world tests | PASS |
| Gesture transitions | Short upward/auto release, locked pull-back/diagonal/charge bounds, multitouch, interruption and cleanup guards | PASS |
| Sound/vibration | Fresh contact classification/no resting chatter, activation retry, supported/unsupported/mute paths, independent controls, bounded voices and stop/close cleanup | PASS (mocked platform + actual physics); audible/device evidence is user-reported |
| Results/camera | Physical upward face, no premature result, selective recovery/preservation/exhaustion, unique IDs, exactly-once delivery, Continue guards, 700ms framing/pose preservation, reduced motion | PASS |
| Disposal/resources | Shared/replaced geometries, shadow/material cleanup, event listeners/observer/capture/page-lock restoration, audio nodes/context, event queue/world, pending async selection | PASS by source review/current tests; no browser memory/GPU-leak proof |

No additional confirmed critical defect identified; no new tests were added because existing relevant regressions cover the reviewed paths. Future M04 full multi-instance lifecycle/API verification remains separate.

### Master Plan M03 Definition of Done

| Criterion | Final evidence/status |
|---|---|
| Production-quality dice appearance | Approved 16mm classic white/black-pip dice and 2.5mm matched rounding; geometry tests and accepted manual report. Shadow visibility is a user-accepted deferred exception. |
| Glass overlay | Approved physical glass table/transparent overlay/responsive safe-area layout; accepted manual evidence and projection tests. |
| Complete swipe behavior | Authorized early upward release/slingshot refinement, guarded physical handoff and manual/routine PASS. |
| Stable physics and recovery | Real Rapier collisions/containment/settling/accepted-die preservation/error paths tested; manual review accepted. No fairness claim. |
| Camera transition | Fixed rolling 45 degrees, 700ms physical 90-degree result move, tested framing and manual PASS. |
| Result display and Continue | Actual values/total, count, focus, duplicate protections, Continue/roll lockout tested and manually accepted. |
| Sound and supported vibration | Procedural impacts/control/fallback/cleanup tested; consolidated manual report accepted only within supported-device scope. |
| Manual visual and interaction verification | 11/11 user-reported final consolidated checks PASS, with stated evidence limits. |

M03 acceptance: PASS within reviewed scope/accepted exceptions, ready for Helper checkpoint review. M04 is not started. Experimental 3s/refined5s remain non-production pending comprehensive per-profile fairness. Preserve weak shadows, chunk warning, Node24 execution, broader browser/device/CDN/offline, instrumented performance/cold-start/memory and optimization work as outstanding. No commit/publication.


## M03 audio refinement verification

`npm run verify` passed with zero-warning lint, strict TypeScript, production and declaration builds, 92 tests across 21 files, and the Three.js, Rapier and compiled ESM smoke checks. Feedback regressions cover lower noise cutoffs, gain ramps and impact scaling, preview dispatch and cancellation, mute and volume, cleanup, missing native vibration and correct Navigator binding when supported. The separate demo build passed at 4,920.83 kB JS and 1,820.35 kB Vite gzip, with the existing size warning. `git diff --check` passed.

Pending manual review in the demo:

1. At normal listening volume, compare **Preview dice** and **Preview glass**. Dice should sound shorter and slightly higher, with glass lower and more rounded. Check for sharp clicks and uncomfortable peaks.
2. Roll using weak and strong swipes. Check that impacts remain distinguishable and strong hits are louder, with restrained sound during repeated bounces. Confirm mute, volume and disposal also affect preview playback.
3. On iOS Safari, check that Vibration is disabled and the availability note is shown. On a device exposing the standard API, check that the setting is usable and charge/impact feedback remains optional. Browser capability and graph settings were reviewed with automated tests. Perceived sound and physical vibration still require hands-on confirmation.


## M03 final closure evidence

The user reports that refined collision sound is smoother and approves proceeding. Mark the qualitative audio listening review accepted. This statement does not supply individual manual results for each preview button, impact-intensity comparison, mute, volume, cleanup, browser or device check. Preserve those records without adding inferred passes.

iOS Safari vibration is an accepted browser limitation. Automated capability/disabled-control coverage remains passed. Physical charge and impact vibration testing on supported devices remains PENDING. The earlier broad consolidated manual reports retain their stated scope and conditional-case caveats.

Final npm run verify PASS with exit 0. ESLint reports zero warnings, strict TypeScript and production/declaration builds pass, Vitest passes 21 files /92 tests, and smoke confirms Three.js r187, Rapier 0.21.0 WASM initialization and built ESM import. The previous audio-refinement demo build remains the latest demo-build evidence with its existing large-chunk warning. This closure changed documentation only.

M03 is closed within its accepted scope. Outstanding work includes deferred weak shadows, the bundle warning, separately analyzed production/experimental fairness cohorts, supported-device physical vibration, Node 24 execution, wider browser/device/CDN/offline coverage and instrumented performance/memory verification. Production remains the default, with 3-second and refined 5-second profiles marked experimental.

Checkpoint preparation covers the audio refinement plus closure documents on main@9ab7f93. The index is empty, and manual staging/review commands are supplied in docs/M03-checkpoint.md. M04 implementation awaits its authorized batch.
