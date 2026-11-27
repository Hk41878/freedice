# Focused A+B readiness review

**Recommendation: do not integrate A+B into production.** The focused investigation resolves the short-gesture concern negatively: the existing600ms prototype does not substantially randomize a50ms release. No new motion/physics parameters were tuned, no rejected candidate or certification was rerun.

Predefined diagnostic: A+B and its retain-start/no-random-target ablation,16 matched launch seeds ×six equal-face starting pairs ×two gesture modes ×50/900ms=768 pairs. All768 completed,0 errors, exactly one result each. Actual public runtime, existing A inertia and corrected B event ordering reused. All protected prototype evidence hashes unchanged. Files: fairness-ab-focus-equal-16.json (all rows) and fairness-ab-focus-summary.json. Starting pairs are[f,f], not all36 pairs; do not infer joint-die independence from them.

## Findings

- At50ms, changing remembered starting faces while holding target/launch seeds fixed changes release orientation by an average1.885rad (~108°), maximum nearπ. At900ms the mean difference is.000488rad swipe/.000132rad slingshot (~.028°/.008°). These are pose comparisons, not statistical outcome-bias estimates.
- Enabling random-target mixing versus retaining the initial orientation changes50ms release poses by only.00241rad on average (~.138°). The quintic interpolation has reached only~.51% of its target weight before smoothing. At900ms the ablation difference averages2.191rad. This isolates that most short-gesture behavior is retained orientation/wobble, not completed random-target mixing.
- Matched-seed outcomes also change when starting faces change (78/80 swipe and79/80 slingshot pair comparisons at50ms). Deterministic outcome changes are expected under different physical initial conditions and do NOT by themselves prove different probability distributions. Even tiny late pose changes can alter physical outcomes; do not equate chaos sensitivity with unbiased mixing.
- Each conditional table has only96 pairs and fails expected-cell adequacy. No absence-of-bias claim can be made. Shared launch seeds across initial faces create paired observations, so the stored asymptotic contingency p values are exploratory only, even aside from sparse counts. Larger tests should use independent per-cell streams, as in the optional command below.
- Remembered display before interaction, no orientation jump at down, exact displayed→physics release, actual settling and exactly-once results pass. Maximum numerical down/release discrepancies are4.22e-8/5.97e-8rad. Existing completed60/120Hz spectator first-packet and result audits remain valid and were not repeated. No protocol or gesture-threshold change.

## Readiness and next action

A+B cannot currently be approved as a fairness correction for all supported gesture durations. Smoothness and correct pose handoff are verified in the modeled cases, but short releases remain initial-orientation-dependent, and conditional outcome fairness has NOT been established. Neither forcing a full rotation into50ms, delaying release nor snapping at release is authorized. No production change is recommended now.

The next evidence gate is a predeclared, adequately sized conditional outcome diagnostic—not another full certification. If initial-face dependence in outcomes is confirmed, Helper must review an interaction/mixing design that preserves the existing early-release behavior, or approve further isolated physical-mixing research. A uniformly sampled target alone is insufficient. A larger run is optional for the user; current negative readiness conclusion does not require it. All original2pp/5%/.000002 thresholds and release gates remain unchanged.

## Commands

The small completed diagnostic refuses to overwrite its evidence:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npx vitest run --config vitest.ab-focus.config.ts
node scripts/summarize-ab-focus.mjs
```

Optional larger diagnostic, **not executed by Worker** (36864 rolls, several minutes):

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
FREEDICE_AB_FOCUS_SEEDS=128 FREEDICE_AB_FULL_PAIRS=1 FREEDICE_AB_INDEPENDENT_SEEDS=1 npx vitest run --config vitest.ab-focus.config.ts
```

Outputs fairness-ab-focus-full-independent-128.json separately. All36 remembered starting pairs; both modes and durations; A+B and ablation; independent preallocated SHA seed streams per initial-pair cell. Test source partitioning is diagnostic only; production forces/RNG never depend on stored faces. Each arm/mode/duration contains4608 pairs, enabling adequate conditional-cell counts in ordinary cases. Check actual adequacy before interpreting tests, retain all failures and compare effect sizes/uncertainty against original thresholds; a nonsignificant test cannot certify independence. The command does not run certification or other candidates and refuses existing output. Do not rerun to obtain passing results.

Verification: the focused runtime test PASS (768 observations), focused ESLint and strict TypeScript PASS, whitespace PASS. No browser automation, production source change, new certification, B02, commit, push or publication.
