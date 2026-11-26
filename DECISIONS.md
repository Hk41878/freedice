# FreeDice Decisions

## Approved constraints and choices

| Topic | Decision | Status |
|---|---|---|
| Working name | FreeDice (temporary; final name remains to be selected and checked) | Approved as temporary |
| License | MIT | Approved |
| Mandatory budget | €0 | Approved |
| Language | TypeScript with strict type checking | Approved |
| Graphics | Three.js | Approved |
| Physics | Rapier | Approved |
| Build system | Vite | Approved |
| Audio | Web Audio API, procedural audio | Approved |
| Architecture | Framework-independent reusable library | Approved |
| Distribution targets | GitHub, npm, CDN | Approved target; publishing needs explicit authorization |
| Independence | No dependency on Business Game, AClub.it, or other existing projects | Approved |
| External publication | Requires explicit user authorization | Approved constraint |

## Pending technical decisions

Do not finalize these without implementation evidence and authorized review: future dependency upgrades; exact physics coefficients; release-boundary position; API signatures; maximum supported dice count; bundle-size budgets; performance thresholds; statistical acceptance thresholds. The final package name and project branding are also pending.

Dependency versions selected in M01-B03 are recorded below; other pending decisions remain unresolved.


## M01-B03 — Dependencies and build configuration (2026-11-26)

- Temporary package `freedice-working@0.0.0`, `private: true`, MIT metadata, ES modules. No final package name or API selected.
- Exact runtime pins: Three.js 0.187.0; @dimforge/rapier3d-compat 0.21.0. Exact development pins: TypeScript 7.0.2; Vite 8.4.0; @types/three 0.187.0; @types/node 24.19.4. npm lockfile retained; npm 11.6.2 recorded in packageManager.
- Recommended reproducible LTS baseline: Node 24.22.3, recorded in `.nvmrc`. Installed Node 25.2.1/npm 11.6.2 passed current checks; no system runtime was changed. Node 25 is not LTS and is outside its supported lifecycle by the batch date. Node 24 baseline execution remains unverified. Package engines allow Node 24 and the currently installed 25 so this batch can run without a system change. This is tooling compatibility, not a recommendation to retain Node 25.
- Vite's published engine range is ^20.19.0 || >=22.12.0; installed Node 25 and recommended Node 24 satisfy it. TypeScript's published minimum is Node 16.20.0. Registry metadata and actual build results were checked rather than assuming compatibility.
- Rapier compatibility distribution embeds base64 WASM and supplies its own TypeScript declarations and ESM export. Explicit async `init()` is required. It avoids WASM asset-path/fetch and bundler-plugin setup, supports future bundled offline use and CDN imports, but increases JS payload and removes independent WASM caching. The regular rapier3d distribution may offer separate WASM assets with more integration work. Compat is selected for this foundation; actual browser/CDN/offline delivery and size budgets remain to be tested later.
- Vite library mode emits ESM targeting ES2022. TypeScript strict checking includes unchecked-index and exact optional-property checks; declaration output is generated separately by tsc. No dependency externalization or final distribution exports are fixed yet. Current marker entry is temporary and does not bundle runtime dependencies; its size is not a library performance benchmark.
- `dev` binds to localhost; it was not started. `build` checks types, builds JS, then emits declarations; `smoke` uses Node assertions without a testing framework or any simulation.
- Direct licenses: Three.js, Vite and declarations MIT; TypeScript and Rapier Apache-2.0. Lockfile license set: MIT, Apache-2.0, ISC, BSD-3-Clause, MPL-2.0. MPL-2.0 belongs to Vite's Lightning CSS tooling; no modifications were made to it and the marker output includes no third-party runtime code. Preserve notices and satisfy applicable redistribution/source obligations when packaging dependencies. Release license compliance remains pending; no paid dependency was introduced.
- Security: npm audit reported zero known vulnerabilities on the batch date. This is registry advisory coverage, not a guarantee of security.

Sources: [Vite requirements](https://vite.dev/guide/), [Rapier distributions and initialization](https://www.rapier.rs/docs/user_guides/templates/getting_started_js/), [Node release schedule](https://github.com/nodejs/Release), [Node 24 release](https://github.com/nodejs/node/releases). Exact package versions, engines and licenses were read from the npm registry and installed package/lockfile metadata.


## M01-B04 — Tooling compatibility blocker (2026-11-26)

No dependencies changed. npm registry metadata for typescript-eslint 8.74.0 declares TypeScript >=4.8.4 <6.1.0, excluding the existing 7.0.2 pin. Its ESLint peer range includes ^10.0.0; ESLint 10.15.0 and @eslint/js 10.0.1 otherwise meet installed Node requirements. Vitest 4.1.12 is a candidate compatible with Vite 8 and Node 25; latest Vitest 5.1.2 excludes Node 25. All are candidates only, not installed selections.

Pending user/Helper decision: authorize selecting an exact supported TypeScript version below 6.1 and rerun the M01-B03 compatibility checks, or retain TypeScript 7 and defer typescript-eslint until supported. Do not force peer installation or silently replace dependencies. No public API or architecture change is proposed.

Source: [typescript-eslint supported versions](https://typescripteslint.com/users/dependency-versions/), corroborated by npm registry peer metadata. Source module boundaries are documented in docs/architecture.md; routine/extended test separation is documented in tests/README.md.


## M01-B04 continuation — Resolved tooling selection (2026-11-26)

User authorized a compatible stable TypeScript selection. TypeScript 6.0.3 replaces 7.0.2; strict options remain enabled. Registry metadata confirms TS 6.0.3 requires Node >=14.17 and fits typescript-eslint 8.74.0's >=4.8.4 <6.1.0 peer range. ESLint 10.15.0 fits its ^10.0.0 peer range; @eslint/js 10.0.1 requires ESLint ^10.0.0. Vitest 4.1.12 supports Vite ^8.0.0 and Node >=24, covering the unchanged Vite 8.4.0 and installed Node 25.2.1. Vitest 5 was not selected because its engine range excludes Node 25. No unrelated direct dependencies changed. Actual clean-install/build/test/lint results confirm this combination works in the current environment; Node 24 execution remains unverified.

New exact development pins: vitest 4.1.12, eslint 10.15.0, @eslint/js 10.0.1, typescript-eslint 8.74.0. These tools are MIT licensed. Runtime pins remain Three.js 0.187.0 and Rapier compat 0.21.0; other development pins remain Vite 8.4.0, @types/three 0.187.0 and @types/node 24.19.4.

ESLint uses flat recommended JS and TypeScript rules without type-aware linting; strict typechecking remains tsc's responsibility. Vitest uses a separate Node config with tests/routine/**/*.test.ts as the only routine test pattern; no-test runs fail. Test/config TypeScript files are included in strict checking while declaration generation remains limited to src. Existing module import/WASM smoke checks are reused; the routine test verifies the TS source entry, and smoke verifies the built ESM and dependencies. No public API was finalized.

`verify` chains lint → build (typecheck, Vite, declarations) → routine tests → smoke with &&. This checks types once and ensures build artifacts exist before smoke. Commands perform no automatic fixes and require no external service at execution time after dependencies are installed. Framework dependencies are development-only; inspected production JS/declarations contain only the marker.

License review: lockfile identifiers are MIT, Apache-2.0, ISC, BSD-2-Clause, BSD-3-Clause, BlueOak-1.0.0 and MPL-2.0. These permit the intended commercial use under their conditions. Preserve copyright/license/disclaimer notices for redistributed dependencies; Apache-2.0 requires license/notice retention and modification notices where applicable; BSD-3-Clause prohibits endorsement claims; MPL-2.0 imposes file-level source obligations for covered code if distributed/modified. BlueOak and permissive licenses also require notice retention. Lightning CSS remains MPL development tooling, unmodified. No third-party code is in the current marker output. Installed dependency license/notice files were retained; full release notice assembly remains a later packaging task. FreeDice MIT metadata is unchanged; no paid service or proprietary asset was introduced.

npm audit: zero known vulnerabilities on 2026-11-26. No audit fixes applied. This resolves the earlier blocker; historical inspection notes above remain for traceability.


## M01-B05 — Foundation acceptance clarification (2026-11-26)

ChatGPT Helper reviewed the reported acceptance gap and clarified Node 24 LTS execution is not required for Foundation acceptance. Record it as a pending compatibility check; do not claim verified. Existing successful full suite on Node 25.2.1 satisfies the Foundation verification requirement. Browser, CDN and offline compatibility remain pending. No dependency or runtime changes made.
