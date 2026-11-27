# Milestone 03 checkpoint preparation

Status: technically ready for Helper review; no staging or commit performed by Worker.

Base: branch main, last local checkpoint 851d8e6 (`chore: verify FreeDice proof of concept`). M03 accepted within documented scope with 11/11 user-reported final manual PASS and 88 automated tests. Known exceptions and future work remain in PROGRESS/TESTING/DECISIONS.

## Intended contents

- Master Plan's approved interaction, future persistence/duration requirements and experimental fairness coverage amendments.
- PROGRESS/DECISIONS/TESTING and architecture documentation.
- Demo glass table, debug tools, feedback/preferences, profile selection, actual-duration reporting and results UI.
- Internal rendering/camera/input/physics/audio/results modules, dimension/face definitions and lifecycle utilities.
- Routine regression tests and opt-in calibration/measurement scripts with raw reports and investigation notes.
- This checkpoint guide.

No dependency/version changes are pending. Dependencies, generated dist/build/coverage, local environment files and macOS metadata are excluded by .gitignore. Existing user-approved external background URL remains demo-only. Calibration reports/scripts are developer artifacts, not production profile promotion or fairness certification. Current public entry is still the foundation marker; public API/runtime package work belongs to M04.

## Manual commands (only after Helper accepts the checkpoint)

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
git status --short
git add -- MASTER_PLAN.md PROGRESS.md DECISIONS.md TESTING.md demo docs scripts src tests
git diff --cached --check
git diff --cached --stat
git diff --cached
```

Review that the staged file set still matches the intended contents before making the local checkpoint. Suggested commit message:

```text
chore: complete FreeDice core experience milestone
```

After approval/review, the user can create and inspect it locally:

```sh
git commit -m "chore: complete FreeDice core experience milestone"
git log -1 --format='%h %s'
git status --short
```

Expected working tree after committing only the reviewed M03 set: clean if no newer/unrelated changes have appeared. Do not discard any such changes. No remote, push, publication or M04 start is authorized by these commands.
