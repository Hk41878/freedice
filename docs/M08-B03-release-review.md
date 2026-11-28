# M08-B03 release preparation review

## Owner confirmations

- Repository: https://github.com/Hk41878/freedice ; website: https://freedice.aclub.it/ ; approved npm name/version: `freedice@1.0.0`.
- Website manual verification: **7/7 PASS**, owner reported. M08-B02 closes within that verified scope. This does not establish published Pages deployment from this checkout.
- Existing Git author email exposure was explicitly accepted. No history rewrite.

## Remote history and 404 protection

Local `main` is `2108bb0` with M08 changes uncommitted and no remote configured. Public GitHub `main` is `9cf8cb556b7cf67d979f23766dadcfc44be6d3f7` with five commits and files `404.html`, `CNAME`, and `example`. These are independent histories. Remote `CNAME` is `freedice.aclub.it`. The remote custom `404.html` is 4,642 bytes, SHA-256 `3d4eaeeca91f44f24de0815955d91ff8c816666dd85869bd409f2850872f2de2`; the live `https://freedice.aclub.it/404.html` returned HTTP 200 with exactly the same hash. The local site builder deliberately creates no 404. The manual Pages workflow copies the repository-root 404 after integration or fails if the page is unavailable. Public repository metadata reports `has_pages: true`, but the unauthenticated Pages settings API returned 404; exact build-source settings are not independently verified.

Preserve both histories with a normal merge using `--allow-unrelated-histories`, retaining the remote 404 and CNAME. Inspect the merge before pushing. Never force-push. The remote may advance; fetch/reconcile again before a normal push if rejected. The remote `example` placeholder is harmless and can be reviewed for later cleanup only with authorization.

## Registry and package

`npm view freedice version --registry=https://registry.npmjs.org` returned E404 on 28 November 2026, matching the owner's observation. This does not reserve the name; npm ownership, policy or another publisher can change availability before publication. Package metadata has repository, homepage, issue tracker, MIT license, exact dependencies, ESM export and declaration path. `private: true` remains an intentional publication guard until the owner authorizes the final publish step.

`npm pack` produced `freedice-1.0.0.tgz`: 57 allowlisted files, 1,857,415 packed bytes, 5,204,844 unpacked bytes. It includes `dist/`, README, GUIDE, LICENSE, third-party notices and changelog, with no unexpected source/demo/tests/raw evidence. Installation of this tarball into an independent temporary consumer succeeded offline, adding 10 production packages. JavaScript import/construct/destroy and strict TypeScript standalone/controller/spectator examples passed. The entry uses relative lazy imports. The proposed version-pinned jsDelivr entry is documented as unavailable/unverified until npm publication; complete CDN delivery and browser import remain a post-publication gate.

## Mandatory release disclosure

README, GUIDE, homepage and generated `/docs/` state that **production physical fairness certification FAILED**, with observed face/total bias and no fairness-critical suitability. Experimental short-gesture remembered-face dependence is identified as prototype-only. Separately passing fallback statistical cohorts are not used as physical fairness evidence. The owner-approved M07 limited-verification exceptions remain explicit: actual WebGL context restoration, retained resources/leaks, controlled cold-start/GPU presentation, Edge/Android coverage, and exact missing device/OS details. This is a limited-verification release, not unconditional verification.

## Exact owner commands after final approval

From the project root, after reviewing the intended files and deciding to publish:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm pkg delete private
npm run verify
npm run build:site
npm pack --dry-run
git status --short
git add -A
git diff --cached --check
git diff --cached --stat
git diff --cached --name-only
# Inspect the staged files, especially notices, workflow, website and absence of raw evidence.
git commit -m "docs: prepare FreeDice v1.0 release"
git remote add origin https://github.com/Hk41878/freedice.git
git fetch origin
git merge --allow-unrelated-histories --no-ff origin/main -m "chore: integrate GitHub Pages history"
shasum -a 256 404.html
cat CNAME
git status --short
git log --graph --oneline --decorate -n 16
# Confirm the 404 hash above and CNAME before the normal push.
git push -u origin main
```

If `origin` already exists, verify `git remote -v` and omit `git remote add`. If merge conflicts occur, inspect and resolve them while keeping both histories and the exact remote 404. Do not continue to push until the tree is clean and the 404 hash matches. If the push is rejected because the remote advanced, fetch and merge the new remote tip; do not force-push.

For package publication, after Git integration and final owner approval:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npm login
npm whoami
npm view freedice version --registry=https://registry.npmjs.org
npm pack --dry-run
npm publish --access public
npm view freedice@1.0.0 version
```

The `npm view` before publication is expected to return E404 while the name is free; a non-E404 response needs review before continuing. `npm publish` may require npm account verification/2FA. Never publish while `private: true` remains. After publication, verify a real npm install and browser CDN import of the pinned ESM entry and all lazy chunks before claiming CDN support.

For the website, set GitHub Pages build source to **GitHub Actions** in repository settings if not already configured. Confirm the custom domain and 404. After push, the owner can manually dispatch and watch the workflow:

```sh
gh workflow run pages.yml --repo Hk41878/freedice --ref main
gh run list --repo Hk41878/freedice --workflow pages.yml --limit 1
FREEDICE_RUN_ID=$(gh run list --repo Hk41878/freedice --workflow pages.yml --limit 1 --json databaseId --jq ".[0].databaseId")
gh run watch "$FREEDICE_RUN_ID" --repo Hk41878/freedice
```

Confirm the selected run ID belongs to this dispatch if multiple runs exist. Verify `/`, `/demo/`, `/docs/`, `/404.html` and the custom domain after deployment. GitHub release creation and any CDN claim require separate final approval and verification.

Final `npm run verify` passed lint, strict types, production build, smoke and 208 tests/41 files. `npm run build:site` passed with the existing WASM chunk warning. Static route/asset/fragment checks, fairness disclosure presence, CNAME and package-lock metadata checks passed. `git diff --check` passed.

## Remaining blockers

Publication authorization, removal of the private guard, local/remote history merge, authenticated Pages settings review, GitHub Pages deployment, npm ownership/publication, actual CDN and public installation checks. The large embedded-WASM warning and the accepted fairness/browser verification exceptions remain disclosed. No push, commit or publication occurred during M08-B03 preparation.
