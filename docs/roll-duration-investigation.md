# Natural roll-duration target: isolated calibration investigation

Current status: user authorized DEMO-ONLY activation of Target-3 and Refined-5 after this investigation. Both are now explicit experimental debug options; production physics remains the startup/default selection. Target-8 and Refined-8 are NOT available. The advisory duration slider does not select or interpolate coefficients. Original recommendations/data below are retained as investigation history; no experimental profile is promoted to production. No deadline, forced stop, settled-motion extension or corrective impulse is implemented.

## Method and scope

Node 25.2.1, current Rapier 0.21.0/2.5mm-rounded 16mm, 5g dice, approved 390x844 portrait table. Each detailed profile uses 72 launches: swipe/slingshot x strengths .2/.5/1 x left/vertical/right directions (-.6/0/.6) x four seeds (123/987/314159/271828). Same seeds/poses/impulses are paired across profiles; idle-like orientations and representative release centers Y=.065m for swipes / .035m for slingshot. This does not cover every pointer path, screen aspect, orientation or device. Angular/linear impulses retain existing generation/limits. Geometry, mass, gravity, fixed dt, CCD, settling thresholds, recovery and actual-face detection are unchanged.

Only friction/restitution/linear damping/angular damping are substituted in temporary Vite builds of the existing physics module. Repository production code is not rewritten, and the script checks it remained unchanged. Each profile stays constant for the entire physical roll and recovery; no feedback loop or target deadline. Duration is fixed-step SIMULATION time from launch through actual validated stable settlement, including legitimate recovery and stability confirmation, excluding the 700ms camera and 450ms result animation. Browser wall time can differ under pauses/frame stalls/dropped catch-up time. The UI reports both simulated and elapsed time and ends measurement at the valid-settled callback.

12 initial diagnostic throws settled in .6583-1.0667s. Screening used 12 per profile (5 profiles); detailed comparison 72 per profile (baseline +3 candidates), plus 72 each for two refinements. Total 504 small diagnostic launches; this is not the extended fairness campaign. No coefficients changed during motion, and naturally settled dice were never restarted to reach a target.

## Proposed experimental coefficients

Dimensionless friction/restitution; damping in inverse seconds. These are materially different from the approved glass/physics feel and require review, not automatic promotion.

| Profile | Target | Friction | Restitution | Linear damping | Angular damping |
|---|---:|---:|---:|---:|---:|
| Production baseline | none | .5 | .3 | .1 | .15 |
| Target-3 candidate | 3s | .01 | .85 | .015 | .02 |
| Target-5 candidate | 5s | .005 | .90 | .01 | .015 |
| Refined-5 candidate | 5s | .005 | .905 | .01 | .015 |
| Target-8 candidate | 8s | .003 | .94 | .005 | .01 |
| Refined-8 candidate (not recommended) | 8s | .003 | .95 | .005 | .01 |

## Observed distributions

All detailed rows completed 72/72 valid rolls. Percentiles use nearest-rank on completed sample times. Tolerance +/-1s is a reporting aid, not an approved acceptance budget.

| Profile | Min | P10 | Median | P90 | Max | Within target +/-1s | Rolls with recovery |
|---|---:|---:|---:|---:|---:|---|---|
| Baseline | .642 | .667 | .775 | 1.008 | 1.783 | n/a | 3/72 (3 retries) |
| Target-3 | 2.117 | 2.450 | 3.208 | 3.617 | 4.058 | 70/72 (97.2%) | 0/72 |
| Target-5 | 3.042 | 3.633 | 4.650 | 6.058 | 7.325 | 49/72 (68.1%) | 0/72 |
| Refined-5 | 3.333 | 3.850 | 4.892 | 6.075 | 6.550 | 54/72 (75.0%) | 0/72 |
| Target-8 | 4.433 | 5.442 | 7.217 | 8.967 | 9.600 | 31/72 (43.1%) | 0/72 |
| Refined-8 | 4.967 | 5.617 | 7.183 | 9.317 | 11.392 | 28/72 (38.9%) | 0/72 |

No sampled die centers escaped the perimeter (1mm numerical allowance) or fell below Y=.003m. These are sampled checks, not guarantees for arbitrary forces/devices/resizes. Table-wall height, shape and coefficients other than the four listed remain fixed. The Refined-8 tail approaches the unchanged 12s per-attempt recovery watchdog; other launch conditions could trigger recovery and much longer total completion. Increasing restitution .94 to .95 did not monotonically increase median duration. Intermediate slider values are NOT calibrated, and no profile interpolation was adopted.

## Fairness implications

144 face observations per detailed profile are too few and not independent: four seeds repeat across paired modes/strengths/directions and initial poses are deliberately narrow. Do not infer unbiased outcomes from a visually balanced histogram or from zero recovery. Raw face counts and every measured case are retained in JSON. Target-3/Target-5/Target-8 changed at least one face in 72/72, 72/72 and 71/72 paired rolls versus baseline; refinements changed 70/72 and 68/72. This demonstrates coefficient sensitivity, not manipulation or proof of bias. Lower friction and higher restitution change contact energy transfer, bounce count, edge residence, sleeping and eventual face distribution. All results still derive from the physical quaternion; no faces were selected or corrected.

Any eventual profile needs separate tests by target, mode, device/aspect and initial orientation, plus the later authorized statistical fairness process. Exact natural duration cannot be guaranteed without violating the no-forced-stop/no-prolongation rules.

## Recommendation

Keep approved production defaults unchanged. If Helper wants the next experiment, review Target-3 and Refined-5 as explicit opt-in per-roll calibration profiles, frozen at launch, with clear best-effort semantics. They are much more slippery/bouncy than the approved baseline and need manual visual/physics approval before activation. Do not promote either as a default solely from this sample. Do not activate the 8s profile as a reliable duration option; retain it as investigative data. Do not interpolate the 0.5s slider steps before calibration/fairness review. No hidden impulse, timer-driven damping, gravity scaling, delayed result acceptance, sleeping suppression or outcome forcing is recommended.

The temporary UI allows selecting 3-8s in .5s steps (default 5s), snapshots the next successful launch target, and reports actual simulated/elapsed settlement. It prominently states that calibration is not applied. Thus the debug/measurement infrastructure is implemented, but production duration control is intentionally pending Helper review. Failed/cancelled rolls do not fabricate a completion measurement.

## Reproduce

No server/dependency install is needed. From the project root:

```sh
node scripts/measure-roll-duration.mjs
node scripts/calibrate-roll-duration.mjs --screen
node scripts/calibrate-roll-duration.mjs --profiles docs/roll-duration-calibration.json
node scripts/calibrate-roll-duration.mjs --profiles docs/roll-duration-refinement.json
```

Scripts emit JSON to stdout and summaries to stderr, with temporary builds in the OS temp directory. Save new output separately rather than overwriting accepted reports. They remain opt-in diagnostics outside npm run verify and make no production coefficient changes. Original reports: roll-duration-baseline.json, roll-duration-screen.json, roll-duration-calibration.json, roll-duration-refinement.json.


## Manual-demo activation update

Use the top debug Physics selector: Production (default), EXPERIMENTAL 3-second candidate, or EXPERIMENTAL refined 5-second candidate. Only idle changes are allowed; a fresh world is prepared with fixed per-instance material/damping values and the old idle world is freed after success. A failed preparation retains prior physics. Pending selection disables gestures and debug edits; disposal frees a late-created world. Reload always starts on production, and Continue/Open preserves the explicitly selected profile within the current demo session. Results report applied profile and actual simulated/elapsed settlement, not a guaranteed target duration. The 3-8s slider remains an independent advisory comparison value, including 8s; it never activates the excluded 8s coefficient candidate. Manual realism/fairness assessment remains pending.
