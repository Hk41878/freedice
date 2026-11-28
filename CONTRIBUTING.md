# Contributing

FreeDice is MIT licensed and targets a €0 mandatory budget. Before proposing a change, read AGENTS.md, MASTER_PLAN.md, DECISIONS.md and TESTING.md. Open an issue or discuss material API, physics, fairness or protocol changes before implementation. Keep changes within approved scope and avoid paid services or external runtime assets.

Use Node 24 LTS as the intended reproducible baseline (its execution remains unverified here), `npm ci`, then `npm run verify` and `npm run build:demo` when applicable. Add focused tests under `tests/routine`; keep expensive fairness/performance experiments separate. Do not alter statistical thresholds or discard failed evidence. Report exact commands, results, browser/device details and known limits. Never commit `node_modules`, builds, secrets or archived raw evidence. Follow the repository's Git and publication approval rules.

Code contributions are offered under the repository MIT license. Preserve third-party license notices and avoid copying assets or code without compatible rights.
