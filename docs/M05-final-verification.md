# M05 final verification — pending device measurements

2026-11-27. User confirms8/8 M05-B02 manual checks PASS in aggregate. This accepts B02 within its tested scope; no specific FPS, device/browser version, cold-start percentile or rare recovery case is inferred. Earlier B02 pending notes are historical at this scope.

## WebGL loss and recovery

Canvas webglcontextlost prevents default browser disposal, stops the renderer loop and resets its frame clock. Per-runtime handling cancels gestures, physical roll session, transition and result presentation; audio/haptics stop. Interrupted rolls never receive a fabricated result or sampled replacement. An open instance with an unfinished roll emits one error per loss interval; duplicate loss events do not repeat it. Reset is rejected while context is lost. On webglcontextrestored, the runtime is eligible for explicit Reset; Three.js owns restoration of its GPU internals. Reset starts a fresh idle world and frame clock. No elapsed stall time is injected into physics. Already accepted controller lastResult/persistence is retained. A completed result remains displayed, with Continue available and no new error/result delivery; no sampled replacement occurs. Destroy removes both context listeners and blocks late restoration callbacks. Permanent loss: close/destroy/recreate when capability returns; no timed forced recovery/outcome.

Controller errors use existing error phase/stream capture. Spectators never sample; their unchanged bounded receiver/authority rules still apply. After prolonged interruption request a fresh authoritative keyframe or recreate/resubscribe the spectator. Context restoration requires manual actual-WebGL verification; DOM/renderer doubles verify lifecycle behavior, not GPU driver recovery.

Tests cover loss during rolling and settling/camera transition, one error for duplicate loss, no unfinished result while stopped, rejected pre-restoration reset, successful post-restoration reset/new result and teardown/late restoration. Existing lifecycle, saved-result, authority/packet/spectator, fallback and physics tests continue passing.

## Commands — production diagnostics on Mac and iPhone

Run from the project root. Stop any existing port3010 server first using its terminal Ctrl-C; no process killing or port override is required.

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run build
npm run build:demo
node scripts/serve-performance.mjs
```

Mac: open http://127.0.0.1:3010/diagnostics/ . This is an isolated measurement harness (no external background, sound off), not a new product/playground. It uses the public FreeDice API, compiled shared runtime and existing probe. Initialization starts automatically and reports initialize request→runtime ready, open→two rAFs and navigation→ready rAF. It does not prove GPU presentation. Top controls remain available above the overlay; they do not resize the playing area.

For iPhone on the same trusted LAN, stop that server and run:

```sh
node scripts/serve-performance.mjs --lan
# In a second terminal, find the current Wi-Fi address:
ipconfig getifaddr en0
```

Open http://MAC_WIFI_IP:3010/diagnostics/ on iPhone Safari (substitute the actual address; if en0 is not the active interface, use macOS Network settings). Port3010 is strict: conflicts fail. Server defaults loopback; --lan permits the already-authorized local network only. No tunnel/router forwarding/public hosting. Server serves gzip9 when the browser advertises gzip, uses no-store responses and refuses directory traversal; no external assets. Built old hashed chunks may remain in build/demo from previous builds, but the page requests only current hashes. Transfer budgets count requested runtime artifacts, not directory totals. Stop server with Ctrl-C.

### Mac browser measurements

1. Record Mac model, OS/browser versions, display refresh rate, viewport/DPR, quality tier (glass data-blur plus canvas resolution), power mode and any thermal/background activity. Use a fresh diagnostic navigation for initialization; Warm reopen is a separate retained-runtime measurement.
2. Chrome DevTools Network: enable Disable cache, select gzip responses in Headers, set a custom20Mbps down/50ms latency desktop profile, leave CPU throttling off for native reference results. Empty-cache hard reload for each cold navigation. Take20 independent records of navigationToReadyRafMs and initializeMs+open.openToTwoFramesMs; report initialization separately from navigation. Filesystem/compiled-WASM caches may remain warm even after HTTP cache disable; state this. First request may include local server gzip work; warm the server once before measured client-cache-empty runs and report that condition.
3. Sort20 values ascending: P95 is value19 (nearest rank ceil(.95*20)); retain raw values. Targets: browser post-module readiness P95≤500ms desktop, cold navigation≤3000ms under specified throttle. The two-rAF endpoint is an explicit readiness proxy; inspect Performance screenshots/paint events to confirm first visible rendering before declaring the actual first-frame budget verified.
4. Click Measure10 active rolling seconds; complete repeated rolls/Continue/Open until the report finishes. Probe counts only controller state rolling, excluding idle/settling/results and hidden samples, and times out after120s. Copy JSON. Capable target average≥55FPS and P95 interval≤25ms;60FPS is the goal. This measures rAF cadence, not GPU-presented frames. Record a Performance trace across the same rolls to inspect rendering, paint, long tasks and actual frame costs. Diagnostic button/DevTools overhead must be recorded; repeat with inspector detached where practical.
5. DevTools Memory/Performance: snapshot after initial roll, then after20 repeated Open/roll/Continue cycles; use Dispose, collect garbage through DevTools when available and snapshot again. Inspect retained FreeDice DOM/canvas/event closures and detached nodes; track JS heap, renderer/canvas counts and process/GPU memory via browser tools. Growth that survives disposal/GC is a diagnostic lead, not automatically a proven leak. No numeric heap/GPU budget exists; report raw deltas and retained objects. performance.memory is optional/browser-specific and not a GPU metric.

### iPhone measurements

Enable Web Inspector in iPhone Settings→Safari (or Settings→Apps→Safari, depending on OS)→Advanced. On Mac Safari Settings→Advanced enable web-developer features, connect/trust iPhone by USB, then Develop→iPhone→diagnostic page. Use Safari Web Inspector Network/Timelines for resources, script/rendering and memory information available on that device. Official setup: https://webkit.org/web-inspector/enabling-web-inspector/ and https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios .

Repeat the same20-navigation and active-roll procedure, recording iPhone model, iOS/Safari version, refresh rate, viewport/DPR, quality, battery/power/thermal conditions and inspector attachment. Mobile targets: post-module P95≤1500ms, cold navigation P95≤5000ms at10Mbps down/100ms RTT; capable active average≥55FPS/P95≤25ms; declared weaker-device degraded target≥30FPS/P95≤50ms. Safari may not supply equivalent custom network shaping or heap/GPU counters. If throttling is unavailable, retain actual LAN timings as unthrottled diagnostics and leave the prescribed cold-start budget UNVERIFIED. Do not apply Mac Chrome shaping to unrelated iPhone traffic or assume it covers the device. Do not install paid tools. Record unavailable counters as unavailable. Full physical vibration remains a separate supported-device check; iOS vibration limitation is accepted.

Chrome cache/network instructions: https://developer.chrome.com/docs/devtools/network/reference/ . No Worker browser/device timings were measured in this batch.

### Context-loss manual retest

In an isolated development integration where `dice` is your own instance, obtain its open shadow root canvas and use the standard WEBGL_lose_context extension when available:

```js
const host = document.querySelector('[data-freedice]');
const canvas = host.shadowRoot.querySelector('canvas');
const gl = canvas.getContext('webgl2');
const loss = gl?.getExtension('WEBGL_lose_context');
// While actively rolling, then repeat while camera is transitioning:
loss?.loseContext();
// Confirm one error, no unfinished result, Reset false; then:
loss?.restoreContext();
// After webglcontextrestored arrives:
dice.reset();
```

Use the owning instance from your host integration; the production demo does not expose it as a global. If extension/context access is unavailable, record the test unavailable. Verify next roll completes once; prior saved successful result survives an interrupted roll; disposal before restoration leaves no overlay/loop. Retest controller/spectator reconnect/authority and fresh-keyframe behavior. Do not run forced-loss tests during timed FPS/cold-start samples.

## M02 budget comparison and remaining M05 criteria

Latest completed terminal report performance-M05-B02.json: complete JS5,114,322 raw /1,829,052 gzip9 bytes PASS≤5.5MB/2MB;5-process Rapier init median56.04/max57.13ms PASS≤100/150ms; physics mean.03309ms/step and worst120-step batch5.154ms PASS≤.10/15ms. Those figures precede this small recovery/tooling change. Final rebuilt runtime (performance-M05-final-size.json) is5,115,555 raw /1,829,368 gzip9 bytes, both PASS. browser timings cannot be inferred from these Node results. Diagnostic-only assets are reported separately from library transfer; lazy chunks needed for a roll count toward full runtime.

| M05 criterion | Status | Evidence / remaining requirement |
|---|---|---|
| Performance budgets verified | PENDING | Terminal size/init/physics limits pass; named-device FPS/initialization/cold-start measurements outstanding. |
| Adaptive graphics and glass blur | PASS within tested scope | Tier/cooldown tests, prior accepted8 manual passes. Device-budget validation still pending. |
| Mobile and desktop compatibility | PENDING | User manual reports accepted at their scope; named OS/browser matrix, broad browser and actual context restoration not yet established. |
| Functional fallback | PASS within tested scope | Sampling/lifecycle/authority/cleanup regressions and accepted B02 manual report; no fairness certification inferred. |
| Basic accessibility | PENDING | Existing labels, announcements, focus/reduced-motion and fallback button evidence; complete Phase14 keyboard/background-interaction/focus behavior needs explicit final review/device evidence. |
| No unresolved critical performance issues | PENDING | No newly confirmed critical defect, but device-performance/heap-GPU evidence is missing. Large compat-WASM chunk remains an unsuppressed optimization limitation. |

M05 must remain open. Context-loss lifecycle regression is implemented pending real-WebGL retest and Helper review. Preserve weak shadows, Node24 execution, unsupported iOS vibration, extended production/custom/experimental fairness and duration deferrals, real-network testing, CDN/offline and release README/LICENSE/notice blockers. No M06, commit, push or publication.

## M05 closure disposition — supersedes the pending status above

The user has now confirmed all six final iPhone regression checks PASS. Twelve consecutive rolls completed without the earlier freeze; double-tap zoom is absent, pinch remains available, gesture cancellation/recovery and Continue/Open work, and successful measurement clears stale frame errors. The original freeze did not recur; its cause remains unconfirmed. A diagnostics recovery defect was independently fixed, without claiming that it caused the freeze.

M05 is VERIFIED and CLOSED within its implemented/evidenced scope. No tests or device measurements were repeated for this documentation-only closure. The remaining compatibility matrix, Phase 14 accessibility audit, real GPU context-restoration, device resource measurement, and 20-sample initialization/cold-start P95 requirements are transferred to M07 as explicit v1.0 release gates. See `docs/M05-closure-review.md` for the acceptance table and detailed procedures. Existing measured results, accepted limitations and release blockers remain unchanged.

## Final automated record

npm run verify PASS168 tests/31 files, zero-warning lint, strict TypeScript, library/declarations and smoke. npm run build:demo PASS for main/multiplayer/diagnostic entries, unchanged chunk warning. Node syntax check for local server and git diff --check PASS. No browser server was started or device benchmarks executed by Worker. New context-cancellation stream regression verifies unchanged protocol validation and no spectator result.
