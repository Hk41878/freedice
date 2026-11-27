# M07 essential verification review

The owner reports **12/12 manual keyboard and accessibility checks PASS** on the current M07-B02 implementation. The individual device/browser versions and per-check log were not supplied, so this records the aggregate report only. Routine automation passed 208 tests/41 files, zero-warning lint, strict TypeScript, production/declaration build and Three.js/Rapier/ESM smoke. The production demo build passed; its existing embedded-WASM large-chunk warning remains.

| Gate | Current evidence | Status |
|---|---|---|
| Physical statistical fairness | One100,000-roll production study failed face and total tests; owner explicitly accepted a release exception and deferred redesign | **FAILED, accepted exception; never claim certified fairness** |
| Keyboard/basic accessibility | User reports12/12 PASS; focused keyboard and prior reduced-motion/focus/pinch tests pass | **Verified in reported scope**; browser/assistive-tech versions unspecified |
| Safari interaction | Prior Mac/iPhone Safari manual and rAF observations, final twelve consecutive iPhone rolls pass | **Verified in reported scope**; named OS/browser version matrix incomplete |
| GPU context lifecycle | Mocked WebGL loss/restoration tests cover midroll result safety, reset/retry and post-disposal callback; source handlers detach on disposal | **Automated PASS; actual GPU loss/restoration UNTESTED** |
| Resource cleanup | Routine lifecycle tests and source review cover Three objects, Rapier world, audio, listeners, scroll lock and DOM | **Automated PASS; desktop/mobile retained heap/GPU growth UNTESTED** |
| Initialization and reload navigation | Owner supplied 20-sample Safari P95 measurements on Mac and iPhone; all reported P95 values meet the numerical readiness and navigation targets | **Owner-measured numerical PASS; empty-cache cold start and GPU presentation UNVERIFIED** |
| Dependency vulnerabilities | `npm audit --json` against registry:0 info/low/moderate/high/critical,175 installed packages | **PASS at audit time** |
| Licenses | Lockfile metadata:129 MIT,17 Apache-2.0,2 BlueOak-1.0.0,6 BSD-2-Clause,2 BSD-3-Clause,7 ISC,12 MPL-2.0 (Lightning CSS/platform packages, build tooling) | **Reviewed; final third-party notices pending release assembly** |
| Secrets | Targeted source/docs/scripts scan for private-key headers and common provider token formats found no matches; `.env*`, dependencies and generated output ignored | **Targeted scan PASS; not an exhaustive secret audit** |

The first sandbox `npm audit` attempt failed on DNS; the approved registry audit then succeeded. No audit fixes or dependency changes were applied. `git diff --check` must still be checked at checkpoint review. The accepted physical fairness exception does not waive disclosure: README.md, GUIDE.md and website documentation must prominently state observed physical bias and no fairness-critical suitability before release.

## Owner startup measurements and environment (28 November 2026)

The owner completed 20 reload-based samples on each Safari target. The reported nearest-rank P95 values are:

| Target | Initialize P95 | Open P95 | Navigation-to-ready P95 |
|---|---:|---:|---:|
| MacBook Safari 26.6.2 | 38 ms | 39 ms | 84 ms |
| iPhone Safari 27.2 | 276 ms | 70 ms | 613 ms |

The iPhone's sample #8 recorded **11,447 ms opening** and **11,684 ms navigation-to-ready**. Preserve this outlier; its cause is unknown. These reported P95 values are below the approved post-module readiness limits (desktop 500 ms, mobile 1,500 ms) and navigation limits (desktop 3 s, mobile 5 s) numerically. The raw sample files, cache-clearing method, network shaping, actual first GPU-presented frame, and independently controlled cold-start conditions were not supplied; the corresponding cold-start and GPU gates remain **UNVERIFIED**. The two-rAF ready endpoint is not a GPU presentation measurement. Do not infer absence of long-tail stalls from P95.

The local Mac reports **macOS 26.6.2**; installed Safari's bundle version is **26.6.2**. A local Chrome installation reports **158.0.8127.37**. Chrome's reduced user agent reports 158.0.0.0 and is not an exact version source. The owner named iPhone Safari **27.2**; the iPhone model and iOS build/version remain unspecified. No Android, Firefox or Edge version/result was supplied.

## Focused live browser attempt

A localhost production diagnostics page rendered a real FreeDice canvas in Chrome 158.0.8127.37. One browser-specific `performance.memory.usedJSHeapSize` observation was **14,282,965 bytes** while the overlay was open. The WebGL loss-extension query and repeated lifecycle collection could not be completed reliably through the available native browser control session. No actual context loss/restoration, transition-phase test, post-GC retained heap series, GPU resource return-to-baseline, or device resource comparison was observed. These remain **UNTESTED**; a single heap observation is not leak evidence. Existing mocked context and disposal tests remain automated PASS only.

## Remaining strictly necessary browser evidence

Build with `npm run build` and `npm run build:demo`, then run `node scripts/serve-performance.mjs --lan` from the project root. On Mac use `http://127.0.0.1:3010/diagnostics/`; on iPhone on the same Wi-Fi use `http://MAC_WIFI_IP:3010/diagnostics/` where `MAC_WIFI_IP` comes from `ipconfig getifaddr en0`. The production server sends `Cache-Control: no-store` and gzip. Record exact device, OS, browser version, viewport/DPR and profile. Do not recheck the already accepted 12 keyboard items or prior iPhone repeated-roll checks unless a regression occurs.

1. **Cold-start evidence:** retain the completed 20-sample reload measurements; do not repeat them. If claiming the approved cold-start budget, supply cache/network conditions and raw samples or run a separately controlled empty-cache test under desktop20Mbps/50ms RTT and mobile10Mbps/100ms RTT. Confirm first visible dice paint separately; two rAF callbacks do not prove GPU presentation. Otherwise request an explicit owner release exception for this gate.
2. **Actual GPU context:** in a browser inspector, find the FreeDice canvas inside `#dice [data-freedice]`'s shadow root. On a supported WebGL context, obtain `WEBGL_lose_context`; invoke `loseContext()` during an active roll, then `restoreContext()` after one second. Repeat during the result-camera transition. Check no duplicate/fabricated result, explicit Reset recovery, one subsequent valid roll, prior successful result retention and disposal before restoration. Record unsupported extension or remote-inspector access as UNTESTED. The mocked routine tests are not actual GPU evidence.
3. **Resources:** on Mac and iPhone, capture available browser heap/GPU/resource counters after two warm-up and ten open/roll/Continue/close/destroy cycles, using the same measurement conditions and collection point. Provisional evaluation bound, fixed before measurement: post-collection retained JS heap after ten cycles should be no more than the larger of10MB or20% above warm baseline, with no persistent upward cycle trend; available GPU resource counters should return to baseline after destruction. These thresholds require Helper review and reliable browser instrumentation; unavailable counters remain UNTESTED. Record retained objects if growth is observed. Do not infer leak absence from single samples.

The broader named browser/OS matrix can use these same sessions to cover initialization, fallback (where supported), resize, errors and disposal. Record the exact versions and any remaining platform gaps; do not repeat every previously passed manual interaction. Node24, real-network synchronization, supported-device vibration, CDN/offline delivery, notices/README and final npm/CDN consumption remain their assigned later release checks. The embedded-WASM chunk warning stays visible.
