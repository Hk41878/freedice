# M07 closure review — pending technical gates

This review uses the actual Milestone 07 Definition of Done in `MASTER_PLAN.md`. It does not convert the owner-accepted physical fairness failure into a pass. No new production implementation or fairness experiment was performed for this review.

| M07 criterion | Evidence | Status |
|---|---|---|
| Automated tests completed | Most recent routine `npm run verify` passed 208 tests/41 files, strict types, lint, build and smoke; demo build passed with the existing WASM warning | **PASS in tested scope** |
| Extended fairness testing completed | One 100,000-roll production certification completed and failed face/total acceptance; raw evidence retained | **Completed, FAILED criterion with owner-accepted release exception** |
| Reroll bias separately evaluated | Recovery, selective reroll and conditional prototype analyses retained in M07 fairness reports; prototype short-gesture remembered-face dependence is separate from production finding | **Evaluated; physical fairness unresolved** |
| Manual device testing completed | Owner reports 12/12 keyboard/accessibility PASS, prior Mac/iPhone Safari checks, and 20 reload timing samples on each Safari target | **PARTIAL**: exact mobile OS/model and required browser matrix, actual GPU context recovery, resource retention remain |
| Performance and memory tests completed | Mac P95 38/39/84ms, iPhone P95 276/70/613ms; all numerically meet relevant readiness/navigation targets. Existing rAF cadence is a proxy only. One Chrome open-overlay heap observation was 14,282,965 bytes | **PARTIAL**: controlled cold-cache/network P95, GPU presentation and ten-cycle retained heap/GPU trend unverified. iPhone sample #8 11,447/11,684ms unexplained |
| Documentation complete | Technical tracking and API documentation exist; final README, GUIDE and website fairness disclosure are mandatory before release | **PENDING** |
| License compliance verified | MIT project metadata, dependency license review and registry audit with zero known vulnerabilities; third-party notices still required at release | **PARTIAL** |
| No unresolved critical bugs | Most recent routine checks and reported manual regressions passed; no new critical bug confirmed | **PENDING final browser lifecycle/compatibility evidence** |

## Necessary remaining evidence

1. On a named Mac Safari and iPhone Safari target, induce **actual** WebGL context loss and restoration during rolling and the 700 ms result-camera transition. Verify no duplicate/fabricated result, explicit recovery, subsequent valid roll and disposal safety. Existing mocked tests do not satisfy this gate. Chrome localhost showed a real canvas, but the native inspector session did not complete a loss/restore sequence.
2. Measure browser retained resources across the predeclared two warm-up and ten open/roll/Continue/close/destroy cycles at consistent collection points. Record post-GC JS heap where reliable and available GPU resource counters; report unsupported counters as such. The lone Chrome heap observation is not a retained-memory result. The provisional bound in `docs/M07-essential-review.md` still requires Helper review.
3. Record exact iPhone model/iOS version and named desktop/mobile browser and OS coverage for Chrome, Firefox, Edge, Safari, iOS Safari and Android Chrome, focusing on initialization, fallback, resize, context recovery and disposal. Do not repeat already accepted gesture/accessibility checklists without a regression trigger.
4. Cold-start release claim requires controlled cache/network conditions and raw samples (or a specifically approved owner exception). The completed reload P95 measurements should not be repeated merely to reconfirm their numerical values. Actual first visible/GPU-presented dice frame remains distinct from two-rAF readiness.
5. Before release, prominently disclose failed physical fairness and unsuitability for fairness-critical use in README, GUIDE and website, complete applicable third-party notices, and retain the existing embedded-WASM warning. Node 24, supported-device vibration, real-network, CDN/offline and final npm/CDN checks remain in their assigned release scope.

## Owner-approved limited-verification closure (2026-11-28)

The owner explicitly approved **Option B: limited-verification release**. M07 is closed with accepted release exceptions for actual WebGL context loss/restoration, retained browser resource and memory leak verification, controlled cold-start and actual GPU presentation measurements, remaining browser compatibility coverage including Edge and Android, and missing exact device/OS details. These remain **unverified**, not passed, and transfer to M08 public documentation and release-note requirements.

The physical fairness exception remains separate: the production statistical fairness criterion is **FAILED**, with owner-approved retention of current physics for this release. This closure does not certify fairness or permit claims of suitability for fairness-critical use. M08 must prominently disclose observed physical bias and this limitation in README.md, GUIDE.md and website documentation, alongside the accepted technical verification exceptions and actual browser support limits.

**Closure verdict: M07 closed with accepted release exceptions; not an unconditional verification pass.** Checkpoint may be prepared subject to ordinary review of the final file set. No commit or publication is authorized.

M07 checkpoint preparation: 23 raw fairness/research files (374,589,997 bytes) are retained locally and SHA-256 verified in a separate 83,122,885-byte archive outside Git. Exact ignored paths, archive hash and restoration instructions are in `docs/M07-evidence-archive.md` and its manifest. Research reports, compact results, manifests, scripts and tests remain checkpoint candidates. No evidence was deleted; physical fairness remains FAILED under its separate accepted exception.
