# M05-B01 performance review

Implemented pending Helper review, 2026-11-27. Base main@7531dad was clean. Raw reports: performance-M05-before.json, performance-M05-after.json, render-cpu-M05.json, multiplayer-bandwidth-M05.json. No physics, RNG, impulse, gesture threshold, result or protocol changes.

## Comparable terminal baseline

Same Mac/Node25.2.1, same measurement script/scenario on both revisions. Gzip level9 totals sum independent file streams; runtime counts ALL JS chunks including lazy runtime/WASM. Declarations are excluded from runtime transfer totals. Vite gzip display uses different settings. Timings vary with OS load and are not causal speedup evidence.

| Metric | Before | After | M02 provisional budget |
|---|---:|---:|---|
| Full library JS raw bytes | 5,104,516 | 5,106,929 | ≤5,500,000 PASS |
| Full library JS gzip9 bytes | 1,823,129 | 1,825,386 | ≤2,000,000 PASS |
| Main demo total raw bytes | 4,958,310 | 4,961,722 | Reported separately, not runtime-only |
| Main demo gzip9 bytes | 1,813,146 | 1,815,345 | Same single-entry baseline build on both revisions |
| Rapier init median ms /5 fresh processes | 56.13 | 56.25 | ≤100 PASS |
| Rapier init maximum ms | 59.67 | 60.52 | ≤150 PASS |
| Physics mean ms/step | .03355 | .03469 | ≤.10 PASS |
| Worst 120-step batch ms | 6.27 | 7.52 | ≤15 PASS |

Before: a single eager 5.10MB runtime import. After: 16.62kB entry plus 248.02kB shared Three core is the eager graph; 4.842MB browserRuntime chunk is deferred until initialize/open. These are raw Vite figures, not compressed-transfer or browser startup measurements. Complete first-roll size slightly increases due to chunk boundaries. No required chunks or embedded WASM are omitted. Offline integrations must ship ALL dist JS chunks; no CDN fetch/external asset was introduced. Import failure follows existing initialization error/retry handling. Abort is checked after dynamic loading before runtime resources can be created.

## Rendering and resources

Gesture smoothing reuses one private target Vector3/Quaternion instead of constructing two objects per die per update (four objects per two-die call). Positions/orientations and damping formula are unchanged; existing frame-rate-independent convergence and instance/lifecycle tests pass. Existing shared dice geometry/material ownership, DPR cap, stopped closed rendering and cleanup remain. No speculative quality, lighting, geometry or scheduling changes were made without GPU measurements.

`node scripts/measure-render-cpu.mjs` measured warmed two-die gesture smoothing at .00008824 ms/call in one terminal run (1000 warmup,10x10000 calls). This is a small CPU preparation component only, NOT full rendering overhead, draw-call GPU time, memory/GC proof, browser FPS or mobile performance. No prechange CPU smoothing timing was captured; no speedup percentage is claimed. Browser post-module initialization, cold-start, actual rendering cost, frame interval percentiles and heap/GPU behavior remain unavailable here and must be measured on named devices against the M02 targets. Node Rapier init excludes renderer/input/first-frame startup.

## Large-chunk and standalone investigation

The warning is retained, not suppressed. The demo's largest generated shared chunk (~4.340MB raw) includes embedded Rapier WASM (the generated RoundedBoxGeometry name does not identify its dominant content). Library lazy runtime chunk is ~4.842MB. Compat embeds base64 WASM by design; moving it to a separate WASM asset or replacing distributions requires review of offline loading/CSP/cache/error behavior. No distribution replacement is made here. Entry loading is improved, total payload reduction remains outstanding.

Standalone public entry now defers browser runtime loading. Public controller still includes replication validation and Three core through shared imports; main debug demo also imports physics for experimental controls and thus is not a pure standalone loading benchmark. Completely removing multiplayer from standalone paths would require a mode-specific loading design and material review; no new API/architecture contract is silently introduced. Browser runtime still imports physics for spectators; reducing that further is future review work.

## Multiplayer evaluation

Current real-physics trace:92 packets /2.908s,1228–1572 bytes,mean1457.43,46,103 bytes/s per spectator (138,310 for three). Earlier M04 trace:45,611 bytes/s; natural roll lengths/IDs differ, so this is NOT a controlled bandwidth improvement comparison. No network settings,30Hz cadence, keyframes, buffering, authority checks or validation changed. JSON full-frame geometry/settings repetition is a potential optimization, but delta dictionaries, compact encoding or event-specific payloads change validation/recovery contracts. Request Helper review before such changes; do not reduce cadence or terminal ordering to save bandwidth. Real-network latency, loss, browser decoding cost and device scale remain unmeasured.

## Reusable commands and verification

Build first: `npm run build`. Then `node scripts/measure-baseline.mjs > /private/tmp/freedice-baseline.json`; `node scripts/measure-render-cpu.mjs > /private/tmp/freedice-render-cpu.json`; `npm run measure:multiplayer`. Baseline now correctly labels the runtime (old marker label removed) and removes its own temporary builds after success. These are opt-in bounded diagnostics, outside routine tests and extended fairness work.

Final npm run verify PASS:29 files/156 tests, lint zero warnings, strict TS, production/declarations and Three/Rapier/ESM smoke. npm run build:demo PASS, both entries, large-chunk warning retained. Initial run exposed a microtask-specific DOM test assumption after lazy loading; test now waits for actual partial DOM creation before asserting destruction/late-world cleanup. New measurement script lint and git diff --check PASS. No dependency changes, browser automation, commits/publication or B02 work.

## Consolidated manual checks (PENDING)

1. Package integration: import without opening, then initialize/open; verify delayed chunk loading, correct readiness, same appearance and first-roll response. Test locally packaged offline assets with all chunks present; broader offline certification remains pending.
2. Destroy immediately during initialize/open, reopen/retry an initialization error in a fresh instance, and dispose during roll; no late overlay, frame loop or result.
3. Slow/fast/diagonal swipes, early/automatic release, maximum slingshot charge/cancellation; unchanged floating motion, smooth handoff, containment and natural results.
4. Complete roll/camera/count/Continue/reopen, saved faces, resizing and multiple independent instances; sound and optional vibration retain existing limitations.
5. Multiplayer repeated rolls, controller handoff, fresh keyframes, jitter/duplicates, late join/interruption; healthy observers show full rolling/camera before results. No new network guarantee inferred.

Preserve weak shadows, bundle warning, iOS vibration limitation/pending supported-device haptics, Node24 execution, broader compatibility, independent fairness of production/custom/experimental profiles, target-duration deferral and README/LICENSE/notice/release blockers. M05-B01 is implemented pending Helper/manual review; M05 is not marked complete.
