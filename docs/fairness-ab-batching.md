# A+B focused diagnostic: checkpointed manual run

This is a diagnostic of the existing A+B prototype, not physical fairness certification or approval for production integration. The allocation remains 128 independent seeds per initial-face cell, all 36 ordered face pairs, two arms (A+B and retained-start/no-target), two gesture modes and two gesture lengths: **36,864 rolls**. The original seed strings, sample order, actual runtime/physics, conditional 6×6 tables and contingency test implementation remain unchanged. Ten contiguous ranges contain 3,686 or 3,687 samples each. Each range runs in a fresh Vitest process. No production source, RNG, physics or acceptance threshold is changed.

From macOS Terminal:

```sh
cd /Users/honey/Desktop/apps/freedice/freedice
node scripts/run-ab-focus-batches.mjs --cooldown-ms 2000
```

`--cooldown-ms 2000` is optional; use `0` for no cooldown. Progress includes batch/sample counts, elapsed time, approximate ETA, child heap/RSS and parent heap. Press **Ctrl-C** to pause. Run the identical command to resume. Completed batches are verified and skipped; an interrupted batch continues after its last durable JSONL observation. A deliberate pause after a chosen number of newly completed batches is available with `--stop-after 3` (1–10); rerunning with the same option advances another three.

Output is isolated under `docs/fairness-ab-batches-128/`. `plan.json` fixes allocation. Each `batch-NN.partial.jsonl` contains full observations indexed by original sample order; each `batch-NN.checkpoint.json` is written by atomic rename only after its batch finishes, original evidence hashes match, continuity assertions pass and all samples complete. On resume, stored sample indices and allocation keys are checked before continuation. The coordinator verifies each checkpoint's trace hash, exact contiguous indices and counts, and writes `combined.json` atomically only after all ten pass. It sums the same eight conditional tables and recomputes the existing contingency statistics on the combined counts. Inspect the report and raw traces; a nonsignificant p value alone does not prove absence of bias. The original failed certification and prior A+B evidence are retained unchanged. An earlier unbatched `docs/fairness-ab-focus-full-independent-128.jsonl` partial trace is kept separately; the new runner does not consume or replace it.

Small validation used `--seeds 1 --output-dir /tmp/freedice-ab-batch-validation-20261127`. A deliberate interruption after sample 7 returned nonzero, then batch 1 resumed at sample 8. The run paused after three checkpoints and resumed to ten. All 288 unique observations completed with no errors; combined tables and contingency results exactly match the preexisting 288-roll diagnostic. This validates checkpoint/resume/aggregation mechanics at small scale, not long-run memory stability or fairness.

If any checkpoint/trace is corrupt, the coordinator stops rather than silently replacing evidence. Keep the output directory for review. Do not treat this run as a replacement for the failed 100,000-roll certification or as authorization to change production behavior.
