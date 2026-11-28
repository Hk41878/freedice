# M08-B02 website preparation

The source in `website/` builds a static GitHub Pages site for `freedice.aclub.it`. `npm run build:site` writes `build/site/` with `/`, `/demo/`, `/docs/`, local assets and `CNAME`. The homepage and playground invoke the actual public `FreeDice` class. `/demo/` reuses the verified production playground source; the website does not expose experimental duration profiles or the development-only physics harness. `/docs/` renders the complete GUIDE.md at build time, so guide edits require a rebuild. The hero art is CSS/text and no external image, font, API or paid service is required.

`/.github/workflows/pages.yml` is manual dispatch only. It builds on Node 24, copies an existing repository-root `404.html` if one is available or fetches the currently deployed `https://freedice.aclub.it/404.html`, and refuses deployment if no nonempty existing page can be obtained. The site build itself never creates `404.html`. The local checkout has **no Git remote and no 404 file**. M08-B03 subsequently inspected the public repository and live domain: their custom 404 files match by SHA-256; deployment preservation remains pending the local/remote history merge and workflow run. Before dispatch, verify the existing page source and make it available as repository-root `404.html` or ensure the live URL returns the intended custom page. Do not substitute a generated error page.

The owner later supplied the GitHub repository URL, and the homepage now links it. The npm page is labelled pending and is not described as available. The approved package name/version is `freedice@1.0.0`; `private: true` remains. The owner reports an npm registry E404, which is availability evidence at that time, not publication. Final repository link and package publication belong to later authorized release steps.

The homepage and docs prominently disclose the failed production physical fairness certification, separate experimental remembered-face dependence, separate fallback statistical results and accepted M07 limited-verification exceptions. Natural physics and multiplayer trust boundaries are described in GUIDE.md. Release copy must keep these statements visible.

Validation: `npm run verify` passed 208 routine tests/41 files, lint, strict types, production build and smoke. `npm run build:site` passed with the existing large embedded-WASM chunk warning. Static checks found all three route files, 15 output files, valid internal href/src targets and fragments, correct CNAME, and no generated 404. `npm pack --dry-run` listed 57 expected package files for `freedice@1.0.0`. The owner later reported all 7/7 website manual checks PASS; GitHub Pages deployment from this checkout remains pending.

## Focused manual review

1. At desktop and phone widths, review homepage layout, contrast, keyboard focus and fairness notice prominence.
2. Open Try the dice; perform a swipe, slingshot, keyboard roll, result Continue and close. Verify no page scroll trap.
3. Visit `/demo/`; confirm the full playground, configuration validation/export and live preview work. Check it contains no experimental duration controls.
4. Visit `/docs/`; follow sidebar anchors, inspect code/tables and confirm fairness and accepted limits are readable on mobile.
5. Before GitHub Pages dispatch, confirm the owner's custom 404 content is obtainable by the workflow, and set the final GitHub repository link when its URL is known.

The owner later supplied https://github.com/Hk41878/freedice and confirmed all seven website manual checks PASS. The homepage now links the actual repository. Earlier pending-link and manual-review statements above are historical B02 preparation notes.
