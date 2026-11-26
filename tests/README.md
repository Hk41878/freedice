# Test layout

Routine tests: `tests/routine/**/*.test.ts`, executed by `npm run test` (Vitest in Node). Add future routine cases here without changing the workflow. No-test runs fail.

`npm run smoke` checks built ESM, Three.js imports and Rapier WASM initialization. Build first or use `npm run verify`; do not duplicate these checks unnecessarily.

Future expensive physics stress, fairness and performance tests must live outside `tests/routine` and require separate explicit commands and authorization. No extended tests are implemented yet. See TESTING.md for standalone terminal instructions.
