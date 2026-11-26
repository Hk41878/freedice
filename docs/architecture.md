# Foundation source layout

The existing temporary `src/index.ts` entry and build configuration remain intact. Module directories contain only `.gitkeep` files so Git can preserve them; no public API or behavior is defined.

| Directory | Intended responsibility |
|---|---|
| src/core | Library coordination and lifecycle |
| src/physics | Rapier integration |
| src/rendering | Three.js rendering |
| src/input | Pointer and gesture input |
| src/camera | Camera behavior |
| src/audio | Procedural audio |
| src/ui | Overlay interface |
| src/results | Result detection and presentation coordination |
| src/fallback | Non-3D fallback |
| src/types | Shared TypeScript declarations |
| src/utils | Focused shared utilities |
| demo | Demonstration application, separate from the library |
| tests | Routine automated tests, separate from future expensive extended tests |
| docs | Project and integration documentation |

These are organizational boundaries from Phase 19, not finalized interfaces or implementations.


## Initial D6 resources

`src/rendering/d6.ts` provides internal procedural D6 models with fixed local face metadata. Instances share body/pip geometries and materials, but own their scene transforms. The owner is responsible for GPU disposal after all instances are removed. Metre-based model coordinates are independent of the demo's magnification and future physics bodies. Face inspection and positioning controls are demo-only; these internal helpers are not finalized public API.


## Physics foundation

`src/physics/createPhysics.ts` asynchronously owns the Rapier world and metre-based colliders/bodies, with bounded fixed stepping, plain transform snapshots, reset and explicit disposal. It imports only Rapier and shared dimensions in `src/types/diceDimensions.ts`. `src/rendering/syncDice.ts` adapts those snapshots to Three.js transforms. The renderer supplies a frame-delta callback; demo code coordinates simulation and temporary controls. The public library entry is unchanged. Initial coefficients and supported impulse limits are documented in DECISIONS.md, pending calibration.


## Swipe integration

`src/input/swipeGesture.ts` holds a pure pointer-independent state machine; `bindPointerSwipe.ts` owns DOM pointer capture/interruption/cleanup; `throwImpulses.ts` generates limited forces from sampled velocity without selecting outcomes. These modules do not import rendering or physics. `src/rendering/pointerPlane.ts` maps screen coordinates into stage-local metres. Demo coordination alone moves visual transforms before release, animates cancellation and hands poses/impulses to physics.launch; after release only Rapier snapshots move dice. Input/rendering helpers remain internal and are not finalized public API. See DECISIONS.md for provisional calibration and TESTING.md for M02-B06 manual checks.


## Settling and results

Canonical face mapping lives in types/d6Faces.ts. results/upwardFace.ts and settling.ts detect values/stability from plain physical snapshots; rollSession.ts owns internal roll IDs, acceptance, retry limits and exactly-once delivery via an adapter. Physics preserve/recover methods lock actual accepted poses and relaunch only invalid dice. Camera resultTransition.ts independently interpolates elevation with no mesh movement; resizing preserves the active elevation. Demo/resultPresentation.ts owns visual counting/Continue, while demo/main.ts coordinates close/reopen and blocks overlapping interaction. These helpers are not the final public API. Thresholds/retry tradeoffs and M02-B06 manual coverage are recorded in DECISIONS.md and TESTING.md.


## Integration audit corrections

Rendering/dragPose.ts centralizes the existing wobble pose and computes the rounded body's rotational support height; both pre-release dragging and cancellation keep body vertices above the surface. Rendering resize now updates camera/renderer dimensions before frame callbacks perform screen projections, with a post-callback running/disposed guard. Physics coefficients, fixed-step behavior and area dimensions were not changed. scripts/measure-baseline.mjs provides an opt-in local terminal baseline outside routine tests; docs/performance-baseline-M02.json records the M02-B06 measurements and their limited scope.


## Launch rejection handling

The final impulse clamp uses a machine-precision inward margin while physics keeps its original strict limits. Demo/launchRoll.ts coordinates launch failure recovery: input cleanup, world reset, mesh resynchronization and an explicit failed session without result delivery. It remains demo coordination rather than a finalized public API. Budget proposals are separate from measured baseline data and require approval before becoming acceptance rules.
