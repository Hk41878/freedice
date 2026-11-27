# Isolated fairness correction prototypes

**No production integration and no new certification.** All original acceptance thresholds remain unchanged. This report compares fixed diagnostic conditions and held-out seeds; passing an exploratory screen does not certify fairness.

Analytic homogeneous rounded-solid volume 0.000003859403331752682m³ and principal inertia 2.0003172918263253e-7kg·m² at5g. Core/face/edge/corner integration matches128/256-grid reference, solid cube and sphere limits.

Original protected evidence hashes unchanged: true. Preregistered diagnostic-plan hash: 9b0649ef8a32dcebf7b6738ea85e11c3876ccf8d947526565084dc8a800f5b76. Runtime v25.2.1 darwin/arm64. Total elapsed 174.6s.

## Fixed scope and methods

A=explicit full homogeneous rounded-solid inertia; B=600ms continuous target-orientation mixing through existing smoothing, remembered starting pose retained; C=isotropic angular direction at original magnitude, unchanged linear impulse. Control/A/B/C development precedes combinations. All8 conditions are then tested on separate fixed validation seeds; no candidate was retuned or selected before seeing the held-out records. Development1620 and validation3240 pairs per condition across162 balanced strata. Same external pointer scenarios/random namespaces across conditions; B intentionally carries actual displayed last results through the beginning of the motion, so initial orientation histories can differ. Three viewport/mode/direction/strength combinations and50/200/900ms durations retain actual production input/lifecycle/physics/results with DOM/renderer doubles. No native browser/GPU/appearance proof.

Statistics use original.000002 significance reference and2pp/5% limits as descriptive flags. Low stratum n cannot certify those limits, and these repeated exploratory screens have no claimed study-wide certification error guarantee. Full strata, Wilson intervals, pair/lag tests, gesture associations and actual mass/inertia are retained in results JSON. No unfavorable sample is excluded.

## Cohort overview

| Phase | Prototype | Attempted/completed/errors | Face6 A/B % | Face p A/B | Total p | Recovered % | Settlement mean /P95 s | Measured terminal CPU mean ms |
|---|---|---|---|---|---|---|---|---|
| development | control | 1620/1620/0 | 14.877/14.136 | 0.03150/0.1100 | 0.6835 | 1.296 | 0.808/0.992 | 4.594 |
| development | A | 1620/1620/0 | 20.247/18.889 | 0.001490/0.1011 | 0.01702 | 1.296 | 0.831/1.008 | 4.487 |
| development | B | 1620/1620/0 | 18.086/15.741 | 0.3019/0.4305 | 0.9301 | 1.173 | 0.806/0.975 | 4.418 |
| development | C | 1620/1620/0 | 16.235/15.926 | 0.08788/0.1612 | 0.08207 | 1.358 | 0.809/1.008 | 4.356 |
| development | AB | 1620/1620/0 | 17.593/16.481 | 0.8133/0.07195 | 0.1167 | 1.605 | 0.836/1.025 | 4.460 |
| development | AC | 1620/1620/0 | 18.580/17.963 | 0.3774/0.2442 | 0.03507 | 0.926 | 0.825/1.000 | 4.401 |
| development | BC | 1620/1620/0 | 15.556/16.296 | 0.3920/0.3142 | 0.3548 | 1.111 | 0.804/0.975 | 4.325 |
| development | ABC | 1620/1620/0 | 16.852/16.790 | 0.9012/0.5179 | 0.04269 | 1.358 | 0.830/1.017 | 4.449 |
| validation | control | 3240/3240/0 | 15.463/14.877 | 0.3102/0.1490 | 0.2056 | 1.049 | 0.802/0.975 | 4.343 |
| validation | A | 3240/3240/0 | 19.506/18.488 | 0.0002891/0.009127 | 3.566e-7 | 1.049 | 0.829/1.008 | 4.484 |
| validation | B | 3240/3240/0 | 16.481/17.037 | 0.1244/0.7887 | 0.5483 | 1.173 | 0.805/0.983 | 4.450 |
| validation | C | 3240/3240/0 | 15.525/15.525 | 0.01761/0.2771 | 0.7205 | 1.049 | 0.803/0.975 | 4.399 |
| validation | AB | 3240/3240/0 | 17.222/17.469 | 0.02655/0.6891 | 0.2339 | 1.173 | 0.832/1.008 | 4.525 |
| validation | AC | 3240/3240/0 | 20.401/21.481 | 0.000001349/7.224e-11 | 2.728e-14 | 1.235 | 0.829/1.008 | 4.503 |
| validation | BC | 3240/3240/0 | 16.636/16.296 | 0.2147/0.9697 | 0.8889 | 1.235 | 0.808/0.983 | 4.437 |
| validation | ABC | 3240/3240/0 | 16.790/17.160 | 0.5786/0.5184 | 0.1699 | 0.926 | 0.827/1.008 | 4.407 |

## Exact face and total counts

All tuples are faces1–6 or totals2–12. Confidence intervals/effect sizes are machine-readable in the corresponding report object.

| Phase/prototype | A faces | B faces | Totals2–12 |
|---|---|---|---|
| development/control | 280,253,268,263,315,241 | 272,278,295,269,277,229 | 45,95,142,192,232,243,235,179,139,82,36 |
| development/A | 260,281,267,234,250,328 | 240,267,266,259,282,306 | 51,86,130,166,191,262,224,189,145,114,62 |
| development/B | 269,277,238,268,275,293 | 246,284,278,271,286,255 | 41,94,118,181,226,278,218,179,143,98,44 |
| development/C | 265,231,296,284,281,263 | 269,255,263,264,311,258 | 49,71,146,153,242,247,239,199,144,83,47 |
| development/AB | 275,265,278,257,260,285 | 283,227,272,275,296,267 | 43,86,157,167,207,258,238,168,164,83,49 |
| development/AC | 272,272,264,253,258,301 | 276,259,261,243,290,291 | 52,96,133,153,208,280,229,184,115,114,56 |
| development/BC | 288,249,275,287,269,252 | 299,254,272,251,280,264 | 60,98,138,165,232,257,212,195,137,88,38 |
| development/ABC | 277,277,262,255,276,273 | 287,252,287,255,267,272 | 49,101,140,147,260,259,222,175,116,98,53 |
| validation/control | 578,532,534,552,543,501 | 544,544,556,566,548,482 | 95,202,259,362,481,562,440,326,263,177,73 |
| validation/A | 526,514,483,540,545,632 | 560,520,510,489,562,599 | 115,180,229,335,425,516,444,345,304,214,133 |
| validation/B | 588,495,533,555,535,534 | 527,520,558,530,553,552 | 97,178,271,369,463,491,433,384,268,190,96 |
| validation/C | 524,510,527,595,581,503 | 548,549,569,513,558,503 | 78,176,281,359,469,529,461,367,277,156,87 |
| validation/AB | 483,519,544,593,543,558 | 546,523,521,530,554,566 | 88,148,264,345,452,555,433,370,300,183,102 |
| validation/AC | 515,528,496,499,541,661 | 509,524,485,500,526,696 | 95,192,222,327,380,509,440,389,304,233,149 |
| validation/BC | 569,501,533,524,574,539 | 539,538,558,541,536,528 | 101,174,252,355,476,549,437,355,267,184,90 |
| validation/ABC | 541,567,543,504,541,544 | 542,545,564,529,504,556 | 101,185,288,334,469,514,448,370,243,206,82 |

## Held-out short/long gesture analysis

| Prototype | Duration ms | n | A face6 % | B face6 % | Significant global tests | Point-effect flags | Mean gesture path rad |
|---|---:|---:|---:|---:|---|---|---:|
| control | 50 | 1080 | 16.852 | 14.537 | none | die0face2,die1face6 | 0.124 |
| control | 200 | 1080 | 14.444 | 15.556 | none | die0face6,total7 | 0.275 |
| control | 900 | 1080 | 15.093 | 14.537 | none | die0face1,die1face1,die1face6,total9 | 1.040 |
| A | 50 | 1080 | 19.444 | 17.407 | none | die0face6,die1face1,die1face3 | 0.126 |
| A | 200 | 1080 | 20.833 | 18.611 | none | die0face3,die0face6,total6,total11 | 0.277 |
| A | 900 | 1080 | 18.241 | 19.444 | none | die0face3,die1face1,die1face5,die1face6,total4 | 1.040 |
| B | 50 | 1080 | 16.204 | 15.926 | none | die0face1,die0face2 | 0.121 |
| B | 200 | 1080 | 17.130 | 16.111 | none | none | 0.426 |
| B | 900 | 1080 | 16.111 | 19.074 | none | die1face1,die1face6 | 2.743 |
| C | 50 | 1080 | 15.648 | 15.185 | none | die1face3 | 0.126 |
| C | 200 | 1080 | 14.259 | 16.019 | none | die0face4,die0face6 | 0.275 |
| C | 900 | 1080 | 16.667 | 15.370 | none | die0face5,die1face1 | 1.039 |
| AB | 50 | 1080 | 16.852 | 17.130 | none | none | 0.121 |
| AB | 200 | 1080 | 17.407 | 17.315 | none | die0face4,die1face3 | 0.426 |
| AB | 900 | 1080 | 17.407 | 17.963 | none | die0face1,die0face4,die1face2 | 2.750 |
| AC | 50 | 1080 | 19.722 | 20.278 | none | die0face6,die1face5,die1face6,total6,total12 | 0.125 |
| AC | 200 | 1080 | 18.889 | 21.019 | none | die0face6,die1face6,total11 | 0.276 |
| AC | 900 | 1080 | 22.593 | 23.148 | die2,totals | die0face6,die1face1,die1face6,total4,total5,total6,total10,total11 | 1.038 |
| BC | 50 | 1080 | 16.667 | 15.000 | none | die0face5,die1face3 | 0.120 |
| BC | 200 | 1080 | 15.833 | 16.389 | none | total6 | 0.427 |
| BC | 900 | 1080 | 17.407 | 17.500 | none | die0face2 | 2.732 |
| ABC | 50 | 1080 | 16.204 | 17.037 | none | none | 0.121 |
| ABC | 200 | 1080 | 17.315 | 18.148 | none | die1face3,total4,total5 | 0.424 |
| ABC | 900 | 1080 | 16.852 | 16.296 | none | none | 2.735 |

## Independence, gesture influence and screening

| Held-out prototype | Die pair p | Global lag A/B p | Screen flags |
|---|---|---|
| control | 0.8605 | 0.7464/0.9045 | duration-50; duration-200; duration-900 |
| A | 0.03940 | 0.9741/0.004171 | global-tests:totals; global-effects; duration-50; duration-200; duration-900; gesture-1-mode; gesture-1-strength |
| B | 0.2153 | 0.2106/0.3124 | duration-50; duration-900 |
| C | 0.2288 | 0.6050/0.4818 | duration-50; duration-200; duration-900 |
| AB | 0.2054 | 0.1385/0.5925 | duration-200; duration-900 |
| AC | 0.09742 | 0.6362/0.1558 | global-tests:die1,die2,totals; global-effects; duration-50; duration-200; duration-900 |
| BC | 0.5075 | 0.7368/0.2932 | duration-50; duration-200; duration-900 |
| ABC | 0.1087 | 0.6933/0.6472 | duration-200 |

Per-instance lag and conditional-duration lag tests are essential: globally interleaved viewport records can hide a remembered-orientation dependency. C leaves the exact original linear vectors untouched; source gesture direction/velocity/pull strength therefore retain their original effect. A changes angular response physically; B changes displayed and physical orientation together. No condition consults an upward face to select a force/target. Recovery uses the same outcome-independent sampler on invalid dice only, preserving valid dice.

## Continuity, realism and performance boundaries

B samples a target at interaction begin, never at release. Quintic interpolation600ms +existing50ms rotational smoothing limits abrupt motion but cannot make a50ms gesture reach an arbitrary uniform orientation. The returned physical pose is exactly the last displayed pose. No extra hold time or delayed launch is introduced. Actual remembered-face display is preserved until interaction. Source protocol fields and spectator result authority are unchanged. Additional continuity audit evidence and any transport-ordering limitations are recorded separately.

A sets equal explicit inertia, COM0 and mass5g at collider construction/recompute only; outer16mm geometry and2.5mm radius remain unchanged. B adds per-frame quaternion interpolation/allocation in this prototype; C adds bounded sphere sampling per launch/recovery and keeps original angular norm/caps. There are no new assets, dependencies or runtime services. Terminal costs include real physics, renderer/DOM doubles, instrumentation, cloning and synchronous JSONL writing; they are NOT browser frame time, mobile FPS or measured GPU overhead. Cohort timing is measured serially and is subject to warmup/order noise. Visual spin, highlights, phone comfort and real-network behavior require manual review.

## Reproduction

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
npx vitest run --config vitest.prototype-audit.config.ts
npx vitest run --config vitest.prototype.config.ts
node scripts/report-correction-prototypes.mjs
```

Preserve existing outputs before an authorized repetition; commands refuse overwrite. Full attempts include failed records. Source production directories, previous certification, RNG behavior and final acceptance limits remain unchanged. None of these cohorts can be used as a replacement100000-roll certification. No B02/commit/push/publication.

## Recommendation and approval boundary

**No prototype qualifies for production adoption across every duration under the predefined diagnostic screen.** This is not a new certification failure/pass claim: many flags are noisy2pp point deviations in1080-pair duration subsets. Confidence intervals remain broad. Do not repeat or tune these cohorts to remove flags.

The simplest candidate addressing both the physical mass model and observed orientation memory is **A+B for further isolated visual and conditional validation**, rather than adding C automatically. B alone is the smallest fairness-oriented change but leaves the known core-cube inertia approximation. A alone is not a fairness fix: held-out face6 is19.506/18.488%, and totals p3.5657e-7 breaches the original significance reference. AC is worse (face6=20.401/21.481%, face p1.3493e-6/7.2244e-11, totals p2.7280e-14). C alone retains a smaller face6 deficit15.525/15.525%. AB held-out face6=17.222/17.469%, face p.02655/.68914, totals p.23388, recovery1.173%; its duration-specific point flags and unknown small effects still prevent acceptance. ABC looks promising overall (16.790/17.160%, face p.57856/.51840, totals p.16989), but its extra angular law has not demonstrated enough benefit over AB at this sample size to justify adopting greater complexity. This ranking is an engineering judgment for next review, not statistical proof of candidate superiority.

### Short/long motion and remembered orientation

At50ms, B's mean visible gesture rotation is only about.12rad, versus2.74rad at900ms. Its600ms target interpolation is intentionally almost unfinished at the shortest release. Therefore a uniformly sampled target does NOT imply a uniform short-gesture release orientation. At50ms the trajectory largely retains the remembered/displayed initial orientation. The target/impulses never inspect faces and no result is predetermined, but conditional independence from prior results needs more evidence before adopting this lifecycle change. Per-instance/conditional lag tests did not cross the adjusted threshold in these cohorts; lack of significance does not establish independence. Preserving remembered display, early release at35ms and smooth rotation constrains how much unbiased mixing can happen before a very short release. No hidden snap, delayed launch or artificial balancing is proposed to bypass that constraint.

### Prototype-local continuity fix and evidence versions

Statistical cohorts are standalone and used the frozen `prototypeStudySetup.ts` implementation. During code review, restoration of the remembered quaternion after pointerdown was found to allow the synchronous controller dragStart snapshot to briefly capture the production neutral pose. The corrected isolated `prototypeSetup.ts` restores inside the motion factory BEFORE dragStart notification. No production source/protocol changed, no packet rewriting or delay was added. A separate12-case60/120Hz audit verifies the first transmitted dragging quaternion matches the remembered start (numerical discrepancy≤3e-8rad), launch equals displayed pose, each spectator receives exactly one actual result, and local outcomes/max frame rotations match all corresponding original audit cases. All earlier audit files are retained. No statistical cohort was rerun. A further24 functional cases cover remembered faces1–6, both gestures and50/900ms; remembered display/start continuity and physical result completion pass. Actual visual comfort remains unverified by a human.

### Implementation requirements and trade-offs

- **A:** move an independently reviewed `roundedSolid` mass-property calculation into the common collider configuration path (both async initialization and synchronous update replacement) only after approval. Scale inertia with configured mass/size/radius; keep COM0, geometry and mass unchanged. Cached calculation occurs at world/config creation, not per frame. Physical angular response changes by about1/1.984; the old impulse calibration cannot be presumed fair under that inertia.
- **B:** replace neutral-orientation preparation with a start-pose capture that preserves the displayed quaternion through event emission; sample independent absolute SO(3) targets once per gesture and visibly interpolate through existing gesture wobble/smoothing. Preserve the exact displayed-pose handoff, cancellation/return, reset, disposal and existing transforms sent to spectators. The prototype does not add listeners, timers or protocol fields.600ms motion and its greater long-gesture spin need manual approval; short gestures remain an unresolved effectiveness condition. No minimum hold or altered release threshold is authorized.
- **C:** if separately approved, generate an isotropic angular direction independently of the original magnitude/linear throw calculation for both launch and recovery, within unchanged bounds. Linear direction/velocity/charge remain production-controlled. No evidence supports a blind torque multiplier or face-dependent correction. Its simpler per-launch cost does not establish sufficient fairness benefit.

### Performance and realism

Held-out settlement mean/P95: control.802/.975s; A.829/1.008s; B.805/.983s; AB.832/1.008s; ABC.827/1.008s. No roll was artificially stopped or prolonged. All38880 completed; recovery rates remain roughly.93–1.60% across cohorts, below5%. A is physically consistent with a homogeneous rounded16mm/5g solid, conditional on that approved material assumption. Core-free inertia and uniform-density formulas match numerical integration and cube/sphere limits. This does not itself certify roll realism or fairness.

Observed held-out terminal mean per roll: control4.343ms, B4.450ms, AB4.525ms, ABC4.407ms. These include instrumented headless rendering, physics, output/JSONL I/O and event handling under serial order; noise/warmup prevents claiming a measured browser speed change. B currently allocates a few temporary quaternions per active gesture frame; production implementation should reuse scratch values if approved. C performs bounded sphere sampling per impulse pair; A adds no new per-frame solver work. Device FPS/GPU/heap measurements and manual visual checks remain pending.

### Matched-input qualification

An exact cross-cohort audit reports26615 bitwise differences among34020 compared linear-pair records. The largest linear-vector difference is only1.264e-15N·s (zero above1e-12); angular-magnitude differences≤8.5e-22. These are accumulated-clock/velocity floating-point differences, not a changed C linear law. The sampler unit check preserves linear vectors exactly for identical function inputs. Full runtime cohorts also let previous settling times change absolute wobble phase; they are matched external pointer/seed scenarios, not identical release-pose paired experiments. This and the different history of remembered orientations limit causal comparisons. The original exact-audit output is retained alongside the tolerance analysis; no mismatch was discarded. No exact-trajectory parity is claimed between different correction conditions.

### Remaining review

Approve or reject the physical mass model and AB as a candidate for a separate manual preview and predeclared conditional short-gesture validation. Do not promote it now. If a simpler B-only candidate is considered, explicitly accept deferring scalar-inertia realism. Require all original certification thresholds and a later approved fresh certification after any final candidate is fixed. All other M07/M08 compatibility/accessibility/GPU/resource/P95/fairness/distribution gates remain open. No B02, production integration, new certification, commit, push or publication.


## Analytic inertia validation details

For core side a=size−2r and c=a/2, the rounded body is the union of the core, six rectangular face slabs, twelve quarter-cylinder edge pieces and eight spherical octants. Its volume is V=a³+6a²r+3πar²+4πr³/3. Let Sx=∫x²dV about the center. The contributions used by the prototype are:

- core: a⁵/12;
- face slabs: 2a²[(c+r)³−c³]/3+a⁴r/3;
- edges: πa³r²/12+8a[c²πr²/4+2cr³/3+πr⁴/16];
- corners: 8[c²πr³/6+cπr⁴/8+πr⁵/30].

Cubic symmetry gives Ixx=Iyy=Izz=2mSx/V, COM0 and zero products of inertia. At16mm,r2.5mm,m5g: V=3.85940333175e-6m³ and I=2.00031729183e-7kg·m². The256-grid reference is2.00032696578e-7 (relative difference≈4.84e-6); actual explicit Rapier inertia is2.00031749387e-7 after Float32 storage. Unit tests recover I=mL²/6 for r=0 and I=2mr²/5 when the core disappears into a sphere. This validates the homogeneous-solid model mathematically; hollow/material-specific real dice would require a different approved model.

## Important B ablation still required

At50ms, the quintic target weight is only about0.51% before rotational smoothing. The main visible motion is existing wobble; B also stops resetting remembered faces toward face1. Thus its favorable marginal counts at short durations cannot be attributed to successful uniform-target mixing alone. They may partly reflect the changing distribution of previous physical faces. The fixed study did not include a separate 'retain displayed start but no random target' control, so that mechanism is not isolated. Before promoting AB, approve a new fixed no-neutralization ablation and conditional-on-initial-face short-gesture evaluation; do not infer a proven correction from near-uniform unconditional p values. No such additional cohort was run after inspecting held-out results. This limitation strengthens the recommendation against immediate production adoption.
