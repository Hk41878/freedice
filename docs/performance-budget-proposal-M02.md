# M02 performance budgets — approved provisional targets

**Status: APPROVED AS PROVISIONAL TARGETS.** The user approved this complete budget set for M02. These are targets, not measured results; browser/mobile initialization, frame-rate and cold-start measurements remain pending. The targets are not yet enforced by `npm run verify`; no runtime behavior or quality settings are changed by this document.

## Measurement scope

Use the default two procedural D6 dice and current fixed-step physics. Record hardware, OS, browser/Node version, display refresh rate, viewport, DPR, quality settings and build revision. The existing baseline is `performance-baseline-M02.json` (Apple M4, Node 25.2.1). The 61-byte public marker is not the runtime library and is excluded from runtime budget comparisons.

The initial size proxy is the complete production demo, including Three.js, embedded Rapier WASM and demo code: 4,890,857 raw bytes and 1,790,561 gzip-9 bytes. It conservatively includes more than just the future library. The future packaged runtime still needs its own measurement. Count all required JS/CSS/WASM chunks and dependencies once, including lazy chunks needed for the first roll; never double-count WASM embedded in JS or omit externalized dependencies. Exclude source maps, type declarations and test/development code from transferred runtime totals, reporting them separately.

## Approved provisional limits and rationale

| Metric | Approved provisional limit | Rationale and measurement needed |
|---|---|---|
| Full runtime, uncompressed | **≤5,500,000 bytes** | About 12% headroom over the measured complete-demo proxy for initial feature completion. Sum all required runtime artifacts. A later smaller optimization target may replace this after measurements. |
| Full runtime, compressed | **≤2,000,000 bytes gzip level 9** | About 12% headroom over the 1.791 MB baseline; includes embedded WASM. Compression settings must match. Do not use marker-only JS to claim compliance. |
| Local Rapier initialization | **median ≤100 ms; maximum ≤150 ms**, 5 fresh Node processes | Baseline median 51.09 ms, range 48.55–52.61 ms. Allows roughly 2× median headroom for a coarse initial regression gate. Use the same M4 reference host and recorded toolchain; process startup/import/network are excluded and reported separately. No claim for slower hardware. |
| Browser post-module initialization | **desktop P95 ≤500 ms; reference mobile P95 ≤1,500 ms** | From the first initialization request to the first successful frame after physics/world/input are ready, with assets available/cached. Include WASM, world and renderer creation. Node's 51 ms Rapier-only result is not this measurement. These are initial usability hypotheses requiring browser calibration. |
| Local physics stepping | **mean ≤0.10 ms/step; worst 120-step batch ≤15 ms** | Baseline mean 0.02466 ms/step and worst batch 5.87 ms. Roughly 4× mean / 2.5× worst-batch allowance avoids fragile microbenchmarks while detecting substantial regression. Same two-die scenario, 120 warm-up steps and 10×120 measured steps; excludes launch/reset, render, snapshots and result logic exactly as the baseline does. |
| Foreground desktop/capable-mobile frame rate | **target 60 FPS; average ≥55 FPS and P95 frame interval ≤25 ms** | Preserves the Master Plan's 60 FPS target on capable devices with a small tolerance for scheduling noise. Measure default two-die active rolling, not idle/result screens, on approved reference devices with ≥60 Hz displays. This is not a universal-device guarantee and is unmeasured. |
| Weaker-device degradation, future adaptive-quality verification | **average ≥30 FPS; P95 frame interval ≤50 ms** | Proposed graceful-degradation floor under the Master Plan, not a replacement for the capable-device 60 FPS target. Device class and quality/fallback mode must be declared; do not silently switch modes to claim compliance. Requires later M05 browser/device measurements and approval. |
| Desktop browser cold start | **P95 ≤3.0 s**, production gzip, 20 Mbps down / 50 ms RTT | At the 2 MB proposed gzip ceiling, ideal payload transfer is about 0.8 s. Remaining time covers request overhead, parse/decompression, WASM and rendering. Navigation start → first frame after physics/input are ready, cache empty. Unmeasured proposal. |
| Reference-mobile browser cold start | **P95 ≤5.0 s**, production gzip, 10 Mbps down / 100 ms RTT | The same payload needs about 1.6 s ideal transfer; additional margin allows mobile CPU/renderer work. Same readiness endpoint and empty-cache definition. Not an iPhone measurement or guarantee. |

The existing Vite 500 kB chunk warning remains open; these proposed aggregate limits do not remove that warning or declare optimization complete. The runtime-size ceiling is an initial POC regression envelope, not the final v1.0 optimization goal.

## Verification protocol and outstanding measurements

- Size/local Node/physics: build the current source, then run `node scripts/measure-baseline.mjs`. Keep the original baseline and save new measurements separately. Timing is environment-dependent; thresholds require the agreed reference host/toolchain.
- Browser initialization/cold start: after approval, measure at least 20 fresh-page samples on each named reference device and report the nearest-rank P95 (`ceil(0.95 × N)` sorted sample). Record cache clearing, any remaining compiled-WASM cache, content encoding and network throttle. Keep warm-cache initialization distinct from empty-cache navigation time. Do not compare the Vite development server's module loading with a production cold-start budget.
- Frames: capture at least 10 seconds of active rolling in aggregate over ordinary rolls, with pauses/hidden tabs/result screens excluded and methodology recorded. Prefer browser frame/rendering traces; if requestAnimationFrame intervals are used as a cadence proxy, label them as such rather than proof of GPU-presented frames. Record average cadence, P95 interval and display rate. No extended fairness test is needed.
- Browser physics cost and total-frame breakdown should also be recorded during later optimization, but no additional unmeasured per-step mobile limit is finalized here.
- Reference desktop is the measured Mac/Apple M4. The user's iPhone model, OS and browser/version have not been supplied; Helper/user must name the reference mobile device(s), including Android coverage where required, before applying mobile limits.

## Approval and acceptance

The user approved all listed limits as provisional M02 targets. Their approval satisfies the Master Plan criterion to establish performance budgets from measured results: artifact and local CPU limits are grounded in the recorded baseline, and browser limits are approved hypotheses awaiting measurement. Approval does not convert unmeasured browser targets into results or claim the budgets have passed. Future verification and calibration remain assigned to the relevant optimization/compatibility work; this does not pull those broader tasks into M02. The full runtime target remains a proxy until the reusable runtime package is built. The existing Vite chunk warning remains open.
