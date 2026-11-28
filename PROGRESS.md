# FreeDice Progress

Only ✅ Verified work counts toward completion. Status definitions follow MASTER_PLAN.md: ⬜ Pending, 🔵 In progress, 🟡 Implemented, 🟠 Testing, ❌ Failed, ⛔ Blocked, ✅ Verified.

## Milestones

| ID | Milestone | Status |
|---|---|---|
| M01 | Foundation | ✅ Verified |
| M02 | Proof of Concept | ✅ Verified |
| M03 | Core experience | ✅ Verified / closed with accepted exceptions |
| M04 | Library architecture | ✅ Verified / closed within Helper-approved scope; deferred requirements and release blockers retained |
| M05 | Optimization | ✅ Verified / closed within verified scope; M07 release gates retained |
| M06 | Playground | ✅ Verified / closed within Master Plan scope; M07/M08 gates retained |
| M07 | Verification | ✅ Closed within approved scope; physical fairness FAILED under owner-approved release exception and limited-verification exceptions retained |
| M08 | Release | ✅ Closed within approved v1.0.0 release scope; owner-confirmed publication and accepted verification exceptions retained |

## Core experience batches — current status

| Batch | Scope | Status | Evidence |
|---|---|---|---|
| M03-B01 | Glass table, floating dice, swipe/slingshot | ✅ Verified / completed | User confirmed all 13 final manual checks PASS; accepted prior automated suite: 15 files /63 tests. Earlier rejected layouts remain historical only. |
| M03-B02 | Appearance, lighting and camera refinement | ✅ Verified with exception | User reports consolidated 11/11 manual PASS; 2.5mm visual/collider radius accepted. Insufficiently visible shadows remain user-accepted DEFERRED. |
| M03-B03 | Interaction continuity refinement | ✅ Verified | User-reported consolidated manual PASS and current integrated gesture/ownership regressions PASS. |
| M03-B04 | Procedural audio and optional vibration | ✅ Verified with accepted platform limits | User accepted the smoother collision sound and approved proceeding. Automated feedback checks pass. Physical vibration testing on supported devices remains pending. |
| M03-B05 | Result presentation | ✅ Verified | User-reported consolidated manual PASS; actual-result, duplicate delivery, presentation/accessibility and lifecycle regressions PASS. |
| M03-B06 | Final integrated verification | ✅ Verified within M03 scope | Integrated baseline and final 92-test suite PASS. Core checkpoint 9ab7f93 exists. Final audio checkpoint commands prepared. |

## Foundation batches

The plan defines Foundation as Milestone 01, with five approved batches tracked here.

| Batch | Scope | Status | Evidence / note |
|---|---|---|---|
| M01-B01 | Environment and repository inspection | ✅ Verified | Accepted inspection report: empty directory, macOS 26.6.2 arm64, Node.js 25.2.1, npm 11.6.2, Git 2.52.0. |
| M01-B02 | Project initialization and internal documentation | ✅ Verified | Helper accepted; user initialized Git; Worker verified main, no commits/remotes, and six readable files. |
| M01-B03 | Dependencies and build configuration | ✅ Verified | Helper accepted within batch scope. Outstanding Node 24/browser/CDN/offline tests remain pending. |
| M01-B04 | Modular architecture and testing setup | ✅ Verified | Helper accepted; clean install, routine verify, failure detection, pin/output/license/audit checks passed. |
| M01-B05 | Foundation finalization and Git checkpoint | ✅ Verified | Helper accepted; user manually created checkpoint e044ab7 on main. |

## Completion accounting

No unverified work is counted as complete. M01-B02 is accepted as verified. M01-B03 is accepted within batch scope. M01-B04 is accepted as verified. Foundation is accepted as verified; Node 24 compatibility remains pending and is not a Foundation acceptance requirement.

## Proof of Concept batches

| Batch | Scope | Status | Evidence |
|---|---|---|---|
| M02-B01 | 3D scene foundation | ✅ Verified | Scene/render lifecycle covered by automated checks and final user-reported responsive resize, Stop/Start, Dispose/reload regression results. |
| M02-B02 | Procedural D6 geometry and pips | ✅ Verified | Automated geometry tests and all six user-confirmed visual checklist items PASS, including responsive resize. |
| M02-B03 | Physics and collision boundaries | ✅ Verified | Rapier integration and routine tests passed; final consolidated user-reported physics, floor-clearance and recovery regressions PASS. Conditional recovery caveat remains for scenarios not specifically reported. |
| M02-B04 | Swipe interaction and dice release | ✅ Verified | Pointer gesture and bounded impulses covered by routine tests; final user-reported slow/fast/diagonal, automatic release and repeated-roll regressions PASS. |
| M02-B05 | Settling, results and camera transition | ✅ Verified | Orientation results, selective recovery and 700 ms camera transition covered by routine tests; user-reported lifecycle/result regressions PASS. |
| M02-B06 | Integrated verification and milestone acceptance | ✅ Verified | User confirmed all 13 post-fix manual regression tests PASS, including impulse bounds, rejected-launch recovery, floor clearance, resize and lifecycle checks. User approved the complete provisional budget set. Final `npm run verify`: lint/build/typecheck PASS, 11 files / 47 tests PASS, smoke PASS. |

Foundation checkpoint e044ab7 was confirmed on main with a clean working tree before M02-B01 changes. No checkpoint created by Worker in M02-B01.


M02-B02 visual checklist is confirmed PASS in full (including resize); no outstanding B02 visual resize failure is recorded. Remaining manual Milestone 02 checks from B01/B03/B04 are consolidated under M02-B06 in TESTING.md. Pending manual checks do not count as verified completion.


## Milestone 02 acceptance review — M02-B06 (final)

M02 is **Verified** against all eight Definition of Done criteria in MASTER_PLAN.md. Evidence combines implementation and automated coverage, the recorded terminal baseline, user-approved provisional budgets, the earlier 40/40 report for the pre-audit revision, and the user's final 13/13 post-fix manual regressions. The 13 reported PASS results cover release swipes, 20 consecutive rolls without suspension, floor clearance/cancellation, responsive resize through lifecycle stages, Reset, Stop/Start, Continue/Open, Dispose/reload and rejected-launch recovery without fabricated results. User-reported evidence is distinguished from Worker-run terminal verification in TESTING.md.

The user approved every target in `docs/performance-budget-proposal-M02.md` as provisional. The measured desktop artifact/local physics/initialization data and approved budgets establish the M02 budget criterion. Browser/mobile frame-rate, initialization and cold-start metrics remain approved but unmeasured. The runtime bundle cap remains a proxy until the reusable package is produced. Node 24 execution, broad browser compatibility, CDN/offline delivery, extended fairness, final package optimization and the small playing-area refinement remain pending in their later scopes. No commit, remote, publication or M03 work. A local checkpoint is ready for the user to stage and commit manually.


M02-B06 finalization: user approved all performance limits in `docs/performance-budget-proposal-M02.md` as provisional targets. This establishes the M02 budget criterion from the terminal baseline while leaving browser targets explicitly unmeasured. User confirmed all 13 targeted post-fix manual regression tests PASS, including release-impulse behavior, rejected-launch recovery without fabricated results, floor clearance/cancellation, resize through lifecycle stages, Reset, Stop/Start, Continue/Open and Dispose/reload. These are user-reported tests; Worker did not perform browser automation. The earlier 40/40 report remains historical evidence for the pre-fix revision. M02 Definition of Done review is complete: all eight criteria have implementation/test evidence, measured initial benchmarks and approved provisional budgets. Milestone 02 is verified. Node 24 execution, broad browser compatibility, CDN/offline delivery, statistical fairness, final runtime package sizing/optimization and playing-area refinement remain pending in their later scopes. No commit, remote, publication or M03 work. The working tree is ready for the user to create the local checkpoint manually.


## M03-B01 — Glass overlay and responsive playing area

M02 accepted and local checkpoint `851d8e6` verified on main before this batch (initial working tree clean). M03-B01 **Implemented, pending Helper review and manual visual testing**. Transparent rendering, scoped glass styles, safe-area/dynamic viewport layout, configurable 600 CSS px desktop cap and sustained-cadence blur reduction added. Camera fits the actual floor/flight volume, increasing use of available space without changing physical dimensions or coefficients. Floor outline uses the same PLAY_AREA_SIZE as colliders. External image is demo-only and referenced by its supplied URL. Routine verify PASS: 12 files /49 tests plus lint/types/build/smoke; demo build PASS with existing chunk warning. No manual visual test marked passed. No commit/publication/subsequent batch work.


## M03-B01 design correction — implemented, visual approval pending

User reported all nine functional checks PASS on the previous revision but explicitly withheld visual design approval. Those checks are historical and do not verify the corrected layout. Stand and full rolling floor are now distinct: the original small square is a starting stand, positioned bottom-center by the rolling camera projection; an invisible transparent floor spans the full glass viewport with corresponding polygon walls. Result validity uses the same full-area bounds. Page scroll lock is acquired while open and restored on Continue/disposal or renderer failure. Corrected routine verification PASS: 13 files /52 tests, lint/typecheck/build/smoke. Demo bundling PASS with existing size warning. Manual corrected-design verification and Helper review remain pending; M03-B01 is not visually approved. No next-batch work, commit or publication.


## M03-B01 corrected spatial design — implemented, unapproved

Both prior visual layouts were rejected; historical functional passes are not visual approval. Current spatial correction adds a 0.25m elevated physical launcher, separate transparent Y=0 main floor/full viewport perimeter, elevated swipe/release, and 700ms camera rotation with physical descent focused on actual settled dice. Pad collision is disabled on launch to prevent obstruction. No physics coefficients changed; elevated-mode walls are 0.60m high to contain the new launch. Routine verify PASS: 14 files /54 tests, lint/types/build/smoke. Spatial and camera numbers/methodology are in DECISIONS.md; corrected visual tests remain pending. No M03-B02, commit or publication.


## M03-B01 revised glass table / floating dice — implemented, awaiting visual review

The user rejected the prior spatial designs; they are superseded, not approved. Removed launcher geometry, collider and configuration. A genuine transparent table mesh and matching convex physical floor now project to 100% near width at the viewport bottom, 55% far width at 31% viewport height. Floating dice target the bottom-center at 80% with independent idle bob/rotation; gesture and physics ownership suspend idle animation, and cancellation resumes it after return. Debug/status moved to the top. `npm run verify` PASS: 14 files /56 tests plus lint/types/build/smoke; separate demo bundle PASS with existing size warning. Camera physically descends/rotates over 700ms, with secondary FOV widening if needed to retain widely separated dice. Dimensions and this provisional camera safeguard are documented for review. No visual result marked passed, no commit/publication/M03-B02.


## M03-B01 swipe/slingshot refinement — implemented pending Helper/manual review

User is satisfied with the revised floating-dice direction and explicitly authorized this interaction change. Anchor moved modestly from 80% to 82% down usable viewport; auto-release travel reduced from 18% to 15% (minimum 40px). Deliberate upward pointer release now launches below the auto line; taps/jitter/system cancellation still return without a roll. Locked pull-back charging launches opposite the pull using distance-based strength and bounded independent shaking/impulses. Physical limits/coefficients and launch rollback remain preserved. `npm run verify` PASS: 15 files /63 tests plus lint/types/build/smoke. Demo bundle PASS with existing size warning. Master Plan unchanged; explicit user-approved departure from early-release cancellation recorded in DECISIONS.md. Thumb feel/thresholds and remaining manual regressions await review. No commit/publication/next batch.


## M03-B01 closure / M03-B02 implementation

M03-B01 completed and verified based on user-confirmed 13/13 manual PASS and previous 63-test automated PASS. The user explicitly authorized updating Master Plan Phase 04 to include deliberate early upward release and distance-charged slingshot, with accidental/cancel guards. Only those interaction requirements changed; unrelated plan requirements preserved. Earlier pending/rejected visual entries are historical, superseded by this closure for the final accepted B01 revision.

M03-B02 implemented: height-adaptive clipped soft shadows; restrained soft key/fill/rim lighting and highlights; subtle physical-material glass/dice sheen and tinted glass edges; calmer idle rotations; stable camera rolling-height reference, smoother 700ms easing and intermediate framing safeguard. Table geometry, starting positions, auto boundary, gesture thresholds, charging mechanics and physics coefficients preserved. Final suite PASS (67 tests /16 files); demo build PASS with existing bundle warning. New visuals are not marked verified. No commit, publication, dependencies or M03-B03 work.


### M03-B02 visual correction - pending visual approval

User has not approved B02 and reported weak light/shadow visibility. Corrected the hidden contact-shadow lobe and reduced fill lighting. Visual radius increased from 1.5 to 2.0mm, retaining 16mm dimensions, pips and unchanged 1.5mm collider. Table/start/input/camera/physics settings preserved. Final verify PASS: 16 files /69 tests, lint/types/build/smoke. Demo build PASS with existing bundle warning. GPU screenshot attempt did not complete; no manual visual PASS recorded. No commit/publication/M03-B03.


### M03-B02 temporary Corner Radius control

Implemented a demo-only horizontal range slider in the top debug panel: 0.5-4.0mm, 0.1mm steps, default/reset 2.0mm and live mm output. It updates both shared body geometries immediately only while idle; active gesture/charge/return/roll/settle/transition/result/error/closed/disposed states disable and independently guard edits. Replaced custom geometry is disposed; default is cached for reset and remains owned by original D6 resources. Colliders and other behavior unchanged. Final verify PASS: 17 files /72 tests. Demo build PASS with existing size warning. Mismatch range documented; visual checks remain pending and B02 remains unapproved. No commit/publication/next batch.


### M03-B02 approved radius finalization

User approved 2.5mm dice rounding. Visual and physical defaults are aligned at .0025m, preserving 16mm dimensions, 5g mass and all physics coefficients. Temporary slider initial/reset defaults and collider note updated. Final npm run verify PASS: lint/types/build/smoke and 17 files /72 tests. Visual/collider surface equality and pip clearance pass; existing physics/gesture/camera/result regressions pass. Known issue: insufficiently visible table shadows is DEFERRED and explicitly accepted by user for now, not recorded as fixed. Helper review and any remaining manual B02 review remain pending; no commit/publication or next batch.


## M03-B03 - Interaction refinement (implemented)

Added a frame-rate-independent pose follower from the exact displayed idle pose into dragging/charging; visual phase clock is separate from event velocity timestamps. Physics receives the displayed release pose without a target snap. Cancellation uses smootherstep over the existing 220ms and resumes the same floating pose. Existing thresholds, impulse limits, table, 2.5mm rounding, positions and camera preserved. Automated continuity and existing launch/rollback tests pass; manual feel not verified.

## M03-B04 - Procedural sound/vibration (implemented)

Rapier fresh-contact force events identify dice-to-dice versus table/boundary impacts; bounded, drainable feedback records do not change physics coefficients. Lazy gesture-activated Web Audio synthesizes filtered noise plus pitched impacts with strength-dependent gain, cooldown/voice limits, mute/volume and cleanup. Optional vibration has independent opt-in, charge-level and meaningful-impact pulses with cooldowns. Unsupported/blocked feedback is isolated from rolling. Browser sound quality/iOS activation/device vibration remain manual checks.

## M03-B05 - Result presentation (implemented)

Actual individual faces retained; total counts after validated results and existing camera completion. Added minimal responsive result card, prominent Continue, focus handling, reduced-motion completion, one announcement and duplicate-display protection. Existing exactly-once session results and roll lockout preserved. UI stays near original bottom-center when space permits and clamps inside short viewports; camera is unchanged. Manual visual/accessibility checks pending.

Combined final npm run verify PASS: 19 files /80 tests, lint/types/build/smoke. Demo production build PASS with existing chunk warning. All three batches remain implemented pending Helper and consolidated manual review; none counted as verified completion. B02 final manual physics review remains pending; weak shadows stay user-accepted DEFERRED. M04 last-successful-faces persistence is recorded in Master Plan/DECISIONS only, not implemented. No commit/publication/M04 work.


## Configurable Roll Duration - debug target and isolated investigation

Temporary 3-8s/.5s Roll Duration target control implemented, default/reset 5s, idle-only with next-launch snapshot and real simulated/elapsed settlement report. It explicitly states calibration is not applied. No production physics default or gesture/shape/impulse/result behavior changed. User subsequently approved isolated damping/friction/restitution experiments, not permanent activation.

Investigation completed: detailed 72-case baseline and 3/5/8 candidates plus two refinements, with raw distributions/reliability/recovery/face observations in docs/roll-duration-investigation.md and JSON. Candidates can lengthen natural motion but require much lower friction/higher restitution; 8s remains variable. Recommendation: retain production defaults; review optional 3s/refined-5s profiles before activation. Production duration control is pending Helper review, not marked implemented/verified as an achieved 3-8s capability. Future M04 option recorded only, no API/persistence work.

Final routine suite PASS: 20 files /83 tests plus lint/types/build/smoke; demo build PASS with existing chunk warning. B02-B05 statuses/verification records preserved, B02 manual physics review pending and weak shadows user-accepted DEFERRED. No commit/publication/M04.


## Experimental duration-profile demo activation

User authorized demo-only manual evaluation of the investigated 3s and refined-5s profiles. Implemented an explicit Physics selector with Production selected at startup/reload; no 8s profile option. Coefficients are fixed per newly prepared idle world, not changed mid-roll/recovery. Geometry, mass, gravity, impulse limits, containment and actual result detection preserved. Profile-aware actual settlement report retained; target slider stays advisory and independent.

Final npm run verify PASS: 21 files /88 tests plus lint/types/build/smoke. Demo build PASS with existing chunk warning. Added both experiments to the future comprehensive fairness plan as separate analysis cohorts. Manual review pending; experiments not production-promoted or statistically validated. B02 manual physics review and user-accepted deferred shadows preserved. No commit/publication/M04 work.


## M03-B06 final integrated verification - 2026-11-27

User confirmed all 11 consolidated manual checks PASS. Record this as aggregate user evidence; detailed device/browser versions and individual case logs were not supplied. It supersedes pending manual status for the reviewed final B02-B05 revision, not all historical rejected designs or every conditional recovery scenario. B02/B03/B04/B05 are verified within accepted scope. B02 weak table shadows remain a user-accepted deferred known issue, not fixed. Experimental 3s/refined5s profiles remain demo-only pending comprehensive fairness; production defaults unchanged and no 8s profile enabled.

Milestone 03's eight Definition of Done criteria were reviewed against implemented features, automated evidence and user approval. M03 is verified with documented exceptions, ready for Helper final acceptance/checkpoint review and later authorization of M04. New public API, per-instance storage/persistence and other M04 work remain unstarted. Extended fairness, broad browser/Node24/CDN/offline, quantitative FPS/cold-start/memory/budget verification and optimization remain later work.

Current npm run verify PASS: lint zero warnings, strict types, production/declaration build, 21 files /88 tests, Three.js/Rapier/ESM smoke. Demo build PASS; JS 4,919.87kB /Vite gzip 1,819.95kB, CSS 3.98kB, HTML 3.23kB, existing >500kB warning preserved. Focused lifecycle/containment/input/audio/results/disposal audit found no additional confirmed blocker. No source/physics/dependency changes in B06; no repeated installation, calibration/fairness campaign, browser automation or server launch.

Git: main, last checkpoint 851d8e6, index empty, M03 changes unstaged/untracked, no remotes. Dependencies/builds/local environment/macOS metadata ignored; targeted private-key/token signature scan found no matches in intended paths (not an exhaustive security audit). Manual staging/review commands and checkpoint message are prepared in docs/M03-checkpoint.md. No staging, commit, publication or M04 work performed. Stop for Helper review.


## M03 audio refinement

The user reported collision sounds were too sharp. Retuned the procedural dice and glass voices, added temporary preview buttons, and disabled the vibration checkbox when the browser lacks its standard API. The approved M03 checkpoint remains recorded. The revised audio awaits a listening check and the vibration UI awaits a real-device check. `npm run verify` passed 92 tests across 21 files, and the demo bundle built with the existing chunk warning.


## M03 final closure

The user manually confirmed that the refined collision sound is smoother and approved proceeding. This acceptance closes the requested listening review. The report supplies no new per-check confirmations for previews, volume, cleanup, browser/device coverage or physical vibration. Their recorded individual evidence remains intact.

iOS Safari vibration is an accepted browser limitation. Physical vibration on devices exposing the standard API remains pending. Weak table shadows remain user-accepted DEFERRED, and the existing demo bundle warning remains open. Production defaults remain approved. The 3-second and refined 5-second profiles remain experimental demo options pending comprehensive fairness verification. The 8-second candidate remains excluded.

Final npm run verify PASS with 92 tests across 21 files, lint, strict types, production/declaration build and smoke. M03 is closed within accepted scope and ready for the authorized M04 batch. Public API, scoped last-face persistence and other M04 requirements remain recorded for that milestone. The current branch is main at core checkpoint 9ab7f93. Final audio checkpoint commands are in docs/M03-checkpoint.md.


## M04-B01 — public API and runtime extraction (2026-11-27)

M03 accepted by Helper/user and checkpoint `2317d52` verified on main; starting working tree was clean. Earlier checkpoint-preparation entries are historical. M03 remains verified with its accepted exceptions.

| Batch | Status | Evidence |
|---|---|---|
| M04-B01 | ✅ Verified | Helper approved B01; user confirmed all eight manual checks PASS. Previous 105 tests /23 files, lint/types/build/declarations/smoke and demo build PASS. No additional per-case/device results inferred. |
| M04-B02 | ✅ Verified within Helper-approved scope | Helper accepted M04 closure. User confirms spectator regression fixed, all156 automated tests and all6 latest manual regression checks PASS. This aggregate manual report does not upgrade unrelated pending device/persistence checks. |
| M04-B03 | ✅ Verified within packaging/scope review | Package ESM export and declarations resolve; archive allowlist and independent consumer verified. Natural production duration retained; public target/profiles deferred pending independent fairness/realism verification and Helper approval. No registry/public-release verification. |

Public signatures, defaults, state/event ordering, invalid-operation behavior, internal demo seam and focused pending manual checklist are in docs/public-api.md. New terminal tests run real Rapier and runtime orchestration with lightweight DOM/renderer doubles; they do not verify browser visuals, WebGL, audible output or mobile performance. B01 is not counted as verified completion before Helper/user review. Production physics and approved M03 geometry/gestures/camera/audio remain unchanged. The temporary controls/background and experimental profile selection stay demo-owned; 3s/refined5s remain experimental, no 8s option.

Preserve deferred weak table shadows, existing bundle warning, supported-device physical vibration, accepted iOS vibration limitation, Node24 execution, wider browser/device/CDN/offline tests, quantitative browser performance/memory and comprehensive fairness cohorts. Scope-local pending checks include shadow-DOM appearance/layout, two real browser instances, close/reopen and destroy during gestures/initialization. No dependencies changed, commits, publication, push or B02/B03 work.


## M04-B02 independent persistence and review hold

B01 is accepted by Helper; user reports all eight manual checks PASS. This is aggregate user evidence, not an independently executed Worker browser session or a per-device compatibility claim. B01 is now verified. Earlier B01 pending entries are historical.

B02 persistence is implemented pending manual/Helper review: explicit optional stable scope/storage adapter, lazy localStorage, versioned validated records, nonfatal persistenceError events, successful-result-only writes, restore across instance recreation, and in-memory last faces without persistent storage. Restored faces appear only in idle display, are removed before new physical launch poses, return after cancelled gestures, and do not emit new results. The demo opts into a stable development scope for manual reload/restart evaluation. Safe config changes reject cancellation return as well as active rolls.

Current npm run verify PASS: 114 tests /24 files, zero-warning lint, strict types, production/declaration build and smoke. Separate demo build PASS, existing size warning retained. No actual browser restart, new visual or storage-policy manual checks have been performed. Multiplayer validation/synchronization/cleanup tests and local multiplayer harness are NOT implemented because approval is pending.

The user explicitly requested the complete contents of docs/M04-B02-design-review.md for Helper review and authorized continuing only independent persistence while that review is pending. Proposed multiplayer contract/customization bounds are documentation only. README final requirements are recorded in that proposal; no unpublished npm/CDN integration is claimed. B02 overall is incomplete, not verified or PASS. Production physics, experimental profile restrictions and all deferred issues remain unchanged. No Master Plan changes, dependencies, B03, commit, push or publication.


## M04-B02 approved continuation — implemented, pending review (2026-11-27)

Helper/user approved the design proposal, two D6 v1.0 scope, customization bounds/cross-field validation, provisional replication defaults and opt-in persistence. This supersedes the prior design hold; B01 remains verified from its accepted eight manual passes. M04-B03 is not started.

Implemented typed advanced visual/size/presentation/physics configuration with preserved defaults; matched proportional 12–20mm visual/collider geometry; transactional idle physics replacement; conservative energy/dissipation validation; separate standalone/controller/read-only spectator modes; explicit authorized session/controller epochs; serializable gestures/physical/camera/result frames; bounded interpolation/reorder, keyframe/late-join recovery, stale/malformed rejection and separate spectatorResult events. Spectators create no Rapier world and never overwrite local successful results. No mandatory transport/server/authentication/paid services. Demo persistence scope controls and a four-cell in-memory network harness are available.

Final npm run verify PASS: 137 tests /27 files, zero-warning lint, strict TypeScript (including measurement source), library/declaration build and smoke. npm run build:demo PASS for main and multiplayer entries; existing chunk warning retained. git diff --check PASS. Measured actual JSON baseline: 98 packets /3.133s, 1,228–1,542 bytes (mean1,458.32), 45,611.17 bytes/s per spectator /136,833.51 bytes/s for three direct recipients. This is terminal application-payload measurement from one real physics trace, not network/mobile timing or fairness evidence. Complete API and consolidated manual instructions are in docs/public-api.md and TESTING.md.

No new B02 manual visual/device/restart/network results were claimed. B02 is implemented but not counted verified pending Helper/user review. Keep weak shadows, bundle warning, iOS vibration limits/pending supported-device vibration, Node24/browser/CDN/offline, instrumented browser performance/memory, duration API/calibration and comprehensive production/experimental/custom-physics fairness work outstanding. Production defaults unchanged; named 3s/refined5s stay demo-only, no8s. Existing B01 work preserved, main remains2317d52, no staging/commit/push/publication or B03 work.


## M04-B02 slingshot regression correction — implemented, retest pending

User clarified the failure occurs while pulling back in the multiplayer harness on Mac/iPhone, with "Release pose outside supported bounds"; standalone was reported working and other functionality satisfactory. This does not verify all individual B02 checklist cases. Worker reproduced the harness rejection in one lightweight local browser gesture, and reproduced the exact error automatically in standalone/controller runtimes when constrained to the measured294.5x341.5 cell. Ordinary400x800 and repeated390x844 standalone/controller releases had passed, explaining the missing coverage.

Cause: the short viewport's projected near floor edge left10.601mm behind the floating center, below the unchanged13.856mm spherical release clearance, with no full8mm pull room. Existing drag clipping assumed a valid initial center. Rejected physical launch entered the guarded error state; the harness's old Open all action could not reset it, appearing frozen rather than a JS deadlock.

Correction fits the rolling camera distance to the existing release-and-pull envelope only when needed. Normalized table edges (55% far width at31% height,100% near/bottom) and floating82% anchor remain; rolling angle45°, physical die dimensions/rounding/mass, all coefficients, impulses/RNG, result detection and700ms result transition are preserved. View camera and physical floor/walls share the fitted layout, including safe size updates and early pointer mapping. Open all / recover now uses the existing reset API for error states, then opens/resynchronizes; no automatic roll or fabricated result.

Verification PASS: npm run verify152 tests /28 files, zero-warning lint, strict types/library/declarations/smoke; npm run build:demo both entries; git diff --check. New coverage includes measured failing cell, phone repetition/cancellation/reopen, strict rejected-pose failure followed by successful recovery, charged synchronization to5 spectators, and0/1/3/8/16 protocol spectator counts. The library has no four-player limit; only the demonstration creates four views. Node-only fake event targets allow the intentional per-instance listener fan-out; cleanup assertions remain in place.

Post-fix real-browser verification could not complete after the local server became unavailable (connection refused); no Mac/iPhone post-fix PASS is claimed. Retest charged pull/release/diagonals, cancellation, resize, recovery button, spectator sync/late join/handoff and disposal. All earlier deferred issues and experimental-physics restrictions remain. B02 stays implemented pending Helper/manual review. No B03, commits, publication or system/dependency changes.


## M04-B02 spectator timeline regression — closure suspended

User reports frequent intermittent skipped rolling/camera playback (e.g. Player4 controller, Player3 observer). M04 closure is explicitly suspended. Reproduced with deterministic tests, including normal lossless60ms latency/±30ms jitter: a700ms camera phase was reduced to433ms. Earlier tests checked final results but did not assert complete presented phase duration.

Root: a keyframe could bypass the sequence queue whenever pending successors existed or it overtook a missing packet. It replaced frames, cleared already-received rolling packets and reset the clock; later snapshots could skip directly to a terminal result. Startup ordinary frames arriving before a baseline were also discarded, creating artificial gaps without packet loss.

Fix is confined to the replication receiver: healthy keyframes use the same bounded order/transition path as ordinary frames, retaining/draining successors and preserving queued phases/clock. Initial joins and diagnosed interruptions retain snapshot bootstrap/recovery; startup staging remains bounded and still reports need-keyframe. Buffer100ms, reorder32/500ms, timeout2s, physics, gestures and authoritative result values remain unchanged. No arbitrary hold or timer added.

npm run verify PASS:156 tests /29 files, lint zero warnings, strict types, library/declarations and smoke. Regression coverage checks reordered refreshes, overtaking terminal snapshots, startup order, nine repeated rolls across three spectators/controller epochs (including Player4), full rolling/700ms camera duration within existing source/render sampling tolerance, rotation toward90° before exactly-once result, and existing late-join/interruption/stale-authority cases. No new manual/device PASS claimed. M04 remains suspended pending Helper and Mac/iPhone retests. No M05, commits or publication; all prior deferred issues remain.


## M04 closure resumed — accepted regression evidence (2026-11-27)

User explicitly confirms the multiplayer animation regression is fixed, all156 automated tests passed and all6 latest user-executed manual regression tests passed. Record the six as an aggregate report: no individual case list, device versions, timestamps or network measurements were supplied. This acceptance resolves the spectator-animation closure suspension. Previous suspended/pending-regression entries remain historical and are superseded at this scope.

Resume M04 closure review; do not equate removal of the regression blocker with verified completion of every planned batch/requirement. docs/M04-closure-review.md maps all7 milestone Definition of Done items to existing implementation/test evidence and preserves outstanding items. B01 remains verified. B02 implementation/latest regression evidence is accepted for review, without inferring every older customization/persistence/device checklist case passed. B03 is still recorded pending with no supplied implementation instruction, and the recorded natural-duration public API option is still unimplemented while experimental profiles remain excluded from production. Helper must reconcile these items before final M04 closure; no requirement is silently waived.

Documentation-only continuation: no source/dependency/system changes and no repeated verification suite. The accepted Worker suite is156 tests /29 files with lint/types/build/declarations/smoke PASS; the user now independently confirms all156 PASS. Six latest manual checks are USER-REPORTED PASS. Main remains2317d52 with uncommitted M04 work; no staging/commit, remote, push, publication, B03 implementation or M05 work. Preserve all accepted deferrals/compatibility/performance/fairness restrictions.

## M04-B03 — natural-duration scope verification (2026-11-27)

Helper decision recorded: natural physics-based duration remains production behavior. Optional configurable target-duration profiles are deferred until independent fairness and realism verification is complete and separately approved. The Master Plan retains the natural-duration behavior and explicitly labels the optional API target deferred; it is not removed or silently treated as implemented. The production exports/settings contain no duration/profile API, and the validator rejects unsupported duration/profile keys. An automated assertion covers `rollDuration`, `rollDurationTarget`, `durationProfile`, and experimental profile configuration attempts. Demo-only advisory duration display/experimental profiles remain outside the production library API; neither 3s/refined5s nor the 8s candidate is promoted.

Verification on Node25.2.1: `npm run verify` PASS — lint (zero warnings), strict typecheck, library/declaration build, 29 files /156 tests, and Three.js/Rapier/compiled ESM smoke. `npm run build:demo` PASS for main and multiplayer pages; existing Vite >500kB chunk warning remains. `git diff --check` PASS. No dependency changes or browser runs. The six latest manual regression checks remain USER-REPORTED PASS in aggregate; no new manual checks were performed.

M04-B03's duration-scope verification is complete. M04 itself remains open for Helper acceptance and reconciliation of the broader B02 manual checklist and previously recorded compatibility, performance, distribution and fairness limitations. The latest six manual regression checks do not replace or broaden those records. No M05, commit, push or publication.

## M04 final packaging verification — 2026-11-27

Closed the remaining local packaging checks. Added root ESM `exports`/`main`/`module` entries, declaration `types`, and a `dist/` package allowlist while keeping the working package private and temporary. The build now rewrites declaration-only relative specifiers to `.js` paths for NodeNext consumers. `@types/three` is exact in dependencies because the declaration graph references its types. `npm run build` passed; package-name import and construction/destroy passed from an extracted pack in an independent temporary consumer; a NodeNext TypeScript consumer resolved public API types. `npm pack --dry-run --json` included42 files (package.json + dist only),1,833,168 packed /5,139,292 unpacked bytes. Source, demo, tests, docs and node_modules were excluded. Initial pack attempt hit a pre-existing npm cache permission error; a temporary npm cache was used successfully without changing the user cache. No `npm install` from registry or publication was performed.

The seven M04 acceptance criteria and evidence are mapped in docs/M04-closure-review.md. M04 is ready for Helper acceptance, not Worker-marked verified: broader B02 manual checklist evidence remains pending. Real network, browser compatibility, fairness, performance optimization and public distribution checks remain assigned to later milestones. README/LICENSE/third-party notice assembly is still a release-stage requirement; no prior public package exists for semver compatibility testing. No M05, commit, push or publication.

## M04 closure — Helper accepted (2026-11-27)

Helper approves M04 closure within its verified scope. All seven Milestone 04 acceptance criteria are now recorded ✅ Verified against the implementation, existing automated evidence, package/declaration consumer checks and accepted user reports in `docs/M04-closure-review.md`. The 156-test suite and six latest manual regression checks are recorded from prior Worker/user verification; they were not rerun for this documentation-only closure. No unrelated manual/device checks are inferred.

M04 is closed with its stated scope boundaries. Configurable duration targets and experimental physics profiles remain deferred pending independent fairness/realism verification and approval. Broader browser/Node24/CDN/offline and real-network checks, performance optimization/heap-GPU measurement, broader persistence/customization/device manual checks and release packaging (final README, LICENSE/third-party notices, public registry/CDN verification) remain pending in later milestones. Existing accepted issues and platform limitations remain unchanged. No M05 implementation, commit, push or publication was performed.

## M05-B01 — performance optimization (2026-11-27)

M04 checkpoint7531dad on main verified, starting tree clean. M05-B01 IMPLEMENTED pending Helper review. Captured comparable pre/post full-runtime sizes, Rapier init/physics timings and main demo sizes; added optional CPU smoothing measurement and current bandwidth trace. See docs/performance-M05.md and JSON evidence. Lazy runtime loading reduces initial import graph; total full payload slightly increases and remains within M02 raw/gzip budgets. Gesture smoothing reuses target vectors/quaternions. Cancellation guard covers destroy while dynamic import waits; existing destruction test waits for actual partial DOM creation. No physics/RNG/API/protocol changes.

npm run verify PASS156 tests/29 files, lint/types/build/declarations/smoke; build:demo PASS for both entries; new measurement-script lint/diff check PASS. Large WASM-bearing chunk warning remains unresolved and unsuppressed. Full browser render overhead/FPS/init/cold-start/mobile/memory and real-network measurements remain pending, not replaced by terminal CPU data. Multiplayer bandwidth ~46kB/s/spectator; no protocol optimization without Helper review. M05-B02 not started; no commit/push/publication. All M04 release/fairness/experimental-profile limitations retained.

## M05-B02 — adaptive quality and fallback (2026-11-27)

M05-B01 VERIFIED within its tested scope; user confirms7/7 manual checks PASS in aggregate. Earlier B01 pending entries are historical. No unreported device/GPU metrics are inferred.

B02 IMPLEMENTED pending Helper/manual review: capability/cadence-based DPR/adaptive blur tiers with sustained windows/cooldown; labelled 2D fallback for initial WebGL/physics capability failure; crypto rejection sampling, lifecycle/exactly-once/persistence reuse; no independent spectator outcomes. Helper approved unchanged packet fields plus fallback-ID prefix and optional runtimeMode diagnostic. Physical path/physics/RNG unchanged. Existing resource unwind handles failure before DOM fallback; fallback has explicit cleanup and destroy/recreate physical retry. Midroll context restoration remains later compatibility work.

Final verify PASS165 tests/31 files, build:demo PASS, diff check PASS. Terminal current size/init/physics measurements PASS M02 measured budgets; browser/mobile/GPU/FPS/cold-start remain UNVERIFIED. Optional browser probe and seven consolidated pending manual checks in docs/performance-M05-B02.md. Large-WASM warning preserved. Duration/fairness restrictions, M04 release blockers and other accepted deferrals persist. No M06/commit/push/publication.

## M05 final verification — 2026-11-27

M05-B02 VERIFIED within its tested scope: user reports8/8 manual checks PASS in aggregate. Earlier seven-case checklist is not relabelled into eight observed procedures. No device benchmarks or individual conditional cases are inferred. New context-loss recovery IMPLEMENTED pending real-WebGL manual retest/Helper review: stop rendering, cancel unfinished session/transition/input/feedback without results, reject Reset until restoration, then explicit Reset starts fresh. Completed results remain available and prior successful persistence is retained. No physical-to-sampled midroll substitution. Context listeners removed on disposal; unchanged controller packets communicate error cancellation without spectator result.

Final npm run verify PASS168 tests/31 files, lint/types/build/declarations/smoke; build:demo PASS including isolated diagnostic page; diff check PASS. Final raw5,115,555/gzip9 1,829,368 runtime bytes pass M02 bounds. Prior terminal Rapier/physics timings retained; new device timings unmeasured. docs/M05-final-verification.md provides exact production gzip server/diagnostic commands, Mac/iPhone procedures, budget comparison and all six M05 acceptance statuses. M05 remains IN PROGRESS: device performance budgets, named compatibility matrix, complete basic-accessibility review and critical-performance assessment require more evidence. WASM warning unsuppressed; release/fairness/experimental limitations retained. No M06/commit/push/publication.

## M05 consolidated review — 2026-11-27

Recorded user Safari measurements: Mac initialization27/open32/navigation67ms,59.99rAF FPS/P95interval17ms/600frames; iPhone167/56/237ms,60.35rAF FPS/P95interval17ms/604frames. Both cadence samples meet approved capable-device thresholds. No GPU FPS, cold-start/readiness P95 or resource-usage verification inferred.

Diagnostics now reports lifecycle/errors and Reset-recovers recoverable errors on reopen, guards concurrent frame samples, shows active progress and clears stale frameError after success. Production pointer binding safely recovers an uncaptured stale primary owner. Touch policies suppress double-tap zoom while allowing pinch; scroll-lock respects multitouch zoom. Reported six-roll iPhone freeze not reproduced/conclusively located: diagnostic error-recovery gap confirmed and fixed, stale pointer path regression-tested, actual iPhone cause remains unresolved pending retest. Twelve consecutive physical touch rolls/interrupted gestures pass.

Final verify172 tests/32 files PASS, demo build/diff check PASS. docs/M05-consolidated-review.md records exact LAN instructions and short iPhone-only retest; no unnecessary Mac measurements requested. M05 remains open: freeze confirmation, broader compatibility, readiness/cold-start P95/resource data and complete accessibility review pending. Existing deferrals retained; no M06/commit/publication.

## M05 closure — final iPhone regression and acceptance review (2026-11-27)

The user confirms all six final iPhone regression checks PASS: twelve consecutive rolls without the reported freeze; no unwanted double-tap zoom; pinch-to-zoom preserved; cancellation and subsequent input work; Continue/Open/Reopen work; successful frame measurements clear prior frame errors. The originally reported six-roll freeze did not recur in this retest. Its original root cause remains unconfirmed; the separately confirmed diagnostics recovery gap was fixed, but is not claimed as the cause. Preserve the observation for regression monitoring and collect the visible state/error and gesture stage before reload if it recurs.

M05 is VERIFIED and CLOSED within its implemented and evidenced scope. Adaptive quality and fallback were accepted at their documented tested scope; local size/initialization/physics checks and the user-reported Safari cadence samples meet their measured targets. Safari evidence remains rAF cadence, not GPU FPS. No new browser/device measurements or tests were run for this documentation-only closure.

The following remain explicit M07 verification and v1.0 release acceptance gates, not M05 passes: named browser/OS compatibility matrix; full Phase 14 basic-accessibility review; real GPU/WebGL context-loss and restoration test; repeated lifecycle resource/heap/GPU measurement; and 20-sample cold-start and initialization P95 measurements against the approved desktop/mobile network profiles and budgets. M07 must record actual environments/results, and these gates must pass or receive an explicit user-approved exception before release. Also preserve Node 24, broader CDN/offline, real-network, fairness, supported-device vibration, README/LICENSE/third-party notices, WASM chunk warning and experimental-duration limitations. The in-app accepted iOS vibration limitation remains documented.

The complete current M05 criteria/evidence and deferred M07 release gates are mapped in `docs/M05-closure-review.md`. No source changes, tests, commits, pushes, publication or M06 work were made for this closure.

## M06-B01 — interactive playground

M05 checkpoint9ec6eac confirmed on main with clean starting tree. M06-B01 IMPLEMENTED pending Helper/manual review: standalone responsive public-API playground at demo/playground, grouped supported customization, draft validation/default restoration, full-overlay preview and lifecycle-safe host Close/Recover controls. Local CSS background replaces external demo-image reliance in this entry. Legacy demo/diagnostics/multiplayer remain unchanged. Export/code generation are reserved for B02; reusable draft metadata is ready.

Final npm run verify PASS175 tests/33 files, lint/strict types/build/declarations/smoke; npm run build:demo PASS including playground; git diff --check PASS. First suite run had one existing randomized twelve-roll runtime test end in recovery instead of result; full retry passed without physics/source changes between runs. Keep this intermittent automated observation visible for M07 reliability review. Manual device/visual checks pending in docs/M06-B01-playground.md. M06 is in progress; no B02/M07 work, commit or publication. All release gates and experimental restrictions retained.

## M06-B02 — configuration export and integration

B01 VERIFIED within tested scope: user confirms all13 manual checks PASS in aggregate. Earlier B01 pending status is historical. B02 IMPLEMENTED pending Helper/manual review: canonical applied JSON export, strict bounded paste/file import, clipboard/manual-selection fallback, local JSON download, and generated JS/TS standalone and host-transport multiplayer examples. Lifecycle guards protect current configuration. No experimental duration options, unpublished registry URLs or external services.

Repeated-roll investigation confirmed a test wait predicate omitted the legitimate recovery state and exited prematurely. Corrected bounded wait is exercised by four seeded twelve-roll cases with explicit test-only cocked-pose recovery and subsequent real Rapier completion. Production physics/RNG are unchanged; this does not certify every possible recovery scenario. Final verify193 tests/34 files PASS, demo build PASS, existing WASM warning retained. Full report/manual checklist: docs/M06-B02-integration.md. B02 is implemented pending Helper review; M06 closure and staging-review instructions are in docs/M06-closure-review.md. M07 has not started; no commit, push or publication.

## M07-B01 — stopped fairness verification

M06 checkpoint1ffb20f confirmed, starting tree clean. Extended protocol and runner implemented; thresholds documented before execution in docs/fairness-M07-protocol.md. Production cohort STOPPED/FAIL at preregistered1,000-attempt safety look:1,000 completed,79 recovered,0 failed. Face/total effect gates and5% recovery gate breached; no Pearson test crossed adjusted significance threshold. Required100,000 completed production rolls NOT achieved. Helper review required before continuation. Canonical headless launch cohort is limited, not full browser gesture/viewport equivalence. Separate fallback seeded-source cohort is invalid fairness evidence due to LCG low-bit parity; production sampler boundary checks pass. All attempts and unfavorable evidence preserved. See docs/fairness-M07-report.md and JSON/JSONL. Lint/types and focused statistics/fallback tests PASS. M07 remains in progress, not verified. No B02, commit, push or publication; all release gates retained.

## M07-B01 failure investigation

Diagnostic-only replay matches all1,000 original accepted pairs/recovery counts/RNG checkpoints. Original four evidence files unchanged (SHA256 before/after retained). 79 recovered rolls/84 events: all stable tilted/ambiguous;79 also floor-height invalid; no12s timeout. Strong launches and wall/die proximity associated. Canonical square/idle-pose harness is not browser layout/gesture equivalent. Early2pp gate has~40.13% fair single-die false-alarm frequency at n1000 in fixed10,000-replicate power diagnostic; original thresholds unchanged. Corrected SHA256-counter test source and independent default native crypto sampler10,000-pair diagnostics have no detected concern; not certification. Six focused tests/lint/types pass. See docs/fairness-M07-investigation.md and separate diagnostic JSON. Protocol v2 proposed for Helper approval; no new certification/B02/production changes. M07 remains incomplete.

## M07-B01 revised protocol execution — certification FAIL

Helper approved methodology correction. Preregistered v2 protocol preserves final2pp/5% recovery limits and p≤.000002 criterion; confidence-bound looks prevent n1000 noise from automatically stopping. Actual public API/browserRuntime headless adapter passed all54 gesture strata and six independent-instance parity pairs. Models production layout (width cap/border), actual pointer mapping, smoothing, launch, physical settlement, selective recovery and700ms result transition. DOM/GPU doubles remain an explicit limit.

ONE new certification:100000 attempted/completed physical pairs,0 failed,1205 recovered rolls (1.205%),1238 recovery events. Final FAIL on both die marginal distributions and totals (p1.09e-57/2.31e-69/2.75e-34); point effect limits not exceeded, face6 simultaneous bands inconclusive. No early stop condition breached. Separate100000-pair SHA-counter and100000-pair production-default native crypto fallback cohorts PASS within tested environment. No further certification/tuning. Original evidence hashes unchanged. Full results/recovery/trace/protocol in docs/fairness-M07-v2-*; reproduction commands in v2 report. Ten focused tests/5 files, lint/typecheck passed before execution. M07-B01 not accepted; Helper review required, no B02/commit/publication. All other release gates retained.

## Physical fairness root-cause investigation

Full100000 cohort analyzed across all54 strata; face6 below theoretical in51/54 A and52/54 B. One fixed diagnostic plan executed2160 matched inputs×8 conditions (17280 completed,0 failures), no certification repeat. Evidence supports finite rotational mixing retaining near-face1 initial orientation: symmetry flip moves deficit, uniform-SO(3) removes observed deficit at diagnostic n. Neither is approved production behavior. Isotropic/angular magnitude comparisons show phase sensitivity; lower friction worsens deficit, lower damping and no walls do not remove it. Mass/COM/inertia symmetry and face mapping audits found no defect.14 persisted-face public runtime cases produce exactly identical launches/results. No production change. Evidence/hashes/proposals in docs/fairness-physical-investigation.md and separate JSON/JSONL. Lint/typecheck,20 focused tests and separate1-test persistence audit PASS. M07 remains failed/pending Helper decision; no B02/commit/publication; original thresholds and release gates retained.

Physical investigation static follow-up: current equal-axis inertia matches11mm core cube rather than a homogeneous16mm rounded solid. Engine1.00833e-7 vs independent integration~2.00033e-7kg·m² at5g. Additional static(no-roll) controls saved separately. Not a proven bias fix: explicit-inertia review/prototype requires Helper approval and may shift angular phase adversely. No production change or extra certification.

## Isolated physical correction prototypes

Helper approved A(full-solid inertia), B(continuous independent target orientation) and C(isotropic angular direction) prototypes only. Fixed development1620 +held-out3240 pairs for each control/A/B/C/AB/AC/BC/ABC completed38880/38880,0 errors; independent conditions precede combinations. All evidence separate and original hashes unchanged. Analytic full-solid inertia2.00031729e-7 matches numerical integration and limiting shapes. A alone/AC introduce face6 excess; B/AB/BC/ABC look more uniform overall but duration-specific flags/low power prevent promotion. No prototype clears the full predefined diagnostic screen. AB is the smallest physically consistent candidate recommended for further isolated manual/conditional review, not production adoption.

Prototype-only controller event-ordering corrected before further continuity review; statistical source frozen separately and not rerun.12 wire/launch/spectator cases at60/120Hz plus24 remembered-face functional cases pass. Short50ms B motion only~.12rad, so target sampling is unbiased but short releases are not guaranteed mixed/independent. Lint/types pass, no src changes or new certification. Full report docs/fairness-prototype-report.md. Original thresholds and all release gates retained; no B02/commit/publication.

## Focused A+B readiness

One predefined768-roll small diagnostic (A+B vs retained-start/no-target ablation, fixed initial faces and matched seeds) completed without errors. Short50ms release orientations retain strong remembered-face dependence; random-target ablation changes pose only~.00241rad. Long900ms substantially converges. Conditional distributions are sparse/paired and cannot establish no outcome bias. A+B NOT ready for production; no parameter changes or further certification. Existing spectator continuity evidence reused. Optional independent-cell/all36-pair36864-roll manual command provided, not run. See docs/fairness-ab-focus-review.md. Original evidence/thresholds intact; no B02/commit/publication.

Diagnostic-only A+B memory fix implemented: incremental trace, bounded summary tables and mock/capture cleanup. Small288-roll validation passed; full-run memory behavior awaits user's manual run. Counts/seeds/thresholds preserved; no production change or full diagnostic execution. Instructions: docs/fairness-ab-memory-fix.md.

Checkpointed A+B runner implemented for the user's manual 36,864-roll diagnostic: ten balanced fresh-process batches, durable observation traces, atomic completed-batch checkpoints, resume/aggregation and optional cooldown. Deliberate interruption, three-batch pause/resume and final 288-roll aggregation passed; full run not executed, A+B not production-ready and physical fairness remains failed/unverified. See docs/fairness-ab-batching.md.

User completed the 36,864-roll A+B diagnostic. Independent read-only audit confirms complete unique allocation, all ten checkpoint hashes, zero errors and exact reaggregation. A+B retains strong remembered-face dependence at 50 ms (die B swipe p=1.57×10^-38; slingshot p=3.10×10^-7), while long-gesture associations are not significant at the original reference. Candidate is NOT ready for production; original physical fairness failure remains unresolved, with no new certification. See docs/fairness-ab-batch-review.md. M07-B01 remains open; no B02/commit/publication.

Short-mixing refinement screen: predefined2,304 kinematic trajectories reject simple35ms target-blend and35/5ms blend/smoothing changes under residual/continuity guards. Fastest candidate nearly converges at50ms but not35ms and reaches144rad/s. No new outcome cohort or production change; no viable correction established. Helper review needed for wider isolated natural physical-mixing research. See docs/fairness-short-mixing-review.md; physical fairness remains failed/unverified.

Authorized post-release mechanism screen completed once:2,592 rolls across A+B control/eccentric impulse/eccentric+loft, no errors or escaped centres. Neither candidate meets predefined conditional-improvement gates across both modes. Loft is a limited research lead, not an approved correction; recovery5.56% in its swipe cohort and invalid recovered-duration instrumentation prevent a full physical-screen pass. Raw data retained; duration recorder corrected without reruns. See docs/fairness-postrelease-review.md. Physical fairness remains failed/unverified; no integration/large run/B02/commit/publication.

Targeted contact audit:140 deterministic two-die replays plus2 freeflight probes (142 additional physical experiments), preregistered and below512. Normal-step replay matches70/70 original outcomes; full-solid inertia, material settings and floor normals confirmed. Contact rapidly dissipates total energy while transferring translation into spin; low precontact rotation remains. Finer substeps alter outcomes but show no proven systematic solver defect. No viable correction; Helper architectural decision requested in docs/fairness-contact-review.md. Physical fairness remains failed/unverified; no production/large run/B02/commit/publication.

Owner explicitly accepted retaining the current production physics for this release and deferring physical fairness redesign/recertification to a future release. M07-B01 is administratively completed with a known FAILED statistical fairness criterion and accepted release exception; it is not a PASS and does not certify fairness. Production 100,000-roll evidence shows significant face and total distribution bias. Separately, experimental A+B has significant short-gesture remembered-face dependence; it is not production behavior and is not approved. Disclose prominently in README.md, GUIDE.md and website documentation before any release. These files are not currently present in the project and must be created/updated in the later documentation/release work. No new tests or production changes.

M07-B02 keyboard/accessibility implementation: arrow keys now use the existing gesture state machine for forward, diagonal and held slingshot actions; lateral-only movement returns without rolling. Added focusable dice area, accessible Roll button, focus cycling, Escape lifecycle close and focus restoration. Spectators remain input-disabled. Routine verification PASS (40 files/207 tests, lint/types/build/smoke). Browser keyboard, screen-reader and mobile hardware-keyboard checks remain pending user review; no fairness conclusion or milestone closure.

M07 essential review: owner reports12/12 keyboard/accessibility manual PASS; no per-check/device-version details inferred. New diagnostics automation records20 navigation samples and P95, pending Mac/iPhone execution under documented network/cache conditions. Routine verification PASS 41 files/208 tests plus lint/types/build/smoke; demo build PASS with existing WASM chunk warning. Registry npm audit0 vulnerabilities; license metadata and targeted secret scan reviewed. Actual GPU context restoration, device resource growth,20-sample browser startup, named browser/OS matrix and final notices/disclosure remain open release gates. Physical fairness remains FAILED with owner-accepted exception, not certified. See docs/M07-essential-review.md. No commit/publication.

M07 technical follow-up: owner supplied20-sample Safari P95s: MacBook26.6.2 initialize/open/navigation38/39/84ms; iPhone27.2 276/70/613ms. All are numerically within approved targets, but iPhone sample#8 opening11,447ms/navigation11,684ms is preserved without causal assumption. Reload samples do not independently establish empty-cache cold start or GPU presentation. Local MacOS/Safari26.6.2 and installed Chrome158.0.8127.37 identified; iPhone OS/model and other named browser coverage remain missing. Local Chrome rendered a production FreeDice canvas and exposed a single14,282,965-byte JS heap observation; actual GPU loss/restoration and retained-resource series could not be completed, so remain UNTESTED. M07 closure is pending those release gates and documentation/disclosure. See docs/M07-closure-review.md. No production changes, rerun of startup/fairness tests, commit or publication.
M07 closure: Owner explicitly approved Option B limited-verification release. M07 is CLOSED with accepted exceptions: actual WebGL loss/restore; retained browser resource and memory leak verification; controlled cold-start and GPU presentation; remaining compatibility including Edge/Android; exact device/OS details. All remain unverified and transfer to M08 public documentation. The independently approved physical fairness exception remains FAILED, not PASS or certified. M08 must prominently disclose physical bias in README.md, GUIDE.md and website and document all verification exceptions. Checkpoint ready for review; no commit/publication.

M07 checkpoint preparation: 23 raw fairness/research files (374,589,997 bytes) are retained locally and SHA-256 verified in a separate 83,122,885-byte archive outside Git. Exact ignored paths, archive hash and restoration instructions are in `docs/M07-evidence-archive.md` and its manifest. Research reports, compact results, manifests, scripts and tests remain checkpoint candidates. No evidence was deleted; physical fairness remains FAILED under its separate accepted exception.

M08-B01 documentation/package preparation IMPLEMENTED pending Helper review. README/GUIDE include prominent FAILED physical fairness disclosure and separate accepted M07 limits. MIT license, dependency notices, changelog, contribution/security policies and package allowlist prepared. Build, package dry-run and typed examples passed; final name/version/public distribution, website disclosure, author-email privacy choice and release artifact checks remain pending. See docs/M08-B01-review.md. No commit/publication.

M08-B01 finalized package name FreeDice / freedice@1.0.0 under owner approval; private remains true and owner accepts historic author-email exposure. M08-B02 website IMPLEMENTED pending manual/Helper review: static homepage, actual API demo, full playground at /demo/, GUIDE-based /docs/, custom-domain CNAME and manual GitHub Pages workflow that requires the existing custom 404. Full verify 208/41 PASS; site build and internal route/asset/fragment checks PASS; package dry-run 57 expected files. No remote or local 404 was accessible; domain DNS failed here, so remote 404 preservation cannot be directly verified. GitHub repository URL and public npm/CDN remain pending; no commit/push/publication. See docs/M08-B02-website.md.

M08-B02 owner manual website verification 7/7 PASS; closed within verified scope. M08-B03 release preparation: public GitHub main 9cf8cb5 (five independent commits) contains custom 404/CNAME; live 404 hash matches remote. Local main 2108bb0, no remote configured. Registry freedice E404 rechecked. Metadata links updated; packed tarball installed offline in independent consumer with JS/TS examples PASS. Fairness FAILED exception and M07 limited-verification limitations remain prominent. Safe non-force merge and owner publication commands in docs/M08-B03-release-review.md. M08 release not published; no commit/push.

M08 v1.0.0 post-publication verification: owner confirms GitHub main b37298d pushed, website deployed/manual PASS, npm freedice@1.0.0 published, independent install/zero reported vulnerabilities and CDN HTTP/CORS. Registry tarball integrity independently checked; all 57 published files match release checkout. Independent Chrome CDN consumer loaded lazy chunks, physical roll 3+5=8, one result, cleanup PASS. Source docs/site corrected for publication status; immutable npm tarball retains old wording and live website still needs redeploy. GitHub release notes drafted, not published. M08/project remain open pending documentation deployment, GitHub release and owner final acceptance. Physical fairness FAILED accepted exception and M07 limits preserved. See docs/M08-v1.0.0-release-review.md.

## Final v1.0.0 administrative closure

All eight milestones are closed within their approved release scope. The owner confirms successful publication to GitHub, npm, the CDN and website; creation of the official GitHub v1.0.0 release; final live website checks (4/4 PASS); and delivery of the standalone Fairness Fix Handover Prompt. The publication checkpoint in local history is `b37298d50182aefeaa9769edf245b91f7e8c865a`. A live GitHub release/tag lookup could not be completed during this closure because `api.github.com` was unreachable, so the formal release target remains owner-reported rather than independently confirmed here. Final automated verification is 208 tests across 41 files, all passing. Production physical fairness remains **FAILED**, released only under the owner-approved Option C exception; correction and recertification are deferred to a separate development cycle. Accepted M07 exceptions remain unverified: actual WebGL context loss/restoration; retained browser resource and memory-leak testing; controlled cold-start and GPU-presented first-frame testing; broader browser/device coverage including Edge and Android; and missing exact device/OS details for some owner checks. No fairness guarantee is made. The raw fairness archive remains outside Git, unchanged, and its SHA-256 matches the recorded manifest.
