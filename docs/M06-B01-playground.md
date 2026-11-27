# M06-B01 — Interactive playground

Implemented pending Helper and device/visual review. Open `/demo/playground/` with Vite, or `/playground/` in the built demo server. Existing legacy demo, diagnostic and multiplayer pages remain available.

The playground imports only the public FreeDice entry. One preview instance owns its runtime; temporary constructor-only validation instances allocate no DOM, audio or physics and are destroyed immediately. No global instance, internal capability lookup, external background, font or asset is used. Local CSS gradients provide a neutral host background.

Configuration groups cover every editable standalone public customization: colours/size, glass/dimensions/blur, all six physics fields, camera transition, result presentation, sound/vibration, DPR, spectator buffering and scoped persistence. Two D6, 45° rolling and 90° result angles are supported fixed values and are described rather than offered as unsupported alternatives. Container is the document host. Transport mode/authority and storage adapters are integration concerns demonstrated by the existing multiplayer harness/API guide; arbitrary code/adapters are not entered as form fields. No experimental duration profile is exposed. Custom physics is explicitly flagged as requiring independent realism/fairness verification.

Edits are drafts until Apply or Open preview. Configuration is committed through public updateConfig while closed; library range/cross-field validation remains authoritative. Failure preserves the applied instance configuration. Defaults are obtained from the public constructor and restored through updateConfig. Preview uses the actual full overlay, with a persistent host Close/Recover toolbar; close/reset still obey public lifecycle restrictions. Continue and result behavior remain library-owned. If Continue is hidden, the toolbar supplies closing UI. Form labels, native controls, focus outlines, status announcements and responsive layout support manual accessibility review; full certification remains pending M07.

`settings.ts` holds field metadata and a plain configuration-draft builder for B02 reuse. Export/copy/integration-code features are not implemented in B01.

## Manual checklist — pending

1. On iPhone portrait/landscape and desktop, open `/demo/playground/`; verify readable controls, safe areas, no clipped horizontal layout, accordion operation and keyboard focus.
2. Open preview; swipe/slingshot, finish a roll, Continue and reopen. Check the approved glass/dice/camera appearance and local background. Host toolbar must not prevent gestures near the dice.
3. Change each group, Apply, then open. Check size/colour/glass/result/audio settings; denied/unsupported vibration must not interrupt interaction.
4. Enter invalid height (1–239), empty Continue text and unsafe physics combinations. Verify clear feedback and preservation of previous applied settings. Restore defaults and verify original production behavior.
5. Hide Continue, finish a roll, close with toolbar. During rolling, attempted Close/Recover must respect lifecycle restrictions and never duplicate results.
6. Enable persistence with a stable scope, complete a roll, reload/reopen and verify stored faces; change scope/disable and check isolation. Local storage availability remains browser-dependent.
7. Check reduced motion, pinch zoom, screen-reader labels/results, keyboard form navigation, and existing multiplayer harness independently. Report device/browser versions and observed results; none are claimed passed here.

Run locally:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm run dev:lan
```

Mac: `http://127.0.0.1:3010/demo/playground/`. iPhone: `http://MAC_WIFI_IP:3010/demo/playground/` on the same authorized LAN. Use the current Mac Wi-Fi IP; no public tunnel. Ctrl-C stops the server.

M05/M07 release gates, WASM chunk warning, weak shadows, experimental fairness restrictions, browser/Node24/CDN/offline/real-network and release documentation requirements remain unchanged. No B02, M07, commit or publication.
