# M08-B01 documentation and package review

## Completed preparation

- README.md and GUIDE.md cover implemented API, configuration ranges, events, lifecycle, gestures, multiplayer trust boundaries, persistence, fallback, accessibility and compatibility. Both prominently disclose the **failed production physical fairness certification**, observed face/total bias, the distinct experimental short-gesture remembered-face signal, separate fallback sampling results, the owner exception and future correction requirement. Both list accepted M07 limited-verification exceptions.
- LICENSE supplies the FreeDice MIT text. THIRD_PARTY_NOTICES.md includes the installed Three.js MIT, Rapier Apache-2.0 and @types/three MIT license texts. CHANGELOG.md, CONTRIBUTING.md and SECURITY.md are prepared. Runtime dependency package metadata was checked; final binary/source attribution should be reviewed at release assembly.
- `package.json` remains private, version `0.0.0`, temporary name `freedice-working`. The `files` allowlist now includes the documentation/license/notice files alongside dist. No final package name, npm/CDN URL or public availability is claimed.

## Validation

- `npm run build` passed (strict TypeScript, ES build and declarations). Existing large embedded-WASM chunk remains.
- `npm_config_cache=/private/tmp/freedice-npm-cache npm pack --dry-run --json` passed: 57 files, 1,857,119 packed bytes, 5,203,770 unpacked bytes; expected docs, package.json and dist only. No unexpected file in allowlist.
- A runtime ESM import constructed and destroyed a `FreeDice` instance without DOM access. Temporary TypeScript standalone/controller/spectator examples passed strict type checking using Vite client types. The temporary check file was removed. Full routine tests were not repeated because runtime source did not change.
- Targeted current-file and Git-history patch scans for common private-key/provider-token patterns found no match. This is not an exhaustive secret audit. Git history exposes a personal Gmail author email on every inspected commit; publication would expose it. Do not rewrite history without explicit approval. The owner should decide whether to accept the exposure or authorize a separate remediation before public GitHub publication.

## Remaining release blockers

1. Approve and validate final npm package/repository name, then set version `1.0.0` and decide publication metadata; `private: true` must remain until an explicitly authorized release step. Do not publish under the temporary name.
2. Complete final package consumption from the actual release artifact and npm/CDN/offline delivery checks in the later M08 release scope. The dry run and local import do not prove public distribution.
3. Add prominent physical fairness and accepted M07 exception disclosures to the public website. The owner-approved physical fairness criterion remains FAILED, not certified. Do not state suitability for fairness-critical use.
4. Resolve or explicitly accept the author-email privacy exposure before public Git history publication. Review final third-party notices against the exact release bundle and check security/contact routing after the public repository exists.
5. Preserve the unresolved WASM chunk warning, weak table shadows, iOS vibration limitation, experimental duration profiles and accepted browser/GPU/resource/cold-start gaps in release notes.

No commit, publish or production physics change in this batch.

Owner subsequently approved FreeDice / `freedice` / `1.0.0`, reported an npm registry E404, and accepted historic Git author email exposure. Package metadata is updated for M08-B02; `private: true` remains until explicit publication authorization. No history rewrite.
