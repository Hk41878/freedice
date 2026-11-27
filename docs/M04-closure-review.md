# M04 closure review — Helper accepted (2026-11-27)

2026-11-27: user confirms the multiplayer animation regression fixed, all156 automated tests and all6 latest manual regression checks PASS. The regression-specific suspension is lifted. Manual evidence is aggregate user-reported acceptance, not a newly executed Worker browser session or a per-device matrix. No suite rerun for this documentation-only continuation.

## Milestone Definition of Done — all seven criteria PASS

Helper approves M04 closure within the verified scope. Criteria are from MASTER_PLAN.md, Milestone04 (Phases09/10/11/15). Statuses below refer to existing evidence and accepted scope; no previously pending unrelated manual/device checks are promoted.

| Criterion | Existing evidence | Closure status |
|---|---|---|
| Reusable public API | Typed FreeDice entry, lifecycle methods/events/configuration, demo consumes runtime; B01 Helper approval and8 user manual passes; publicApi/runtimeIntegration tests; packed package-name ESM consumer import/construction/destroy and NodeNext declaration consumer. | **PASS** — private local export map and declarations resolve; no published release claimed |
| Advanced customization | Typed validated size/appearance/physics/presentation config; cross-field checks, transactional updates, persistence; customization tests and API guide. | **PASS** for supported settings. Optional duration targets/profiles are **DEFERRED** pending independent fairness/realism verification and approval. |
| Valid lifecycle transitions | Local/spectator state guards, invalid-operation/failure recovery, epoch changes and cleanup tests; accepted latest regression suite. | **PASS** on existing automated evidence; full suite not rerun for documentation-only closure. |
| Independent instances | Per-instance worlds/resources/DOM/events/cache, no spectator physics,0/1/3/8/16 protocol spectators and real-runtime five-spectator test. | **PASS** within verified scope; real-network synchronization and universal capacity claims are deferred. |
| Exactly-once result events | Local physical result separated from spectatorResult, ID/epoch validation, duplicate/late/recovery tests; spectatorTimeline covers9 rolls/3 spectators/3 epochs. | **PASS** on existing automated evidence and accepted latest regression report. |
| Complete resource cleanup | Renderer/observer/input/audio/physics/DOM/replication disposal tests, partial/late initialization cleanup and lifecycle regressions. | **PASS** for covered disposal paths; browser heap/GPU leak instrumentation is deferred. |
| Future-ready result authority interfaces | Explicit host authority/epochs, serializable poses/timing/results, transport-independent controller/spectator interfaces and local harness. | **PASS** for transport-independent interfaces; real network, authentication/authorization and anti-cheat remain host responsibilities/later work. |

Latest routine suite:156 tests /29 files, lint zero warnings, strict TypeScript, production/declaration build and Three.js/Rapier/compiled-API smoke PASS, with independent user confirmation of all156. User reports6/6 latest manual regressions PASS. No unreported individual checklist cases are marked passed. Latest demo-build evidence remains the recorded152-test slingshot-correction build; the later156-test suite rebuilt the library but did not rerun the demo build.

## M04-B03 duration-scope decision and verification — 2026-11-27

Helper confirms natural physics-based roll duration remains the production behavior. Optional configurable target-duration profiles are deferred until independent fairness and realism verification is complete and Helper approves reconsideration. The Master Plan retains the original natural-duration requirement and marks only the optional public target as deferred. The public API exports/settings do not include target/profile controls; validator regression coverage rejects unsupported duration/profile fields. `npm run verify` passes (156 tests /29 files); `npm run build:demo` and `git diff --check` pass. This is a scope decision and API-surface verification, not a fairness certification. Demo-only advisory/experimental controls remain separate from the library; no profile is production-enabled.

## Final M04 packaging verification — 2026-11-27

`package.json` now maps the ESM root to `dist/freedice.js`, maps types to `dist/index.d.ts`, exposes only `.` and allowlists `dist/` in the package. `scripts/fix-declarations.mjs` post-processes declaration specifiers to explicit `.js` paths so NodeNext consumers resolve them. `npm run build` PASS; a packed archive extracted into a temporary independent consumer imported `freedice-working` by package name, constructed without a DOM, and destroyed cleanly. A TypeScript NodeNext consumer resolved `FreeDice`, `FreeDiceOptions` and `RollResult` through the archive declarations, using the installed @types root. `npm pack --dry-run --json` PASS:42 files,1,833,168 compressed bytes /5,139,292 unpacked; only package.json and dist outputs were included, excluding source, demo, tests, docs and node_modules. `private:true` remains. A first attempt hit a pre-existing permission error in the user's npm cache; rerunning with a temporary cache succeeded without changing/fixing the user cache.

No README or LICENSE file exists in the current pack allowlist, and the package name/version remain temporary/private; release documentation, final license notices, npm installation from a registry and public distribution checks remain deferred to later release scope. No actual `npm publish` was attempted.

## Preserved deferred requirements and later work

Helper explicitly accepts M04 within the seven verified criteria above. Six latest manual regression checks are user-reported PASS in aggregate; they do not establish every earlier persistence restart/storage-policy, customization/device or numerical performance check. Keep those individual checks pending where previously recorded. Also retain browser compatibility, Node24, actual separate-device networking, CDN/offline delivery, performance budgets/optimization and heap/GPU measurements for their later milestones. Natural physics duration remains the production default; optional target profiles await independent fairness/realism verification and approval.

No new known unresolved spectator-animation defect is being reported after user acceptance. These are scope/evidence reconciliation items, not a request to repeat the already passed regression suite.

## Preserved limitations and later work

Weak table shadows remain accepted/deferred; large-chunk warning; iOS vibration accepted limitation and physical vibration on supported devices pending; Node24 execution; broad browser/device/CDN/offline compatibility; numerical FPS/cold-start/memory testing; full README/release/distribution obligations; comprehensive fairness across production, custom physics and experimental3s/refined5s cohorts. No8s candidate or experimental profile is promoted to production. Client results/storage are not secure authority; networking/authorization remain developer-managed. The four-player harness is illustrative, not a library spectator limit.

## M04 local checkpoint commands

Current base checkpoint: `2317d52` on `main`. M04 files remain uncommitted. After reviewing the staged diff, the user can create the checkpoint manually:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
git status --short
git add AGENTS.md MASTER_PLAN.md PROGRESS.md DECISIONS.md TESTING.md .gitignore package.json package-lock.json tsconfig.json tsconfig.build.json vite.config.ts vitest.config.ts eslint.config.mjs src demo docs scripts tests
git diff --cached --check
git diff --cached --stat
git diff --cached
git commit -m "feat: complete FreeDice library architecture"
git status --short --branch
git rev-parse --short HEAD
```

The explicit paths omit ignored generated outputs and `node_modules`. Review the staged diff carefully before running the commit command. No staging or commit was performed by Codex.
