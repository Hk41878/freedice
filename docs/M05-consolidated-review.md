# M05 consolidated review — 2026-11-27

## User-reported Safari measurements

| Metric | Mac Safari | iPhone Safari |
|---|---:|---:|
| Initialization |27ms|167ms|
| Opening readiness |32ms|56ms|
| Navigation→ready |67ms|237ms|
| Average rAF cadence |59.99FPS|60.35FPS|
| P95 interval |17ms|17ms|
| Frames |600|604|

Both measured cadence samples PASS the capable-device average≥55FPS/P95≤25ms targets. These are rAF callbacks, not GPU-presented FPS. Startup timings are individual reported samples, not20-sample P95 or controlled cache-empty/throttled cold starts. Device/browser versions, cache/network conditions and resource/heap traces were not supplied. Initialization+opening samples59ms/223ms are below desktop500/mobile1500ms targets numerically, but those P95 readiness budgets remain unverified. Navigation67/237ms does not verify desktop3s/mobile5s cold-start P95. No repeat of these performance measurements is requested now.

## Freeze findings and fixes

The exact intermittent iPhone freeze after six rolls has NOT been reproduced. It cannot currently be assigned conclusively to the production library or diagnostics. Confirmed diagnostic defect: no runtime error listener or visible lifecycle state, and reopen actions called open in error state without Reset. An error therefore left the UI apparently frozen with no useful reason/recovery. Diagnostics now shows lifecycle state and runtime error; reopen/roll-again performs an explicit Reset when in error, opens from closed and closes/reopens completed result. Unrecoverable context loss/disposal is explained. Recovery never starts a roll, changes outcomes or hides a failed roll. Roll again means prepare the dice for the next swipe.

Production pointer binding now recovers a stale owner on a fresh primary down with the same pointer ID when capture is absent, cancelling the incomplete prior sequence safely. This is a regression-tested defensive recovery, not proof it caused this iPhone report. Secondary pointers remain ignored. Twelve consecutive real-Rapier touch slingshot rolls with cancellation before each roll and close/reopen pass; this does not establish iOS browser event behavior. If freeze recurs, copy the visible state and runtimeError (if any), gesture stage and device/browser version before reload; distinguish rolling/settling delay, context error, destroyed instance and lost input.

Touch action is pinch-zoom on the dedicated interaction surface and overlay: browser double-tap zoom and single-finger pan are excluded; pinch remains allowed. Scroll-lock touchmove/wheel handlers allow multitouch/ctrl-wheel zoom. Diagnostic controls use manipulation to keep pinch zoom while removing double-tap zoom. No maximum-scale/user-scalable restriction, timer-based double-tap interception or zoom-disabling viewport flag. Actual iPhone pinch/double-tap behavior requires the short retest below.

Frame measurements now reject overlapping starts, show active-second progress, and clear old frameError at retry start and after success. Other timing data is retained. Hidden/timeout failures remain visible. Production physics/RNG/public API/multiplayer schema are unchanged.

## Verification

Full npm run verify PASS172 tests/32 files: lint zero warnings, strict TS, production/declarations and smoke. build:demo PASS for main/multiplayer/diagnostics; git diff --check PASS. New tests: diagnostic12-cycle result/closed/error recovery, stale frame-error removal, stale pointer capture recovery, and12 repeated physical touch rolls/interrupted gestures. No expensive browser automation or new performance campaign. The existing WASM chunk warning remains unsuppressed.

## iPhone regression checklist (PENDING)

1. Open diagnostics, start one10-active-second sample, complete at least12 rolls using Continue and Open/Reopen or Roll again. Cancellation before a roll must leave interaction usable. Progress accumulates across rolls; final JSON replaces recording text. Do not repeat Mac performance sampling.
2. Tap/double-tap dice and top controls: no unwanted double-tap zoom or roll. Pinch zoom still works. After pinch/pointer cancellation, retry a deliberate swipe and slingshot; no duplicate release/results.
3. Induce timeout/hidden-page failure only in a separate diagnostic sample, return and retry. A successful sample must contain no stale frameError. Repeated Measure taps must not start overlapping sessions.
4. If an error occurs, retain visible state/error, then use Open/Reopen. Recoverable errors should reset without refresh; unavailable context must explain recovery limits. No result may be fabricated. If another freeze occurs, supply state/error and stage before reload so root cause can be established.

## Exact LAN commands

Stop the prior3010 process from its own terminal with Ctrl-C. Run:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run build
npm run build:demo
node scripts/serve-performance.mjs --lan
```

The server stays in that terminal. In a second terminal:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
ipconfig getifaddr en0
```

Use http://MAC_WIFI_IP:3010/diagnostics/ on iPhone Safari, substituting the printed Wi-Fi address. `/diagnostics` without slash is also supported. If en0 is not the active interface, read the Wi-Fi IP from macOS Network settings. Keep both devices on the same trusted LAN. No public tunnel/forwarding. Ctrl-C stops the server.

## Remaining M05 acceptance

Adaptive presentation and functional fallback PASS within prior approved scope; the new iPhone input/diagnostic fixes await manual retest. Performance criterion PARTIAL: terminal budgets and the supplied cadence samples pass; readiness/cold-start P95 and resource/heap-GPU evidence remain pending. Mobile/desktop compatibility PARTIAL: supplied Safari observations retained; named version/browser matrix and actual context restoration outstanding. Basic accessibility PENDING complete Phase14 review; preserving pinch does not certify keyboard/focus/background-interaction behavior. No unresolved critical performance issues cannot be signed off while the intermittent freeze observation remains unconfirmed. M05 remains open for Helper disposition. Preserve WASM warning, weak shadows, Node24/CDN/offline/real-network/fairness and README/LICENSE/notice release blockers. No M06, commit, push or publication.

## Closure update — final iPhone results (2026-11-27)

The user confirms all six final iPhone regression checks PASS: twelve consecutive rolls without freeze; no unwanted double-tap zoom; pinch-to-zoom preserved; cancellation and later interaction work; Continue/Open/Reopen work; successful measurement clears prior frame errors. The earlier freeze after six rolls did not recur. Its original root cause remains unconfirmed; the confirmed diagnostics recovery gap is not asserted as the cause.

M05 is now **VERIFIED / CLOSED within its implemented and evidenced scope**. This supersedes the earlier “pending iPhone retest / M05 remains open” status above. No tests or measurements were repeated for this documentation update. Existing 172-test/32-file verify, demo-build and diff-check results stand. The six user checks and measured results are not expanded beyond their reported scope.

Outstanding broad compatibility, full accessibility, actual GPU restoration, resource measurement, and 20-sample cold-start/initialization P95 work are explicit M07 release gates. See `docs/M05-closure-review.md` for the acceptance map, numeric budgets and evidence required. Preserve the original freeze observation for regression monitoring. No M06, commit, push or publication.
