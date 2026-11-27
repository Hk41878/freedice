# Natural post-release mixing screen

**No viable correction established.** The most promising physical mechanism in this screen is an eccentric release force plus increased loft, but its evidence is too weak and inconsistent to recommend a larger diagnostic or production integration. Existing A+B short remembered-face bias remains unresolved. No production source, physics coefficients, recovery, RNG, gestures, API or protocol changed.

The preregistered plan tested three conditions once,864 rolls each (432 swipe/432 slingshot),12 independent seeds for every ordered remembered face pair,50ms gesture, one portrait viewport and strong straight launches. Raw traces and summaries use `fairness-postrelease-{control,eccentric,eccentric-loft}`. All2,592 completed with one actual result each, zero errors/escaped centres, finite bounded impulses and display-to-launch quaternion discrepancies<1e-7rad. Small experiments ran in separate processes; no full diagnostic/certification was repeated.

## Mechanism and evidence

An eccentric push supplies L=r×J, correlating torque with travel direction. Unlike the earlier rejected isotropic-at-original-norm or capped×2 experiments, this changes torque/translation coupling to favour tumbling across the travel direction. Uniform transverse lever offsets and the original4e-6 cap are independent of faces/outcomes. The loft arm retains linear impulse magnitude/energy and gesture azimuth, choosing35–65° elevation; it changes where/when landing occurs, not gravity, surfaces or bounce coefficients. The interpretation is an idealized hand-release model; realism has not been manually established.

| Condition | Die B conditional Cohen w: swipe / sling | Same remembered face B: swipe / sling | Recovered: swipe / sling |
|---|---|---|---|
|A+B control|.317 / .215|22.22% /16.67%|24/432 (5.56%) /8/432 (1.85%)|
|Eccentric force|.339 / .254|21.53% /17.13%|15/432 (3.47%) /16/432 (3.70%)|
|Eccentric +loft|.282 / .274|17.59% /14.58%|24/432 (5.56%) /11/432 (2.55%)|

Neither candidate achieved the preregistered>=25% reduction of conditional w in both modes. Loft reduces swipe w by11%, but slingshot w rises28%; eccentric alone does not improve either. These small-sample w estimates have substantial positive sampling noise (25df with432 observations), so changes do not establish true worsening or improvement. All conditional tables met expected-cell adequacy; no candidate conditional test crossed the unchanged.000002 reference. That low-powered nonsignificance does not remove the established36,864-roll bias. Face/total distributions and full6×6 conditional counts are retained in JSON. No fairness2pp equivalence bound is established.

Lofted die-B swipe repeat rate95% Wilson CI=14.29–21.46%, versus control18.56–26.38%; overlapping intervals and matched-arm seeds prohibit treating this as a proven correction. Loft swipe recovery95% CI=3.76–8.13% spans the5% limit; its point estimate fails the screen, as does the control swipe point estimate. No significant recovery deterioration is proven; no threshold is relaxed.

Floor approach (centre<=14mm proxy, not instrumented contact) moves from mean117/100ms swipe/sling to144/130ms with loft. Eccentric alone leaves flight time unchanged. Total accumulated quaternion path rises from5.95/5.47rad to6.50/5.96rad with eccentric alone; with loft it is5.76/5.45rad. Extra flight time therefore does not translate into more total tumbling here; landing contacts dissipate/redirect spin and simple flight-path intuition is insufficient. This screen did not instrument contact manifolds, impact sequence or pre-contact rotation separately, so no precise floor/wall causal attribution is made. All centre heights stayed below64mm and inside the existing perimeter; this is not an arbitrary-force or whole-volume containment guarantee.

## Duration instrumentation limitation

Post-run review found the duration recorder latched on any exit from `rolling`, including `recovery`, rather than specifically `settling`. Recovered-roll duration fields and all-roll duration summaries are consequently invalid for acceptance and are preserved as originally written. The test code is corrected for future approved work; no samples were rerun. Unrecovered rolls remain interpretable: mean/P95 control .857/1.050s swipe and .839/1.000s sling; eccentric .876/1.067s and .851/1.042s; loft .860/1.033s and .839/1.000s. Full-cohort settlement/recovery-duration realism remains unverified. This defect does not affect final values, retries, conditional tables, actual session behavior or exactly-once results.

## Recommendation and limits

The lofted eccentric force is the only arm showing a descriptive reduction in the strongest (short-swipe) memory signal; it preserves responsive release, remembered display and continuous physics motion. It is a research lead, not a surviving candidate. No larger sample or integration is justified under the fixed screen. Minimum next step is Helper review of these negative/inconclusive findings and approval of a narrowly specified contact/rotation measurement audit if further causal research is desired, before selecting another force law. Avoid simply increasing energy, reducing friction/damping or repeating previous candidates without new causal evidence.

This is one viewport/strength/duration with independent fixed remembered orientations, not sequential persisted play, device/browser realism or synchronized peer testing. The existing protocol can stream resulting physical transforms, but these candidates have no new spectator or visual verification. Any selected future correction requires separate manual realism/peer review, adequately powered conditional held-out validation and eventual approved certification. Original fairness evidence and.000002/2pp/5% criteria remain unchanged; production integration requires Helper approval.
