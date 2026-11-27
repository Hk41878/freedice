# M07-B01 failure investigation

**Outcome: investigation complete; certification remains FAIL/incomplete and paused for Helper review.** No production source, coefficients, RNG or original acceptance thresholds changed. No new certification run.

## Evidence integrity and recovery replay

SHA-256 hashes before/after in fairness-M07-diagnostic.json confirm all four original evidence files unchanged. A single instrumented replay of the same1,000 attempts matched every accepted pair, per-die recovery count and final seeded RNG checkpoint (1,000/1,000). This replay diagnoses the original scenario; it is not an independent fairness cohort. Original runner/evidence remain unchanged for audit. Diagnostic uses the exact production session/physics code with observing wrappers, not a duplicate result algorithm.

79 rolls required84 die-level recovery events. Die A:36 rolls/37 events; die B:46 rolls/47 events;3 rolls recovered both dice. Two rolls needed a second recovery of a die; maximum2 attempts, below production limit3. No exhaustion, timeout or changed-preserved-die error. Recovery triggered at0.6083–1.7833 simulated seconds. All84 events were stable invalid upward faces (tilt above8°/ambiguity test);79 also failed the ±1mm floor-height tolerance. None failed the7mm floor-inset test or12s attempt timeout. Centers were8.657–11.752mm above floor; required accepted range7–9mm. Only9 events were asleep; others met awake stability tests. This is legitimate production recovery from stable tilted rests, not evidence of premature time-based reroll.

68/84 events lay within14mm of a wall,63/84 within28mm center distance of the other die;48 met both. These are proximity diagnostics, not contact-manifold proof of support. Rounded geometry permits tilted contacts near walls/other dice. Stronger launches associate with more recoveries in this small arena. Contact-force event counts and complete state/velocity/orientation/initial-stable snapshots are retained per attempt. We cannot attribute every rest to a particular supporting contact without additional per-contact manifold traces.

| Launch factor | Attempts | Recovered rolls | Recovery events |
|---|---:|---:|---:|
| Swipe | 504 | 34 | 34 |
| Slingshot | 496 | 45 | 50 |
| Left | 334 | 30 | 34 |
| Straight | 333 | 18 | 18 |
| Right | 333 | 31 | 32 |
| Weak | 334 | 6 | 8 |
| Medium | 333 | 21 | 21 |
| Strong | 333 | 52 | 55 |

## Harness fidelity and limitations

Production defaults16mm/2.5mm/5g, gravity/materials/damping/CCD,120Hz stepping, per-die preservation, actual face detection and recover impulse generator match. Browser runtime also passes actual responsive area and size to session. The original harness instead uses the historical100×100mm square; browser playingLayout creates a perspective-derived trapezoid dependent on viewport/camera/stage. Original launch starts from floatingPose with tiny idle tilt and no active gesture offset/rotation/smoothing. Browser release takes displayed dragPose/createGestureMotion output after screen-to-world conversion. Thus this cohort is NOT a faithful end-to-end reproduction of browser launches. Its small square walls can change contact/recovery frequencies. Strong swipe .95m/s clamps near maximum force, while slingshot charge .95 is likewise near maximum. The chosen velocities/charges are controlled strata, not a measured user-gesture population. Fixed stratum order confounds lag tests with launch-cycle effects. Both dice start nearly face1 up, with only small independent idle tilts; angular impulse spread is bounded. Randomizing starting orientations uniformly would change the tested system and could conceal launch bias; do not do so.

Original initial-stable tracker lacks floor-validity and per-attempt reset bookkeeping, and original nonfinite contingency outputs become null with p=1. Those insufficient tests cannot be called passes. Redundant unused rollSession allocation affects IDs but not injected force draws; remove in a proposed new harness. Full current release-path capture/adapter (viewport layout, pointer samples, smoothing and launch transaction) is needed before browser-runtime fairness claims. Separate physical settlement from camera completion and count all failure/invalid-attempt histories.

## Exact observed distributions

95% Wilson marginal intervals below are descriptive, not simultaneous or selection-adjusted. Counts are of1,000 completed rolls.

| Face | Die A count (%) [95% CI %] | Die B count (%) [95% CI %] |
|---|---|---|
| 1 | 173 (17.30) [15.08, 19.77] | 168 (16.80) [14.61, 19.24] |
| 2 | 176 (17.60) [15.36, 20.08] | 186 (18.60) [16.31, 21.13] |
| 3 | 171 (17.10) [14.89, 19.56] | 170 (17.00) [14.80, 19.45] |
| 4 | 172 (17.20) [14.99, 19.66] | 187 (18.70) [16.40, 21.23] |
| 5 | 164 (16.40) [14.23, 18.82] | 159 (15.90) [13.76, 18.30] |
| 6 | 144 (14.40) [12.36, 16.71] | 130 (13.00) [11.06, 15.23] |

| Total | Count | Observed % | Expected % | Difference pp | 95% CI % |
|---|---:|---:|---:|---:|---|
| 2 | 24 | 2.40 | 2.78 | -0.38 | [1.62, 3.55] |
| 3 | 62 | 6.20 | 5.56 | +0.64 | [4.87, 7.87] |
| 4 | 87 | 8.70 | 8.33 | +0.37 | [7.11, 10.61] |
| 5 | 105 | 10.50 | 11.11 | -0.61 | [8.75, 12.55] |
| 6 | 175 | 17.50 | 13.89 | +3.61 | [15.27, 19.98] |
| 7 | 177 | 17.70 | 16.67 | +1.03 | [15.46, 20.19] |
| 8 | 136 | 13.60 | 13.89 | -0.29 | [11.61, 15.86] |
| 9 | 117 | 11.70 | 11.11 | +0.59 | [9.85, 13.84] |
| 10 | 59 | 5.90 | 8.33 | -2.43 | [4.60, 7.54] |
| 11 | 40 | 4.00 | 5.56 | -1.56 | [2.95, 5.40] |
| 12 | 18 | 1.80 | 2.78 | -0.98 | [1.14, 2.83] |

| Test | χ² | df | p | Cohen w / Cramér V | Adequate expected counts |
|---|---:|---:|---:|---|---|
| face0 | 4.17200 | 5 | 0.52492743 | 0.06459 / — | True |
| lag0 | 17.75292 | 25 | 0.8526979 | 0.13331 / 0.059616588308954034 | True |
| strata0 | 87.33141 | 85 | 0.40972759 | 0.29552 / 0.1321600610278356 | True |
| recovery0 | 4.65625 | 5 | 0.45925338 | 0.06824 / 0.06823673574958895 | True |
| mode0 | 5.42984 | 5 | 0.36570014 | 0.07369 / 0.07368747170425835 | True |
| direction0 | 9.85963 | 10 | 0.45289346 | 0.09930 / 0.07021264915072821 | True |
| strength0 | 16.57194 | 10 | 0.08438888 | 0.12873 / 0.0910273088201079 | True |
| face1 | 13.22000 | 5 | 0.021402082 | 0.11498 / — | True |
| lag1 | 37.51542 | 25 | 0.051545696 | 0.19379 / 0.08666368230112735 | True |
| strata1 | 98.11852 | 85 | 0.15645644 | 0.31324 / 0.1400846337675811 | True |
| recovery1 | 1.82379 | 5 | 0.87295046 | 0.04271 / 0.042705813617730744 | True |
| mode1 | 9.77723 | 5 | 0.08179902 | 0.09888 / 0.09887988856260822 | True |
| direction1 | 8.28174 | 10 | 0.6013384 | 0.09100 / 0.06434957443768069 | True |
| strength1 | 14.13298 | 10 | 0.16701213 | 0.11888 / 0.08406240456655126 | True |
| pairs | 29.87874 | 25 | 0.22886156 | 0.17285 / 0.0773029620854928 | True |
| totals | 27.06320 | 10 | 0.0025450458 | 0.16451 / — | True |

Recovery/nonrecovery face tables and per-stratum counts remain in original JSON; recovered cohorts are selected by outcome validity, not randomized comparisons. No significant corrected recovery-face association was found, but sparse counts and79 recovered rolls give limited power. This is not clearance of recovery bias. Initial0 values signify ambiguous faces and are not valid faces; null observations must be retained in denominators.

## Thresholds and power assessment

Original limits are retained: family alpha.001 /500 planned tests => per-test p≤.000002; absolute marginal face or total deviation >.02 fails; expected cell≥5 required; any failed launch/error/exhaustion/timeout fails; recovery>5% fails. No original Pearson test crossed that p threshold. Failure was from point-estimate effect limits and recovery7.9%, not corrected statistical significance. At p=1/6,n=1,000, a single face standard error is1.18percentage points;2pp is only1.70SE. Many stratum total cells have fewer than5 expected observations, so early-look strata are insufficient.

A separately seeded10,000-replicate multinomial diagnostic (not physics, no thresholds altered) estimates a **40.13%** probability that a fair six-face distribution breaches the2pp point gate at1,000. Monte Carlo standard error~0.49pp. For a single-face+2pp alternative (remaining mass spread equally), the point gate rejects67.43%, whereas the stringent global chi-square p gate rejects only0.04%. The former has excessive false alarms; the latter has very low power at this sample size. This does not justify calling the observed deviations systematic bias or treating their absence as evidence of fairness. The recovery proportion Wilson95% CI is approximately6.39–9.74%, above5%, but the scenario mismatch prevents applying that rate to the actual browser population.

## Fallback diagnostic

Corrected test-only seeded words come from SHA-256(seed:counter), eight little-endian uint32 words per digest; source/code/seed are retained. This avoids deterministic LCG low-bit alternation. It is a deterministic diagnostic source, not a claim of browser cryptographic certification. Original LCG experiment and failures are preserved. A single10,000-pair diagnostic invokes sampleD6 with this source; another single10,000-pair diagnostic invokes sampleD6() without injection, exercising native Node25 crypto.getRandomValues through the actual production function. This validates this native environment, not Safari/other browser RNG implementations. Boundary tests explicitly reject each of the four uint32 tail values then accept a known value; zero rejections in a random small sample would not itself test the rare boundary.

seeded: face p=0.92859558/0.86258617; pair-independence p=0.55716577, V=0.02161. Exact counts/intervals in separate diagnostic JSON. No significance/effect concern observed; diagnostic scope only.

crypto: face p=0.39416911/0.42696246; pair-independence p=0.17406009, V=0.02509. Exact counts/intervals in separate diagnostic JSON. No significance/effect concern observed; diagnostic scope only.

## Proposed protocol v2 — awaiting Helper approval, not executed

1. Freeze the current failed cohort as a historical controlled-arena diagnostic. Build a production-runtime-equivalent release capture seam using the actual gesture/layout/motion code with named portrait/landscape/desktop viewports; compare captures to runtime fixtures before certification. Retain explicit matched conditions and all initial/recovery snapshots. Cost: more harness complexity and slower bounded execution; benefit: removes arena/pose mismatch without changing production.
2. Replace test-only LCG draws with domain-separated hash-counter streams for launch, schedule and recovery. Randomize/balance scenario order with separately seeded schedule; preserve IDs, attempt-level seeds and trace. Keep browser production RNG unchanged. Cost: results no longer match old stream, requiring new versioned evidence; old run remains available.
3. Keep alpha/error/reliability/effect targets unchanged as proposed final targets, but require simultaneous uncertainty bounds around effects rather than noisy n=1,000 point estimates. Use an explicit preplanned sequential error-spending rule for early statistical stopping, or reserve early checks for hard runtime errors. Declare exact family/tests, power analysis and adequate n per scenario before running; report inconclusive separately. This changes protocol interpretation and requires approval. Do not automatically loosen the5% recovery limit: first measure production-equivalent diagnostic causes, then Helper decides whether that criterion measures intended reliability.
4. Run at least100,000 completed physical pairs after approval, retain every attempted failure, analyze initial attempts vs each recovery stage, stratified and serial independence, conditional accepted-face distributions, and multiplicity-adjusted confidence/effect gates. Custom physics/experimental3/refined5 remain separate, unapproved production configurations.
5. Fallback certification uses separate seeded reference/boundary proofs and default native/browser crypto cohorts with counts, pairs and lag tests; do not use modulo-sensitive raw LCG words. No new certification was executed in this investigation.

Reproduce diagnostics only: `node scripts/diagnose-fairness.mjs` from the project root, after preserving existing diagnostic JSON (runner refuses overwrite). Original failed evidence hashes are saved in that JSON. Focused lint/typecheck and6 tests/3 files passed. No production changes, B02, commit, push or publication.
