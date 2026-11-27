# FreeDice Progress

Only ✅ Verified work counts toward completion. Status definitions follow MASTER_PLAN.md: ⬜ Pending, 🔵 In progress, 🟡 Implemented, 🟠 Testing, ❌ Failed, ⛔ Blocked, ✅ Verified.

## Milestones

| ID | Milestone | Status |
|---|---|---|
| M01 | Foundation | ✅ Verified |
| M02 | Proof of Concept | ✅ Verified |
| M03 | Core experience | ✅ Verified / closed with accepted exceptions |
| M04 | Library architecture | ⬜ Pending |
| M05 | Optimization | ⬜ Pending |
| M06 | Playground | ⬜ Pending |
| M07 | Verification | ⬜ Pending |
| M08 | Release | ⬜ Pending |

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
