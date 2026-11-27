# Smallest short-gesture refinement investigation

**No viable refinement established; do not integrate A+B.** The completed36,864-roll conditional study remains the outcome evidence: short die-B remembered-face association p=1.57×10^-38 swipe and3.10×10^-7 slingshot; no-target ablation shows similar dependence. Long A+B gestures are more promising but not certified. See fairness-ab-batch-review.md for allocation, controls and limitations.

The smallest candidate was shortening B's600ms quintic target path to35ms, preserving the uniform independent target, remembered start, and continuous displayed pose. A second isolated candidate also shortens rotational smoothing50→5ms. Criteria were saved in fairness-short-mixing-plan.md before execution.32 fixed target seeds, six actual remembered-face quaternions,60/120Hz,35/50ms releases produced2,304 inexpensive kinematic trajectories, with no physics rolls. The unchanged production50ms exponential quaternion smoothing formula was reproduced; zero wobble isolates its mechanism. Plan SHA-256 and full measurements are in fairness-short-mixing-screen.json. These are screening candidates only, not modifications of the existing A+B runner or runtime.

| Blend / smoothing | Worst start-to-start residual at35ms | At50ms | Peak displayed speed | Screen |
|---|---:|---:|---:|---|
|600 /50ms baseline|3.1415rad|3.1412rad|.250rad/s|Memory gate fails|
|35 /50ms|3.1407rad|2.7165rad|46.4rad/s|Memory and continuity gates fail|
|35 /5ms|.1836rad|.00914rad|144.0rad/s|35ms memory and continuity gates fail|

The provisional mechanism gates were <=.01rad paired residual and <=30rad/s displayed speed, fixed before execution. Neither is a newly approved product requirement or a fairness certification threshold. A35/5ms path can nearly remove dependence of the **release quaternion** at50ms, but moves as much as roughly97° over a60Hz interval. This is mathematically continuous interpolation, yet unsuitable to assume visually continuous or premium on mobile without approval. At the shortest35ms release it still retains initial orientation. These findings reject a simple accelerated version of this B path under the predefined screen, not every possible physical fairness solution.

For a target nearlyπ away, a path bounded at30rad/s needs at leastπ/30≈105ms. This geometric bound explains why blindly speeding interpolation cannot guarantee target convergence within35ms while keeping that speed bound. It does not prove that fair physical outcomes require uniform release orientations: natural tumbling after release could remove dependence. The paired seed screen is not a probability test and cannot establish or refute outcome fairness by itself.

No candidate cleared the necessary mechanism/continuity screen, so no new physical cohort, spectator run or large diagnostic was justified. Physics, remembered display, public API and multiplayer protocol remain unchanged. A production implementation would have to transmit the same actual continuously displayed quaternions and launch from them; existing spectator checks for the original B do not validate these faster candidates. No claim of responsive-device or visual approval is made here.

Minimum next step: Helper review this negative screen and authorize a broader isolated **post-release natural physical mixing** design investigation, with explicit restrictions on launch energy/realism and gesture influence, before requesting more rolls. Do not promote the faster path, add a hidden wait or snap, or repeat rejected torque/damping candidates without a new causal hypothesis. There is currently no evidence-supported production fix to approve. Any eventual chosen correction requires focused conditional outcome validation and subsequent separately authorized certification. Original evidence and .000002/2pp/5% thresholds remain unchanged.

Reproduction of this lightweight screen only: `node scripts/screen-short-mixing.mjs` (refuses to replace its recorded evidence). No full36,864 diagnostic or100,000 certification was run. No production integration is authorized; Helper approval remains required.
