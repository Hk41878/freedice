# M05-B02 adaptive quality and fallback

Implemented, pending Helper/manual review (2026-11-27). M05-B01 accepted within its tested scope; user reports all seven manual checks PASS. This is aggregate user evidence, not a new browser/device matrix.

## Adaptive presentation

Three local tiers: high DPR cap2/adaptive blur subtle; medium cap1.5/blur reduced; low cap1/blur off. Respect a smaller user-configured maxPixelRatio. Explicit non-adaptive blur preferences remain respected. A hardwareConcurrency hint≤4 starts medium; unknown hints start high. Four-second foreground cadence windows degrade one tier below45fps, with at least10s between reductions. Recovery requires at least16s≥58fps and15s since last switch. Hidden time/pauses≥250ms/invalid samples reset observation windows. Values are provisional and rAF cadence cannot identify GPU bottlenecks by itself. No physics timestep, RNG, impulses, poses, camera geometry or result logic changes. Spectators adapt locally; quality settings do not mutate authoritative packet data. DPR affects pixel count, not CSS camera aspect/physics area. No per-frame material or geometry recreation is introduced.

## Approved fallback contract

Helper/user explicitly approved: unchanged packet fields, `fallback-` roll-ID prefix for sampled outcomes, optional `runtimeMode` diagnostic event, and labelled 2D authoritative spectator presentation. Existing result structure stays `{id,values,total}`. The prefix is a provenance convention, NOT cryptographic proof. Existing old consumers may ignore the diagnostic and prefix. Packet schema/validation/authority/ordering are unchanged.

WebGL renderer or initial physics/world creation capability failure unwinds partial physical resources, then creates a lightweight DOM dice view. Generic programming errors, aborted initialization and module-download failures are not silently converted into sampled rolls. Local `runtimeMode` reports physical/fallback with failure reason for fallback; both the interface and spectator presentation visibly distinguish sampled results. Two independent crypto uint32 draws use rejection sampling: reject values≥4,294,967,292 before modulo6. No Math.random downgrade. Unavailable/faulty secure RNG fails with error and no result; reset allows a secure retry. This avoids arithmetic modulo bias, but is not an extended statistical or security certification.

Fallback uses existing swipe/slingshot intent recognition and a labelled accessible Roll button. Its simplified 2D presentation replaces physical motion; it never claims physical settlement. A300ms presentation interval precedes settle, then configured transitionMs precedes result display. This fixed fallback presentation is not a physical-duration control. Shared result presenter, controller lifecycle, persistence and exactly-once guards apply. Reset/close/authority changes cancel current fallback presentation; destruction stops rAF, removes pointer/button events, scroll locks, DOM and feedback resources. Destroy/recreate is the explicit way to retry physical capability after a device/context recovers; automatic midroll physical-to-sampled substitution is not performed. WebGL context-loss restoration after successful initialization remains an outstanding compatibility item.

Controller fallback streams labelled synthetic display poses with face-consistent orientations through existing validated packets. These poses are presentation only. A 2D spectator reads supplied authoritative values/poses, never creates physics, calls sampling or emits a local result. A 3D spectator displays supplied poses and a fallback badge. Controller authority, stale-epoch guards and separate spectatorResult notifications remain. No new networking service/transport or external asset introduced. Fallback runtime is a lazy local chunk; all generated chunks must ship for offline use. Browser-runtime failure still occurs after loading the bundled runtime; this is functional fallback rather than an independent tiny bootstrap package. Further splitting needs review.

## Measurements / approved M02 targets

Raw evidence: performance-M05-B02.json (same terminal method as B01). Complete packaged JS including optional fallback/lazy chunks:5,114,322 raw bytes /1,829,052 gzip9 bytes, below5,500,000/2,000,000 budgets. Rapier initialization5 fresh processes: median56.04ms/max57.13ms, below100/150ms. Physics mean.03309ms/step/worst120-step batch5.154ms, below.10/15ms. These compare with B01's5,106,929/1,825,386 bytes,56.25/60.52ms init and.03469ms/step. Timing differences are ordinary terminal noise, not a claimed improvement. Physics code is unchanged. Large embedded-WASM chunk warning remains unsuppressed.

No browser session/device was measured by Worker. Browser FPS, cold-start, WebGL resource/memory usage and first-ready timing remain UNVERIFIED. `demo/performanceProbe.ts` is an optional DevTools tool, not imported by library or ordinary demo. With `npm run dev:lan`, DevTools can run:

```js
const probe = await import('/demo/performanceProbe.ts');
console.log(await probe.measureFrames(10));
// In a plain host integration where `dice` is your own FreeDice instance:
console.log(await probe.measureOpen(dice));
```

Keep rolling during the frame sample; avoid idle/result time. Probe aborts hidden samples. It reports rAF cadence/P95 intervals, viewport/DPR, resource timings and optional browser-specific heap usage; these are NOT presented-frame GPU measurements or leak proof. measureOpen includes open→two rAF callbacks, not guaranteed first GPU frame. Development-server lazy-module timings do not establish production cold-start budgets. For budget verification use production builds and named devices,20 cold/warm samples and nearest-rank P95; preserve network/cache conditions per performance-budget-proposal-M02.md. Browser targets remain desktop/mobile post-module P95≤500/1500ms; capable active average≥55FPS/P95≤25ms; weak-device≥30FPS/P95≤50ms; cold-start P95≤3s desktop/5s mobile under the approved throttling assumptions. Use browser Performance/Memory tooling for CPU/GPU/heap allocation, explicitly logging cache state and instrumentation overhead.

## Automated verification

npm run verify PASS:31 files/165 tests, lint zero warnings, strict TS, library/declarations and Three/Rapier/ESM smoke. build:demo PASS for main and multiplayer entries with existing large-chunk warning; git diff --check PASS. New quality tests cover capability defaults, sustained degradation/recovery/cooldown and hidden/stall rejection. Sampling tests exercise all residues, four rejected tail values and bounded faulty-source failure. Real-controller/fake-DOM integration covers WebGL/physics failure cleanup, fallback result/double release, close/reopen, RNG failure/reset retry, interrupted roll/no persistence overwrite, unchanged-packet sampled controller with read-only spectator, stale authority and complete rAF/DOM teardown. No expensive browser automation, fairness campaign, dependency change or publication.

## Consolidated manual checklist — PENDING

1. Normal 3D: appearance, saved faces, swipe/early release/slingshot/cancel, collisions, actual values,700ms camera/result/Continue, sound and lifecycle remain intact.
2. Quality: sustained CPU throttling/weak-device cadence reduces DPR/adaptive blur after a window; no oscillation, no physics speed change. Remove throttling and observe slow recovery. Explicit DPR/blur preferences remain respected; resize/rotate and background/foreground safely.
3. Run browser probe on named desktop/mobile production integrations; collect comparable active-roll cadence, open/cold-start and resource/heap reports. Compare with budgets without marking unavailable metrics passed.
4. In an isolated browser profile with WebGL disabled, open fallback and confirm clear sampled/2D label, readable dice, button and gestures, correct values/total, no duplicate result. Repeat in a controlled WASM-initialization-failure integration. Do not deliberately disable APIs on an unrelated host page.
5. Fallback cancellation/tap/multitouch, reset/error retry, close/reopen, persistence after refresh, dispose during presentation and fresh-instance capability retry: no phantom result, locked page or late overlay.
6. Multiplayer: fallback controller→2D and3D spectators; physical controller→2D spectator. Spectators cannot roll; values/ID/total match authority, sampled prefix/badge visible, no independent result/storage write. Handoff, stale packets, late join and interruption recovery remain safe.
7. Ship all local chunks, test offline, missing-chunk errors, storage/crypto unavailable and unsupported audio/vibration. Crypto failure must never fabricate a result. iOS vibration limitation and supported-device tactile tests remain as recorded.

Weak shadows, Node24/browser/CDN/offline coverage, real-network performance, comprehensive production/custom/experimental fairness and README/LICENSE/third-party notice/public release blockers persist. No M06, commit, push or publication. M05 milestone is not marked complete.
