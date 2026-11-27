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


## M03 glass presentation

`src/ui/glass.css` contains opt-in prefix-scoped glass styles (instance `--fd-max-width`); `blurPolicy.ts` is a DOM-independent provisional cadence policy. Demo owns the background URL and imports these internal styles. Three.js uses alpha without blurring dice. Camera fits known stage bounds; floor edge geometry shares the floor dimensions used for physics, while DOM glass is the responsive viewport. No public API finalized.


### Corrected full playing footprint

The visible small square is only a stand. `demo/playingLayout.ts` derives the larger floor polygon from the rolling viewport and keeps the stand bottom-center. Shared `types/playingArea.ts` supplies containment geometry for physics and result validation. Rapier can rebuild fixed polygon walls/floor without replacing dice. Top-down framing includes the full footprint. `ui/scrollLock.ts` owns reversible page locking, allowing only the bounded debug panel to scroll.


### Elevated launcher and settled-pair camera

`types/launcher.ts` defines physical dimensions. Optional elevated physics mode creates an enable-on-reset/disable-on-launch pad collider and taller containment walls, retaining default physics behavior for other callers. Floor result validation stays Y=0. The rolling view uses fixed distance/elevation; settled-pair fitting provides a target/height for real camera descent plus rotation, without dice/FOV scaling. Prior coplanar stand and full-floor top-down zoom assumptions are superseded.


### Current glass table / floating revision

Launcher implementation is removed. `types/floating.ts` shares physical hover configuration without a rendering dependency in physics. `rendering/floatingDice.ts` owns pure idle poses and a disposable frame-driven motion clock. `rendering/tableGeometry.ts` triangulates the same floor perimeter used by the Rapier convex floor hull and wall colliders. Demo projects the requested table proportions, manages ownership/return-to-floating, and keeps top debug UI outside layout. Camera target fitting now includes a secondary FOV safeguard while guaranteeing actual descent. All visual choices await approval.


### Swipe and distance-charged slingshot

Pure input state locks swipe or charging mode after directional intent, and pointer-up includes its final sample. Deliberate short upward release is now authorized. Slingshot impulse generation uses world pull direction and normalized CSS distance rather than release speed, sharing strict final-vector clamping. Rendering drag poses add charge-scaled wobble and constrain die centers to supported table bounds; the existing frame loop animates held charges. Demo coordinates both paths into the same physics launch transaction. User-approved override of original early-release cancellation is recorded in DECISIONS.md without editing MASTER_PLAN.md.


### M03-B02 appearance and camera continuity

`rendering/diceShadows.ts` owns two table-clipped analytic soft shadow quads with bounded height response and GPU cleanup. `glassHighlights.ts` styles the existing perimeter without altering physics geometry. Direct unshadowed soft key/fill/rim/hemisphere lighting and small physical-material clearcoat responses avoid external maps or offscreen captures. Idle-only amplitudes are restrained; charge poses stay unchanged. Camera fitting now holds the rolling reference stable, uses quintic 700ms easing, and checks settled die-bound corners during the move for secondary FOV visibility protection. All new visual parameters await user review. Master Plan Phase04 now records approved B01 early-release and slingshot mechanics.


### B02 visibility correction

Render-only D6_VISUAL_RADIUS is separate from unchanged physical D6_RADIUS; visual geometry stays conservatively inside the collider. Rounded-square contact/penumbra shading exposes shadows outside the opaque die instead of concentrating most alpha in a hidden Gaussian peak. Lower fill lighting restores directional contrast while depth/transparency/layout/input/camera behavior remains unchanged.


## Combined M03-B03/B04/B05

GestureMotion owns only pre-release visual convergence; release passes displayed poses to the unchanged physics launch transaction. Physics collects fresh contact-force feedback into a bounded drainable buffer, independent of rendering/input and without emitting outcomes. CollisionAudio owns a lazy per-instance Web Audio graph; vibration feedback is optional and independently enabled. Demo binds user preferences and isolates failures, then feeds impacts after stepping. Result presentation remains downstream of the existing authoritative roll session/camera completion, adds reduced-motion/focus/announcement handling and uses no persistent storage. M04 last-successful-face persistence is an approved future requirement only.


### Demo-only fixed experimental worlds

Internal demoCalibration contains only the authorized 3s and refined5s coefficient sets. Physics defaults remain unchanged; opt-in worlds snapshot their material/damping values, including future rebuilt boundaries. The demo profile controller prepares/retires worlds while idle and guards asynchronous selection/disposal. No profile flag is exported by the public package entry point. Advisory target metadata is independent from physics selection; actual settlement reports the applied profile. Comprehensive fairness analysis must treat these experiments separately from production.
