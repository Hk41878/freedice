# FreeDice — Codex Working Instructions

## Project and responsibilities
FreeDice is an independent, free, open-source, reusable 3D dice library targeting v1.0, under the MIT license and a mandatory €0 project budget. It has no dependency on Business Game, AClub.it, or other projects.

ChatGPT Helper manages planning, architecture, approved batches, acceptance criteria, technical reviews, and progress tracking. Codex Worker implements only explicitly authorized batches, maintains the repository, tests, debugs, optimizes, documents, and produces builds. The user transfers instructions and reports between them.

## Scope and continuity
- Follow the complete approved requirements in [MASTER_PLAN.md](MASTER_PLAN.md), plus the current batch instruction.
- Work only within the authorized batch. Do not silently simplify requirements, add unapproved features, or proceed to another batch.
- Preserve existing files and work. Never perform destructive operations without authorization.
- Do not publish, expose, or create public services or repositories without explicit authorization.
- Keep mandatory cost at €0; no paid dependencies, APIs, subscriptions, keys, or mandatory backend/hosting.
- Preserve unresolved technical decisions as pending until approved or settled by authorized implementation evidence.

## Verification and reporting
- Do not claim a check or requirement is complete unless it was actually verified.
- Distinguish implemented, verified, failed, pending, blocked, and unverified work. Count only verified work toward completion.
- Run tests and checks required by the current batch or approved plan; report commands and material results accurately. Do not add or run unrelated tests.
- Update [PROGRESS.md](PROGRESS.md) and [TESTING.md](TESTING.md) only with evidence-backed status.
- ChatGPT is responsible for progress and report review; the user performs visual/experience and real-device checks identified in the plan and gives final approval.

## Usage optimization
- Read the relevant instructions and files first; avoid unnecessary repository-wide analysis and expensive browser automation.
- Prefer focused searches, minimal changes, and targeted verification.
- Do not install dependencies unless the authorized batch requires it. Honor the €0 constraint.

## Git and publication safety
- Do not create commits or remotes unless expressly authorized for the batch.
- Do not force-push, publish packages, deploy, or expose endpoints without explicit user authorization.
- Keep secrets and local environment files out of version control. Review status before reporting changes.


## Reusable routine verification
- The user can run `npm ci` then `npm run verify` locally without AI assistance. `verify` runs lint, build (including strict typecheck), routine tests, and existing smoke checks in dependency order; it stops on the first failure.
- Use focused scripts (`lint`, `typecheck`, `test`, `smoke`, `build`) when investigating a failure. The smoke check requires a current build. See TESTING.md for exact commands and expected results.
- Scripts must not auto-fix source, apply dependency fixes, access paid services, or run expensive extended simulations. Build output in dist is generated; npm ci installs locked local dependencies.
- Add routine tests under tests/routine using *.test.ts; keep future extended fairness, physics stress and performance tests outside that directory. Do not implement or run extended tests without batch authorization.
- Reuse the existing Three.js/Rapier smoke check rather than duplicate it. Avoid repeated full-suite runs after a passing run unless changes, failures or unresolved concerns justify them.
