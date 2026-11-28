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


## M04-B01 — public API / library extraction

M03 checkpoint 2317d52 and main confirmed; prior manual acceptance records remain unchanged. The B01 revision has no user-confirmed visual or browser integration results yet.

`npm run verify`: PASS (exit 0): zero-warning ESLint, strict TypeScript, Vite production bundle and declarations, 23 files /105 routine tests, Three.js r187/Rapier 0.21.0 WASM and built ESM smoke. Smoke now also constructs and destroys the compiled FreeDice API without a browser DOM. The first full attempt exposed TypeScript declaration emission rejecting an inferred anonymous class with private fields; the internal constructor factory now has an explicit public interface return type. The corrected full suite passed. No dependency installation or external services.

New publicApi.test.ts (8 tests) covers import without DOM, config validation, coalesced initialization/opening, event order, active-operation rejection, immutable config/independent instances, unsubscribe and listener exceptions, cancellation/error recovery, settled-ID association, exactly-once result, retry, pending-init cancellation/late disposal and reentrant destroy. New runtimeIntegration.test.ts (5 tests) exercises the real runtime/real Rapier with small DOM and renderer doubles: independent resources/scoped DOM; last-owner scroll restoration; physical roll → settle → camera → result → Continue; unique subsequent roll IDs; destroy within dragStart/result; renderer/WASM initialization failure/retry; partial and late initialization cleanup. No browser engine, WebGL or real-device output is exercised by those doubles. Original 92 regressions remain passing. Temporary diagnostic tests used while building the integration fixture were removed; no diagnostics are part of the routine suite.

Production demo build command:

```sh
node --input-type=module -e 'import {build} from "vite"; await build({configFile:false,root:"demo",build:{outDir:"/private/tmp/freedice-M04-B01-demo",emptyOutDir:false}})'
```

PASS: demo JS 4,929.73 kB /Vite gzip 1,823.64 kB; CSS 1.53 kB /gzip 0.63 kB; HTML 2.96 kB /gzip 1.16 kB. The existing >500kB chunk warning remains. Public runtime JS is now 5,075.42 kB /Vite gzip 1,835.31 kB (embedded styles/WASM included), no longer marker-only. Sizes are build output, not browser timing, FPS, cold-start, memory measurements or comprehensive performance-budget verification.

Manual B01 checks are PENDING; use docs/public-api.md's six-item checklist. Launch with npm run dev:lan (strict port3010), visit http://<current-Mac-LAN-IP>:3010/demo/; localhost command remains npm run dev. Check retained M03 appearance and resize, swipe/slingshot/cancellation/scroll guards, actual settlement/result/camera/Continue, feedback/debug controls and experimental isolation, close/reopen/reset/dispose, and two independently mounted instances including scroll ownership and destruction during another roll.

Outcome: IMPLEMENTED pending Helper/manual review, not verified milestone completion. Preserve deferred weak shadows; accepted iOS vibration API limitation and pending physical tests on supported devices; experimental 3s/refined5s fairness restrictions/no8s; bundle warning; Node24/browser/CDN/offline and instrumented performance/memory/fairness work. No B02/B03 storage or subsequent features, commit, publication or push.


## M04-B01 acceptance / M04-B02 persistence verification

Helper approved B01 and user confirmed all eight manual checks PASS. Record the aggregate report without adding an inferred per-case device log. The preceding pending B01 status is superseded within that accepted scope. No new broad browser/Node24/CDN/offline/performance claim.

Final persistence revision npm run verify PASS (exit0): zero-warning ESLint, strict TypeScript, production/declaration builds, 24 files /114 tests, Three.js r187/Rapier0.21.0 WASM and compiled API smoke. New persistence.test.ts has eight cases covering option/schema validation, lazy/no constructor I/O, scope isolation, immutable reads, corruption/oversize/version/faces/total rejection, unavailable/denied/quota errors, exactly-once successful writes, no cancellation/failure/incomplete overwrite, fresh-instance restore without new result, scope updates and diagnostic reentrancy/cleanup. Real-runtime integration adds saved-face rendering/cancellation, namespace update rejection during return and identical independent launch orientations despite different saved values. The existing complete physical roll test also checks restored faces on reopen. An initially over-strict quaternion-angle assertion was corrected to compare identical float32-backed components directly; it did not identify a production physics defect.

Demo build PASS via:

```sh
node --input-type=module -e 'import {build} from "vite"; await build({configFile:false,root:"demo",build:{outDir:"/private/tmp/freedice-M04-B02-demo",emptyOutDir:false}})'
```

Demo JS 4,932.71kB /Vite gzip1,824.60kB, CSS1.53kB /gzip0.63kB, HTML2.96kB /gzip1.15kB. Full library JS5,079.08kB /gzip1,836.30kB. Existing >500kB warning remains. These are terminal artifacts, not browser timing/frames/memory measurements. No new dependencies or external services.

Pending manual persistence checks (npm run dev:lan, strict port3010): successful roll → Continue/Open shows same individual faces; reload/full browser restart on the same origin retains them; grab/release uses independent motion, cancellation restores the saved display; failed/incomplete roll preserves prior success; blocked storage does not block rolling; distinct keys isolate records and switching scopes clears the previous display cache. The demo explicitly uses development-demo:default. Browser storage clearing/private-mode restrictions remain limitations, not a durable-storage guarantee.

Multiplayer/customization-range code and associated validation/synchronization/harness tests remain PENDING, not passed. The user instructed that the material proposal be provided completely for Helper review before those portions are implemented; see docs/M04-B02-design-review.md. B02 overall is IN PROGRESS, with persistence implemented/tested pending manual review and the remaining implementation awaiting approval. Preserve all previously deferred issues and experimental-physics fairness restrictions. No B03, commit, push or publication.


## M04-B02 approved customization / multiplayer — final automated record

Design hold was explicitly released by Helper/user. B01's eight reported manual passes remain accepted; no new B02 manual passes are inferred. B02 is IMPLEMENTED pending Helper/manual verification, not verified milestone completion.

Commands/results on Node25.2.1:

- npm run verify: PASS exit0. Zero-warning ESLint, strict TypeScript including scripts/replication-baseline.ts, library/declaration build,27 files /137 tests and Three.js/Rapier/compiled API smoke.
- npm run build:demo: PASS for both main and multiplayer HTML entries. Shared runtime JS4,945.01kB /Vite gzip1,829.06kB, main adapter8.05kB /gzip2.96kB, multiplayer adapter3.98kB /gzip1.91kB. Main CSS1.65kB, multiplayer CSS1.00kB. Library JS5,103.68kB /gzip1,843.11kB. Existing >500kB chunk warning remains. These are transferred-artifact figures, not browser FPS/cold-start/memory metrics.
- npm run measure:multiplayer -- docs/multiplayer-bandwidth-M04.json: PASS, actual serialized JSON measurement from one real Rapier trace with a static prelaunch interval, natural physical roll, camera transition and result tail.98 packets,3.133s,1228–1542 bytes (mean1458.32),142915 bytes total,45611.17bytes/s per spectator /136833.51bytes/s for3 direct recipients. Includes periodic keyframes, excludes real network framing/compression/encryption/relay overhead and cold WASM/JS transfer. Small sample is not fairness or guaranteed worst-case bandwidth evidence.
- git diff --check: PASS. Git confirms build/demo,dist,node_modules ignored. No dependency installation, browser automation, server launch, commits or publication.

New/expanded regressions cover defaults/immutable partial config/ranges/unknown and unsupported options; cross-field energy/dissipation; matched scaled colliders/floor and bounded high-energy containment at12/20mm; controller packet throttling/UTF-8/schema/finite/unit quaternion/area/result consistency; state and ID transitions; stale epochs/duplicates/reorder/late-join result; buffering/interpolation/no independent simulation; timeout/gap/overflow/keyframe recovery; cleared/changed-role epoch rejection; healthy periodic-keyframe clock continuity; old impact suppression; bounded lossy transport and deterministic three-spectator playback/handoff; real public four-instance physics roll with exactly3 spectator notifications/no local spectator result or cache write, only1 physics initialization, role changes and final cleanup. Existing persistence/cancellation/restore/launch-orientation tests remain passed; real API custom-size/physics replacement completes valid actual results and rejects active/invalid updates.

A verification pass after generating build/demo initially failed because ESLint traversed generated JS. Fixed the actual workflow by adding build/** to its ignores, consistent with .gitignore; final verify passes with generated output present. Healthy keyframes were also found to reset the clock unnecessarily; contiguous valid refreshes now preserve the timeline, with regression coverage. These fixes introduce no physics coefficient changes.

### Consolidated B02 manual checklist — all PENDING

Launch npm run dev:lan, then http://localhost:3010/demo/ and http://localhost:3010/demo/multiplayer/ (LAN devices use the Mac's current LAN IP:3010). No public exposure/tunnel is required. build:demo writes ignored build/demo; no node_modules should be committed or distributed as source.

1. Default regression: accepted glass/table/background/lighting, floating positions, swipe/early release/slingshot, boundaries, actual faces, fixed45° rolling camera,700ms physical top-down transition, individual/total count and Continue remain unchanged. Weak table shadows remain accepted DEFERRED.
2. In a local integration using public options/updateConfig, inspect12/20mm dice and proportional collider rounding, colours, opacity/blur/DPR/height,0/700/2000ms camera/count options and hidden Continue with host closing UI. Reject invalid cross-field physics without changing current config. Non-default realism/fairness remains separately unverified.
3. Main demo persistence enable/key controls: complete roll → Continue/Open restores faces; reload and fully restart browser on same origin/key; verify no repeated result notification. Disable persistence to check same-instance memory only. Separate keys must isolate records.
4. Cancel/fail/incomplete rolls must retain prior successful faces; grabbing may deliberately change the displayed orientation before the independent physical launch. Cancellation restores the saved display. Denied/corrupt/quota-limited storage must leave rolling usable; test private-mode/retention limitations separately.
5. Four-player harness: only labelled controller responds to gestures; all3 spectators show controller poses/gesture charge, camera and same final ID/values/total. Labels distinguish AUTHORITATIVE and SPECTATOR; no duplicate notifications or spectator local result/cache writes.
6. Apply latency/jitter/loss/duplicate controls; compare held/interpolated motion and bounded queue stats. Lost history may skip unseen outcomes, never fabricate them. The harness is in-page simulated networking, not proof for four separate devices.
7. Interrupt transport for>2s during rolling/settling: playback diagnostic, held pose and no fabricated/stale result. Resume with fresh keyframe and confirm safe current-state recovery.
8. Change controller during drag, charge, roll and camera transition: old timeline cancelled; new epoch/controller exclusively controls input. Old messages must not deliver an old result. Open all again if the old authoritative view was closed.
9. Recreate spectator midroll and after completion: late snapshot joins current state, terminal result at most once. Repeated fresh snapshots/duplicates must not repeat the result or old collision audio.
10. Resize/aspect/device orientation while open: canonical table/camera remains letterboxed for spectators, safe areas respected, both dice framed, page/debug controls do not create scroll/overscroll. Actual cross-device timing/clock accuracy remains unmeasured.
11. Main demo sound/volume/mute/previews and optional supported vibration remain functional. Harness is deliberately muted; a host gesture using activateAudio is still required to manually validate audible spectator feedback. iOS Safari vibration is an accepted limitation; physical supported-device vibration remains pending.
12. Close/reopen, host reset, Dispose/Dispose all during idle/drag/roll/result, reload and initialization interruptions: overlays/listeners/audio/queues/timers stop and other independent instances remain usable. Browser heap/GPU leak and performance measurements remain later work.

Preserve bundle warning, weak shadows, Node24 execution, broad browsers/CDN/offline, quantitative frame/startup/memory measurements, natural-duration API/calibration and comprehensive production/experimental/custom-physics fairness plans. Named3s/refined5s remain demo-only/unverified for production; no8s. Multiplayer authentication/authorization/turns/transport are integration responsibilities; validated client trajectories are not tamper-proof. No B03, commit, push or publication.


## M04-B02 blocking slingshot regression — correction verification

Evidence: user reports Mac/iPhone harness backward-pull freeze and "Release pose outside supported bounds", clarifying standalone works. Other functionality was reported satisfactory, not a supplied per-check acceptance log. Worker performed a lightweight browser reproduction: standalone completed a slingshot; harness showed the same launch rejection plus spectator gap diagnostics. Measured controller container294.5x341.5px. No expensive browser suite was run. A final browser reload after the correction could not reach localhost, so post-fix Mac/iPhone/browser visuals are NOT marked passed. The failed attempt to start another Vite instance was stopped by its existing-project lock; no lock bypass, process termination, system/network setting change or public endpoint was introduced.

Before correction, new real-runtime pointer tests passed400x800 but failed294.5x341.5 in BOTH standalone/controller modes with the exact error. Captured geometry: near floor z=.0356014388m, floating z=.025m →10.601mm clearance vs13.856mm required release sphere, before8mm pull. Fix reserves that release/pull envelope through responsive camera distance, preserving normalized table/anchor and strict launch guards. Harness error recovery uses explicit reset through Open all / recover. This closes the missed short-container integration case; it does not change gesture thresholds, physics defaults or fairness rules.

Final commands:

- npm run verify: PASS, exit0; lint zero warnings, strict types, library/declaration build,28 files /152 tests, Three.js/Rapier/compiled ESM smoke.
- npm run build:demo: PASS, both main and multiplayer entries. Shared runtime4,945.63kB /Vite gzip1,829.32kB; multiplayer adapter4.24kB /gzip1.99kB; library5,104.45kB /gzip1,843.37kB. Existing chunk-size warning retained.
- git diff --check: PASS.

Added focused coverage: short-cell pointer charging/release in both modes; full-pull clearance at150x250/294.5x341.5/600x300/390x844 with12/16/20mm dice; invariant table projection/82% anchor/45° angle; repeated diagonal releases, cancellation and saved-face reopening; deliberately rejected pose with strict validator followed by explicit reset/retry, exactly-once successful result and reopen; charged real-runtime synchronization to5 read-only spectators, duplicate pointer-up guard and close/reopen/cleanup;0/1/3/8/16 independent protocol spectators. Five-spectator DOM/renderer doubles use real Rapier only on the controller. A Node-only fake EventTarget listener threshold was raised for intentional per-instance listeners; renderer/observer disposal assertions remain, not suppressed browser diagnostics.

Required manual retests (PENDING):

1. npm run dev:lan → /demo/multiplayer/: Mac and iPhone, hold/max-charge/backward-diagonal pulls BEFORE release; dice follow/shake and do not enter error. Release once; all spectators show the same actual result. Repeat rolls and Continue/Open.
2. Cancel a charge, resize/orient a device, then retry. Confirm adequate backward room and acceptable dice size in short cells; normalized table framing/floating position and45°/700ms camera behavior remain.
3. If any error is surfaced, Open all / recover must reset without refresh, phantom roll/result or saved-result overwrite; next valid gesture must work. Forced rejection is automated, not manually claimed.
4. Check spectator late join, controller handoff, duplicate prevention and Dispose all after slingshot. Main standalone /demo/ remains a regression check. The four-cell UI is only a demo; integrations select their own spectator count. Tests up to16 protocol spectators do not establish real-network/WebGL scalability limits.

B02 remains implemented pending Helper/manual review, not verified complete. Preserve weak shadows, bundle warning, iOS vibration limitation/supported-device tactile testing, Node24/browser/CDN/offline/performance/memory and comprehensive fairness work. Experimental profiles remain demo-only. No B03, commit, push or publication.


## M04-B02 skipped spectator animation — blocking regression correction

User reported frequent skipped rolling and camera animation on an existing observer (example Player4 rolls, Player3 skips straight to result). Do not close M04. Reproduction uses deterministic clock/transport tests rather than expensive browser work.

Red-before-fix cases in spectatorTimeline.test.ts: a periodic keyframe behind an already-buffered rolling packet discarded the successor (only1 frame retained instead of3); an overtaking terminal keyframe was immediately accepted instead of ordered; normal lossless60ms latency/±30ms jitter shortened a700ms camera phase to433ms. A further startup-order test showed a valid frame arriving before baseline being discarded. Earlier final-result-only assertions did not catch lost presentation history.

Receiver fix makes healthy keyframes follow ordinary bounded ordering and lifecycle validation, preserving clock and queued phases; first join/diagnosed interruption alone can bootstrap a snapshot. Initial frames stage within the existing bounded reorder map while need-keyframe is still reported. No new delay, stretched animation, changed physics or manipulated outcome. Genuine loss/timeout recovery can still explicitly join current state, including terminal state; no claim to reconstruct missing physical history.

Final npm run verify: PASS exit0 — zero-warning lint, strict TypeScript, production/declaration build,29 files /156 tests, Three.js/Rapier/compiled API smoke. Library artifact5,104.51kB /Vite gzip1,843.43kB; prior bundle warning/optimization work remains. Focused regression observes three peers over9 rolls/3 controller epochs, with lossless jitter and duplicates, and checks rolling/camera sample coverage,700ms phase duration within30Hz-source+60Hz-render sampling tolerance, camera progression45→90° and one result afterward. Existing explicit terminal late-join, gap/timeout recovery, stale authority and cleanup tests pass. Updated the previous reorder test to reflect retained startup data; did not remove its reorder/duplicate assertions. No new browser/device or real-network test PASS claimed.

Manual retests PENDING (npm run dev:lan → /demo/multiplayer/):

1. Default60ms latency/30ms jitter,0% drop: Player4 rolls repeatedly; watch Player3 and the other observers. Each must show the rolling motion and complete camera transition before its result, allowing the existing network/buffer offset.
2. Press Fresh keyframe during rolling and during the camera transition. A healthy observer must not jump to a later phase or discard animation. Repeat across controller changes and successive rolls.
3. Recreate a spectator midroll and after completion; explicit late joining may show current/terminal state once. Interrupt transport beyond timeout, then resume/fresh-keyframe: safe explicit recovery is preserved without stale results.
4. Handoff during an active roll: old epoch must cancel; no old result may leak. Retest Mac and iPhone. No blanket visual/timing approval is inferred from automated fixtures.

M04 closure remains SUSPENDED pending Helper/manual acceptance. Preserve slingshot retests and all prior deferrals, experimental physics/fairness, compatibility and performance work. No M05, commits, push or publication.


## M04 regression acceptance and closure resumption — 2026-11-27

User confirms: multiplayer animation regression fixed; all156 automated tests PASS; all6 latest manual regression tests PASS. This adds independent user confirmation to the existing156-test/29-file Worker verify result. The six manual results are an aggregate user report; no six-item breakdown, device/browser versions or timing traces were supplied. Do not relabel an arbitrary earlier checklist as six individually observed passes or infer unrelated storage/fairness/browser-performance validation.

Status: latest spectator-animation regression VERIFIED within the reported scope; its milestone-closure suspension is lifted and closure review resumes. Prior pending manual/suspension notes are historical for this regression. Wider persistence restart/policy, custom-physics realism/fairness, supported-device physical vibration, Node24/browser/CDN/offline and performance/memory records retain their established evidence status; no blanket acceptance is invented.

No tests were rerun because this continuation changes documentation only and the user explicitly confirms the accepted suite. Latest automated evidence remains npm run verify PASS with zero-warning lint, strict types, library/declarations,156 tests /29 files and smoke; prior demo-build evidence is unchanged. Closure review and open batch/requirement reconciliation are in docs/M04-closure-review.md. M04 is not marked fully verified while B03 and the pending natural-duration API disposition remain unresolved. No new implementation, commit or publication.

## M04-B03 — duration-scope verification (2026-11-27)

Helper decision: production duration remains natural and physics-based. Optional public target-duration profiles are deferred until independent fairness and realism verification is complete and separately approved. No forced stop, artificial prolongation, corrective impulse or outcome manipulation is introduced. The demo advisory slider and experimental profile selectors are demo-only and are not exported through the public library API. The experimental3s/refined5s profiles remain uncertified and the 8s candidate unavailable.

| Check | Status | Evidence |
|---|---|---|
| Master Plan records natural production behavior and explicitly defers the optional API target | Passed | Phase09/10 annotations preserve the requirement and its fairness/realism prerequisite. |
| Public API exports/settings omit roll-duration target/profile options | Passed | Inspected `src/index.ts`, `src/core/configuration.ts`, public API docs; runtime unknown-option validation rejects them. |
| Duration/profile option rejection regression | Passed | Added attempts for `rollDuration`, `rollDurationTarget`, `durationProfile` and experimental profile to customization validation test. |
| `npm run verify` | Passed | Node25.2.1; zero-warning lint, strict typecheck, library/declarations,29 files /156 tests, Three.js/Rapier/compiled ESM smoke. |
| `npm run build:demo` | Passed | Main and multiplayer HTML/demo bundles built; existing >500kB chunk warning remains. |
| `git diff --check` | Passed | No whitespace errors. |
| Fairness/realism validation of duration profiles | Pending | Independent extended validation is not part of this batch and is a prerequisite to reconsidering a public profile. |
| Manual M04/B02 checks beyond latest six regressions | Pending | User confirms six latest manual regression checks PASS as an aggregate; broader persistence, configuration, compatibility and device checklists remain at their prior statuses. No new manual checks were performed. |

This verifies the authorized M04-B03 duration-scope decision; it does not claim duration calibration/fairness certification or close all M04 Definition of Done items. M04 is ready for Helper milestone review with the pending items above visible. No M05, commit, push or publication.

## M04 final package/export verification — 2026-11-27

Package contract: root ESM export `./dist/freedice.js`, type entry `./dist/index.d.ts`, package `files: ["dist/"]`, package remains `private:true`. The build runs `scripts/fix-declarations.mjs` after declaration emission to make relative `.d.ts` imports explicit `.js` specifiers. `@types/three@0.187.0` is declared as a package dependency because the emitted declaration graph references Three.js types.

| Check | Status | Evidence |
|---|---|---|
| `npm run build` | Passed | Vite ESM output5,104.51kB /1,843.43kB gzip; strict TS check and declarations emitted. |
| Declaration module specifiers | Passed | Generated relative declaration references include `.js`; NodeNext type consumer resolves `FreeDice`, `FreeDiceOptions` and `RollResult`. |
| Package-name ESM import | Passed | Packed archive extracted under `node_modules/freedice-working` in `/private/tmp`; independent consumer imports package name via `exports`, constructs initial `closed` instance with no DOM, then destroys it. |
| TypeScript integration | Passed (local type environment) | Independent TypeScript NodeNext consumer compiles against packed declaration files using the already installed `@types` root; no framework import required. Registry installation was not attempted. |
| `npm pack --dry-run --json` | Passed |42 entries,1,833,168 bytes packed /5,139,292 bytes unpacked; only `package.json` and `dist/` included. `node_modules`, source, demos, tests and internal docs excluded. Initial attempt failed on pre-existing `~/.npm` cache EPERM; repeat with a temp cache passed without changing that cache. |
| Independent framework coupling inspection | Passed | Public import/construct test has no DOM, and shipped JS contains no framework package entry dependency; root export remains framework-independent. No React/Vue/etc integration was needed. |
| Lifecycle cleanup / API consistency | Passed on existing evidence | `publicApi.test.ts`, `runtimeIntegration.test.ts`, `spectatorTimeline.test.ts`, and API guide cover state guards, events, independent instances, exactly-once results, destroy/late initialization cleanup and authority behavior. Existing156-test suite accepted by user and previously run; not repeated for package-only edits. |
| Published backward compatibility | Deferred | Package is private, version0.0.0, and has no prior published consumer contract. Local deprecated `foundationBuild` export remains. |
| README/license/notice inclusion | Deferred to release milestone | Current allowlist deliberately contains only package.json and dist; full README, LICENSE and bundled third-party notice assembly remain release work. |

Local package tests do not establish browser compatibility, separate-device network synchronization, CDN/offline delivery, registry installation or publication. Those remain assigned to later milestones. No public distribution was attempted.

## M04 final closure — Helper accepted (2026-11-27)

Helper approves closing M04 within its verified scope. All seven Master Plan criteria are recorded PASS in docs/M04-closure-review.md: reusable API; advanced customization (with optional duration targets deferred); valid lifecycle transitions; independent instances; exactly-once results; tested resource cleanup; future-ready authority interfaces. Evidence is the existing accepted156-test/29-file verification, user-confirmed six latest manual regressions as an aggregate, B01 acceptance records, and local package/declaration consumer checks. Tests were not rerun for this documentation-only closure.

This closure does not promote deferred work: optional duration profiles await independent fairness/realism verification; broad manual persistence/customization/device tests retain their prior status; browser/Node24/CDN/offline/real-network compatibility, numerical performance/optimization/heap-GPU work and public registry distribution remain assigned to later milestones. README, final LICENSE/third-party notices and public name/version remain release blockers. The working package remains private. No M05 work, commit, push or publication occurred.

## M05-B01 — terminal performance and regression verification

2026-11-27, Node25.2.1 on reference Mac; base7531dad clean. Pre/post reports docs/performance-M05-before.json and performance-M05-after.json count all lazy chunks. Raw5,104,516→5,106,929 bytes; gzip9 1,823,129→1,825,386; both PASS approved M02 aggregate limits. Rapier init median56.13→56.25ms/max59.67→60.52ms PASS; physics mean.03355→.03469ms/step/worst batch6.27→7.52ms PASS. No timing improvement claimed. CPU gesture prep .00008824ms/call after warmup only, not full rendering/GPU overhead. Main demo comparable totals and bandwidth trace retained in reports; browser/mobile initialization/FPS/cold-start/heap/GPU/real-network measurements unperformed. Manual checklist in docs/performance-M05.md remains PENDING.

Final npm run verify PASS156 tests/29 files, zero-warning lint, strict types, library/declarations and smoke. build:demo PASS, main/multiplayer; warning remains. First lazy-load verification failed a test assuming one-microtask DOM construction, causing follow-on fixture contamination; test now waits for the partial DOM before destruction and final suite is clean. Abort-after-import guard prevents late runtime allocation after destruction. Existing motion equivalence, cancellation, handoff, authority/timeline/results and cleanup regressions pass. Measurement scripts lint and git diff --check PASS; no expensive browser or fairness tests run. No dependency changes/commit/publication/B02.

## M05-B02 — adaptive quality/fallback verification

M05-B01 accepted within tested scope, user reports all7 manual checks PASS; no specific device/browser metrics inferred. B02 final npm run verify PASS165 tests/31 files, lint zero warnings, strict types, production/declarations and smoke. npm run build:demo PASS, existing large-WASM warning retained. git diff --check PASS. Focused tests cover sustained quality tiers/cooldown/recovery/hidden intervals, unbiased modulo rejection boundaries/faulty RNG, WebGL and physics init unwind→fallback, duplicate-roll prevention, RNG failure/reset/retry, interruption without saved-result overwrite, unchanged-schema controller stream to read-only2D spectator, stale authority, and DOM/rAF/resource disposal. Existing165 includes all previous physical/gesture/camera/results regressions. No dependency installs or expensive browser automation/fairness tests.

Evidence docs/performance-M05-B02.json: full optional/lazy runtime5,114,322 raw /1,829,052 gzip9 bytes PASS approved M02 limits; Rapier5 fresh-process init median56.04/max57.13ms PASS; physics.03309ms/step/worst batch5.154ms PASS. Timing fluctuations are not proof of speedup. Browser/device initialization/FPS/cold start/heap/GPU measurements remain UNVERIFIED. Reusable optional demo/performanceProbe.ts and named-device budget protocol in docs/performance-M05-B02.md; consolidated7-case manual checklist PENDING. B02 is IMPLEMENTED pending Helper/user review, not verified. Context-loss restoration, full compatibility/network/fairness/release obligations remain pending. No M06/commit/push/publication.

## M05 final verification — context-loss lifecycle and device-measurement handoff

User reports M05-B02 manual8/8 PASS, accepted at aggregate scope only. New Worker regressions pass context loss during rolling/settling, duplicate loss error suppression, no unfinished result, pre-restore Reset rejection, restored Reset/fresh exactly-once roll, disposal/late restored callback and valid controller error-phase cancellation received by a spectator without results. Actual WebGL/GPU restoration remains PENDING manual retest; physical/RNG/API/protocol preserved.

Final npm run verify PASS168 tests/31 files, zero-warning lint, strict types, production/declaration build and smoke. npm run build:demo PASS (main/multiplayer/diagnostic page); server node syntax check and git diff --check PASS. Final complete JS raw5,115,555/gzip9 1,829,368 bytes PASS M02 bounds, raw artifact evidence performance-M05-final-size.json. Earlier B02 local Rapier/physics timings remain valid historical evidence, not a new final-run timing claim. No browser/mobile performance samples taken. docs/M05-final-verification.md records commands for local gzip9 production serving and20-sample Mac/iPhone readiness/cold-start, active-roll rAF, browser resource/heap review and context-loss retest. Probe now accumulates only requested active-roll intervals with120s timeout, excludes hidden samples. No paid tools, public exposure or external assets.

Remaining M05 criteria: performance budgets PENDING browser values; adaptive quality PASS tested scope; compatibility PENDING named matrix/restoration; fallback PASS tested scope; basic accessibility PENDING full Phase14 review; no critical performance issues PENDING device/resource evidence. M05 not closed. Weak shadows, WASM chunk warning, Node24, real networking, fairness/duration and release notice/README/CDN/offline obligations preserved. No M06/commit/push/publication.

## M05 consolidated diagnostic/input regression

User-reported Mac Safari27/32/67ms init/open/navigation,59.99rAF FPS/P95interval17ms/600frames; iPhone167/56/237ms,60.35rAF FPS/P95interval17ms/604frames. Cadence target PASS for those samples, not GPU FPS or controlled cold-start P95. No cache/network/version/resource data invented.

npm run verify PASS172 tests/32 files, zero-warning lint, strict types, builds/declarations and smoke; build:demo/diff check PASS. New diagnostic result/error/closed recovery and stale-error tests, missing-capture pointer recovery and12 physical touch rolls with cancellation/reopen pass. Existing pointercancel/multitouch/lifecycle/authority tests retained. iPhone six-roll freeze remains unconfirmed: confirmed diagnostics error visibility/reset gap fixed but no claim that it explains the report. Pinch/double-tap and short iPhone repeat-roll retests pending in docs/M05-consolidated-review.md. No repeat performance measurements/browser automation or M06/commit/publication.

## M05 closure — final iPhone regression and M07 release gates (2026-11-27)

User-confirmed manual results: **6/6 PASS** — (1) twelve consecutive rolls without interaction freeze, (2) no unwanted double-tap zoom, (3) pinch-to-zoom preserved, (4) cancellation and subsequent interaction work, (5) Continue and Open/Reopen work, and (6) successful measurements clear prior frame errors. The earlier six-roll freeze did not recur. Its original root cause remains unconfirmed; this is not evidence that the diagnostics defect was its cause. If it recurs, record visible state/runtime error and gesture stage before reload.

M05 is closed within its implemented and evidenced scope. Prior evidence remains: `npm run verify` PASS172 tests /32 files; `npm run build:demo` PASS; `git diff --check` PASS. These were not repeated for this documentation-only closure. User-reported rAF cadence samples pass the approved cadence targets, but do not establish GPU-presented FPS. Preserve the reported measurements exactly in `docs/M05-consolidated-review.md`.

**M07 release acceptance gates (pending; not M05 passes):**

1. Execute and record a named desktop/mobile browser and OS compatibility matrix, including supported Safari/iOS coverage and core interaction/recovery cases.
2. Complete the Phase 14 basic-accessibility review: keyboard access, focus entry/return and containment, announcements, reduced motion, zoom, and host-page interaction.
3. Test actual WebGL context loss and restoration on a real browser/GPU: no fabricated or duplicate results, explicit recovery, one subsequent valid roll, and cleanup on disposal.
4. Measure resource behavior over repeated open/roll/close/dispose cycles on browser devices; record heap/GPU/resource availability and demonstrate no unbounded retained-resource growth after supported cleanup/collection. Define any numeric threshold before interpreting results.
5. Collect 20-sample initialization/readiness and cold-navigation measurements under the already approved desktop/mobile network profiles. Report P95 with raw samples and cache conditions; pass desktop readiness P95≤500ms and cold navigation P95≤3s, mobile readiness P95≤1500ms and cold navigation P95≤5s, or obtain an explicit user-approved exception. Two-rAF readiness remains a proxy; verify first visible paint separately. Existing individual timings are not P95 evidence.

M07 must retain unresolved freeze monitoring as a regression observation, and preserve Node 24, CDN/offline, real-network, extended fairness, supported-device vibration, release documentation/notices, and the unsuppressed WASM chunk warning. See `docs/M05-closure-review.md` for the complete criterion-to-evidence map. No source changes, test rerun, commit, push, publication or M06 work occurred for this closure.

## M06-B01 — playground verification

Final npm run verify PASS175 tests/33 files: zero-warning lint, strict TypeScript, production/declaration build and existing smoke. npm run build:demo PASS for legacy, multiplayer, diagnostics and new playground entries; existing WASM chunk warning unsuppressed. git diff --check PASS. Three new tests exercise draft/default round-trip, nested physics, rejected unsafe combinations without affecting an independent instance, persistence scope validation and invalid numeric input. Tests use the public API; no browser rendering certification is inferred.

First full run:174/175 passed; existing randomized repeated-touch runtime test reached recovery instead of result at its bounded step limit. Full retry passed175/175 with no physics or test modification. Original failure is retained as an intermittent test observation, not a claimed fixed defect. No extended fairness/performance campaign or browser automation performed. Manual mobile layout, native controls, audio/vibration, storage/reload, host toolbar and accessibility checks remain pending in docs/M06-B01-playground.md. M07 release gates unchanged. No B02, commit or publication.

## M06-B02 — exchange/code and repeated-roll verification

User reports B01 all13 manual checks PASS; accept at aggregate scope without inventing individual device results. Final npm run verify PASS193 tests/34 files, zero-warning ESLint, strict types, production/declarations and smoke; npm run build:demo PASS with existing WASM warning. Import/export tests cover canonical round trips, rejected invalid/unsafe/unknown/prototype keys, executable storage adapters, mode restrictions, size/malformed input and independent settings. Generated JS/TS standalone/multiplayer pass syntax checks; both TS examples additionally pass strict compilation against built public declarations.

Confirmed prior test defect: waiting only through rolling/settling exits at a valid recovery state and immediately expects result. Four seeded twelve-roll tests now wait through recovery and explicitly inject one cocked-pose snapshot scenario per seed, assert real recovery occurred and require exactly-once physical completion plus subsequent cancellation/reopen usability. This is test-only fault injection, not production pose manipulation or fairness evidence. An initial generated-code compilation check incorrectly targeted raw source without Vite CSS declarations; the test now verifies built public declarations as a consumer would. Final verification passes; successful retry alone is not the defect rationale.

Clipboard/download/device UI and actual host networking remain pending manual checks in docs/M06-B02-integration.md. All M07/release gates retained; no M07 work, commit or publication.

## M06 closure

User confirms all ten B02 manual checks PASS. Together with B01's user-confirmed 13/13, this is 23/23 aggregate manual acceptance. The Master Plan M06 criteria are mapped to their code/test/manual evidence and remaining scope in `docs/M06-closure-review.md`. The repeated-roll failure was a test predicate defect: recovery was omitted from states the loop continued stepping. Deterministic fault-injected coverage now requires recovery, physical completion and exactly-once results over four 12-roll sequences. This has no relation established to the earlier iPhone interaction freeze; that freeze did not recur in M05's final retest and its root cause is still unconfirmed. No tests or browser automation were repeated for this documentation-only closure. M06 closed; M07 is not started. npm/CDN integration/distribution checks remain M08 acceptance.

## M07-B01 — extended fairness safety stop

Executed node scripts/run-fairness.mjs after preregistering docs/fairness-M07-protocol.md. Exit1 is expected failed verification:1000 attempts/completions,79 recovered,0 exhausted/failed. Safety stop on face/total effect limits and recovery7.9%>5%. No adjusted p≤.000002 statistical significance; smaller-stratum tests have insufficient counts. Target100,000 physical completions remains unmet. Initial snapshots/controlled floating launch/default square arena and fixed stratum order limit inference. Separate fallback100,000 pairs used a low-bit-correlated LCG word source and cannot certify sampler or browser crypto; rejected-tail unit cases pass. Original raw records retained without exclusion or threshold tuning. Machine insufficient/nonfinite entries are not passes. Human report details limitations and required Helper review. Reproduce with node scripts/run-fairness.mjs only after preserving existing outputs (runner refuses overwrite). No experimental/custom cohorts were conflated with production.

npm run lint PASS; npm run typecheck PASS; npx vitest run tests/routine/fairnessStatistics.test.ts tests/routine/fallbackRandom.test.ts PASS. No unrelated suite/browser campaign. Production code/RNG/physics unchanged; no B02/commit/publication. All M07/M08 release gates remain open.

## M07-B01 diagnostic evidence

One exact instrumented replay of original1000, plus fixed10000-pair SHA-counter fallback,10000-pair production-default Node crypto fallback and10000 statistical power replicates. All original evidence hashes unchanged.84 recovery events across79 rolls classified stable invalid face,79 floor-height failures, no timeout; replay1000/1000 matches. Harness arena/pose mismatch prevents browser fairness inference. Original thresholds/status remain unchanged. npm run lint/typecheck PASS; focused fairnessDiagnostic/fairnessStatistics/fallbackRandom PASS6 tests/3 files. Native crypto invocation and rejected tail boundaries verified. Detailed counts, uncertainty/power, causes and limitations in docs/fairness-M07-investigation.md; raw separately in fairness-M07-diagnostic.json. No certification run. Protocol changes require Helper approval; M07/release gates remain pending.

## M07-B01 v2 certification — final acceptance failure

Preregistration: docs/fairness-M07-v2-protocol.md, hashed in results before physical cohort. Parity:54 representative runtime launch strata plus six exact fresh-instance replay pairs; focused checks10 tests/5 files PASS, lint/typecheck PASS. Test adapter executes actual public API/runtime; only DOM/layout/renderer/audio availability are doubles. Native browser rendering is not claimed verified.

Executed npx vitest run --config vitest.fairness.config.ts ONCE. Exit1 reflects genuine final statistical failure, not a harness retry.100000 attempts/completions,0 failures,1205 recovered rolls,1238 recovery events. All planned2000/10000/25000/50000/100000 confidence-bound looks continued. Final Pearson die/total p1.09044e-57 /2.30913e-69 /2.74964e-34 breach unchanged.000002 limit. No point2pp effect breach; face6 simultaneous effect bands inconclusive. Pair/lag/launch-factor and recovery conditional tests not adjusted-significant. Recovery1.205% passes5%. Stable tilted/ambiguous caused all1238 recovery events;1178 also off-floor/inset; maximum2 retries. Initial-valid→final matrices diagonal; initial face6 deficit precedes recovery. No causal root mechanism established.

Separate fallback100000 pairs each: SHA-counter and actual production default Node native crypto paths PASS uniformity/totals/pair/lag/effect gates. Rejected tail boundaries covered in focused sampler tests; no browser RNG certification implied. Original evidence hashes unchanged. JSON counts/stats/intervals, physical attempt JSONL and recovery summary/human report saved separately as fairness-M07-v2-*. Native fallback pair digest/aggregated counts retained, not raw native sequence. No new full certification after failure. No B02/production source changes/commit/publication. M07/release remains blocked on fairness acceptance and all existing gates.

## Physical bias diagnostic investigation

Preregistered fixed exploratory plan, not new certification: first40 records per54 strata,2160 inputs. Eight disposable-world conditions attempted/completed17280 pairs without errors, all retained. Baseline matched2129/2160 original pairs (fresh-world/frame history differs); hypotheses and limitations recorded. Collider masses.005kg and centered equal principal inertias confirmed; independent-normal mapping matches10000 rotations and6 exact faces. Cube flip follows predicted face permutation in92.78/92.55%; uniform-SO(3), angular-direction/magnitude, damping/friction/wall conditions reported separately, no experimental result promoted to production acceptance. Original evidence hashes unchanged.

Full-cohort per-stratum, per-instance lag, own-recovery comparisons and raw quaternion/impulse metrics retained in fairness-physical-cohort-analysis.json. Persisted faces1–6 +none across two actual public-runtime trajectories give14 identical launch/result cases,1 audit test PASS. npm run lint/typecheck PASS; physicalDiagnosticHelpers/results/physics20 tests/3 files PASS. Every diagnostic error would be retained; none occurred. No full cohort rerun, src/physics/RNG change, B02/commit/publication. Approval proposals and uncertainties: docs/fairness-physical-investigation.md.

Separate no-roll inertia audit measured radius0/1.5/2.5mm controls at outer16mm/5g. Current round-shape inertia/volume match inner core; analytic-volume and128/256-grid integration provide a convergent full rounded-solid reference (assumes homogeneous mass). Actual torque response confirms inverse-inertia scaling. This flags realism but does not certify corrected-inertia fairness; no rolling data were collected under corrected inertia. Evidence: fairness-physical-inertia-audit.json. All original cohort evidence retained.

## Physical correction prototype evaluation

One predefined development/held-out study, not certification:16 cohorts, control/A/B/C and all four combinations; development1620 +validation3240 each,162 balanced gesture/view/time strata;38880 completed,0 errors. Original material/RNG/code untouched. Explicit-inertia test worlds preserve5g/16mm/2.5mm geometry/COM, verify2.00031749e-7 Float32 actual inertia against analytic2.00031729e-7, numerical integration and cube/sphere limits. Held-out A/AC have excess6; no candidate passes all duration screens. Exact distributions, totals, effect sizes/CIs, lag/gesture associations, recovery/settling and raw rows saved as fairness-prototype-*; no statistical rerun or threshold change.

Audits retained separately: preliminary120Hz; corrected60/120Hz local continuity; corrected prototype event-ordering first-wire continuity12 cases with unchanged local outcomes;24 functional remembered-face cases. Prototype-only early snapshot/restoration and quaternion-accessor-copy defects corrected, no production changes. Two main audit tests PASS plus separate1 remembered audit test PASS. Cross-cohort exact linear discrepancies are floating-point scale (max1.264e-15,none>1e-12); source sampling preserves identical linear inputs. Original mismatches retained, not silently excluded. Existing certification remains FAIL. Lint/types pass; no browser/GPU/visual pass claim, B02/commit/publication.

Prototype conclusion qualification: B's50ms random-target weight≈.51% before smoothing; unconditional favorable counts do not prove uniform-target mixing or independence from remembered initial faces. No separate retain-start/no-target ablation was in the fixed plan; it is proposed for Helper approval rather than run after held-out inspection. Prototype wire-restoration fix changes event ordering only; statistical source snapshot retained. All24 remembered-face functional cases passed; actual appearance remains manual. Analytic inertia formula and limiting-shape checks are included in the review.

## Focused A+B diagnostic

768/768 completed,0 errors,1 actual result each; existing prototypes reused with no-target ablation. Explicit remembered display/down/release invariants PASS. Short remembered-pose differences~1.885rad vs long<.001rad; target ablation at50ms only.00241rad mean. Sparse conditional tables inadequate; shared seeds mean raw chi-square p values are not formal iid inference. No fairness pass claimed. Larger independent per-cell36-pair diagnostic command documented for user, not executed. Existing spectator audits reused; original source/evidence/thresholds preserved. Focused ESLint/typecheck and diff checks PASS; no full suite/certification repeat. Review: docs/fairness-ab-focus-review.md.

A+B diagnostic memory repair: source audit found unbounded rows and mock-call histories retaining physics/DOM graphs despite disposal. Incremental JSONL and fixed tables replace rows; per-instance histories/globals/capture references cleared.288-roll small validation PASS, focused lint/typecheck/diff PASS; full36864 run not executed. Direct stdout progress/heap/ETA added. Schema2 summary points to raw trace. Exact allocation/seeds/methodology unchanged. See docs/fairness-ab-memory-fix.md; no production/fairness threshold change.

A+B batch/resume validation: 10 balanced batches in separate Vitest processes. Test-only interruption after 7 durable records returned the expected nonzero status; resume continued without duplicate indices. A three-batch pause and later resume completed all 288 small-sample observations (0 errors). Checkpoint hashes/contiguous indices passed; aggregated conditional counts and contingency statistics exactly matched the prior 288-roll result. This is runner validation only. Full 36,864-roll diagnostic and long-run memory stability remain pending manual execution; physical fairness remains unverified/failed. Exact command and output format: docs/fairness-ab-batching.md.

Completed manual A+B diagnostic review (read-only; no rerun): 36,864/36,864 unique completed, 0 errors, 10/10 checkpoint trace hashes/ranges/counts verified, 8/8 conditional tables and contingency tests exactly recomputed, and 18 protected evidence hashes unchanged. Short 50 ms die-B initial-face association: swipe p=1.57×10^-38, w=.232; slingshot p=3.10×10^-7, w=.129 (original .000002 reference). At 900 ms, four A+B conditional p values=.075–.412. A+B short swipe same-remembered-face die B=23.87% versus 16.67% reference. This is diagnostic bias evidence, not final fairness certification; A+B production readiness FAIL. Original failed production certification remains; no new heavy tests or production changes. Full analysis: docs/fairness-ab-batch-review.md.

Predefined lightweight short-mixing screen executed once:2,304 trajectories,32 fixed targets×6 initial faces×2 schedules×2 release lengths×3 timing profiles.35/50ms blend/smoothing worst residual3.14rad at35ms and2.72rad at50ms;35/5ms residual.184/.00914rad, peak144rad/s. No candidate passes both predefined.01rad residual/30rad/s continuity guards. No outcome samples collected; no fairness inference or spectator/device verification claimed. Evidence: docs/fairness-short-mixing-screen.json and its preregistered plan/review. No production changes or full run.

Post-release screen:3 conditions×864 actual-runtime rolls,2592 completed/0 errors/0 escaped centres, exactly one result and impulse/pose checks PASS. Conditional-improvement gate FAIL for both candidates; no fairness pass. Eccentric+loft die-B w=.282/.274 versus control.317/.215; swipe recovery24/432=5.56%. Recovered durations invalid because recorder latched on recovery; original evidence retained, code fixed, no rerun, unrecovered durations only reported. Three focused Vitest runs passed lifecycle assertions; typecheck/focused ESLint/diff checks passed. Details/limitations: docs/fairness-postrelease-review.md. No large diagnostic or certification.

Contact audit: focused Vitest replay test PASS;140 replays of70 prerecorded unrecovered launches at120/240Hz, plus2 contact-free probes. All normal-step outcomes match originals,0 errors; finer resolution23/70 same pairs,1 recovered. Engine mass/COM/full-solid inertia, floor normals and actual.5/.3 material settings recorded. First-floor mechanical-energy ratio≈.460; rotational energy rises7.55× before later decay. These are descriptive mechanics, not fairness acceptance. No solver/collider correction demonstrated; tangential cached impulse telemetry and full contact torque balance remain unresolved. Evidence/limitations: docs/fairness-contact-review.md and raw audit JSON. Original evidence retained; no production changes or large tests.

Owner accepted the known production fairness failure for this release while deferring physical redesign/recertification. M07-B01 is completed with FAILED fairness criterion plus accepted exception, not PASS. Evidence remains one100,000-roll production run with significant individual-face and total departures; no further fairness tests were run for closure. The A+B remembered-face signal is experimental prototype evidence, distinct from production. No certified fairness or fairness-critical suitability claim is permitted; prominent README/GUIDE/website disclosure is a release requirement.

M07-B02 keyboard/accessibility: focused adapter regressions PASS for forward/diagonal automatic release, held slingshot, lateral-only movement, tap cancellation, blur/visibility recovery, pointer ownership, disabled spectator-style input, Roll control and listener disposal. `npm run verify` PASS: ESLint zero warnings, strict typecheck/build, 207 tests/40 files and Three.js/Rapier/ESM smoke. Manual checks pending: Tab/Shift+Tab and focus return, Enter/Space Roll/Continue, Escape in ready/result versus active roll, arrows with held/released slingshot, pointer conflict, spectator restriction and actual screen-reader announcements. No extended fairness tests performed.

Owner subsequently reports12/12 M07-B02 keyboard/accessibility manual checks PASS. Aggregate accepted; individual checklist outcomes and exact browser/assistive-tech versions were not supplied. Final `npm run verify` PASS (208 tests/41 files, lint/types/build/smoke), `npm run build:demo` PASS with preexisting chunk warning. New 20-navigation diagnostics P95 calculator has a focused routine test; real device20-sample measurements not yet performed. Existing mocked GPU-loss/resource cleanup regressions pass, but actual GPU context restoration and browser heap/GPU cycle measurements remain UNTESTED. `npm audit --json` against registry PASS0 vulnerabilities (after initial sandbox DNS failure); lockfile license metadata reviewed and targeted secrets scan found no matches. Final notices remain pending. Evidence and exact remaining manual checks: docs/M07-essential-review.md. Physical fairness failed with accepted exception; no new fairness testing.

Owner-completed20-sample reload measurements: MacBook Safari26.6.2 P95 initialize38ms/open39ms/navigation-to-ready84ms; iPhone Safari27.2 276/70/613ms. Each reported P95 numerically meets the applicable approved limit. Preserve iPhone sample#8 opening11,447ms/navigation11,684ms; cause unknown. Raw samples/cache/network conditions not supplied, so controlled empty-cache cold-start and GPU-presented first-frame claims remain UNVERIFIED. Local macOS/Safari26.6.2 and Chrome158.0.8127.37 versions were read; iPhone OS/model remain unreported. Focused localhost Chrome session displayed the real canvas and one `performance.memory.usedJSHeapSize` value14,282,965 bytes. The actual WebGL loss extension test during rolling/camera transition and ten-cycle post-collection heap/GPU resource comparison were not completed; status UNTESTED, despite existing mocked regressions. No routine suite was repeated because this follow-up changed documentation only. Detailed status and necessary device checks: docs/M07-closure-review.md.

M07 checkpoint preparation: 23 raw fairness/research files (374,589,997 bytes) are retained locally and SHA-256 verified in a separate 83,122,885-byte archive outside Git. Exact ignored paths, archive hash and restoration instructions are in `docs/M07-evidence-archive.md` and its manifest. Research reports, compact results, manifests, scripts and tests remain checkpoint candidates. No evidence was deleted; physical fairness remains FAILED under its separate accepted exception.

M08-B01: npm run build PASS; npm pack --dry-run with isolated npm cache PASS (57 files,1,857,119 packed bytes; expected dist/package/docs/licenses only). Local built ESM import/construction/destruction PASS. Temporary strict TypeScript standalone/controller/spectator example PASS; temporary file removed. Initial standalone tsc invocation lacked Vite CSS module types and was corrected with vite/client; no runtime defect. Targeted current/history token pattern scans found no match; Git author email exposure remains. Routine suite not repeated because no runtime source changed.

M08-B02: npm run verify PASS (lint, strict types, production build, 208 tests/41 files, smoke). npm run build:site PASS; three generated routes and 15 files; internal href/src/anchor validation PASS, CNAME exact, generated 404 absent. npm pack --dry-run PASS, 57 expected files under approved freedice@1.0.0. Existing embedded-WASM warning remains. Actual browser visual QA, GitHub Pages deploy and remote custom 404 content untested because no Git remote and domain DNS inaccessible here.

M08-B02 owner reports 7/7 website manual PASS, accepted in reported scope. M08-B03: remote 404 and live 404 SHA-256 match; remote Pages enabled per repository metadata, detailed settings unauthenticated API returned 404. npm registry E404 for freedice. Packed archive 57 expected files (1,857,326 bytes) installed offline into separate consumer; JS import/construct/destroy and strict TS declarations/controller/spectator examples PASS. Final routine/site/package checks are recorded in docs/M08-B03-release-review.md. No public npm/CDN installation or Pages deploy claimed.

M08-B03 final release checks: npm run verify PASS, 208 tests/41 files plus lint/strict types/build/smoke; site build PASS with existing WASM warning; route/assets/fragments, CNAME, fairness disclosure and lockfile metadata PASS; final pack dry-run 57 allowlisted files/1,857,415 bytes; git diff --check PASS. Real public npm/CDN/Pages deployment remains untested.

M08 post-publication: npm registry metadata and tarball SHA-1/SHA-512 integrity verified; all 57 published members match release checkout. Independent Chrome CDN browser page imported pinned jsDelivr entry/lazy chunks, initialized physical mode, completed one physics roll (3,5,total8), delivered one result, closed/destroyed with overlay removed; no errors. This does not certify other browsers, fairness, controlled cold start or GPU/resource exceptions. Owner separately reports independent npm install/zero vulnerabilities and website manual operation. Source documentation cleanup/build/routine checks recorded in docs/M08-v1.0.0-release-review.md.

M08 final local checks: npm run verify PASS (lint, strict TypeScript, production build, 208 tests/41 files, smoke). npm run build:site PASS with existing WASM warning. Three generated pages, local assets/fragment links, fairness notices and corrected publication copy PASS static inspection. git diff --check PASS; custom 404 hash and CNAME unchanged. Live website still carries old publication text until GitHub/Pages deployment; no commit/push/tag/release executed.

## Final v1.0.0 release verification and closure

- Automated verification: **208 tests across 41 files, all passed** (final accepted run; not repeated for this documentation-only closure).
- Live website manual verification: **4/4 PASS**, owner-reported.
- GitHub, npm, CDN and website publication, official GitHub v1.0.0 release creation, and delivery of the standalone Fairness Fix Handover Prompt: owner-confirmed. Earlier registry/package and CDN consumer checks independently verified npm/CDN artifacts. GitHub release/tag target lookup was attempted with `gh release view` and GitHub API; both were unavailable because `api.github.com` could not be reached. Local history contains publication checkpoint `b37298d50182aefeaa9769edf245b91f7e8c865a`, but this check did not establish that the release tag resolves to it.
- Fairness evidence archive: `/Users/honey/Desktop/apps/freedice/M07-evidence-archive/M07-raw-evidence.tar.gz` remains unchanged. Its size is 83,122,885 bytes and SHA-256 `19317cb708056f1ce54af29d3536cfab1a115ce331c3e57acf2ed7ef446cae08` matches `docs/M07-evidence-archive-manifest.json`; the manifest lists 23 source files. No archive contents were extracted or modified.
- Physical fairness remains **FAILED** under the owner-approved Option C release exception. Correction and recertification are deferred to a separate development cycle. Accepted limited-verification exceptions remain unverified: actual WebGL context restoration, retained resource/memory-leak testing, controlled cold-start and GPU-presented first frame, wider browser/device coverage (including Edge/Android), and missing exact device/OS details for some checks.

All eight milestones are closed within approved v1.0.0 scope. This is administrative release closure, not a claim of certified physical fairness or completion of the accepted browser/device verification exceptions.
