# M06 closure review

**Disposition: M06 verified and closed within the Master Plan scope.** User confirmation: B01 13/13 manual checks PASS and B02 10/10 PASS, 23/23 aggregate. No additional item-by-item claims are inferred. Final automated suite: `npm run verify` PASS, 193 tests across 34 files; demo build and `git diff --check` PASS. Existing WASM chunk warning remains.

| M06 requirement | Evidence |
|---|---|
| Working standalone demo, actual rolling | Dedicated `/demo/playground/` page uses the public `FreeDice` API and physical preview. Legacy demo, diagnostics and multiplayer harness remain separate. |
| Interactive supported customization | Groups expose the supported editable public appearance/geometry, glass, supported physics, sound, vibration, results, performance, persistence-scope options. Fixed two D6 and fixed camera angles are accurately described; authority/mode remains host controlled. Public API validation including cross-field physics safety is authoritative. |
| Defaults, feedback and lifecycle | Restore uses public defaults; invalid updates preserve active configuration. Preview configuration is committed only while closed. Host Close/Recover UI respects active lifecycle constraints. |
| Export and import | Canonical JSON of applied settings, bounded pasted/file import, strict public-option validation, safe errors, local download and clipboard fallback. Round-trip and rejection tests pass. Persisted roll values and authority are excluded. |
| Copyable standalone and multiplayer integration | Generated JS and TS variants have syntax checks; both TS examples compile strictly against actual built declarations. Local build artifact import avoids unpublished npm/CDN URLs. Host provides transport, authentication, authorization, turns and authority epochs; client results are not tamper proof. |
| Responsive/mobile usability | Responsive implementation plus user-confirmed 23 aggregate manual passes across B01/B02. Do not infer individual per-device results beyond user reports. Further platform/accessibility release gates remain M07. |
| Playground isolated from library; no backend | Separate demo entry and public API imports; local CSS background; no mandatory external assets/services. Existing multiplayer integration behavior retained. |
| Production-ready playground build | `npm run build:demo` PASS, including playground/multiplayer/diagnostics/legacy entries. M06 complete; final npm/CDN integration verification and distribution remain assigned to M08. |

## Repeated-roll test investigation

Confirmed test defect: the wait condition included rolling and settling but excluded the valid recovery state, so it stopped on recovery and asserted a result before stepping again. The timeout branch was unreachable within its loop. The corrected regression uses four deterministic test RNG seeds, explicitly injects a cocked pose to require recovery, steps through recovery and requires 12 exactly-once results per seed, cancellation/reopen usability and no runtime errors. Real Rapier completes after test-only fault injection. No production physics or RNG changes. This is separate from the earlier intermittent iPhone interaction freeze; that symptom's root cause remains unconfirmed. User's reported12-consecutive-roll iPhone pass is recorded independently.

## M07 and M08 handoff

Keep all M07 gates listed in `docs/M05-closure-review.md`, including browser/OS matrix, full accessibility review, actual GPU restoration, resource measurements, initialization/cold-start P95, and fairness/reliability verification. M06 does not start M07. Final npm/CDN installation and consumption, published artifact/export integration and distribution verification remain M08 work; no package was published or externally installed. Preserve README/license/notices, Node24, offline/CDN and other release blockers. No commit, push or publication has occurred.

## Checkpoint staging review instructions

The M05 checkpoint is `9ec6eac`; this M06 work remains unstaged and uncommitted. Review the complete intended M06 diff before committing:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
git status --short
git add DECISIONS.md PROGRESS.md TESTING.md scripts/build-demo.mjs demo/playground docs/M06-B01-playground.md docs/M06-B02-integration.md docs/M06-closure-review.md tests/routine/playground.test.ts tests/routine/playgroundSharing.test.ts tests/routine/runtimeIntegration.test.ts
git diff --cached --check
git diff --cached --name-status
git diff --cached
```

Confirm the staged files contain no local secrets or build/dependency output. Commit only after Helper review and user authorization. Suggested message: `feat: complete FreeDice playground`.
