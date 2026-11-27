# A+B diagnostic memory fix

The old runner retained all launch/result rows until completion and serialized a large final object. More importantly, Vitest spy histories retained every createCollider argument/return value (including world/body/collider graphs), and fixture mock calls retained DOM arguments. Per-roll cleanup destroyed runtime resources but did not clear these JavaScript references. capture.physics and prototype.initial also retained the last resources. This source audit identifies retention paths consistent with the reported4GB failure; no heap snapshot was available to attribute exact byte shares.

Diagnostic-only changes: append each full observation to JSONL immediately; aggregate eight fixed conditional tables online; count errors without retaining error rows in RAM; clear mock histories and stubbed globals after each disposed instance; drop captured physics/pose references. Final JSON schema2 contains the same allocation/seeds/counts/statistics plus trace path rather than a rows array. Original outputs unchanged. Interrupted runs retain their written observations; existing output/trace refuses overwrite (preserve it before a new attempt). No heap-size increase or forced-GC workaround.

Direct stdout progress every100 rolls includes completed/total, elapsed seconds, estimated remaining time and heap used. ETA is approximate and warms up. Samples, seed strings/order, physical behavior, contingency calculations and acceptance criteria unchanged.

Small validation only:1 seed×36 initial pairs×2 arms×2 modes×2 durations=288 rolls PASS in1.68s test time. Focused ESLint/typecheck/diff checks PASS. A parser typo in the initial edit was corrected before validation data collection. Full-run memory stability is not claimed from this small sample; structural retained data are fixed-size tables plus one row/world, and progress heap readings let the user assess the long run.

Manual full command (36864 rolls, not executed by Worker):

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
FREEDICE_AB_FOCUS_SEEDS=128 FREEDICE_AB_FULL_PAIRS=1 FREEDICE_AB_INDEPENDENT_SEEDS=1 npx vitest run --config vitest.ab-focus.config.ts
```

Outputs: docs/fairness-ab-focus-full-independent-128.jsonl (incremental observations) and .json (summary). No changed fairness conclusions, production source/RNG/physics, new certification, B02, commit or publication.
