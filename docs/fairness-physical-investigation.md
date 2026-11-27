# Physical fairness root-cause investigation

**Disposition: evidence supports a material initial-orientation/finite-rotation-memory contribution to the observed physical bias. No production correction is approved or implemented; certification remains FAIL.** This is a bounded exploratory investigation, not another certification or a claim of a single fully isolated engine defect.

## Principal findings

1. Face6 is below1/6 in51/54 strata for die A and52/54 for die B. The deficit spans all three viewports, modes and directions. No individual stratum passes the original adjusted-significance failure criterion, but each has only1851/1852 observations; the100000-pair marginal test is much more powerful. Shared bias is compatible with nonsignificant between-group associations.
2. Both dice release with local+Y (face1) close to up: mean tilt9.53°/9.55°, median7.82°/7.86°, maximum27.03°. They do not start with independently mixed orientations. First floor contact in matched fresh-world baseline is0.11184s on average after2.33598rad (133.84°) cumulative rotation. Average total cumulative path5.727rad (328.12°), not multiple full tumbles. These path lengths are not net rotation or a guarantee of mixing.
3. Cube-symmetry flip moves the underrepresented face toward the opposite initial orientation while keeping the unlabeled physical shape equivalent. Uniform initial SO(3) orientations produce near-uniform outcomes in the diagnostic sample without changing impulses/materials. Together these provide controlled evidence of retained initial-orientation information. They do not prove that a single speed multiplier or new start orientation is production-ready.
4. Persistent/saved faces do not affect the tested releases:14 actual public-runtime cases (none and saved1–6, strong diagonal swipe/slingshot) have exactly identical launch poses, impulses and subsequent outcomes for the same timing/seed. Per-instance previous-result tests across100000 records show no significant association; they do not prove every lifecycle path independent.
5. Shape/inertia/mapping checks found no face-specific asymmetry, but a subsequent static audit found a significant scalar inertia approximation (see below). Both bodies mass0.004999999888kg, local COM(0,0,0), principal inertia(1.0083332568910919e-7)kg·m² on each axis. Round-cuboid core half-extents5.5mm +radius2.5mm =16mm outer cube. Pips are visual meshes only. Independent transformed-normal audit matches upwardFace for10000 rotations and all six exact face-up orientations.
6. Lowering friction worsens the deficit despite nearly eliminating recovery; reducing damping and eliminating walls do not remove it. Recovery alone is not its cause. No causal defect in result mapping or persisted face handling was found. Scalar inertia realism remains a separate concern.

## Evidence and experiment design

All original certification and earlier diagnostic hashes match before/after. Diagnostic plan saved before execution. An outcome-independent selection takes first40 records in each of54 strata:2160 input pairs. Eight fixed conditions each attempt those same inputs in fresh worlds (17280 attempted/completed pairs total; zero failed). New raw evidence is separate from certification. One startup bundler external-module error was corrected before selecting/collecting any experimental rows. No cohort rerun to obtain favorable outcomes.

Baseline fresh-world direct simulation matched2129/2160 original accepted pairs (98.565%). Remaining31 differ because original runtime reused worlds and its frame/session scheduling differs slightly; original per-attempt impulse/pose/table were reused but solver history was not. Thus contrasts isolate interventions in fresh-world physics, not exact browser-runtime trajectories. Primary root-cause interpretation uses paired conditions, not treating those31 differences as discarded data.

## Complete certification face counts by stratum

Modes0=swipe/1=slingshot; strengths0/1/2=weak/medium/strong. Viewports0=mobile portrait,1=mobile landscape,2=desktop overlay. Face tuples are1 through6. Expected count per face is n/6. Exact confidence intervals and tests for each stratum are in fairness-physical-cohort-analysis.json.

| Stratum | View / mode / direction / strength | n | A counts1–6 | B counts1–6 | Face6 A/B % | uniformity p A/B |
|---|---|---:|---|---|---|---|
| 0 | 0/0/-1/0 | 1851 | 344,295,305,313,335,259 | 329,325,301,313,313,270 | 13.99/14.59 | 0.01036/0.195 |
| 1 | 0/0/-1/1 | 1852 | 318,279,319,351,308,277 | 320,335,273,307,341,276 | 14.96/14.90 | 0.02814/0.01809 |
| 2 | 0/0/-1/2 | 1852 | 290,293,335,331,316,287 | 291,287,314,315,341,304 | 15.50/16.41 | 0.1872/0.2862 |
| 3 | 0/0/0/0 | 1852 | 333,282,299,353,301,284 | 330,278,325,323,304,292 | 15.33/15.77 | 0.02288/0.219 |
| 4 | 0/0/0/1 | 1851 | 361,285,269,335,323,278 | 309,314,297,306,354,271 | 15.02/14.64 | 0.0005828/0.03739 |
| 5 | 0/0/0/2 | 1851 | 279,292,336,330,319,295 | 313,316,304,303,310,305 | 15.94/16.48 | 0.1261/0.9936 |
| 6 | 0/0/1/0 | 1852 | 291,301,316,325,354,265 | 347,303,305,330,311,256 | 14.31/13.82 | 0.01004/0.008832 |
| 7 | 0/0/1/1 | 1852 | 328,336,299,328,322,239 | 342,312,269,300,338,291 | 12.90/15.71 | 0.0006673/0.02558 |
| 8 | 0/0/1/2 | 1852 | 317,327,286,302,319,301 | 322,278,343,331,317,261 | 16.25/14.09 | 0.5995/0.005228 |
| 9 | 0/1/-1/0 | 1852 | 291,292,322,348,341,258 | 326,301,288,313,342,282 | 13.93/15.23 | 0.001762/0.1302 |
| 10 | 0/1/-1/1 | 1852 | 293,297,344,279,351,288 | 284,330,328,316,308,286 | 15.55/15.44 | 0.009072/0.2608 |
| 11 | 0/1/-1/2 | 1852 | 285,289,317,336,313,312 | 322,280,325,291,319,315 | 16.85/17.01 | 0.3252/0.3482 |
| 12 | 0/1/0/0 | 1852 | 291,318,348,298,326,271 | 288,337,310,338,341,238 | 14.63/12.85 | 0.03159/7.654e-05 |
| 13 | 0/1/0/1 | 1852 | 311,308,321,314,312,286 | 291,315,344,318,328,256 | 15.44/13.82 | 0.8056/0.007868 |
| 14 | 0/1/0/2 | 1852 | 294,330,322,298,300,308 | 294,304,333,326,323,272 | 16.63/14.69 | 0.6446/0.1225 |
| 15 | 0/1/1/0 | 1852 | 291,322,338,301,330,270 | 284,299,350,308,356,255 | 14.58/13.77 | 0.05374/0.0001819 |
| 16 | 0/1/1/1 | 1852 | 295,312,326,330,320,269 | 292,290,315,334,345,276 | 14.52/14.90 | 0.126/0.03517 |
| 17 | 0/1/1/2 | 1852 | 311,275,338,313,298,317 | 287,284,311,343,346,281 | 17.12/15.17 | 0.211/0.01368 |
| 18 | 1/0/-1/0 | 1852 | 298,313,309,327,329,276 | 320,302,329,311,298,292 | 14.90/15.77 | 0.2767/0.6714 |
| 19 | 1/0/-1/1 | 1852 | 297,322,311,337,309,276 | 330,278,337,329,312,266 | 14.90/14.36 | 0.2138/0.01328 |
| 20 | 1/0/-1/2 | 1851 | 273,304,326,339,326,283 | 304,303,317,310,339,278 | 15.29/15.02 | 0.04647/0.2661 |
| 21 | 1/0/0/0 | 1852 | 346,283,321,307,328,267 | 297,305,322,331,310,287 | 14.42/15.50 | 0.01569/0.5206 |
| 22 | 1/0/0/1 | 1852 | 306,330,332,301,351,232 | 336,297,336,285,334,264 | 12.53/14.25 | 3.18e-05/0.007953 |
| 23 | 1/0/0/2 | 1852 | 276,321,327,329,312,287 | 320,314,317,308,336,257 | 15.50/13.88 | 0.1598/0.03758 |
| 24 | 1/0/1/0 | 1852 | 295,300,318,334,321,284 | 328,302,316,299,328,279 | 15.33/15.06 | 0.3393/0.3167 |
| 25 | 1/0/1/1 | 1852 | 320,305,309,318,317,283 | 305,297,347,323,322,258 | 15.28/13.93 | 0.6843/0.01124 |
| 26 | 1/0/1/2 | 1852 | 281,305,347,332,323,264 | 306,276,337,337,339,257 | 14.25/13.88 | 0.006356/0.001092 |
| 27 | 1/1/-1/0 | 1851 | 285,298,319,313,358,278 | 292,302,314,334,334,275 | 15.02/14.86 | 0.0189/0.1102 |
| 28 | 1/1/-1/1 | 1852 | 299,290,311,332,313,307 | 291,273,357,319,330,282 | 16.58/15.23 | 0.6565/0.004844 |
| 29 | 1/1/-1/2 | 1852 | 312,286,301,320,328,305 | 295,290,338,335,299,295 | 16.47/15.93 | 0.6141/0.175 |
| 30 | 1/1/0/0 | 1852 | 271,314,336,330,340,261 | 304,294,335,323,343,253 | 14.09/13.66 | 0.001822/0.003585 |
| 31 | 1/1/0/1 | 1852 | 287,296,330,325,326,288 | 287,296,332,299,341,297 | 15.55/16.04 | 0.241/0.1598 |
| 32 | 1/1/0/2 | 1852 | 311,271,323,314,334,299 | 281,307,316,316,327,305 | 16.14/16.47 | 0.1703/0.5538 |
| 33 | 1/1/1/0 | 1852 | 274,332,297,334,330,285 | 303,292,337,320,351,249 | 15.39/13.44 | 0.04288/0.0006923 |
| 34 | 1/1/1/1 | 1852 | 282,304,326,315,342,283 | 277,315,314,349,323,274 | 15.28/14.79 | 0.1009/0.02072 |
| 35 | 1/1/1/2 | 1852 | 282,299,348,298,343,282 | 308,284,325,313,316,306 | 15.23/16.52 | 0.01492/0.6853 |
| 36 | 2/0/-1/0 | 1852 | 317,292,341,316,332,254 | 320,317,318,310,314,273 | 13.71/14.74 | 0.006478/0.3987 |
| 37 | 2/0/-1/1 | 1852 | 306,321,329,337,294,265 | 283,328,316,331,323,271 | 14.31/14.63 | 0.04521/0.06473 |
| 38 | 2/0/-1/2 | 1852 | 295,277,323,319,343,295 | 295,309,337,305,352,254 | 15.93/13.71 | 0.09806/0.00191 |
| 39 | 2/0/0/0 | 1851 | 283,309,339,316,304,300 | 289,324,325,311,311,291 | 16.21/15.72 | 0.3464/0.56 |
| 40 | 2/0/0/1 | 1852 | 342,354,308,281,310,257 | 308,321,294,334,316,279 | 13.88/15.06 | 0.0006826/0.2785 |
| 41 | 2/0/0/2 | 1851 | 291,303,340,304,323,290 | 290,277,336,319,339,290 | 15.67/15.67 | 0.2906/0.04647 |
| 42 | 2/0/1/0 | 1852 | 340,297,297,341,313,264 | 311,293,339,308,322,279 | 14.25/15.06 | 0.01577/0.2046 |
| 43 | 2/0/1/1 | 1852 | 324,282,325,339,329,253 | 304,293,328,330,332,265 | 13.66/14.31 | 0.002605/0.04244 |
| 44 | 2/0/1/2 | 1852 | 321,293,311,330,338,259 | 302,305,326,342,334,243 | 13.98/13.12 | 0.01866/0.0008798 |
| 45 | 2/1/-1/0 | 1852 | 287,320,312,314,347,272 | 271,314,335,325,329,278 | 14.69/15.01 | 0.0479/0.03233 |
| 46 | 2/1/-1/1 | 1852 | 281,306,323,332,347,263 | 283,324,327,318,321,279 | 14.20/15.06 | 0.005672/0.179 |
| 47 | 2/1/-1/2 | 1852 | 288,274,332,329,337,292 | 307,255,326,344,329,291 | 15.77/15.71 | 0.03645/0.005087 |
| 48 | 2/1/0/0 | 1852 | 324,322,301,304,333,268 | 296,335,330,303,341,247 | 14.47/13.34 | 0.1142/0.001222 |
| 49 | 2/1/0/1 | 1852 | 263,285,336,341,332,295 | 261,318,342,329,336,266 | 15.93/14.36 | 0.005005/0.0008458 |
| 50 | 2/1/0/2 | 1852 | 271,290,319,325,336,311 | 320,255,296,309,363,309 | 16.79/16.68 | 0.09506/0.001344 |
| 51 | 2/1/1/0 | 1852 | 288,308,324,351,326,255 | 296,296,325,327,334,274 | 13.77/14.79 | 0.002641/0.1105 |
| 52 | 2/1/1/1 | 1852 | 297,304,322,306,327,296 | 270,304,324,347,344,263 | 15.98/14.20 | 0.7432/0.0007305 |
| 53 | 2/1/1/2 | 1851 | 297,301,330,329,294,300 | 322,260,357,297,318,297 | 16.21/16.05 | 0.4951/0.004518 |

Full marginal certification counts remain A[16233,16344,17343,17404,17583,15093] and B[16383,16243,17442,17245,17777,14910]. Exact combined-total distribution/CIs/effects remain in unchanged fairness-M07-v2-report.md and results JSON. The original final p criterion.000002,2pp effect limit and5% recovery gate remain unchanged. Diagnostic p values below are descriptive/exploratory; they are not new acceptance decisions or multiplicity-adjusted causal proofs.

## Impulse distribution and previous-result analysis

Production angular components are independently uniform within±2.2e-6N·m·s. This forms a cube in impulse space, not isotropic angular directions. Full-cohort mean norm2.1132e-6/2.1098e-6; maxima3.7664e-6/3.7992e-6, below the4e-6 bound. Axis-Y fourth moment .18011/.18113 versus isotropic reference1/5; direction and magnitude are coupled. The angular norm strongly associates with outcomes:χ²579.43/519.15,df15,p8.29e-114/5.02e-101; V.04395/.04160. This is observational and nonlinear: face6 by norm bucket<1,1–2,2–3,3–4 micro-impulse units is20.60/16.42/14.30/10.16% A and20.24/16.32/14.00/10.57% B. A simple “more torque always improves fairness” rule is contradicted by this pattern.

Linear impulse bucket association is smaller: p1.257e-9 A /5.165e-6 B. Mode/direction/nominal-strength/viewport association tests did not cross the original adjusted threshold. Apparent shared orientation bias persists across them; lower power of small cells is not evidence of no bias. These exploratory post-hoc buckets cannot establish independent causal effects; the fixed interventions below provide stronger mechanistic evidence.

Previous-result independence checked along each actual viewport-instance sequence (not just globally interleaved rolls): A/B p values viewport0=.17247/.33242, viewport1=.90063/.95980, viewport2=.53204/.74525. Persistent-data runtime audit reads actual storage, opens the public instance, starts actual gesture and records launch/results. All14 observations matched their nonpersisted reference exactly. Scope is two fixed diagonal strong trajectories on portrait; unusual timing/storage/error paths remain unproven.

## Matched intervention results

| Condition | Completed / failed | A counts1–6 | B counts1–6 | A/B uniformity p | Recovered rolls | Mean path / first-floor path rad |
|---|---|---|---|---|---:|---|
| baseline | 2160/0 | 363,333,382,406,377,299 | 358,324,388,393,389,308 | 0.0010461/0.0022224 | 37 | 5.727/2.336 |
| cube-flip | 2160/0 | 292,390,384,410,334,350 | 310,395,390,394,332,339 | 8.7482e-05/0.0015767 | 25 | 5.720/2.336 |
| uniform-so3 | 2160/0 | 357,392,357,347,346,361 | 358,377,347,367,354,357 | 0.56228/0.90788 | 25 | 5.729/2.336 |
| isotropic-angular | 2160/0 | 370,330,398,363,370,329 | 371,331,355,356,376,371 | 0.082294/0.57365 | 26 | 5.720/2.342 |
| angular-2x-capped | 2160/0 | 384,331,340,348,379,378 | 361,357,378,333,349,382 | 0.19588/0.46224 | 17 | 7.359/3.866 |
| damping-10pct | 2160/0 | 361,345,373,383,393,305 | 325,334,399,399,398,305 | 0.015645/8.366e-05 | 25 | 5.753/2.347 |
| friction-02 | 2160/0 | 357,338,389,420,388,268 | 329,398,386,403,414,230 | 1.9779e-07/1.8749e-13 | 1 | 4.366/2.409 |
| wide-table-4x | 2160/0 | 356,339,381,400,383,301 | 351,328,399,394,379,309 | 0.0028505/0.0021548 | 17 | 5.744/2.336 |

| Condition | Face6 A/B % | Paired change vs baseline A/B pp | Descriptive95% paired CI A / B pp |
|---|---|---|---|
| baseline | 13.84/14.26 | +0.00/+0.00 | [0.00,0.00] / [0.00,0.00] |
| cube-flip | 16.20/15.69 | +2.36/+1.44 | [0.06,4.66] / [-0.87,3.74] |
| uniform-so3 | 16.71/16.53 | +2.87/+2.27 | [0.72,5.02] / [0.11,4.43] |
| isotropic-angular | 15.23/17.18 | +1.39/+2.92 | [-0.74,3.52] / [0.73,5.10] |
| angular-2x-capped | 17.50/17.69 | +3.66/+3.43 | [1.50,5.82] / [1.20,5.65] |
| damping-10pct | 14.12/14.12 | +0.28/-0.14 | [-0.95,1.50] / [-1.38,1.10] |
| friction-02 | 12.41/10.65 | -1.44/-3.61 | [-3.24,0.37] / [-5.39,-1.83] |
| wide-table-4x | 13.94/14.31 | +0.09/+0.05 | [-0.57,0.76] / [-0.59,0.68] |

The symmetry flip right-multiplies local orientation by180° aroundX: the expected face permutation is1↔6,2↔5,3/4 unchanged. It does not edit face mapping/pips. Actual outcomes match the predicted relabelled baseline in2004/2160 A and1999/2160 B (92.78/92.55%). Contact floating-point divergence prevents exact trajectory equivalence; mass/shape themselves remain equivalent. Baseline underrepresents6; flipped condition underrepresents1. This is strong evidence against an intrinsically heavier physical “face6” or a hardcoded face6 detector defect, and for retained initial orientation.

Uniform-SO(3) uses three independent seed uniforms in Shoemake’s quaternion construction. No final face is selected or balanced, no outcome-dependent force is used. Counts357/392/357/347/346/361 A and358/377/347/367/354/357 B are compatible with uniformity at this exploratory n. Both impulses and contact environment remain original. An instantaneous randomized release would break visual continuity in production and is NOT approved by this experiment.

Isotropic-angular replaces direction only, keeping each original norm. Face6 improves, but A still has a1.44pp deficit and paired CIs are wide; not a demonstrated fair replacement. Angular×2 is clamped to unchanged4e-6 ceiling. It changes pre-contact path from2.336 to3.866rad and produces face6 excess rather than deficit (17.50/17.69%); this shows angular-phase sensitivity, not a certified correction. No test parameters were tuned after seeing results.

## Contact/material/settlement/recovery findings

The baseline has340966 body-contact steps on the floor,3195 at walls and17474 with another die (counts per body/time step, not unique collisions). Widening the table4× eliminates observed wall contact steps entirely, yet face6 remains13.94/14.31%. Hence walls are not necessary for this deficit in the diagnostic; they can still change individual trajectories. Dice-to-dice contacts remain; no claim rules out their contribution.

Reducing damping by90% barely changes pre-floor or total path, with face6 still14.12/14.12%. Default damping over short flight is not a sufficient explanation. Friction.2 reduces recovery37→1 but worsens face6 to12.41/10.65% and decreases total path5.727→4.366rad; friction-driven contact rotation matters and lower friction is not a safe fairness correction. Restitution remains.3 in all eight conditions; its energy-loss effect is a plausible part of short post-impact mixing but was not independently varied, so its causal contribution is not established. Changing restitution without further approved diagnostics is not supported. Floor and walls use the same coefficients as both dice.

Full cohort recovered vs nonrecovered counts per die (a die’s own recovery flag, rather than either die) follow. The populations are selected by invalid physical rests, so this comparison is not randomized.

| Die / own recovery | n | Counts1–6 | Face6 % [Wilson95%] |
|---|---:|---|---|
| 1/recovered | 622 | 110,95,105,97,106,109 | 17.524 [14.738,20.709] |
| 1/notRecovered | 99378 | 16123,16249,17238,17307,17477,14984 | 15.078 [14.857,15.302] |
| 2/recovered | 599 | 106,82,114,106,102,89 | 14.858 [12.234,17.930] |
| 2/notRecovered | 99401 | 16277,16161,17328,17139,17675,14821 | 14.910 [14.690,15.133] |

Conditional association p=.40847 A/.52258 B. Nonrecovered-only distributions retain the deficit; recovery is too rare to explain it. No initially valid accepted die changed value while the other recovered (all change counts0), consistent with production preservation checks. UpwardFace8° validity, sleeping/awake stability, floor tolerance and retry thresholds were not altered in any condition. Inertia/mapping observations plus uniform-orientation results argue against an asymmetric acceptance formula; they do not certify every numerical contact/threshold edge case.

## Static inertia follow-up — physical realism concern, not a certified bias cause

The equal-axis inertia1.0083333e-7kg·m² exactly matches a5g **11mm inner cube**, not the full16mm rounded solid. A separate zero-gravity/no-rolling static audit constructs the same Rapier shape and measures volume, inertia and response at radii0,1.5 and2.5mm while holding outer size16mm and mass5g. At radius2.5mm, engine volume is1.3309999e-6m³ (inner11mm cube), while analytic Minkowski-rounded solid volume is3.8594033e-6m³. Numerical uniform-density integration at128/256 cells per octant axis gives inertia2.0001252e-7/2.0003270e-7kg·m². Those resolutions differ by about0.010%; the unrounded control agrees with the analytic cube. Engine mass remains exactly5g within Float32 tolerance.

Thus a1e-6N·m·s torque impulse produces9.91736rad/s in the current body versus about4.99918rad/s for the uniform rounded-solid reference. Ratios track the inner cube for both nonzero-radius controls. This is a measured default round-shape mass-property approximation, not evidence of an asymmetric collider or a fabricated result. It can alter angular phase and the realism of current torque calibration. No corrected-inertia rolling experiment was executed; it has NOT been proven to cause or fix the measured face deficit. The physical reference assumes homogeneous mass through the full rounded solid, an assumption for Helper review. No claim is made that Rapier promises that particular material model by default.

Separate evidence: `fairness-physical-inertia-audit.json`; reproduce with `node scripts/audit-dice-inertia.mjs` after preserving output. This was an additional static audit prompted by the measured inertia, not a new tuned diagnostic roll cohort. Production code is unchanged.

## Proposed corrections — all require Helper approval

| Proposal | Evidence and intended benefit | Risks/trade-offs and required gate |
|---|---|---|
| Review a full rounded-solid inertia reference and prototype explicit symmetric inertia in an isolated world | Static engine/body measurements match core-cube inertia; independent integration predicts approximately1.984× the inertia for a homogeneous rounded solid at unchanged16mm/5g. Correcting this would address physical realism while preserving collider/COM/mass. | Material physics change, not authorized for production. It reduces angular velocity and may worsen or shift fairness; current impulse range was calibrated against the existing approximation. First approve the mass-distribution assumption and a fixed matched-input inertia-only diagnostic. Do not infer a fairness fix from the static audit. |
| Prototype continuous, outcome-independent orientation mixing through the displayed pre-release motion | Flip and uniform-SO(3) interventions show starting orientation retains causal influence. A physical orientation sampled independently of results could decorrelate starting labels if reached through visible mesh movement. | Preserve remembered faces on reopen until gesture; no invisible relabel, pose snap or orientation chosen from results. Minimum35ms early release may not allow a natural smooth full rotation. Needs a reviewed motion design, exact displayed→physics pose handoff and spectator parity; diagnostic instantaneous-SO(3) is not production-ready. |
| Prototype isotropic angular direction with an independently specified radial magnitude law within existing caps | Independent component uniforms are not isotropic; fixed-direction intervention reduced the observed deficit without changing norm. Capped-2× experiment demonstrates sensitivity to angular phase. | Neither law is certified; stronger torque shifts into a face6 excess, and new radial sampling changes the roll feel. Select a physical, outcome-independent law before data; no face-based calibration. Preserve gesture direction/linear force, impulse caps, RNG contracts and replicate actual transforms. Needs diagnostic approval and subsequent one fresh certification only after acceptance of the candidate. |
| Retain material defaults/table/recovery for now | Lower friction worsens bias; low damping and no walls fail to remove it. Recovery distributions do not account for the deficit. | Avoid speculative coefficient/engine/recovery changes. Restitution, timestep and solver-phase sensitivity remain possible secondary factors; isolate them in a separately approved plan only if candidate mixing does not explain the effect. |
| Keep existing face mapping, symmetric colliders, mass and persisted-face guards | Zero mapping mismatches, isotropic inertia, cubic-flip permutation and exact persisted launch audit. | No evidence supports changing shape symmetry, face mapping,5g mass or persistence guards. Scalar inertia is a separate concern above. Keep regression checks while modifying any future motion code. |

Safest next step is Helper review of the inertial model plus an isolated candidate motion/angular-distribution prototype, not direct adoption of the diagnostic quaternion snap or2× torque multiplier. No proposal chooses an outcome, applies outcome-dependent forces, balances result counts, or rerolls valid results. The causal evidence identifies an orientation-memory/mixing mechanism but not a unique parameter fix guaranteed to satisfy v1.0 acceptance. All original thresholds, physical certification failure and release gates stay active.

## Reproduction and verification

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
node scripts/analyze-physical-cohort.mjs
node scripts/diagnose-physical-fairness.mjs
node scripts/compare-physical-experiments.mjs
npx vitest run --config vitest.physical-audit.config.ts
```

Commands refuse to overwrite existing output; preserve the current evidence before an explicitly authorized repetition. The analysis command only reads the original cohort; the experiment command is diagnostic (2160×8), not certification. The saved-input list and raw experiments are sufficient to audit every condition. Node+Rapier/Three environment is unchanged. Native/SHA fallback certification results were not rerun or conflated with physical diagnostics.

Verification: npm run lint/typecheck PASS; focused physics/results/diagnostic helper20 tests across3 files PASS; separate persistence runtime audit1 test PASS (14 cases). Initial lint found two unused diagnostic imports, corrected without rerunning experimental cohorts. Original-protected SHA256 hashes remain identical. No src changes, new certification, B02, commit, push or publication.

Sources: [Rapier mass properties](https://rapier.rs/docs/user_guides/javascript/rigid_body_mass_properties/), [Shoemake uniform quaternion algorithm, Utah notes](https://my.mech.utah.edu/~brannon/public/rotation.pdf). Sampling/concentration values and causal contrasts above are local measured results; sources explain method/interpretation, not library fairness certification.
