# M06-B02 — Configuration exchange and integration

Implemented pending Helper/user review. B01 is verified within its tested scope: user reports all 13 manual checks PASS in aggregate. No extra individual device outcomes are inferred.

## Playground behavior

Export is a canonical, complete snapshot of the **applied** standalone configuration, not unsaved form edits. Apply first, or use Refresh export. JSON import accepts pasted text or a local file (64 KiB cap), validates before committing, and refreshes form/export/code only after success. Invalid JSON, unsupported fields, unsafe physics combinations, invalid persistence, prototype-related keys, containers, executable adapters and non-standalone transport modes are rejected. Partial imports use production defaults for omitted fields. Authority and transport belong to the host, not the portable settings document. Import requires a closed preview; rejection leaves the previous configuration and draft text intact. No result, stored faces or authority identity is exported. Persistence exports only its explicit scope key, so review that key before sharing.

Copy JSON, Download JSON, and JavaScript/TypeScript examples use applied settings. Clipboard access can be denied or unavailable over plain HTTP LAN on mobile; fallback selects the text for the native Copy action and explains the failure. Downloads create a local Blob URL which is subsequently revoked. No upload or service is used.

Generated standalone examples create public FreeDice, Open/Close buttons, result/error subscriptions and pagehide cleanup. Multiplayer examples expose a typed (for TS) connectDice adapter with host-supplied authority, role, send and subscribe functions; separate authoritative/spectator results, periodic snapshots and explicit disposal. The host provides open/close/reconnect UI, invokes dispose when removing an instance, requests fresh keyframes on join, changes authority using increasing trusted epochs, and owns authentication, networking and turn management. There is no four-player limit or backend requirement. Client-generated results remain forgeable. The existing multiplayer harness remains available.

Examples assume the complete local built dist folder is copied to ./freedice/ including its lazy chunks and declarations. No unpublished npm package or CDN URL is embedded. Bundlers can replace the local import with their installed local package resolution. Actual npm/CDN publication remains later release work.

## Repeated-roll investigation

The prior test waited only while state was rolling or settling. A valid selective-recovery event commits public state recovery; the loop therefore exited immediately and expected result before allowing recovery to run. Its timeout check inside i<7200 was also unreachable. This is a confirmed test-harness defect consistent with the observed failure (received recovery), not proof of a production settlement defect.

The corrected bounded wait includes recovery. Four fixed RNG seeds each execute twelve touch slingshot rolls, cancellations and close/reopen cycles. A test-only snapshot fault injects a cocked, stable pose on the first roll until real recovery is invoked; an explicit assertion requires recovery to occur. Actual Rapier then continues and all twelve rolls must finish with exactly one result each, no errors, and usable subsequent input. The old loop would exit at the injected recovery. This validates the correction rather than relying on a successful randomized retry. Production RNG, coefficients, recovery policy and outcomes were not changed; this is not statistical fairness verification.

## Verification

Final npm run verify PASS: 193 tests/34 files, zero-warning lint, strict TypeScript, production/declarations and smoke. npm run build:demo PASS, existing WASM chunk warning retained. Round-trip and rejection tests cover configuration exchange. All four generated variants pass syntax checks; both TypeScript integrations are additionally compiled with strict checking against the actual built public declarations. Browser clipboard/download and host-provided real networking remain manual/integration checks. No expensive browser automation, dependencies, commit, push, publication or M07 work.

## Mobile-first manual checks — pending

1. On iPhone, Apply several settings including physics and persistence; refresh/copy/download JSON. Verify the exported values match the applied settings and contain no stored result or experimental profile.
2. Restore defaults, paste/import the export and reopen preview. Confirm restored appearance/behavior. Import the downloaded file and compare.
3. Try malformed JSON, unknown fields, unsafe physics, oversized file and a spectator-mode configuration. Verify clear feedback and unchanged applied preview. During a roll, configuration must remain protected.
4. Test native Copy on HTTPS/localhost when available and manual selection fallback on plain HTTP LAN. Check JSON file download with Safari's Files/download interface.
5. Switch all four JS/TS × standalone/multiplayer examples. Check mobile scrolling, selection, copy, labels, keyboard focus and status announcements. Adapt the local import to a complete local dist copy and exercise standalone Open/Close/result/disposal.
6. Integrate multiplayer send/subscribe with your own authorized transport, or compare with the existing local harness. Verify controller/spectator results, late snapshot, authority handoff and disposal; host authentication/turn management is required. This is not a real-network guarantee.

Launch:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev:lan
```

Mac: http://127.0.0.1:3010/demo/playground/ . iPhone on the same LAN: http://MAC_WIFI_IP:3010/demo/playground/ using the current Mac Wi-Fi IP. Ctrl-C stops the server. M07 browser/accessibility/GPU/resource/P95/fairness and all release gates remain pending.
