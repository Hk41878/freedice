# M07-B01 revised certification results

**Physical status: FAIL.** No early stopping reason.
Attempted 100000; completed 100000; failed 0; recovered 1205 (1.205%). Required100000 physical completions achieved.

Elapsed 214.76s. Node v25.2.1 darwin/arm64. Protocol SHA256 c035a08d4c73138f2887b5ab834c7e2a2de292f723fc6a1eb888abd36d376bb5. Original files unchanged: true.

## Methods and limits

The preregistered v2 protocol ran one attempt using actual public FreeDice/browserRuntime and real Rapier. Only DOM layout/GPU/audio availability are doubles. Scene rectangles model default600px cap and1px borders for three reference host viewports with zero safe-area insets. Actual CSS, device timing, nonzero safe areas and hardware behavior require separate browser verification. All54 strata passed parity; six independent instance-replay pairs matched exactly. Existing production RNG/physics/recovery remain unchanged. Domain-separated SHA256 streams supply schedule/dwell/test gameplay draws only. Native fallback uses the unmodified default crypto sampler. Original failed cohort, diagnostic and protocol remain frozen.

Final effect limits remain2percentage points, recovery≤5%, Pearson per-test p≤.000002 with adequate expected counts≥5. Early confidence-bound looks use a union-bound Hoeffding allocation (details/source in protocol) rather than point-limit peeking. Independence is an assumption for these confidence bounds; serial/within-stratum tests assess evidence but cannot prove it. No new thresholds were chosen after outcomes. No early passing or favorable-sample exclusions.

## Preplanned physical looks

| Completed | Radius (pp) | Reasons |
|---|---:|---|
| 2000 | 5.719 | none |
| 10000 | 2.557 | none |
| 25000 | 1.618 | none |
| 50000 | 1.144 | none |
| 100000 | 0.809 | none |

## Exact faces and totals

| Value | Die A count / % / Wilson95% % | Die B count / % / Wilson95% % |
|---|---|---|
| 1 | 16233 / 16.233 / [16.006, 16.463] | 16383 / 16.383 / [16.155, 16.614] |
| 2 | 16344 / 16.344 / [16.116, 16.574] | 16243 / 16.243 / [16.016, 16.473] |
| 3 | 17343 / 17.343 / [17.110, 17.579] | 17442 / 17.442 / [17.208, 17.678] |
| 4 | 17404 / 17.404 / [17.170, 17.640] | 17245 / 17.245 / [17.012, 17.480] |
| 5 | 17583 / 17.583 / [17.348, 17.820] | 17777 / 17.777 / [17.541, 18.015] |
| 6 | 15093 / 15.093 / [14.872, 15.316] | 14910 / 14.910 / [14.691, 15.132] |

| Total | Count | Observed % | Theory % | Difference pp | Wilson95% % |
|---|---:|---:|---:|---:|---|
| 2 | 2586 | 2.586 | 2.778 | -0.192 | [2.489, 2.686] |
| 3 | 5348 | 5.348 | 5.556 | -0.208 | [5.210, 5.489] |
| 4 | 8351 | 8.351 | 8.333 | 0.018 | [8.181, 8.524] |
| 5 | 11315 | 11.315 | 11.111 | 0.204 | [11.120, 11.513] |
| 6 | 14439 | 14.439 | 13.889 | 0.550 | [14.223, 14.658] |
| 7 | 16668 | 16.668 | 16.667 | 0.001 | [16.438, 16.900] |
| 8 | 14043 | 14.043 | 13.889 | 0.154 | [13.829, 14.260] |
| 9 | 11506 | 11.506 | 11.111 | 0.395 | [11.310, 11.705] |
| 10 | 8273 | 8.273 | 8.333 | -0.060 | [8.104, 8.445] |
| 11 | 5226 | 5.226 | 5.556 | -0.330 | [5.090, 5.366] |
| 12 | 2245 | 2.245 | 2.778 | -0.533 | [2.155, 2.339] |

## Statistical outcomes

Completed physical Pearson tests: 286; significant: die1, die2, totals. Insufficient: none. Point-effect failures: none. Bounds overlapping acceptance bands: die0face6, die1face6. Early-stopped p values below are descriptive only; final Pearson gates were not used to justify an earlier stop. Wilson intervals are marginal descriptive intervals, not simultaneous pass criteria. All per-stratum tables and tests remain in machine results.

| Test | χ² | df | p | Cohen w | Cramér V | Adequate |
|---|---:|---:|---:|---:|---:|---|
| die1 | 276.56168 | 5 | 1.0904442747571473e-57 | 0.052589131957087865 | — | true |
| lag1 | 28.572421204140266 | 25 | 0.2821835642393598 | 0.01690346323426344 | 0.0075594585693963 | true |
| recovery1 | 5.061069046151557 | 5 | 0.4084728312111432 | 0.007114119092446764 | 0.007114119092446764 | true |
| die2 | 330.85735999999997 | 5 | 2.309133536567005e-69 | 0.057520201668631164 | — | true |
| lag2 | 49.475568050756486 | 25 | 0.0024718723625817038 | 0.022243215327686913 | 0.009947468302174639 | true |
| recovery2 | 4.188666644632869 | 5 | 0.5225847943455197 | 0.006471990918282309 | 0.006471990918282309 | true |
| totals | 184.47953000000004 | 10 | 2.7496438895941264e-34 | 0.04295108031237399 | — | true |
| pairs | 23.518474234684323 | 25 | 0.5473155594345639 | 0.015335734163933698 | 0.00685834881508433 | true |
| viewport0 | 7.8400499144053795 | 10 | 0.6444571995185251 | 0.00885440563471393 | 0.006261010267682596 | true |
| viewport1 | 17.598242072986153 | 10 | 0.06213087955555282 | 0.013265836601204672 | 0.009380363018824524 | true |
| mode0 | 29.408520374549788 | 5 | 0.00001927782960029024 | 0.01714891261116861 | 0.01714891261116861 | true |
| mode1 | 24.428257418635933 | 5 | 0.00017959889870344732 | 0.015629541713894215 | 0.015629541713894215 | true |
| direction0 | 8.783389532853667 | 10 | 0.5527768186215607 | 0.00937197392914303 | 0.006626986318400569 | true |
| direction1 | 14.755797414411653 | 10 | 0.1412219290250667 | 0.012147344324753314 | 0.00858946954544099 | true |
| strength0 | 33.22802178998639 | 10 | 0.00024936198018637925 | 0.018228555014039482 | 0.01288953486165936 | true |
| strength1 | 25.384754516965227 | 10 | 0.004662004957884879 | 0.015932593799179474 | 0.011266045117290544 | true |

## Launch/recovery analysis

Recovery events 1238; per die [{"rolls":622,"events":633,"maxAttempts":2},{"rolls":599,"events":605,"maxAttempts":2}]. Causes {"stable-ambiguous-tilted":1238,"off-floor-or-inset":1178}. Retry-pair histogram {"0,0":98795,"0,1":577,"1,0":595,"1,1":16,"2,0":11,"0,2":6}. First-stable buckets1–6, invalid, unobserved: [[16123,16249,17238,17307,17477,14984,622,0],[16277,16161,17328,17139,17675,14821,599,0]]. These are initial stable observations, not automatically preserved results. Valid initial→final count matrices are in recovery-summary.json; every per-attempt observation/recovery snapshot remains in JSONL. Recovery selection is outcome-dependent; no causal equality of recovered and unrecovered populations is inferred.

| Viewport / mode / direction / strength | n | Recovered | Rate % |
|---|---:|---:|---:|
| 0 / 0 / -1 / 0 | 1851 | 54 | 2.917 |
| 0 / 0 / -1 / 1 | 1852 | 70 | 3.780 |
| 0 / 0 / -1 / 2 | 1852 | 72 | 3.888 |
| 0 / 0 / 0 / 0 | 1852 | 55 | 2.970 |
| 0 / 0 / 0 / 1 | 1851 | 42 | 2.269 |
| 0 / 0 / 0 / 2 | 1851 | 42 | 2.269 |
| 0 / 0 / 1 / 0 | 1852 | 48 | 2.592 |
| 0 / 0 / 1 / 1 | 1852 | 49 | 2.646 |
| 0 / 0 / 1 / 2 | 1852 | 71 | 3.834 |
| 0 / 1 / -1 / 0 | 1852 | 22 | 1.188 |
| 0 / 1 / -1 / 1 | 1852 | 48 | 2.592 |
| 0 / 1 / -1 / 2 | 1852 | 52 | 2.808 |
| 0 / 1 / 0 / 0 | 1852 | 22 | 1.188 |
| 0 / 1 / 0 / 1 | 1852 | 14 | 0.756 |
| 0 / 1 / 0 / 2 | 1852 | 27 | 1.458 |
| 0 / 1 / 1 / 0 | 1852 | 34 | 1.836 |
| 0 / 1 / 1 / 1 | 1852 | 46 | 2.484 |
| 0 / 1 / 1 / 2 | 1852 | 34 | 1.836 |
| 1 / 0 / -1 / 0 | 1852 | 12 | 0.648 |
| 1 / 0 / -1 / 1 | 1852 | 6 | 0.324 |
| 1 / 0 / -1 / 2 | 1851 | 8 | 0.432 |
| 1 / 0 / 0 / 0 | 1852 | 16 | 0.864 |
| 1 / 0 / 0 / 1 | 1852 | 9 | 0.486 |
| 1 / 0 / 0 / 2 | 1852 | 14 | 0.756 |
| 1 / 0 / 1 / 0 | 1852 | 13 | 0.702 |
| 1 / 0 / 1 / 1 | 1852 | 11 | 0.594 |
| 1 / 0 / 1 / 2 | 1852 | 9 | 0.486 |
| 1 / 1 / -1 / 0 | 1851 | 10 | 0.540 |
| 1 / 1 / -1 / 1 | 1852 | 6 | 0.324 |
| 1 / 1 / -1 / 2 | 1852 | 7 | 0.378 |
| 1 / 1 / 0 / 0 | 1852 | 12 | 0.648 |
| 1 / 1 / 0 / 1 | 1852 | 7 | 0.378 |
| 1 / 1 / 0 / 2 | 1852 | 8 | 0.432 |
| 1 / 1 / 1 / 0 | 1852 | 7 | 0.378 |
| 1 / 1 / 1 / 1 | 1852 | 5 | 0.270 |
| 1 / 1 / 1 / 2 | 1852 | 3 | 0.162 |
| 2 / 0 / -1 / 0 | 1852 | 15 | 0.810 |
| 2 / 0 / -1 / 1 | 1852 | 9 | 0.486 |
| 2 / 0 / -1 / 2 | 1852 | 21 | 1.134 |
| 2 / 0 / 0 / 0 | 1851 | 14 | 0.756 |
| 2 / 0 / 0 / 1 | 1852 | 9 | 0.486 |
| 2 / 0 / 0 / 2 | 1851 | 11 | 0.594 |
| 2 / 0 / 1 / 0 | 1852 | 14 | 0.756 |
| 2 / 0 / 1 / 1 | 1852 | 13 | 0.702 |
| 2 / 0 / 1 / 2 | 1852 | 17 | 0.918 |
| 2 / 1 / -1 / 0 | 1852 | 13 | 0.702 |
| 2 / 1 / -1 / 1 | 1852 | 16 | 0.864 |
| 2 / 1 / -1 / 2 | 1852 | 15 | 0.810 |
| 2 / 1 / 0 / 0 | 1852 | 15 | 0.810 |
| 2 / 1 / 0 / 1 | 1852 | 7 | 0.378 |
| 2 / 1 / 0 / 2 | 1852 | 6 | 0.324 |
| 2 / 1 / 1 / 0 | 1852 | 12 | 0.648 |
| 2 / 1 / 1 / 1 | 1852 | 12 | 0.648 |
| 2 / 1 / 1 / 2 | 1851 | 21 | 1.135 |

## Separate fallback certification

### sha256: PASS

Pairs 100000, errors 0, pair digest SHA256 22c020c264c34a7f21e9a4a8567ba134f4b32f978d172434ddeea0848aa73d52. Significant tests none; effect failures none; inconclusive bounds none; insufficient none.

| Face | A count | B count |
|---|---:|---:|
| 1 | 16656 | 16525 |
| 2 | 16560 | 16715 |
| 3 | 16761 | 16795 |
| 4 | 16623 | 16526 |
| 5 | 16607 | 16679 |
| 6 | 16793 | 16760 |

Totals2–12: 2701, 5600, 8161, 11199, 13990, 16491, 13942, 11253, 8394, 5456, 2813.

Tests: {"die1":{"statistic":2.5090399999999997,"df":5,"p":0.7751330179866267,"adequate":true,"effectW":0.005009031842581957},"lag1":{"statistic":26.533148351457726,"df":25,"p":0.3796018588677128,"adequate":true,"effectW":0.016289080294968953,"cramersV":0.00728469816610058},"die2":{"statistic":4.051519999999999,"df":5,"p":0.5420224502274573,"adequate":true,"effectW":0.006365155143435232},"lag2":{"statistic":16.18151492406766,"df":25,"p":0.9093158916581684,"adequate":true,"effectW":0.012720721968833008,"cramersV":0.005688879809037113},"totals":{"statistic":14.01168800000004,"df":10,"p":0.17245914933417392,"adequate":true,"effectW":0.011837097617237108},"pairs":{"statistic":38.40637342892212,"df":25,"p":0.04220312231877597,"adequate":true,"effectW":0.019597544088207106,"cramersV":0.008764288154656045}}

This cohort is separate from physical certification. Native crypto evidence applies to Node in this environment; browser RNG implementation coverage remains pending. Rare rejected-tail behavior is covered by focused boundary tests, not inferred from a random frequency run.
### native-crypto: PASS

Pairs 100000, errors 0, pair digest SHA256 2f3b35f5c98ff23cf47fd29d3c188496d8607f34a665d2373e76096461aa3a3f. Significant tests none; effect failures none; inconclusive bounds none; insufficient none.

| Face | A count | B count |
|---|---:|---:|
| 1 | 16571 | 16523 |
| 2 | 16619 | 16714 |
| 3 | 16643 | 16865 |
| 4 | 16684 | 16661 |
| 5 | 16639 | 16640 |
| 6 | 16844 | 16597 |

Totals2–12: 2698, 5435, 8440, 11161, 14007, 16735, 13566, 11108, 8408, 5632, 2810.

Tests: {"die1":{"statistic":2.6698399999999998,"df":5,"p":0.7507272690129582,"adequate":true,"effectW":0.005167049448186072},"lag1":{"statistic":22.46429545251663,"df":25,"p":0.6088136197043086,"adequate":true,"effectW":0.014988168699917148,"cramersV":0.006702912814249878},"die2":{"statistic":4.068799999999999,"df":5,"p":0.5395536023534888,"adequate":true,"effectW":0.006378714604056211},"lag2":{"statistic":43.56351915309018,"df":25,"p":0.012130017731624239,"adequate":true,"effectW":0.020871979971396608,"cramersV":0.009334233208211386},"totals":{"statistic":17.38324999999996,"df":10,"p":0.06630224217709378,"adequate":true,"effectW":0.013184555358448749},"pairs":{"statistic":24.440375753241312,"df":25,"p":0.4940600534296594,"adequate":true,"effectW":0.01563341797344436,"cramersV":0.006991477061857718}}

This cohort is separate from physical certification. Native crypto evidence applies to Node in this environment; browser RNG implementation coverage remains pending. Rare rejected-tail behavior is covered by focused boundary tests, not inferred from a random frequency run.

## Reproduction and disposition

Before parity/certification, preserve existing outputs; commands refuse overwrite.
```sh
cd /Users/honey/Desktop/apps/freedice/freedice
node scripts/check-fairness-parity.mjs
npx vitest run --config vitest.fairness.config.ts
node scripts/report-fairness-v2.mjs
```

No repeated certification, production tuning, B02, commit, push or publication. Nondefault physics and experimental3/refined5 remain separate and unverified. Full hardware/browser, GPU restoration, memory/accessibility/P95 and distribution release gates remain open.

## Helper disposition required

The genuine acceptance failure is at the final Pearson gates: die A χ²276.56168/df5,p1.09044e-57,w.052589; die B χ²330.85736/df5,p2.30913e-69,w.057520; totals χ²184.47953/df10,p2.74964e-34,w.042951. All exceed the preregistered p≤.000002 criterion. No point estimate exceeded the unchanged2pp effect ceiling. Simultaneous effect-band verification remains inconclusive for face6 on both dice, so it could not yield a fairness pass even without the Pearson failure. Recovery1.205% and its conservative upper bound2.014% pass the unchanged5% limit. All planned tests have adequate expected counts. Pair, lag, within-stratum lag and launch-factor associations did not cross the adjusted threshold; this is not proof of independence or absence of conditional bias.

Face6 observed15.093%/14.910% versus16.6667% theoretical. Marginal Wilson95% intervals14.8725–15.3162% /14.6906–15.1321%. The initial-valid matrices are diagonal: no initially valid accepted face changed through another die’s recovery in this dataset. The same underrepresentation already appears before recovery (initial valid face6 counts14984/14821), so recovery alone does not explain it. A causal physical mechanism is not established; future investigation must distinguish launch orientation/angular impulse distribution, collision mechanics and numerical integration while preserving this failed cohort. No tuning, new experiment, repeated certification or production change was performed after failure.

Evidence integrity: original failed-run files and diagnostic hashes match before/after this attempt. Source fingerprint plus preregistered protocol hash and parity evidence are recorded. The per-attempt JSONL is approximately300MB of raw local evidence; it remains outside any commit. Native fallback exact pair sequence is not replayable from a seed, but exact frequency/lag/pair tables and SHA256 sequence digest are retained; the SHA source is reproducible. Full native per-pair fallback traces were not persisted, so raw-sequence audit requires additional reviewed recording in any future run. No current acceptance is inferred for browser-native RNG, nondefault physics or experimental duration profiles.

Temporal coverage is explicitly limited to a120Hz synthetic render/event schedule with the actual production120Hz fixed physics step. It does not certify60Hz/variable-rAF/event-coalescing equivalence or real-device PointerEvent/CSS behavior. The original scientific validity concerns about DOM/GPU doubles and serial independence assumptions remain limitations; parity proves execution of the real production path under the modeled conditions, not universal browser equivalence. This failed result warrants investigation even within that restricted scope and is not a claim of a known causal defect on every device.
