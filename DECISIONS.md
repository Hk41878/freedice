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
