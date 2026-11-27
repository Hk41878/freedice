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
