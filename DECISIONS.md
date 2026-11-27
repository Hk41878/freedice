# FreeDice Decisions

## Approved constraints and choices

| Topic | Decision | Status |
|---|---|---|
| Working name | FreeDice (temporary; final name remains to be selected and checked) | Approved as temporary |
| License | MIT | Approved |
| Mandatory budget | €0 | Approved |
| Language | TypeScript with strict type checking | Approved |
| Graphics | Three.js | Approved |
| Physics | Rapier | Approved |
| Build system | Vite | Approved |
| Audio | Web Audio API, procedural audio | Approved |
| Architecture | Framework-independent reusable library | Approved |
| Distribution targets | GitHub, npm, CDN | Approved target; publishing needs explicit authorization |
| Independence | No dependency on Business Game, AClub.it, or other existing projects | Approved |
| External publication | Requires explicit user authorization | Approved constraint |

## Pending technical decisions

Do not finalize these without implementation evidence and authorized review: future dependency upgrades; exact physics coefficients; release-boundary position; API signatures; maximum supported dice count; bundle-size budgets; performance thresholds; statistical acceptance thresholds. The final package name and project branding are also pending.

Dependency versions selected in M01-B03 are recorded below; other pending decisions remain unresolved.


## M01-B03 — Dependencies and build configuration (2026-11-26)

- Temporary package `freedice-working@0.0.0`, `private: true`, MIT metadata, ES modules. No final package name or API selected.
- Exact runtime pins: Three.js 0.187.0; @dimforge/rapier3d-compat 0.21.0. Exact development pins: TypeScript 7.0.2; Vite 8.4.0; @types/three 0.187.0; @types/node 24.19.4. npm lockfile retained; npm 11.6.2 recorded in packageManager.
- Recommended reproducible LTS baseline: Node 24.22.3, recorded in `.nvmrc`. Installed Node 25.2.1/npm 11.6.2 passed current checks; no system runtime was changed. Node 25 is not LTS and is outside its supported lifecycle by the batch date. Node 24 baseline execution remains unverified. Package engines allow Node 24 and the currently installed 25 so this batch can run without a system change. This is tooling compatibility, not a recommendation to retain Node 25.
- Vite's published engine range is ^20.19.0 || >=22.12.0; installed Node 25 and recommended Node 24 satisfy it. TypeScript's published minimum is Node 16.20.0. Registry metadata and actual build results were checked rather than assuming compatibility.
- Rapier compatibility distribution embeds base64 WASM and supplies its own TypeScript declarations and ESM export. Explicit async `init()` is required. It avoids WASM asset-path/fetch and bundler-plugin setup, supports future bundled offline use and CDN imports, but increases JS payload and removes independent WASM caching. The regular rapier3d distribution may offer separate WASM assets with more integration work. Compat is selected for this foundation; actual browser/CDN/offline delivery and size budgets remain to be tested later.
- Vite library mode emits ESM targeting ES2022. TypeScript strict checking includes unchecked-index and exact optional-property checks; declaration output is generated separately by tsc. No dependency externalization or final distribution exports are fixed yet. Current marker entry is temporary and does not bundle runtime dependencies; its size is not a library performance benchmark.
- `dev` binds to localhost; it was not started. `build` checks types, builds JS, then emits declarations; `smoke` uses Node assertions without a testing framework or any simulation.
- Direct licenses: Three.js, Vite and declarations MIT; TypeScript and Rapier Apache-2.0. Lockfile license set: MIT, Apache-2.0, ISC, BSD-3-Clause, MPL-2.0. MPL-2.0 belongs to Vite's Lightning CSS tooling; no modifications were made to it and the marker output includes no third-party runtime code. Preserve notices and satisfy applicable redistribution/source obligations when packaging dependencies. Release license compliance remains pending; no paid dependency was introduced.
- Security: npm audit reported zero known vulnerabilities on the batch date. This is registry advisory coverage, not a guarantee of security.

Sources: [Vite requirements](https://vite.dev/guide/), [Rapier distributions and initialization](https://www.rapier.rs/docs/user_guides/templates/getting_started_js/), [Node release schedule](https://github.com/nodejs/Release), [Node 24 release](https://github.com/nodejs/node/releases). Exact package versions, engines and licenses were read from the npm registry and installed package/lockfile metadata.


## M01-B04 — Tooling compatibility blocker (2026-11-26)

No dependencies changed. npm registry metadata for typescript-eslint 8.74.0 declares TypeScript >=4.8.4 <6.1.0, excluding the existing 7.0.2 pin. Its ESLint peer range includes ^10.0.0; ESLint 10.15.0 and @eslint/js 10.0.1 otherwise meet installed Node requirements. Vitest 4.1.12 is a candidate compatible with Vite 8 and Node 25; latest Vitest 5.1.2 excludes Node 25. All are candidates only, not installed selections.

Pending user/Helper decision: authorize selecting an exact supported TypeScript version below 6.1 and rerun the M01-B03 compatibility checks, or retain TypeScript 7 and defer typescript-eslint until supported. Do not force peer installation or silently replace dependencies. No public API or architecture change is proposed.

Source: [typescript-eslint supported versions](https://typescripteslint.com/users/dependency-versions/), corroborated by npm registry peer metadata. Source module boundaries are documented in docs/architecture.md; routine/extended test separation is documented in tests/README.md.


## M01-B04 continuation — Resolved tooling selection (2026-11-26)

User authorized a compatible stable TypeScript selection. TypeScript 6.0.3 replaces 7.0.2; strict options remain enabled. Registry metadata confirms TS 6.0.3 requires Node >=14.17 and fits typescript-eslint 8.74.0's >=4.8.4 <6.1.0 peer range. ESLint 10.15.0 fits its ^10.0.0 peer range; @eslint/js 10.0.1 requires ESLint ^10.0.0. Vitest 4.1.12 supports Vite ^8.0.0 and Node >=24, covering the unchanged Vite 8.4.0 and installed Node 25.2.1. Vitest 5 was not selected because its engine range excludes Node 25. No unrelated direct dependencies changed. Actual clean-install/build/test/lint results confirm this combination works in the current environment; Node 24 execution remains unverified.

New exact development pins: vitest 4.1.12, eslint 10.15.0, @eslint/js 10.0.1, typescript-eslint 8.74.0. These tools are MIT licensed. Runtime pins remain Three.js 0.187.0 and Rapier compat 0.21.0; other development pins remain Vite 8.4.0, @types/three 0.187.0 and @types/node 24.19.4.

ESLint uses flat recommended JS and TypeScript rules without type-aware linting; strict typechecking remains tsc's responsibility. Vitest uses a separate Node config with tests/routine/**/*.test.ts as the only routine test pattern; no-test runs fail. Test/config TypeScript files are included in strict checking while declaration generation remains limited to src. Existing module import/WASM smoke checks are reused; the routine test verifies the TS source entry, and smoke verifies the built ESM and dependencies. No public API was finalized.

`verify` chains lint → build (typecheck, Vite, declarations) → routine tests → smoke with &&. This checks types once and ensures build artifacts exist before smoke. Commands perform no automatic fixes and require no external service at execution time after dependencies are installed. Framework dependencies are development-only; inspected production JS/declarations contain only the marker.

License review: lockfile identifiers are MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0 and MPL-2.0. These permit the intended commercial use under their conditions. Preserve copyright/license/disclaimer notices for redistributed dependencies; Apache-2.0 requires license/notice retention and modification notices where applicable; BSD-3-Clause prohibits endorsement claims; MPL-2.0 imposes file-level source obligations for covered code if distributed/modified. BlueOak and permissive licenses also require notice retention. Lightning CSS remains MPL development tooling, unmodified. No third-party code is in the current marker output. Installed dependency license/notice files were retained; full release notice assembly remains a later packaging task. FreeDice MIT metadata is unchanged; no paid service or proprietary asset was introduced.

npm audit: zero known vulnerabilities on 2026-11-26. No audit fixes applied. This resolves the earlier blocker; historical inspection notes above remain for traceability.


## M01-B05 — Foundation acceptance clarification (2026-11-26)

ChatGPT Helper reviewed the reported acceptance gap and clarified Node 24 LTS execution is not required for Foundation acceptance. Record it as a pending compatibility check; do not claim verified. Existing successful full suite on Node 25.2.1 satisfies the Foundation verification requirement. Browser, CDN and offline compatibility remain pending. No dependency or runtime changes made.


## M02-B01 — Initial rendering infrastructure

Foundation accepted by Helper; manual user checkpoint e044ab7 verified. Rendering is internal in src/rendering/createView.ts, fixed perspective camera/framing in src/camera/createCamera.ts, and temporary geometry/material ownership in demo/main.ts. The public library marker is preserved; no public API finalized. Scene lighting is ambient plus directional without shadows. Neutral gray 10-unit surface, blue box and brown sphere are temporary visual references, not final dice, physical dimensions, lighting or product design decisions.

Camera elevation is 45 degrees, with distance increased to fit a bounding sphere in narrow aspect ratios. DPR is temporarily capped at 2 (not a measured performance budget). ResizeObserver, window resize and per-frame size/DPR comparison keep dimensions current; GPU size changes occur only when values change. Start/stop are idempotent; dispose stops animation, removes the owned canvas/listeners/observer and releases renderer resources. The demo separately disposes its owned geometries/materials. Renderer construction/setup errors return explicit failure; no non-3D fallback is implemented yet. Context-loss recovery and broader browser support remain future work.

No dependencies changed, no hosted assets, mandatory cost €0. Demo bundle check: 533.53 kB minified, 132.28 kB gzip with Vite's >500 kB chunk warning; this includes Three.js and is not an established performance budget. Later benchmarking/optimization remains pending.


## M02-B02 — Procedural D6 model and LAN inspection

M02-B01 is implemented and partially verified: user saw surface/cube/sphere, Stop/Start produced no visible change in the static scene, and Dispose removed visible objects. Remaining resize/DPR, console/failure and broader lifecycle manual tests remain pending. Helper authorized M02-B02.

`src/rendering/d6.ts` owns procedural D6 resource creation using the installed Three.js RoundedBoxGeometry addon (no new dependency). Bodies are 0.016 m on each axis; initial corner radius 0.0015 m, four corner segments. Black circular surface meshes use 24 segments and 0.0012 m radius, offset 0.00001 m from planar faces to avoid depth fighting. Pips are flat surface marks, not recessed holes. Radius, roughness and tessellation are initial visual choices pending user review, not final design or performance budgets. No external textures/models/assets.

Fixed local numbering: +Y=1, -Y=6; +Z=2, -Z=5; +X=3, -X=4. Each face uses a rotation from local +Z to its stated outward normal. Pip patterns use a consistent local plane basis. These local mappings are available for future result detection; no result detection implemented. Each die is a separate Group with independent transforms and UUID; geometry and white/black MeshStandardMaterials are shared through one explicit resource owner. Remove all instances before disposing that owner; instance removal must not dispose shared resources. Owner disposal is idempotent and rejects later creation. Demo teardown removes scene references then releases shared resources once.

The library model uses metres for future physics. Demo-only stage magnification is 100× to fit existing camera/framing; it does not change physical model dimensions or promise on-screen millimetres. Two dice begin at x=±0.012 m, y=0.008 m, z=0.025 m (near bottom-center toward camera). Demo face selector is temporary: each selected face points toward the fixed camera, dice are lifted to avoid intersecting the floor, and rendering resumes; Starting pose resets transforms. No permanent controls or public API added.

`dev:lan` binds Vite to 0.0.0.0:3010 with strictPort, under explicit LAN authorization; existing localhost dev remains available. No IP hardcoded in library code. No tunnel, public endpoint or router configuration. Server not started by Worker. IP may change; OS firewall/network isolation may affect mobile access.

Demo bundling passed: 536.21 kB minified / 133.32 kB gzip, existing >500 kB chunk warning. Full optimization and browser/LAN checks remain pending. Runtime and development dependency versions and lockfile unchanged; mandatory cost remains €0.


## M02-B03 — Rapier physics foundation

M02-B02 partially verified: user confirmed identical white dice/black pips, rounding, all six face patterns, and bottom-center position. Resize is still pending. Helper authorized proceeding; no unperformed manual tests are marked passed.

Physics uses existing Rapier compat 0.21.0, with one cached asynchronous WASM initialization and an explicit success/error result. Failed initialization may be retried. A simulation owns one World, two independent dynamic rigid bodies and all static/dynamic colliders; dispose frees the world exactly once and guards subsequent calls. Pending demo initialization is safely disposed if the demo is removed. Physics has no Three.js, DOM or input imports. Shared dimensions moved to src/types/diceDimensions.ts; rendering re-exports retain compatibility. Rendering's syncDice adapter copies plain snapshot transforms into independent Three.js groups in metre-based local coordinates.

Provisional calibration (not final API or performance thresholds):

| Parameter | Initial value |
|---|---|
| Dice outer side / rounded border | 0.016 m / 0.0015 m |
| Round-cuboid core half-extents | 0.0065 m on each axis |
| Mass | 0.005 kg per die |
| Gravity | -9.81 m/s² on Y |
| Friction / restitution | 0.5 / 0.3 (dice and surfaces) |
| Linear / angular damping | 0.1 / 0.15 |
| Fixed timestep | 1/120 s |
| Catch-up | At most 8 steps per advance; input delta capped at 0.1 s; excess full steps dropped |
| CCD | Both bodies enabled, max 4 substeps |
| Sleep | Rapier natural sleeping enabled; lengthUnit=0.016 scales small-object contact/sleep tolerances |
| Playing area | 0.1 × 0.1 m, floor top y=0 |
| Invisible walls | Inner faces x/z=±0.05 m; 0.02 m thick, 0.2 m high, overlapping corners |
| Supported launch impulse norm | Linear ≤0.003 N·s; angular ≤0.000004 N·m·s per die |

Rapier rounded borders expand core dimensions, so the border radius is subtracted before constructing colliders. This matches the rendered rounded body closely; pips have negligible thickness and no separate colliders. See [Rapier RoundCuboid](https://www.rapier.rs/javascript3d/classes/RoundCuboid.html). Outer dimensions and curved normals remain covered by rendering tests. The installed World API documents lengthUnit as approximate dynamic-object size; coordinates/gravity remain metres, not rescaled render units.

Demo-only release starts at x=±0.012 m, z=0.025 m, heights 0.045/0.055 m. Initial orientation is identity, then independent bounded random linear/angular impulses drive actual physics (no predetermined path, duration or outcome). Demo ranges are within supported norms. Math.random is used only for this temporary impulse generator, not a finalized fair/random authority. No fairness claims made. The initial 45-degree camera remains fixed.

Render frame deltas feed the independent fixed-step accumulator, then snapshot transforms are copied to meshes. Start/Stop resets the frame clock so paused wall time is not replayed; Reset clears forces, velocities, rotations and accumulated time, restores bottom-center pose and sleeps bodies. Face inspection and Roll are disabled during active simulation; Reset remains available, and natural sleeping re-enables controls without generating a result. Inspection runs outside active simulation and resets physics before editing visual transforms. Sleeping is not valid-face/result detection. Runtime frame errors stop rendering with a visible status; initialization failures leave Roll/Reset disabled with an error message.

No dependencies changed. Demo bundling passed into temporary output; initial bundle with embedded Rapier WASM was 4,873.90 kB / gzip 1,804.39 kB and triggered Vite's chunk-size warning. This is not an approved budget or completed optimization; lazy loading/size benchmarks remain future work. No interpolation, cocked-die/stuck recovery, arbitrary-force guarantee, full fallback/context recovery, gesture/result logic, camera transitions or statistical verification introduced. Full mobile/browser behavior, resize, Node 24, CDN and offline distribution remain pending. Mandatory cost remains €0.


## M02-B04 — Swipe interaction and release

Review corrections: Helper accepted M02-B03 implementation and automated verification; manual verification remains pending. User confirmed all six M02-B02 visual checklist items PASS, including responsive resizing. This supersedes prior resize-pending statements for that checklist. Remaining manual Milestone 02 verification is consolidated into M02-B06; no new manual tests were performed by Worker.

Input modules are independent of Three.js/Rapier internals: swipeGesture holds pure gesture state and recent velocity samples, bindPointerSwipe owns Pointer Events and capture/listener cleanup, throwImpulses creates bounded independent forces. Rendering's pointerPlane raycasts through the perspective camera into the stage's local horizontal plane at y=0.008 m, inverting camera/stage transforms so CSS pixels map to metre coordinates with responsive aspect ratios. Demo code coordinates drag transforms, smooth cancellation, state gating, physics ownership and temporary debug controls. No public library API finalized.

Provisional interaction parameters (pending M02-B06 calibration):

| Parameter | Initial value |
|---|---|
| Start region | Projected bottom-center dice footprint, 16 CSS px padding, minimum 100 × 64 CSS px, clipped to container |
| Release boundary | Upward travel ≥ max(40 CSS px, 18% container height), frozen at pointerdown; also requires forward world displacement |
| Velocity | Last 80 ms of mapped metre-space motion, interpolating the sample straddling the window; timestamps in milliseconds; nonmonotonic samples ignored |
| Pre-release displacement | X offset ±0.02 m, Z offset -0.05 to +0.01 m; Y lift up to 0.03 m above starting center |
| Wobble | Independent phase offsets; X/Z amplitude 0.12 rad, Y 0.08 rad |
| Horizontal impulse base | clamp(speed × 0.003, 0.0007, 0.0027) N·s, speed capped at 20 m/s |
| Direction | Sampled X/Z velocity; forward Z floor -0.03 m/s; direction capped to ±60° then varied ±6° per die |
| Independent force variation | ±10% of base per die |
| Upward impulse | 0.0005 + min(speed, 1) × 0.0008 N·s |
| Torque impulse | Each component uniform ±0.0000022 N·m·s per die |
| Final norm limits | Linear ≤0.003 N·s, angular ≤0.000004 N·m·s (existing physics limits) |
| Cancellation | 220 ms cubic ease-out back to start, with quaternion slerp; blocks another gesture until complete |

Each gesture starts both dice in the known bottom-center pose, animates only their pre-release transforms, and transfers their actual clamped position/orientation plus independent impulses into Rapier at the boundary without waiting for pointerup. Physics launch now optionally accepts two validated release poses; no reset to debug launch coordinates on swipe release. The previous default launch path remains for debug controls/tests. Pose limits keep full rotated dice inside the area and released above the floor. No outcomes, result values or post-release paths are chosen.

Gesture states are ready, dragging, returning, released, disposed. Only the owner pointer moves/cancels a drag; primary/left-button down plus capture is required. Secondary/mixed pointers, duplicate movement/up/cancel after release and overlap are ignored. Capture is retained until up/cancel, while the released state blocks further manipulation. Layout changes, window resize/blur, hidden document, pointercancel, lost capture, missing mouse buttons, mapping/capture failure, reset and disposal cancel unreleased gestures. Cancellation does not call physics.launch. Reset is the temporary explicit way to prepare a new swipe after simulation/sleep; natural sleeping is not result detection.

Scrolling suppression is confined to the grab region via touch-action:none and user-select:none, declared before pointerdown. Changing touch-action after a gesture starts cannot reliably cancel browser panning; see the [Pointer Events specification](https://www.w3.org/TR/pointerevents/). No global scroll suppression; listeners/styles/capture/observer are released or restored on disposal. Real browser touch/capture behavior remains pending. Reset/Debug Roll/inspection and lifecycle controls are in a separate temporary debug panel; the scene exposes the swipe interaction and a temporary dashed boundary aid.

Existing PHYSICS constants, dependencies, Master Plan and dev:lan port 3010 are unchanged. Randomness uses Math.random for provisional impulse variations only; fairness/security are not established. No swipe tuning, cross-browser guarantees or performance budgets claimed. Demo bundling passed (4,881.96 kB minified / 1,807.49 kB gzip including embedded WASM); existing >500 kB warning persists. No server, tunnel, remote, publication or next batch started. Mandatory cost remains €0.


## M02-B05 — Settling, physical results and result camera

Helper accepted M02-B04 implementation and automated verification. All remaining manual verification remains assigned to M02-B06; no manual device test was performed by Worker.

Canonical face/pip data moved to src/types/d6Faces.ts and is re-exported from rendering/d6.ts without changing visual geometry. results/upwardFace.ts transforms those local normals through the actual physical quaternion and compares world-up dot products. results/settling.ts tracks continuous per-die stability. results/rollSession.ts coordinates recovery, accepted values, unique roll IDs and exactly-once delivery through a structural physics adapter (no Rapier, Three.js or DOM imports). These remain internal helpers; the public library entry/API is unchanged.

Provisional thresholds and limits (subject to M02-B06 calibration and later fairness analysis):

| Parameter | Value |
|---|---|
| Maximum linear/angular settling speeds | 0.002 m/s / 0.05 rad/s; sleeping never bypasses velocity checks |
| Continuous stability | 0.20 simulation seconds asleep; 0.35 seconds if awake but sufficiently still |
| Maximum pose drift from stability anchor | 0.0001 m / 0.5° |
| Maximum upward-face tilt | 8° from world up |
| Minimum best/second-best normal dot gap | 0.2 |
| Quaternion validity | Finite, unit length within 0.001; normalized for comparison |
| Valid floor-center height | 0.008 m ±0.001 m; stacked/floating dice rejected |
| Horizontal center bounds | abs(X/Z) ≤0.043 m |
| Stuck attempt watchdog | 12 seconds of advanced physics time, not a fixed roll duration |
| Maximum recovery attempts | 3 per invalid/stuck die after the original release |
| Recovery release center | Same die's home X (±0.012 m), Y=0.06 m, Z=0.025 m |
| Camera transition | 700 ms smoothstep from 45° to 90° |
| Demo total counter | 450 ms cubic ease-out, 0 to the measured total |

Normal acceptance waits until both dice are stable. If a die remains in motion past its watchdog, independently stable valid dice may be preserved while only the invalid/stuck die is retried. No result is emitted until both have accepted physical values. Watchdog expiration requests recovery or emits an explicit exhausted-recovery error; it never produces a timed/forced result. Stability time is based on actual fixed steps, so paused/dropped catch-up time does not count as evidence of settling.

All valid dice are preserved before any invalid die is relaunched. preserve changes the accepted rigid body to fixed at its actual pose, clears negligible residual velocities and leaves its collider present. This prevents subsequent recovery collisions from changing its accepted physical orientation/value. recover rejects accepted indices, moves only the invalid die above the surface, retains its current orientation, clears prior motion and applies new independent bounded linear/angular impulses. Demo recovery uses the existing generator with nominal forward velocity -0.45 m/s and lateral variation ±0.125 m/s. No upward face is selected, no final orientation is assigned, and no path is prescribed. Reset/next launch restores dynamic bodies and clears preservation. The roll session also guards accepted poses against changes. Frozen accepted colliders affect retry trajectories; separate reroll-bias and invalid-settlement frequency evaluation remains mandatory later. No fairness guarantee claimed.

Results are immutable {id, values:[A,B], total}; values always come from measured physical orientation. IDs use crypto.randomUUID when available plus a module counter, or a per-load timestamp/random nonce plus counter on LAN contexts without that method. They are identifiers, not secure multiplayer authority. Each session allows idle→rolling→transition→result, with explicit error/disposed states; reset invalidates pending IDs and data. Delivery occurs exactly once after the matching camera completion; duplicate/stale completions and overlapping starts are rejected. Cancellation before release never starts a result session.

camera/resultTransition.ts owns transition progress without an independent animation loop. The camera stays 45° through rolling, stability checks and recovery. Resize preserves the current elevation; continuous up-vector adjustment avoids a singular top-down lookAt orientation. Aspect-aware bounding-sphere framing covers the full play area on portrait/landscape layouts. Dice transforms remain unchanged during camera motion and result display. Reset cancels transition state and restores 45°; disposal invalidates completion. Stop/Start pauses/resumes active time instead of restarting a transition.

Demo-only resultPresentation.ts displays both values (an explicit development-demo choice; future library defaults remain total-only), counts the actual total and owns its Continue listener/cleanup. The result panel is anchored using a reference 45° camera to the original bottom-center starting region, including after resize; this is provisional demo layout. Swipe, Debug Roll, inspection and Reset are blocked during transition/result. Continue resets the completed session and hides the demo playing panel; Open dice starts a fresh ready interaction. This is provisional close behavior, not the full future glass overlay/public API. Debug Reset can still abort active physics or recover from an explicit error without emitting a result.

Routine suite: 37 tests passed; actual nonzero angular-impulse Rapier integration reached valid measured results, and tests verify accepted-body preservation during retries and no transform changes during camera completion. Demo bundle: 4,888.40 kB minified / 1,809.86 kB gzip, with existing large-chunk warning. No dependencies, Master Plan, LAN port or external assets changed. Further thresholds, statistical acceptance and performance budgets remain pending. Mandatory cost remains €0.


## M02-B06 — Focused audit and baseline

User reports 40/40 manual PASS: rendering/responsiveness 6, swipe 10, physics 8, results/camera 10, stability/performance 6. This describes the tested pre-audit revision. User additionally reported an unspecified intermittent visual/physical glitch and a playing surface that feels too small; no repeatable glitch sequence or device/browser details were supplied. Do not infer that conditional recovery tests prove an invalid/cocked/stuck/exhaustion case was naturally observed. Automated recovery tests remain separate evidence.

Confirmed defects (both reproduced with failing regression assertions before fixes):

- Low/incomplete horizontal drags applied wobble at an unchanged 8 mm center height, putting rounded body vertices about 0.994 mm below the floor in a sampled case. Extracted existing pose math to rendering/dragPose.ts and constrained center height by the rounded cuboid's actual rotational support. The same support guard applies during smooth cancellation. Dimensions, wobble amplitudes, gesture/release thresholds and physics coefficients are unchanged.
- A frame handler could see old camera aspect (2.0 instead of 0.375 after an 800×400→300×800 container resize) because resizing ran after frame-based projections. Resizing now precedes the callback; rendering checks running/disposed state after callback so disposal still prevents a stale render. No layout redesign or camera-angle change.

Audit of remaining requested paths found no further confirmed defect: snapshots copy metre-based transforms to independently transformed meshes; gesture release retains poses and bounded impulses, with duplicate/pointer guards; fixed timestep/catch-up, collider geometry/floor/wall behavior, settling thresholds/accepted-body preservation/recovery exhaustion, camera IDs/timing and reset/disposal remain covered by passing tests. Added zero-time-following-stall checks across 9–12 fixed-step deltas and a long stall passed without a timing change. Frame tests cover pause/resume clock reset and disposal inside callbacks. These findings do not establish the cause of the user's unspecified glitch; keep that observation open until a matching reproduction/retest exists. No speculative interpolation, restitution/friction changes or broad redesign applied.

Playing surface: retain 0.1×0.1 m and existing framing. User's small-area concern is a layout/calibration observation for M03 Core experience (Phase 03), with M05 responsive/performance refinement as needed. No confirmed area-size defect was found and no enlargement was made.

Terminal baseline captured on Node 25.2.1 / macOS ARM64 / Apple M4, using the current working tree. Reusable opt-in command after build: `node scripts/measure-baseline.mjs`. It builds locally into OS temp directories without serving, uses 5 fresh Node processes for Rapier import/init, and measures 1,200 fixed steps after 120 warm-up steps in the actual physics implementation. It does not join routine verify or perform statistical roll testing. Raw report: docs/performance-baseline-M02.json.

| Artifact | Raw bytes | gzip level 9 bytes | Brotli quality 5 bytes |
|---|---:|---:|---:|
| Public library marker JS | 61 | 80 | 62 |
| dist marker + declarations, summed per-file streams | 10,989 | 5,201 | 4,584 |
| Full demo JS | 4,888,745 | 1,789,540 | 1,543,352 |
| Full demo including HTML | 4,890,857 | 1,790,561 | 1,544,200 |
| Installed Rapier ESM entry (includes encoded WASM) | 4,340,292 | 1,652,862 | 1,414,919 |
| Decoded embedded Rapier WASM | 3,082,103 | 1,168,707 | 1,016,718 |

WASM is already embedded in the demo JS; do not add its size again as a separate request. The public marker is not the full runtime library or an optimization success. Compressed aggregate sizes are independently compressed files, not a tarball or measured network transfer. The full demo continues to exceed Vite's 500 kB chunk warning. Package/runtime versions are recorded in the report; no dependencies changed.

Rapier local import median 23.13 ms (19.86–23.78); init median 51.09 ms (48.55–52.61), excluding process startup and network. Filesystem/OS caches may be warm despite fresh processes. Physics sample: 10×120 steps, total 29.59 ms, mean 0.02466 ms/step; median batch 2.64 ms, range 1.59–5.87 ms. Each batch repeats the first simulated second of a two-die throw and may include sleeping. This excludes rendering, snapshots, gesture/result logic and launch/reset overhead. It is not browser FPS, browser cold-start, mobile performance, or a guarantee on other devices.

Acceptance gap: Master Plan M02 explicitly requires performance budgets established from measured results. Numeric acceptance/regression budgets are still pending Helper decision; the measured baseline does not itself fulfill that criterion. Do not mark M02 verified or create its checkpoint until that gap is resolved and the focused regression retests are reviewed. Current batch outcome is FAIL for milestone acceptance despite passing technical verification. No new Node 24, browser/CDN/offline/fairness guarantee is claimed; later M05/M07 work remains pending. Mandatory cost remains €0; no commit/publication/M03 work.


## M02-B06 continuation — iPhone impulse rejection and budget proposals

New evidence supplied by user: an iPhone screenshot shows both dice above the release boundary and the explicit message “Roll failed: Impulse outside supported bounds. Use Reset to try again.” This is user-provided screenshot content; no device model/browser version, exact swipe trace or independently executed phone reproduction was supplied. It refines the earlier unspecified glitch observation. Exact triggering speed/direction remain unknown.

Confirmed root cause: final force construction already included direction/force variation and upward impulse before norm clamping, so clamping order and metre/second conversion were not the defect. Normalizing to the exact JS Number limit could round the resulting norm one representable increment above the limit. The physics validator correctly rejected it before modifying either body. Reproduction in Node: velocity (X=0.8, Z=-1.2) m/s, LCG seed 0x12345678 (1664525/1013904223, modulo 2^32), pair sample 11 yielded linear vector (0.0017413563450440184, 0.0012500013150347317, -0.002098850826520641), norm 0.0030000000000000005 versus 0.003; excess 4.336808689942018e-19 N·s. Real physics.launch reproduced the screenshot's exact error message. This demonstrates the same code-level failure, not the exact original iPhone gesture sequence.

Old launch failure behavior set the session to error and stopped stepping but did not resynchronize the visually lifted pre-release meshes; actual physics bodies were still in ready poses after validation rejected the launch. The dashed boundary could remain visible too. This explains the suspended visual state without a physics simulation actually having begun.

Changes:

- clampVector now scales by the largest component to avoid overflow for finite inputs and uses a 16×Number.EPSILON inward rounding margin only when clamping. This is a relative ~3.55e-15 numerical guard, not new physical tuning. Final independent vector norms stay inside the existing limits after all variation/lift is included. Unclamped vectors, RNG draws/order and force/direction parameters are unchanged.
- Approved limits stay exactly linear 0.003 N·s and angular 0.000004 N·m·s. Strict validator behavior is unchanged, with no enlarged bound or validator epsilon. Normal angular random components were already below the angular ceiling; generic angular-bound normalization is covered too.
- demo/launchRoll.ts makes pending launch a testable transaction. On rejection it clears pointer/return state, resets physics, copies ready transforms back to both meshes, then reports an explicit error. No result, reroll or fabricated face is emitted; Reset is required to clear the failed session. The demo resumes rendering so restoration is painted even if debug controls had paused it. If restoration itself fails, a distinct return-to-start/reload error is reported rather than silent retry or a result. Completed/accepted-die selective recovery is not reset by this initial-launch helper.

Five numerical tests initially produced four failures (including actual Rapier launch); after the fix all pass. Numerical sampling includes 64 seeded fast-diagonal pairs plus 9 velocity cases × (4 RNG boundary values + 64 seeded pairs), strict no-epsilon norm assertions, both linear/angular edge clamps, and finite/extreme velocity handling. These are impulse-contract tests, not statistical rolling/fairness tests. Genuine oversize, one-ULP oversize and nonfinite external impulses are still rejected; exact axis limits still launch. Two failure-lifecycle tests cover actual body/mesh restoration, input reset, no result/duplicate failure, a fresh attempt after Reset, and explicit rollback failure reporting.

Final routine verify: 11 files / 47 tests PASS; lint, strict tsc, production build and smoke PASS. A final focused numerical test/lint run additionally confirms explicit one-ULP rejection. Full demo bundling PASS, 4,891,562 raw bytes / 1,790,806 gzip-9 bytes including HTML, with the existing Vite chunk-size warning. This is a new candidate-size measurement; the original baseline JSON and its Node timing samples are preserved unchanged. No phone/browser tests performed by Worker.

Budget targets are in `docs/performance-budget-proposal-M02.md`; the user approved the complete set as provisional M02 targets. Full runtime ≤5.5 MB raw /2.0 MB gzip-9; local Rapier init median ≤100 ms and max ≤150 ms; reference-browser init P95 ≤500 ms desktop /1,500 ms mobile; local physics mean ≤0.10 ms/step and worst 120-step batch ≤15 ms; capable reference devices target 60 FPS, average ≥55 with P95 interval ≤25 ms; weaker-device degradation average ≥30 with P95 ≤50 ms; production cold start P95 ≤3 s desktop /5 s mobile under declared 20/10 Mbps and 50/100 ms RTT profiles. Current desktop artifact/local CPU measurements provide the basis for some limits. Browser targets remain approved hypotheses, unmeasured and not recorded as passed. Runtime aggregate includes dependencies/WASM once; marker-only JS is excluded. The user approval establishes the Master Plan's M02 budget criterion but does not approve any metric as already achieved or require routine verify to enforce it now.

Historical status before final user approval: no playing-area, physics coefficient, dependency, Master Plan, LAN port, commit or publication change. At that point, acceptance remained pending budget approval and consolidated manual regressions; the following final decision supersedes that status. The conditional recovery caveat remains for scenarios not specifically observed or reported.

### M02-B06 final acceptance decision

User approved the complete provisional target set in `docs/performance-budget-proposal-M02.md` and reported all 13 post-fix manual regression tests PASS. These decisions close the M02 performance-budget establishment requirement and support marking the milestone verified against its eight Master Plan DoD criteria. Approval is of provisional targets, not measured browser performance or proof each target is met. The full-runtime bundle target remains a conservative demo proxy until the public reusable package is implemented. The Vite chunk warning, Node 24 run, browser/device performance measurements, broad browser compatibility, CDN/offline behavior, fairness campaign and layout refinement remain open in their assigned later scopes.


## M03-B01 — Glass overlay layout decisions

M02 checkpoint `851d8e6` is the accepted baseline. Library renderer now requests alpha and uses a transparent scene; no postprocessing blur is applied to dice. Internal opt-in `.fd-glass` styles use backdrop blur behind the sharp canvas, subtle translucent tint/borders, full available dynamic mobile viewport and safe-area padding. Desktop width is centered with `--fd-max-width` default 600px (override on the overlay instance). Prefix-scoped rules avoid changing host elements; demo page/body styling remains demo-only. Full public API/style isolation packaging remains later architecture scope.

The exact external background URL https://files.aclub.it/business/images/background.png appears only in demo/demo.css. No asset was downloaded or embedded in reusable code. Its availability was not verified by the browsing tool; demo background loading requires manual browser confirmation. This requested demo dependency does not establish library dependency on AClub/Business Game, offline availability or permission for general redistribution of that image.

Provisional design decisions for Helper visual review: 4px backdrop blur, reduced to 2px below 50 observed callback FPS and disabled below 30, assessed over 2 seconds of valid foreground frame intervals; each instance degrades monotonically, ignores >=100ms pauses and does not automatically raise quality. These are conservative initial cadence heuristics, not measured GPU FPS or final adaptive quality. Reduced-transparency preference disables blur; unsupported backdrop filters retain tint and edge with no error. Debug status/controls remain in a separate collapsible development panel.

Playing geometry/colliders remain 0.1m square; no coefficients change. To address the small-area observation, the scene now fills the glass viewport and camera distance fits the projected floor plus an 8 scene-unit flight envelope with 8% screen margin instead of the previous radius-8 sphere. Camera elevation remains 45 degrees rolling and transitions to 90 degrees over the unchanged 700ms. The same projection logic drives pointer mapping and result anchoring. Subtle floor outline is built from the actual floor geometry sharing PLAY_AREA_SIZE with physics, not the rectangular DOM frame; the visible trapezoid at 45 degrees is the collision footprint. Changing physical area dimensions or implementing a new rectangular world would require separate design review. Extreme impulses outside supported conditions are not guaranteed framed. Full layout acceptability remains manual.


### M03-B01 corrected stand/full-area distinction

The user's corrected design supersedes the earlier assumption that the small square was the complete playing area. Its dimensions are retained only for the visible starting stand. The main floor is unrendered/transparent and physically separate from that stand visual; both share floor height y=0, so there is no new raised step or speculative stand-height coefficient. Dice are lifted during the unchanged swipe and fall onto the full floor after release.

`demo/playingLayout.ts` projects viewport corners through an independent 45-degree rolling camera onto the floor, yielding a convex trapezoid in local metres. The stand's dice anchor projects to 78% of viewport height, a provisional bottom-center placement for visual review. Stage translation places the stand there without changing the dice's local starting poses or impulses. The collider floor covers that footprint and four oriented walls follow its edges. The DOM glass frame now represents the full playing footprint; the small square edge denotes only the stand. Physics `setArea` replaces static boundary colliders, never the bodies or their mass/friction/restitution/damping/CCD/impulses. Default square bounds remain for existing callers/tests. Pose launch validation and roll-session floor validity use the same convex area, so valid results beyond the stand are accepted.

The full footprint is recomputed when viewport dimensions change using the rolling camera, never the transitioning camera. Top-down framing blends to fit the entire physical footprint while preserving all actual die orientations/positions and the existing 700ms transition. On resize, body transforms are retained as boundaries are rebuilt; extreme resize while a die is touching a wall needs particular manual verification for contact behavior. No fabricated result, force or outcome is introduced.

`src/ui/scrollLock.ts` saves/restores host inline styles and scroll position, fixes the body, disables root overflow/overscroll, and guards touchmove/wheel while open. The overlay also disables default touch gestures. The bounded fixed debug panel remains an allowed internal scrolling region with contained overscroll; no page-size growth. Continue, Dispose, and renderer initialization failure release the lock; Open reacquires it. This is internal single-demo-instance coordination, not the future multi-instance public API. The exact external background URL and scoped glass maximum-width/safe-area rules are retained. Functional nine-check report belongs to the earlier layout; corrected design remains unapproved pending user visual confirmation.


### M03-B01 user-clarified elevated spatial design (supersedes prior pad geometry/camera framing)

The main floor remains unrendered at physical Y=0 and fills the usable viewport. It has no small table mesh. The only visible small mesh is a separate 0.100×0.100m launcher, 0.006m thick, centered at local X=0, Z=0.025m, top Y=0.250m and underside Y=0.244m. Dice remain 0.016m per side, ready centers X=±0.012m, Y=0.258m, Z=0.025m. Optional elevatedLauncher physics configuration supports this demo without changing existing default test callers. A fixed pad collider supports ready dice and is disabled atomically on launch; reset re-enables it. Drag height includes rounded-body support clearance above the pad; at normal boundary progress the center is about Y=0.288m. Debug release begins at 0.295/0.305m. Recovery re-drops only invalid dice at the existing 0.060m while pad collision remains disabled, preserving accepted dice.

Elevated containment walls are now 0.600m high, 0.020m thick; default non-elevated mode retains 0.200m walls. Floor thickness is 0.020m below Y=0. This is a geometric containment change required by the authorized 0.250m launch, not a mass/gravity/friction/restitution/damping/CCD/timestep/impulse coefficient change. Max vertical impulse adds at most ~0.0184m ballistic rise at 5g mass; 0.600m wall height exceeds the supported elevated release envelope. Actual headless tests cover falling, floor contact and bounded independent diagonal impulses; arbitrary forces remain unsupported.

Physics uses metres. Three.js uses 100 scene units per physical metre via the stage, with no change to dice physical size. The rolling camera is (0,70.710678,70.710678) scene units, equivalently (0,0.707107,0.707107)m in unshifted render-world coordinates, looking at world floor origin at 45 degrees. For the reference viewports below the stage is translated Z=32.604734 scene units (0.326047m); it is not moved during an ordinary roll. Pad-top anchor is at 65% viewport height; earlier 78% coplanar placement is superseded. Projection always derives main floor bounds from the independent 45-degree camera, not the result camera.

Reference floor dimensions (floor-local metres, all at Y=0):

| Viewport CSS px | Near width | Far width | Depth | Z min / max |
|---|---:|---:|---:|---|
| 390×844 | 0.270683 | 0.653487 | 1.414214 | -1.326047 / 0.088166 |
| 600×900 | 0.390524 | 0.942809 | 1.414214 | -1.326047 / 0.088166 |
| 600×300 | 1.171573 | 2.828427 | 1.414214 | -1.326047 / 0.088166 |

These trapezoids are the perspective projection of the entire screen onto an invisible floor, not visible floating tables. Resizing recalculates them. Keeping real 16mm dice against a 25cm elevation implies a larger scene; perceived scale must be visually reviewed.

Result camera target is the actual settled pair's X/Z center with 0.016m margin around each center. FOV remains 45 degrees. Over the existing 700ms smoothstep transition, floor target and camera height blend and horizontal offset is derived from elevation, yielding actual 45→90-degree rotation and physical zoom toward the dice. Neither dice transforms nor stage scale changes to simulate zoom. Final height is calculated from actual separation/aspect/margins, not a predetermined position. Example only: settled local centers (-0.03,0.008,-0.10) and (0.06,0.008,-0.18)m produce final render-world camera (0.015,0.394942,0.186047)m at 390×844, (0.015,0.279883,0.186047)m at 600×900, or (0.015,0.179054,0.186047)m at 600×300, all 90 degrees. These are reproducible terminal geometry examples, not user/browser observations or predetermined outcomes. Existing pause/reset/disposal and exactly-once result lifecycle remains unchanged. Extreme separation/aspect ratios require manual framing review; this batch does not claim universal viewport/force guarantees.

External demo URL, backdrop blur, 600px configurable cap, safe areas and reversible page scroll lock remain. No new dependency or Master Plan change. Corrected design remains pending user visual approval.


### M03-B01 revised glass table / floating dice (supersedes elevated-pad design)

The new user instruction removes the launcher entirely: no pad geometry/collider/physical support remains; src/types/launcher.ts was removed and its coverage migrated to floatingDice.test.ts. Dice physical side length remains 0.016m. A shared internal FLOATING configuration sets center height 0.035m, vertical amplitude 0.002m, period 2.8s, tilt 0.10rad, yaw amplitude 0.15rad and index phase offset 1.9rad; centers X=±0.012m, Z=0.025m. Parameters are provisional internal constants. The two idle centers bob between Y=0.033 and 0.037m, with smooth independent rotations. Rounded bodies therefore clear the table while floating. No permanent forces or predetermined results are introduced. Physics ready bodies sleep above the table while the input/render owner displays floating poses; after release, actual mesh poses are passed to physics and all subsequent motion belongs to Rapier. Idle motion has no timer/listener of its own and is disposed with the demo. Cancellation interpolates toward the phase-zero floating poses over the existing 220ms return, then resumes animation; active gestures/rolls/results/inspection/closed states suppress idle writes.

Table top is a real flat triangle mesh at Y=0 with a low-opacity white glass material and subtle white edges. Its physical collider is a matching convex prism extending 0.020m below the top, with oriented perimeter walls. It is not a CSS trapezoid or a rectangular collider hidden behind decorative edges. Screen corners are inverted through the 45-degree perspective camera at (22.5%,31%), (77.5%,31%), (100%,100%), (0%,100%). The actual world-space footprint is slightly tapered; projection supplies the visible perspective. Bounds feed mesh, floor hull, walls, release validation and floor-result validity. Existing PHYSICS values remain unchanged. Floating mode retains the prior 0.60m containment wall height; ordinary default callers retain 0.20m. No pad can obstruct falling/recovery.

Reference terminal measurements (usable CSS viewport, no browser observation):

| Viewport | Near/far projected width | Far/near projected Y | Physical near/far width | Physical depth |
|---|---|---|---|---|
| 390×844 | 390 /214.5px | 261.64 /844px | 0.101742 /0.093920m | 0.254988m |
| 600×900 | 600 /330px | 279 /900px | 0.112758 /0.104089m | 0.195876m |
| 600×300 | 600 /330px | 93 /300px | 0.307462 /0.283823m | 0.178034m |

Floating anchor projects to (50%,80%) before bob/rotation. At 390×844 this is (195,675.2px), with the pair symmetrically offset. Local center coordinates remain ±0.012,0.035,0.025m; stage render translation is Z=0.101877m for this viewport. Stage scale is still exactly 100 scene units per metre, not altered for zoom. Initial camera is (0,0.265780,0.265780)m in unshifted render-world coordinates, 45-degree elevation /45-degree vertical FOV. At 600×900 it is (0,0.204166,0.204166)m; at 600×300 (0,0.185569,0.185569)m. Old 100-scene-unit minimum was reduced to 25, with the existing framing calculation determining these reference distances, so 16mm dice are more visible. Resizing remains responsive; camera is stationary over an ordinary drag/roll/settle.

Final camera fits actual settled centers plus one-die margins, rotates to 90 degrees and physically descends over 700ms. Final height is no more than 85% of the initial rolling height (and can be lower for close dice). For widely separated dice a fixed 45-degree FOV cannot always both descend and retain both dice. As a provisional visual safeguard, FOV widens only when needed and blends during the physical motion; this is secondary to real translation/rotation, never a substitute using CSS or dice scaling. Close-pair cases retain 45-degree FOV. This explicit design tradeoff requires Helper/user visual review. At 390×844, the documented example pair (-0.03,0.008,-0.10)/(0.06,0.008,-0.18)m has final camera (0.015,0.225913,-0.038123)m in render-world coordinates; this is illustrative geometry, not a fabricated roll.

Debug panel and status are fixed at the top, outside scene dimensions. Background remains the exact requested external URL in demo-only CSS. Glass blur, safe areas, configurable 600px desktop cap, reversible page scroll lock and bounded debug-panel scrolling are preserved. Prior rejected-layout measurements and passes are historical only. Corrected appearance remains unapproved.


### M03-B01 authorized swipe and slingshot departure from Master Plan

The user explicitly superseded Phase 04's original “Early finger release cancels the throw” rule for deliberate upward gestures. The authoritative Master Plan file is preserved unchanged. In this batch a deliberate upward release before the automatic boundary launches; an accidental/tiny gesture, tap, pointercancel, lost capture, resize/blur/visibility interruption, reset or disposal never intentionally launches. Slingshot pull-back is separately authorized in the current request. Historical early-release cancellation tests/documentation are superseded only for deliberate gestures; cancellation/return behavior remains for unqualified or interrupted input. This is an approved requirement change, not silent simplification.

Position calibration: nominal floating anchor is now 82% down the safe-area-adjusted scene, versus 80% previously (initial trial 83% was reduced to preserve pull room). Auto-release distance is max(40px, 15% scene height), versus 18% previously. From an anchor-center start this moves the nominal line from 62% to 67% down the viewport; actual line is relative to pointer-down position as before. The table's projected shape, glass styling, physical dice dimensions, floating height and top debug panel remain preserved.

Provisional pure gesture thresholds: first vertical displacement ≥12 CSS px and ≥35% of absolute horizontal displacement locks the mode, with matching world-Z sign. Upward locks swipe; downward locks charging. No mode switch during that gesture; reversal/retraction must return to that mode's qualifying direction or it cancels at release. Pointer-up launch requires ≥18px net vertical motion and ≥35ms from pointer down. Automatic swipe launch still occurs immediately on a qualifying crossing while pressed (including the same ≥35ms guard against synthetic/accidental tiny-time input). Samples use the existing recent 80ms velocity window with interpolation. Binding includes final pointer-up coordinates/time before deciding, checks layout identity, and preserves capture, non-owner/multitouch and duplicate guards. A held short upward swipe can launch with the existing bounded minimum force; hold time does not fabricate speed.

Slingshot charge = min(1, radial screen pull / maxPull), where maxPull=min(64px,max(24px,10% scene height)); net downward displacement must remain ≥18px at release. Opposite direction comes from negative world pull vector, including diagonals. Horizontal strength is 0.0007 + (0.0027−0.0007)×charge N·s before independent ±10% force/±6-degree direction variation. Upward impulse is 0.0005+0.0008×charge N·s. Release velocity does not enter slingshot force. Angular random components retain ±0.0000022 N·m·s. Final vectors use the existing overflow-safe, inward-rounded norm clamp and unchanged 0.003 linear /0.000004 angular limits, with strict physics validation unchanged. Force generation selects no faces/outcomes. Normal swipe direction/velocity impulse behavior is retained.

Visible pull follows pointer-world offset up to 0.008m radial displacement, further constrained along the pull ray to the actual table perimeter with a full bounding-sphere die margin. This leaves supported poses near the lower anchor rather than creating a launch-rejection error. Raw pointer distance still charges up to its CSS cap once visual displacement reaches a safety boundary. Shaking increases continuously with charge from existing 0.12/0.08/0.12rad axis amplitudes to 3× those amplitudes, with independent die phases and ≤0.0006m vertical modulation; rounded support clearance is enforced. Charging motion advances from the existing rendering loop even while the pointer is held stationary. There is no new timer, elastic band, launcher, control or listener. Release/cancel clears active shaking; all post-launch transforms belong to Rapier; reset/disposal/pointer interruption use existing cleanup/return paths.

No PHYSICS coefficient, impulse bound, dependency, background URL, public API, sound or vibration change. Launch rollback/recovery and physical result detection remain intact. Internal calibration remains provisional for mobile thumb review.


## M03-B02 — Accepted B01 closure and visual refinement

User confirmed all 13 final manual B01 checks PASS; combined with accepted 15-file/63-test automated evidence, B01 is verified/completed. No per-case browser timing or additional conditional recovery scenario is inferred. User now explicitly authorized Master Plan updates. Phase 04 alone was amended: normal swipe remains velocity/direction based; deliberate early upward pointer release launches; taps/accidental/system cancellation do not; backward pull locks distance-charged slingshot with opposite direction/diagonals, bounded shaking/pull/force, no bands/launcher/extra UI, independent physical outcomes and duplicate protection. Unrelated plan requirements remain intact. Prior notes saying the Master Plan was unchanged describe earlier batches and are superseded by this authorization.

Visual parameters, provisional pending user review:

- Lighting: hemisphere sky 0xf4f7ff /ground 0x8c939a at intensity 1.8; warm key 0xfff6ea at 2.4 (3,8,4), cool fill 0xe8f0ff at 1.0 (-5,3,-2), white rim at 0.7 (1,4,-6), in Three.js render-world units. Renderer ACES filmic tone mapping with exposure 1. DPR cap remains 2. No shadow-map lights, environment captures, postprocessing or external assets.
- Dice body: same procedural 16mm geometry and black pips, white physical material roughness .32, clearcoat .12 /clearcoat roughness .45. Pip roughness remains .7. Geometry, normals, face mapping, mass and all physics coefficients unchanged. Highlights are direct-light specular/clearcoat responses, not captured reflections of the external background.
- Table: exact approved perimeter/position retained, transparent physical material opacity .06, roughness .18, clearcoat .30 /clearcoat roughness .25, depthWrite false. Existing edge line stays subtle white, opacity .30, with restrained procedural cool vertex highlights. No opaque floor, transmission render target or replacement asset.
- Shadows: analytic radial soft contact approximations, two shared-geometry quads /two draw calls /four triangles, clipped in shader against the four actual table edges. At clearance h=max(0,centerY−.008)m: radius=min(.045,.011+.4h)m, opacity=.26/(1+24h), offset X=−.18h /Z=−.24h. Shadow plane Y=.00004m; dark neutral 0.07/0.09/0.12 tint with exponential radial falloff and edge fade. Elevation therefore broadens/fades and shifts shadows; no shadow maps, blur passes, canvas textures or per-frame allocations of GPU resources. The soft approximation does not reproduce exact rotating cube silhouettes or multiple-light occlusion; visual plausibility on glass needs review. Per-frame positions/size/intensity update from displayed dice poses across idle/gesture/physics/result. Shared geometry/materials removed/disposed idempotently with demo.
- Idle: mean X/Y/Z and ±.002m bob unchanged; period 2.8→3.6 seconds, X/Z tilt .10→.045rad, yaw .15→.06rad, independent phases retained. These changes apply only to idle motion; slingshot charge/shaking amplitudes and mechanics are unchanged.

Camera audit found the framing distance was recomputed against changing elevation, which changed the rolling-height reference during transition. With a settled frame configured, fitting now uses fixed 45-degree geometry so interpolation descends from a stable reference. Smoothstep was upgraded to quintic smootherstep (zero first/second derivatives at endpoints), retaining 700ms, physical descent/rotation and exactly-once completion/reset. A new far/near pair regression reproduced intermediate clipping (~1.0047 normalized Y) despite fitting endpoints. The existing secondary FOV safeguard now checks sixteen conservative die-bound corners throughout the transition and widens only as needed; endpoint padding is introduced gradually. This adds bounded CPU projection checks, no dice movement/scale or fixed rolling-camera change. Camera tests sample 140 steps per aspect/pair, verify both dice remain visible, monotonic descent and tiny endpoint motion. Actual browser perception of jerk/zoom and extreme resize cases remain pending.

Performance cost is bounded by two shadow draws, three unshadowed directional lights plus a hemisphere light, clearcoat shading, and sixteen camera-space corner checks only while the result camera updates. No new dependencies. Demo minified JS measured 4,908.67kB /Vite gzip 1,815.81kB (about +7.14kB raw/+1.99kB gzip vs B01), with existing >500kB warning. No GPU/frame-rate/browser-start measurements or approved budget-pass claims made. Final routine verify PASS: 16 files /67 tests. Appearance and light/shadow parameters remain provisional pending Helper/user visual review. No commit/publication/M03-B03.


### M03-B02 visibility correction and render-only rounding

User reported lighting/shadows were not noticeable. Inspected light/material configuration, transparency, shader uniform handling, placement, clipping, depth and draw order. Existing table opacity .06/depthWrite false, shadow depthWrite false/depthTest true, upward-facing surfaces and shadow Y=.00004m are retained. No confirmed missing-light, opacity-uniform overwrite or inverted-face defect found. Local Three.js source confirms ShaderMaterial uniforms are not overwritten by standard material opacity refresh.

Code-level causes: the old Gaussian concentrated its strongest opacity beneath the opaque resting die. At an 8mm side boundary, exp(-3.5*(.008/.011)^2)*.26 is about .041: only 4% shadow alpha remained visible outside the die. Its high-opacity core was hidden, and the idle-height peak was only about .158 over a detailed background. Hemisphere 1.8, fill 1.0 and rim .7 also reduced directional face contrast before white-material/ACES highlight compression. This is a code-level diagnosis supported by numerical profile evidence; the exact phone rendering path remains unverified.

Corrections: retain key intensity 2.4; reduce hemisphere to .55, fill to .25, rim to .35. Positions/colors/exposure/ACES remain unchanged. This restores face contrast rather than blindly adding brightness/gloss. Existing material roughness/clearcoat settings retained. No environment-map or captured-background reflections claimed.

Shadow now uses rounded-square signed distance (2mm corners) and a height-adaptive smooth penumbra. Clearance h=max(0,centerY-.008)m: core half-width=.008+min(.004,.05h), softness=min(.030,.003+.45h), quad radius=min(.045,1.12*(core+softness)). Peak alpha .26, fade .26/(1+24h) and offset (-.18h,-.24h) unchanged. Contact side-edge alpha is now .13, with >.05 at 1mm outside; outer quad fades to zero and clips to actual table edges. This exposes the contact penumbra rather than increasing the opacity cap. Two quads/four triangles, same depth settings and disposal, no shadow maps/offscreen passes/textures. Soft approximation does not reproduce exact rotating cube silhouettes.

D6_VISUAL_RADIUS is now .002m (previous .0015m). D6_RADIUS remains .0015m for Rapier and conservative drag support. Both retain 16mm external size, four rounding segments, black pips and face orientation. Flat-face half-width .006m leaves .001m clearance beyond pip extent .005m. Tests show all visual vertices inside the unchanged collider. Conservative collider/visual gap can reach about .207mm at edges and .366mm at corners; flat face contact still aligns at 8mm half-size. No collision geometry, mass/inertia or physics coefficient changed. Exact collider-radius matching would require separate approval/review; it was not necessary for this conservative visual change.

The attempted extra localhost Vite server was refused by the existing-project lock (existing user server registered on 3010). No extra server launched or existing process stopped. Headless Chrome exited 134 without a screenshot. No GPU comparison succeeded, so visual visibility/shader compilation remains pending. Routine tests and production bundling are terminal evidence only. No dependencies/assets, commit/publication or M03-B03.


### M03-B02 temporary demo corner-radius experiment

The top debug panel now owns a horizontal Corner Radius input (0.5-4.0mm in 0.1mm steps, selected value displayed, 2.0mm default/reset). It is temporary demo tooling in demo/cornerRadiusControl.ts, not a library setting/API or a new persistent configuration. Both die body meshes receive one shared new RoundedBoxGeometry with 16mm external dimensions and unchanged tessellation, materials, transforms, pip meshes/patterns and face groups. Camera, table, positions, gestures and physics are unchanged. No dependencies added.

Idle-only policy uses live session/gesture/return/simulation/closed/disposed state. Both disabled controls and callback guards prevent edits during active input, charging, cancellation return, physics/settling and transitions (also results/errors until idle). Panel pointer/click propagation is stopped, and its horizontal slider uses native range behavior outside the scene gesture hit area. No global gesture listener was added. Reset selects 2.0mm; ordinary roll reset does not overwrite the selected experimental value.

Ownership: original shared 2.0mm body geometry stays cached under the existing D6 resource owner for reset reuse. At most one additional custom body geometry is live, shared by both dice. Every superseded custom geometry is disposed once after swapping; reset disposes it and restores original. Controller disposal removes listeners, restores original to both meshes and disposes any custom geometry. The D6 owner then disposes original once during normal demo cleanup. No render-resource replacement method or corner-radius option was added to the library factory.

Physical radius stays 1.5mm across the range. With equal external size, radius <1.5mm extends the visual into the collider's rounded-away region; radius >1.5mm cuts the visual inside the collider. Maximum theoretical radial difference is abs(r-1.5)*(sqrt(2)-1)mm at an edge or abs(r-1.5)*(sqrt(3)-1)mm at a corner. At 0.5mm: visual protrusion up to 0.414mm edge /0.732mm corner, which can appear to intersect contacts during rotation. At 1.5mm: matching nominal rounding. At 2.0mm: conservative gap up to 0.207mm edge /0.366mm corner. At 4.0mm: gap up to 1.036mm edge /1.830mm corner. Axis-aligned 16mm flat-face contacts remain aligned. Physics/results still use the actual unchanged collider and are not recalibrated or approved for a new final radius. Shadow contact profile remains an approximation, unchanged by this body-only experiment.

Pips remain at existing positions/orientations. Their maximum face extent is 5mm, so all pips fit entirely on the flat region through radius 3.0mm (flat half-width=8-r mm). Above 3.0mm, outer pip arcs extend over curved body portions. At 4.0mm the additional body-to-pip separation can reach about 0.127mm, plus existing 0.010mm offset; floating pip tips are a known visual limitation, flagged beside the slider. No patterns were silently moved, shrunk or removed. This experiment is for choosing appearance; changing physical rounding or reprojecting pips would require separate authorization/review.


### M03-B02 approved 2.5mm default and aligned physical rounding

The user explicitly approved a final default radius of 2.5mm and authorized matching the physical collider. D6_RADIUS=.0025m; D6_VISUAL_RADIUS references D6_RADIUS so defaults stay aligned. Rapier roundCuboid core half-extents are now .008-.0025=.0055m, plus .0025m border radius, preserving .016m external dimensions. Mass remains .005kg. Gravity, friction, restitution, damping, timestep, CCD and impulse limits remain unchanged. Pips, face mapping, table, floating positions, gestures and camera are preserved. Flat-face half-width .0055m leaves .0005m clearance beyond maximum pip extent .005m.

Temporary demo slider remains 0.5-4.0mm in 0.1mm steps, but its initial label/value, cached default and reset are now 2.5mm. Helper already derives runtime default from D6_VISUAL_RADIUS. Slider experimentation still changes visuals only; its note now correctly says collider stays 2.5mm. At the approved default there is no nominal visual/collider rounding mismatch. Below 2.5mm the visual protrudes beyond the rounded collider; above 2.5mm the visual lies inside. At 0.5mm maximum edge/corner protrusion is about .828/1.464mm; at 4mm maximum gap is about .621/1.098mm. Above 3mm the previously documented outer-pip floating limitation remains; it does not apply at the approved 2.5mm default. Earlier mismatch descriptions against a 1.5mm collider are historical and superseded.

Physical regression risk: changing shape changes contact normals, edge/corner support and naturally computed mass distribution/inertia despite equal external size/mass and fixed coefficients. Tumbling, sleeping, collision response and outcome distribution can therefore differ from the prior 1.5mm collider. Routine physics, containment, selective recovery and result tests pass, but this is not a statistical fairness or device-level guarantee. Manual ordinary/diagonal/slingshot/contact/recovery review and later authorized fairness testing remain appropriate. No coefficient tuning was applied to compensate or force outcomes.

Known issue: table shadows remain insufficiently visible. Status DEFERRED, explicitly accepted by the user for now. Do not mark shadow visibility fixed or visually verified; no further shadow changes were made in this task. Radius approval does not silently accept all outstanding B02 visuals or close Helper review. No commit/publication/next batch.


## M03-B03 - Interaction continuity

User authorized combined B03/B04/B05 implementation. Approved 2.5mm visual/collider rounding, 16mm external size, 5g mass, table, 82% floating anchor, camera and launch thresholds/limits are preserved. B02 stays pending final manual physics review; weak table shadows remain explicitly user-accepted DEFERRED and were not changed.

The first direct drag quaternion could jump from idle orientation to wobble. createGestureMotion now captures exact displayed position/quaternion and follows existing constrained drag targets with exponential position/rotation time constants 35/50ms (dt capped .1s). No new gesture modes or thresholds. A monotonic visual clock is separated from pointer-event velocity samples, avoiding phase resets from interleaved frame/event times. Release immediately disposes visual following and passes the currently displayed pose into the same transactional physics launch, so even a fast release before the next frame has no visual teleport; it can release before reaching the visual target by the small follower lag. Cancellation retains 220ms but uses quintic smootherstep, returns to floating phase zero and resumes idle without a pose jump. There is no post-release interpolation overriding Rapier.

## M03-B04 - Procedural collision feedback

Physics adds a freed-with-world EventQueue and active collision/contact-force event flags, without coefficient, mass, shape or integration changes. Fresh contacts are retained for up to three following fixed steps to pair their force events; approximate impact impulse is totalForceMagnitude times fixed dt. A pre-step body speed gate .03m/s and minimum .00008 N*s suppress tiny contacts. One feedback record per fresh contact is consumed, with at most 16 queued pair records and strongest queued force retained; drain/reset clear stale records. Both known die colliders => dice timbre; a fixed floor/wall => table timbre. Preserved dice still classify as dice. Real Rapier tests detect both kinds and no late resting chatter. Instrumentation is internal, not the final public API.

Web Audio is lazy and created/resumed synchronously from gesture start or explicit sound enable/debug roll. Unsupported constructors, suspended/rejected resume, synthesis and close errors are caught; feedback consumption is additionally isolated from session failure. No external audio, paid service or dependency. Sound defaults on, master volume .45; vibration independently defaults off. Dedicated demo preference controls (sound, vibration, volume) do not alter scene dimensions. The page scroll lock permits their bounded native controls while keeping the page fixed.

Synthesis: one reusable 80ms mono procedural white-noise buffer, bandpass Q .7 at 3200Hz (dice) or 1800Hz (table), plus triangle 1500->620Hz over 45ms (dice) or sine 520->140Hz over 75ms (table). Initial pitch varies +/-6%. Gain starts at .015+.20*sqrt(min(1,impulse/.003)), exponentially decaying to .0001; master gain clamps 0-1. Global 35ms audio cooldown and maximum four voice groups bound overlap. Mute, reset, Continue, Stop and disposal stop active nodes; completed sources disconnect and context closes on disposal. Parameters are provisional for audible calibration, not recorded as realistic sound already approved.

Vibration: opt-in navigator.vibrate feature detection, four charging distance levels with 7-13ms pulses, meaningful impacts >=.0005 N*s with 8-20ms pulses; >=100ms spacing. Cancellation, disable and disposal issue zero-duration cancellation. There is no unsupported-platform workaround or forced haptic capability. MDN compatibility data currently marks Safari/iOS vibration unsupported; a checked control cannot guarantee hardware output. Web Audio activation and actual Safari/iPhone playback still require device review. References: [Web Audio autoplay guidance](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay), [vibration activation/API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate), [MDN compatibility data](https://github.com/mdn/browser-compat-data/blob/main/api/Navigator.json).

## M03-B05 - Result presentation

Result session authority and orientation detection are unchanged. Demo presentation starts only after both actual valid results and existing 700ms camera completion; total counts for 450ms, individual faces remain shown, and Continue remains consumed once. Presenter ignores duplicate IDs, makes one final screen-reader announcement, focuses Continue and honors reduced motion by showing the final total immediately. Continue restores focus to Open dice. Visual card is translucent/compact with a 44px minimum Continue target; original starting-position anchor is retained when it fits and clamped within short viewports. New rolls remain blocked by the existing session phase. No persistent storage added.

## Approved future M04 requirement - last successful individual faces

Master Plan Phase09 now records per-instance memory and appropriately scoped local persistence of the last successfully completed individual face values across reopen, page refresh and browser restart. Failed/cancelled rolls cannot overwrite them; stored values may initialize the reopening display but must never influence or manipulate future roll outcomes. Unavailable storage must fail gracefully. Storage schema/version validation, instance/integration namespace/key ownership and public configuration signatures remain M04 decisions, not finalized here. No localStorage, IndexedDB or other persistence implementation was added in M03.

Performance: one small exponential pose follower per pair while dragging/charging; contact event extraction per fixed step; bounded event buffer/contact map and audio voices, one ~80ms noise buffer (about 15KB at 48kHz Float32), no new render passes or assets. Result animation reuses the existing frame loop, no interval/timer. Actual browser CPU/audio quality/latency/FPS and mobile power are unmeasured. Final full suite 19 files /80 tests PASS. Demo JS 4,915.89kB /Vite gzip 1,818.41kB, CSS 3.74kB, HTML 2.41kB; existing >500kB warning remains. Public library still exports the foundation marker, so these modules do not constitute the completed M04 API/runtime package. No commits/remotes/publication/M04 implementation.


## Natural duration target - approved isolated calibration, no production activation

User requested a temporary 3-8s target slider (.5s step, provisional default/reset 5s), measured launch to valid physical settlement, excluding camera/results. Initial unchanged-physics 12-sample diagnostic gave .6583-1.0667 simulated seconds. User explicitly approved isolated per-roll friction/restitution/damping experiments after this finding, requiring representative swipe/slingshot samples and a recommendation before permanently changing defaults.

Implemented a demo-only target/measurement control, never a forced roll timer. Selection is snapshotted only after a successful launch; guard/disabled states prohibit edits during gesture/charge/return/physics/settling/transition/results/errors. Actual measurement ends immediately at validated settlement, even before/after target; simulation and wall elapsed times are distinct (pauses/stalls can diverge). Camera/result animation cannot lengthen the report. It does not apply any coefficient profile, and both control/help/report state this explicitly.

Focused experiments are isolated temporary Vite builds with only four PHYSICS constants replaced; production module/defaults are checked unchanged. No public physics configuration was added. Final detailed comparison has 72 paired cases/profile (two modes x three strengths x three directions x four seeds), plus 12-case screening and two 72-case refinements. All results/coefficients/reliability/recovery/containment/fairness caveats and exact reproduction commands are in docs/roll-duration-investigation.md; raw JSON retained.

Key results: production median .775s, range .642-1.783s, 3/72 rolls recovered. Target-3 (.01 friction/.85 restitution/.015 linear damping/.02 angular damping) median 3.208s, range 2.117-4.058, 0 recovery. Refined-5 (.005/.905/.01/.015) median 4.892s, range 3.333-6.550, 0 recovery. Target-8 (.003/.94/.005/.01) median 7.217s, range 4.433-9.600, 0 recovery; increasing restitution to .95 produced a worse 11.392s tail and no median improvement. All detailed samples reached valid settlement without observed escape or severe floor penetration; no arbitrary-condition or browser guarantee.

Recommendation is to retain production defaults pending Helper review. The 3s and refined-5s profiles are candidates for explicit opt-in manual review, not approved production defaults; 8s is not a reliable duration control. Much lower friction/higher restitution may conflict with approved natural glass feel. Do not interpolate half-second targets without calibration. No fixed stop, restart of settled dice, hidden impulse, time-dependent correction or delayed result was introduced. Geometry, 5g mass, gravity, impulse bounds, fixed timestep, stability/recovery and actual orientation results remain unchanged.

Face counts are paired small-sample diagnostics, not independent uniform rolls or fairness proof. Most paired faces changed across profiles (details in report), so each profile is fairness-sensitive despite genuine physical outcomes. Extended tests remain future authorized work.

Future M04 public option recorded in Master Plan Phase09 as a best-effort natural-duration target with review-required calibration profiles and no forced deadlines. API signature, final range/default/tolerance and policy are pending M04/Helper decisions. This does not implement M04, storage or persistence. B02-B05 records preserved; shadow visibility remains deferred by user acceptance.


## Approved demo-only activation: 3s and refined 5s experiments

User now explicitly authorized manual demo evaluation, superseding prior notes that no profiles were activated. Production PHYSICS constants remain friction .5, restitution .3, linear damping .1, angular damping .15; startup/reload always selects Production. Two allowed internal demo profiles: experimental-3 = .01/.85/.015/.02 and experimental-5 (refined) = .005/.905/.01/.015 in that coefficient order. No experimental-8 option exists in the selector, type or runtime allowlist; unknown IDs return an explicit error. Historical 8s data/scripts remain diagnostic records, not enabled live configurations.

The internal physics factory accepts a deliberately named experimentalDemoProfile opt-in used only by demo/tests, not exported by the public entry point or made a permanent public API. Values are snapshotted/frozen per world. New worlds apply their profile equally to both dice and all floor/wall materials and preserve 2.5mm collider shape, 16mm dimensions, 5g mass, gravity, CCD, fixed stepping, original impulse clamps, sleeping/settling/recovery logic and actual face detection. The source baseline constants are never mutated. Future public packaging must not expose demo experiments as normal production defaults without separate approval.

Debug selection is guarded idle-only and locks gestures, rolling/reset/inspection/radius/duration controls while preparation is pending. A fresh idle world is prepared with the latest table footprint; the old world is retired only after preparation succeeds. Preparation failures retain the prior world/label. If a prepared world resolves after disposal it is freed. No coefficient changes happen during a launch or selective recovery; selected demo profile remains until explicitly changed or page reload. The 3-8s duration slider remains independent advisory metadata, not an interpolation table or an 8s-profile switch. Duration output snapshots the applied profile label and measures actual valid settlement before camera/results in simulated and elapsed seconds.

The two profiles are EXPERIMENTAL and timings remain variable. Prior data ranges (3s 2.117-4.058s; refined5s 3.333-6.550s) are small calibration evidence, not runtime guarantees or fairness certification. Manual realism, contact behavior, containment, recovery, sounds, camera and lifecycle review is pending. Weak shadows stay user-accepted deferred; B02 final manual physics review remains open. No production promotion, commit/publication or M04 implementation.


## M03-B06 final integrated acceptance - 2026-11-27

User reported 11/11 consolidated manual checks PASS. This is user-confirmed evidence for final B02-B05 integration; Worker did not perform those browser checks and no device/browser versions or per-case logs were provided. Do not infer all rare conditional recovery/exhaustion paths, all browsers or numerical performance passed. In conjunction with the current full routine suite, mark B02/B03/B04/B05 verified within their reviewed scope. The user-accepted insufficient table-shadow visibility remains DEFERRED, not resolved.

M03 Definition of Done review: approved classic 16mm/5g dice with matched 2.5mm rounding; approved glass overlay; complete authorized swipe/early-release/slingshot behavior; bounded real physics and selective recovery; fixed rolling camera and 700ms physical result transition; actual result/count/Continue and exactly-once delivery; procedural sound and supported optional vibration; user manual visual/interaction verification. All eight are satisfied within accepted scope, with shadow deferral and platform limitations explicitly retained. Helper final milestone/checkpoint review remains pending.

Production remains friction .5/restitution .3/linear damping .1/angular damping .15; experimental-3 and experimental refined-5 are opt-in demo configurations only. Duration is natural/best-effort, not a forced deadline; advisory target does not interpolate coefficients. The 8s candidate remains excluded. Production and both experimental cohorts require separately analyzed comprehensive fairness work before experiments can be considered for production. Do not promote them based on the 11 manual passes or small calibration sample.

Focused audit reviewed input capture/interruptions and ownership transfer, fixed-step containment/reset/recovery, async world replacement/disposal, Web Audio voice/node/context cleanup and failure isolation, result-ID/Continue/duplicate guards, resource sharing/replacement disposal, renderer/listener/page-lock cleanup. Current targeted tests cover these paths and pass. No new confirmed defect found in this audit; this is not a browser heap/GPU leak proof or full multi-instance API verification.

Current verification: 21 files /88 tests plus lint/typecheck/build/smoke PASS; demo build PASS with existing large-chunk warning. No dependency/source/physics changes made for B06. Checkpoint intended to capture current M03 implementation, requirements amendments, tests and diagnostics from main@851d8e6. docs/M03-checkpoint.md contains manual staging/review commands and suggested message; nothing staged/committed. M04 is ready for later authorized handoff, not started. Prior notes describing unverified batch status are historical and superseded only by this accepted final revision.


## M03 audio refinement

The previous synth combined a bright 1,500 Hz triangle tone on dice impacts, noise centered at 3,200 Hz for dice and 1,800 Hz for glass, and an envelope that jumped to its peak at onset. The revised synth uses a sine tone with attenuated procedural noise. Dice use a shorter 52 ms tick that sweeps from 760 to 530 Hz with noise low-pass filtered at 1,550 Hz. Glass and boundary impacts use a 78 ms tap that sweeps from 440 to 330 Hz with a 1,150 Hz noise cutoff. The attack ramps from silence over 3 ms for dice and 5 ms for glass. Pitch variation is ±4%.

Peak envelope gain grows with the square root of impact strength and caps at 0.09 per voice, down from 0.215. Sound retains its independent volume control, 35 ms spacing and four-voice cap. The temporary dice and glass preview buttons play the same synth at a fixed representative impulse of 0.0015 N·s and respect mute and volume. Audio randomness has its own sequence so preview use and synthesis do not consume the random stream used by throws or recovery.

The vibration checkbox uses native `navigator.vibrate` availability. On browsers without the method, the checkbox is disabled and an availability note is shown. A callable API can still decline a pulse or produce no tactile output. Support detection never sends a probe pulse. The browser implementation is the only haptic path. [WebKit removal record](https://bugs.webkit.org/show_bug.cgi?id=171766) and [Safari 26 support request](https://bugs.webkit.org/show_bug.cgi?id=288846).


## M03 final audio acceptance and closure

The user manually confirmed smoother collision sound and approved proceeding. Record this qualitative listening acceptance exactly at that scope. Preserve individual preview, volume, cleanup, browser/device and physical vibration checks at their existing evidence status unless explicitly confirmed.

iOS Safari's lack of standard vibration support is accepted as a browser limitation. The capability guard and disabled-control behavior have automated evidence. Physical vibration on supported devices remains outstanding. The current implementation uses the standard API and graceful failure handling.

M03 is closed with the existing accepted exceptions. Weak table shadows remain deferred, the bundle warning remains recorded, and the experimental 3-second and refined 5-second profiles require comprehensive fairness verification before any production promotion. Production defaults remain in place. Node 24 execution, broader browser/device/CDN/offline coverage, numerical performance and browser memory testing retain their prior pending statuses.

Final verification passed 92 tests across 21 files with lint, strict type checking, production/declaration build and smoke. The existing main checkpoint is 9ab7f93. The final audio changes and closure records are ready for the manually executed checkpoint documented in docs/M03-checkpoint.md. M04 is ready for its separately authorized implementation batch.


## M04-B01 — proposed public API and runtime ownership

M03 acceptance/checkpoint `2317d52` is confirmed. Extracted reusable orchestration to src/core/browserRuntime.ts, with layout, result presentation and launch rollback under src. Demo compatibility re-exports preserve existing internal regression imports. The package entry exports FreeDice and typed options/settings/states/events/results; the old foundation marker remains deprecated for compatibility. Exact B01 signatures and default/range contracts are documented in docs/public-api.md for Helper review. No dependency changes or public package-name decision.

Constructor/import performs no DOM or renderer work. initialize/open are asynchronous and coalesced; initialization produces a closed overlay and ready event, open enters ready. Active gestures/roll/recovery/camera settlement reject close/reset/config changes; Continue closes the result. All approved public events are typed and synchronously ordered after state commitment. Result delivery is guarded by settled ID and last delivered ID, with bounded bookkeeping. Session ID counters/prefixes are per instance; crypto UUIDs are used where available. Listener failures are isolated and reported to error subscribers, without changing physical outcomes. See public API guide for rejection/exception and recovery semantics.

Each instance owns Shadow DOM, embedded scoped styles, renderer, physics world/event queue, meshes/materials, input, feedback, presentation and cleanup. A reference-counted per-document page lock is shared infrastructure, not gameplay state; it restores host styles/scroll only after the last overlay closes. Shared Rapier WASM initialization remains permitted while all worlds and results are separate. Pending initialization is abortable, partial resources unwind immediately and any late world is freed. Destroy from public callbacks stops stale frame work; pointer binding checks disposal after dragStart to prevent acquiring capture after destruction.

Production startup always uses existing PHYSICS. An internal, non-root-exported capability seam allows demo controls to inspect/pause/preview/measure and replace an idle world; it is not a stable public API. Experimental coefficients cannot be supplied to public constructor/config. Demo background, controls and experimental selection remain outside library imports. Approved mass, geometry, coefficients, impulse safeguards, gesture thresholds, camera timings and procedural synth were preserved. Sound defaults on; vibration retains the existing opt-in false default during extraction (Phase 10's eventual ON-where-supported default remains a Helper decision for later customization rather than silently enabling new tactile behavior). No storage/persistence or natural-duration API is implemented; both remain approved later-M04 requirements.

Verification: npm run verify passed 105 tests /23 files plus lint/types/build/declarations/smoke; separate demo build passed with the existing size warning. Full library artifact is now the runtime, not the marker proxy: Vite reported 5,075.42 kB raw /1,835.31 kB gzip. Demo JS 4,929.73 kB /1,823.64 kB gzip. These are terminal artifact measurements, not browser initialization/FPS or formal budget enforcement. No new browser/manual checks were claimed. Deferred shadows, accepted iOS vibration limit/pending supported-device physical vibration, fairness restrictions, bundle warning and broader compatibility/performance work remain unchanged. M04-B01 is implemented pending Helper/manual review; no commit/publication/next batch.


## M04-B02 — persistence implementation and material design hold

Helper accepted B01; user reported 8/8 manual PASS. Accept that scope without inventing a device matrix or individual conditional cases. B01 working changes were preserved; main remains checkpoint 2317d52, no commit created.

Persistence is opt-in via false (default) or {key, storage?}. Require explicit trimmed stable key (1–160 characters), stored under freedice:v1:<key>. Default provider accesses host-origin localStorage lazily; injected synchronous getItem/setItem adapters are supported with proper receiver binding. Immutable version-1 records contain roll ID, two integer D6 values and matching total; reject malformed/oversized/version-mismatched data without removing it. Read/denial/quota failures emit nonfatal persistenceError; no silent server or session-storage fallback. Keys are developer-owned account/game/instance scopes, not authentication. Same key intentionally shares a record, distinct scopes isolate it. Changing key/adapter or disabling persistence clears the prior scoped display cache, while unrelated settings preserve it.

Only exactly-once successful matching result delivery after the camera transition writes. Cancel/fail/incomplete/settle-only paths do not overwrite records. Memory remembers successful faces even with storage disabled. A restored cache updates lastResult and idle upper faces without emitting a new result. Before active input/debug launch, replace stored face rotation with the existing independent idle orientation; geometry, mass, gravity, coefficients, limits and physical result detection stay unchanged. Cancellation returns to saved display faces. This deliberate display-to-input orientation change requires manual visual review; persistent data never seeds, forces or selects a future outcome. Saved data is untrusted and must never be treated as multiplayer authority.

Broader customization bounds and the new multiplayer extension need explicit review. docs/M04-B02-design-review.md proposes authority epochs, serializable transform/camera timelines, bounded buffered read-only spectator playback, controller-aspect letterboxing, separate spectatorResult notifications, failure handling, bandwidth/latency/trust caveats and a local four-instance harness. It also proposes supported physical/customization ranges and records final README requirements. The user requested the complete proposal and instructed that those portions remain unimplemented until reviewed. No multiplayer protocol, mode, playback, networking or customization-range refactor was implemented. Master Plan unchanged; the new approved extension is recorded separately pending its contract decision.

Persistence verification passes within terminal scope: 114 tests /24 files plus lint/types/build/declarations/smoke; demo build PASS (JS 4,932.71 kB /Vite gzip 1,824.60 kB). Actual localStorage policy, reload/browser restart and appearance need user checks. Preserve weak shadows, accepted iOS limitation/pending supported-device vibration, bundle warning, Node24/browser/CDN/offline/performance/fairness work and non-production 3s/refined5s restrictions. No dependencies, commit, push, publication or B03.


## M04-B02 approved implementation — 2026-11-27

The user/Helper approved the complete proposal with cross-field validation, retained default individual-result visibility and opt-in vibration, provisional replication values, measured bandwidth and bounded memory. The previous hold is superseded. Original Master Plan remains unchanged; approval/extension is recorded in docs/M04-B02-design-review.md. README final requirements are retained there (npm/CDN/local install, full API/examples/persistence/multiplayer/developer authorization, offline standalone, build/distribution/license/browser limitations); unpublished delivery is not claimed.

Configuration: exact two-D6 scope, 12–20mm uniformly scaled visual bodies/pips and matched rounded colliders (radius2.5/16 of edge), unchanged16mm/2.5mm/5g defaults. Colours are validated hexadecimal, glass/edge/blur/DPR/viewport, result/count/Continue and camera timing settings are typed and range-checked. Rolling/result angles remain supported45/90; default transition700ms. Partial physics settings merge immutably: g1–20, mass1–20g, friction0–1, restitution0–.8, damping0–2. Cross-field launch energy <=.35m, minimum friction.02 when restitution>.6, and nonzero linear/angular damping with zero friction reject unsafe combinations. Existing absolute impulses, CCD, fixed stepping and result validity remain. Replacements allocate/setup a separate world before visual/config commitment and free old world only after success. Non-default physics/size requires independent realism/fairness validation; ranges are not a guarantee of every host viewport/contact scenario. Experimental duration profiles and unsupported fallback options are excluded from production API.

Replication: standalone has no network requirement; controller requires explicit authority; spectator is render-only/no Rapier or local input. Public additions: setAuthority(authority,mode?), receive(unknown), getPlaybackSnapshot(), activateAudio(), authority getter, replication/spectatorResult/playbackError events. Session/controller IDs and increasing epochs come from the host's trusted authorization channel. Changed controller/role or regrant after clear requires a higher epoch within the session; old packets cannot authorize a change. Current/last-session high water is bounded; distinct games require unique IDs and hosts must not recycle old epochs. Mode swaps invalidate pending results and asynchronous world creation by generation, disposing late resources. Initial initialization must finish before a mid-init authority change; failed handoffs can explicitly retry from error.

Frames include interaction identity before launch, actual physical roll ID after launch, metre poses/quaternions, canonical table/stage/camera/aspect, safe visual settings, count timing and bounded impacts. Spectator letterboxing preserves controller framing; no independent physical simulation/outcome inference. Linear/slerp interpolation uses a100ms default buffer (50–500), up-to30Hz poses plus lifecycle/keyframes. Limits:32KiB packets,120 frames,32 out-of-order packets,500ms reorder wait,2s accepted-packet timeout. Data/authority/state transitions validate before playback commitment; out-of-order content is staged until predecessors resolve. Overflow/gap/timeout holds/stops pending delivery until a fresh keyframe; high water and exactly-once ordinal survive interruptions. Healthy contiguous keyframes preserve the interpolation clock instead of resetting it every second. Explicit keyframe snapshots broadcast as well as return to avoid sequence holes and omit historical impacts. Late-join results are observations, not local authority, and missing outcomes are never fabricated. Spectator results do not write persistence or replace local lastResult. Local lifecycle open/close follows mirrored visibility.

The demo provides one controller/three spectators, bounded simulated latency/jitter/loss/duplication, interruption, fresh snapshot, late join and epoch handoff; queue capped256 with one RAF/one interval disposed on exit. Each cell uses demo-only contained viewport styling. Main demo has persistence enable/key/apply controls. Sound is muted in the multiplayer harness to avoid four-device echo; audible remote feedback requires explicit host user-activation testing. External background stays demo-only at the original URL; no new dependency or external asset.

Measured Node25.2.1 terminal trace (one real Rapier roll,390x844,120Hz/30Hz JSON plus1Hz keyframes):98 packets over3.133s, bytes min1228/max1542/mean1458.32,142915 total,45611.17bytes/s per receiver /136833.51bytes/s for3 direct receivers. This exceeds the early estimated18–36KiB/s due to self-contained frame metadata; raw JSON measurement is authoritative, not a network guarantee. No compression/framing/encryption/relay/cold-start/FPS/mobile bandwidth measurement. Network latency is transport + buffer + render scheduling; this implementation does not synchronize clocks across devices. Client packets/results/storage remain forgeable; authentication, authorization, turns, encryption/rate limits and anti-cheat are host responsibilities.

Final verify PASS137 tests /27 files; main+multiplayer demo build PASS with existing warning; diff check PASS. Build output now explicitly excluded from ESLint as already excluded from Git, preserving verify after build:demo; measurement TypeScript is strictly checked. No M04-B03, dependency changes, commit, push or publication. All accepted deferrals, compatibility/performance and comprehensive fairness work remain outstanding; B02 pending manual/Helper review.


## M04-B02 slingshot regression — responsive envelope and recovery

User's refined evidence: Mac/iPhone harness fails during backward pull with "Release pose outside supported bounds"; standalone and other functionality were reported satisfactory. Browser reproduction produced the same rejected-launch message; deterministic runtime tests reproduced it in both modes at the harness's294.5x341.5 container. This was not an infinite JS loop: the launch guard rejected the pose and the demonstration lacked a reset path through Open all.

At that viewport, near-edge clearance from initial z=.025m was .0106014388m, below the unchanged sqrt(3)*.016/2=.0138564065m launch sphere. The existing bisection clips toward a presumed valid start, so it cannot fix an already invalid starting inset. Keep the safety validator strict. Responsive playingLayout now reserves the same sphere +1µm inward numerical headroom and the unchanged8mm maximum backward displacement (including diagonal extremes), using bounded distance fitting only when required. The 1µm is extra inward framing clearance, never a validator tolerance. Camera remains45°, fixed between layout changes, and preserves current elevation if a result-view resize occurs. The normalized trapezoid/82% floating anchor stay unchanged; short cells zoom out to create the physical floor clearance, with floor mesh/colliders and camera using the same fit. Refit on die-size changes, keep world replacement rollback, and map initial pointers only after layout synchronization. Typical portrait framing that already fits is unchanged. No physics coefficients, geometry/mass, randomness, impulse caps, release thresholds or outcomes are altered/selected; responsive floor extents can affect collision locations, so no new fairness certification is claimed.

Harness Open all / recover explicitly resets error instances before opening and requesting a fresh snapshot; it never automatically launches or invents a result. Public open/error lifecycle semantics remain unchanged. Four players is solely demo code: the library emits one stream and the integrator selects any spectator count/fan-out, subject to hardware/network budgets. Two supported D6 dice do not imply a player count. Automated counts0/1/3/8/16 and real-runtime five-spectator slingshot validate this separation, not unlimited device capacity.

Final automated verify PASS152 tests /28 files; both demo entries and diff check PASS. Browser reproduction was before the fix; final browser reload failed because localhost stopped responding, so corrected visuals/device behavior remain manual. Preserve all previous accepted deferrals, compatibility/performance/fairness work and experimental3s/refined5s restrictions. No new dependencies, B03, commit or publication.


## M04-B02 spectator animation ordering correction

Confirmed receiver defect under lossless jitter, not physics/outcome selection: refresh keyframes bypassed normal ordering when an earlier sequence was outstanding OR pending successors already existed, clearing legitimate queued rolling/camera frames and resetting the anchor. That created artificial loss and allowed a later terminal snapshot to seek past the animation. Tests reproduced shortened camera playback (433ms for a700ms authoritative phase). Startup frame rejection before the first keyframe could likewise create a lossless gap.

For established, uninterrupted playback, treat keyframes as ordered stream records: stage within the existing32-packet window, check follows before commit, drain contiguous successors, and retain clock/history. Only an initial baseline or an already diagnosed interruption may replace the timeline from a snapshot. Initial ordinary frames may stage boundedly before the baseline; return need-keyframe unchanged, then validate/drain compatible successors when it arrives. Actual interruption still drops obsolete pending history and permits current-state/terminal recovery; no fabricated lost motion/results. Healthy terminal refreshes cannot bypass preceding rolling/settling stages. No API/protocol field, default delay, authoritative values, physics coefficient, RNG or gesture changes.

Focused normal-network regression runs cover three spectators, nine rolls over three controller epochs (including Player4), and camera rotation/duration before result. The tolerance derives from existing30Hz source/60Hz render sampling, not an added delay. Full verify156 tests /29 files PASS. Initial-join, timeout/gap recovery, duplicate/stale and exactly-once tests remain passing. M04 closure is suspended until Helper/manual regression approval. No browser automation, dependency changes, M05, commit or publication in this correction; preserve prior known issues and fairness restrictions.


## M04 regression acceptance — resume closure review

The user confirms the multiplayer animation regression fixed,156 automated tests PASS and all6 latest manual regression checks PASS. Accept this evidence at its stated aggregate scope, without inventing individual manual outcomes or device/timing data. Lift the regression-specific M04 closure suspension. Preserve the healthy ordered-keyframe fix, explicit late-join/interruption behavior, authoritative results, production defaults and experimental-profile restrictions unchanged.

Closure review resumes, not an automatic waiver of remaining scope. The seven Master Plan M04 Definition of Done items have implementation/automated evidence, but the tracked B03 remains pending without a supplied scope/instruction and the recorded natural-duration public API option remains unimplemented. Helper must disposition these before final milestone acceptance. Do not promote experimental3s/refined5s profiles, invent B03 work or silently remove that requirement. README/distribution requirements, compatibility, weak shadows, bundle warning, supported-device vibration and comprehensive fairness/performance work retain their prior statuses. See docs/M04-closure-review.md for the concrete handoff.

## M04-B03 — natural-duration API scope and verification (2026-11-27)

Helper decision: keep natural, physics-based roll duration as the production behavior. Defer optional configurable target-duration profiles until independent fairness and realism verification is complete and Helper approves reconsideration. No target-duration option or experimental coefficient profile is exposed by the production API; the demo's advisory display and demo-only experiment selectors remain outside the library API. The 3s/refined5s experiments are not production-certified, and the 8s candidate remains unavailable. No forced stopping, artificial prolongation, hidden impulses, or outcome manipulation is authorized.

MASTER_PLAN.md retains the original natural-duration requirement and marks the optional public target as deferred with its prerequisite; it has not been deleted. Public exports/configuration were inspected, and the configuration validator rejects `rollDuration`, `rollDurationTarget`, `durationProfile`, and experimental profile fields. A regression assertion covers unsupported duration/profile fields. This resolves the M04-B03 duration-scope verification only; it is not an independent fairness/realism certification or blanket verification of every M04 manual checklist item.

## M04-B03 — local package verification

The temporary private package now has explicit ESM root exports (`dist/freedice.js`) and TypeScript declarations (`dist/index.d.ts`). `files` allowlists only `dist/`; `package.json` is included automatically. `scripts/fix-declarations.mjs` adds `.js` to emitted relative declaration specifiers for NodeNext resolution. `@types/three` is an exact dependency because emitted public class declarations transitively reference `three` types; runtime Three.js/Rapier code remains bundled in the ESM artifact. The working package remains `private:true`, `freedice-working@0.0.0`; no final branding, registry install, publish or public URL is selected.

Evidence: `npm run build` passed; `npm pack --dry-run --json` and a temporary tar extraction reported42 files,1,833,168 bytes packed /5,139,292 bytes unpacked, with only package.json and dist outputs (no source/demo/tests/docs/node_modules). An independent temporary consumer imported by package name, constructed `FreeDice` without DOM access and destroyed it; a TypeScript NodeNext consumer resolved `FreeDice`, `FreeDiceOptions`, and `RollResult` through the declarations with the locally installed @types root. No prior published package exists, so external semver/backward compatibility cannot yet be claimed; the deprecated foundation marker remains exported for local compatibility. The tarball currently lacks a README and standalone LICENSE/third-party notices; final release assembly remains deferred to the release milestone.

Documentation-only update; accepted tests were not repeated. No commit, push, publication or M05 work authorized/performed.

## M05-B01 — measured loading and allocation optimization

Keep existing public API/physics/protocol. Public constructor retains synchronous config validation; asynchronous initialize/open now dynamically imports browser runtime, preserving initialization failure handling and checking abort before allocation. Ship all local JS chunks for offline use. Entry/shared eager graph shrinks; aggregate first-roll transfer slightly grows, fully counted against M02 budgets. Gesture smoothing scratch Vector3/Quaternion is per motion instance and reused only as lerp/slerp input; no pose/RNG change. Existing tests preserve frame-rate equivalence and cleanup. Large compat-WASM chunk remains; do not suppress warning or change Rapier distribution without review. Standalone controller still contains replication/shared Three core; complete separation and delta/binary protocol compression need Helper architectural review. Current bandwidth retained without sacrificing30Hz animation completeness. Browser/GPU metrics and approved per-device budgets remain unverified; see docs/performance-M05.md. Duration/fairness and all release blockers remain unchanged.

## M05-B02 — approved sampled fallback and adaptive presentation

User/Helper explicitly approved proposed fallback contract: packet fields unchanged, reserved fallback- roll-ID prefix, optional runtimeMode event, labelled2D spectator using only controller frames/results. No spectator RNG or physical simulation. Prefix is descriptive, not tamper-proof authority. Public RollResult remains id/values/total. Crypto rejection sampler discards four uint32 tail values; no weak randomness downgrade; faulty RNG fails without results. Fallback presentation duration is synthetic and clearly labelled, never represented as physical settlement. Capability failure at initial WebGL/physics setup selects fallback after cleanup; generic bugs/module failures and aborted init remain errors. Restore physical capability by destroy/recreate; no sampled substitution of a failed active physical roll. Full midroll context restoration remains pending compatibility scope.

Adaptive quality changes only local DPR/adaptive blur (2/1.5/1 caps), provisional hardware hint≤4 cores,4s cadence windows,<45fps degradation,10s reduction cooldown and≥16s≥58fps/15s cooldown recovery. Explicit smaller DPR and nonadaptive blur settings respected. No simulation time/RNG/physics/result changes. See docs/performance-M05-B02.md for exact evidence and pending browser/device manual checks. B01 accepted user7/7 manual report; B02 remains implemented pending review. Dependencies, multiplayer field schema and existing fairness/production defaults retained. No M06/commit/publication.

## M05 final verification — context loss

B02 accepted user8/8 manual report. On physical canvas context loss stop frame loop and cancel unfinished roll/transition/gesture without sampling or result. Duplicate loss events are idempotent. Retain accepted results/persistence; completed results keep Continue available. Prevent default context-loss event to permit Three.js restoration; after restoration require explicit Reset for an interrupted instance, or destroy/recreate if restoration fails. Reset returns false while context unavailable. Controller cancellation uses existing error phase; packet schema/authority unaffected, spectators never choose values. No accumulated lost-context time is injected into physics. Remove context listeners on disposal. Real-GPU restoration remains a manual test, not proven by DOM doubles.

Local production diagnostic page/probe and opt-in gzip server are measurement tools, not M06 playground or public services. Default loopback, optional authorized LAN, strict3010, no-store gzip9. Browser/device results remain unavailable; report all six M05 criteria honestly rather than closing on terminal benchmarks alone. See docs/M05-final-verification.md. No M06/commit/publication.

## M05 consolidated input/diagnostics corrections

Preserve pinch accessibility while removing double-tap zoom: pinch-zoom on owned gesture surface/overlay, manipulation on debug controls; allow multitouch and ctrl-wheel through page-scroll lock. No user-scalable restriction or double-tap event timer. Fresh primary down with stale same-ID ownership and absent capture cancels old incomplete sequence, preserving secondary-pointer guards. No physics/RNG/API/protocol change.

Diagnostics exposes runtime state/error and uses Reset only for explicit error recovery; failed recovery remains visible. Frame sessions cannot overlap and clear stale errors on retry/success. Twelve physical touch roll regressions pass, but the precise iPhone six-roll freeze is not reproduced or conclusively assigned to diagnostics/library. Keep it open until manual retest/evidence. Reported Safari cadence samples meet targets; no GPU FPS/startup P95 claims. See docs/M05-consolidated-review.md; all release/fairness/compatibility deferrals remain.

## M05 closure disposition — 2026-11-27

User confirms the six final iPhone regressions PASS, including twelve consecutive rolls without recurrence of the previously reported freeze, pinch preservation, no unwanted double-tap zoom, interruption recovery, Continue/Open behavior and clearing stale diagnostic frame errors. M05 is accepted as verified/closed within its implemented and evidenced scope. The original freeze cause remains unknown; the separately confirmed diagnostics recovery defect is not claimed as its cause. Keep the symptom in M07 repeat-roll regression monitoring.

The six supplied Safari measurements remain user-reported rAF/readiness samples only. Do not describe rAF cadence as GPU FPS, individual startup values as P95, or infer cold-start/resource results. M07 owns outstanding broad browser compatibility, complete Phase 14 accessibility review, real GPU context-restoration testing, device resource measurements, and 20-sample readiness/cold-navigation P95 verification. These are mandatory release gates with the existing approved network profiles and thresholds; a missed or unavailable gate requires an explicit user-approved exception before release. See `docs/M05-closure-review.md`. Preserve Node24, CDN/offline, real-network, fairness, supported-device vibration, README/license/third-party notices and the WASM chunk warning as remaining project/release work. No implementation, tests, M06, commit, push or publication in this documentation-only closure.

## M06-B01 — interactive playground

Separate `demo/playground/` entry consumes the public API only, preserving legacy debugging and multiplayer harnesses. Use local CSS background gradients and system fonts; no mandatory external asset. Closed-only Apply/Open commits typed drafts with public constructor/updateConfig validation; no runtime or protocol modification. Fixed two-D6/camera angles are described. Mode/authority and executable storage adapters remain integration concerns rather than unsafe form code. All supported editable customization fields are grouped; draft metadata is reusable by B02 export/code generation, which is not implemented here. Native labelled controls and a host Close/Recover toolbar preserve lifecycle restrictions. Visual/device approval pending; all M07 release gates and experimental restrictions retained.

## M06-B02 — portable configuration and integration examples

B01 user13/13 manual acceptance recorded. Export only applied canonical standalone public settings; partial imports start from production defaults. Reject containers, adapters, authority/mode changes, prototype keys and oversized input before updateConfig; closed-only commit preserves state on failure. JSON is local, with clipboard fallback and Blob download. Generated examples use a complete local dist copy rather than unpublished package/CDN addresses. Multiplayer connector takes host-owned send/subscribe/authority/role; separate spectator notifications, periodic keyframes and explicit disposal preserve the existing contract. Networking, authorization and turns remain host responsibilities. No protocol/API/physics changes.

Repeated-roll test investigation identifies omitted recovery in the wait predicate; fixed test now requires fault-injected recovery and physical completion across four deterministic test RNG seeds. No production RNG change or fairness certification. All deferred release gates and experimental restrictions preserved. B02 implemented pending manual/Helper review; M07 not started.

## M06 closure — 2026-11-27

User reports B01 13/13 and B02 10/10 manual checks PASS, 23/23 aggregate. M06 is closed against Phase16 and its milestone completion criteria within verified scope. Evidence and remaining manual scope are mapped in `docs/M06-closure-review.md`; no items beyond the user's aggregate report are inferred. The corrected repeated-roll test defect is separate from the earlier, unconfirmed iPhone interaction freeze. Keep M07 release gates active and assign final npm/CDN package consumption and distribution verification to M08. No further runtime decisions; no M07, commit, push or publication.
