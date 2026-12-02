---
title: Experiment protocol
description: The shared record every benchmark result must carry, the fairness rules and the release policy for test sets.
part: method
order: 11
---

Every published result must be traceable to a **versioned task, system configuration, input, output and evaluation procedure**. The infrastructure is common to all families; the scoring is not.

## The experiment record

| Field | Contents |
| --- | --- |
| **Task & dataset** | Task version, input, reference (if any), expected output and acceptance rules |
| **System configuration** | Exact version, settings, inference budget, provider, hardware, seed where supported, test date |
| **Evaluation** | Reference metrics, human protocol or judge configuration, with versions |
| **Evidence** | Input and output hashes, per-item measurements, failures, retries, evaluator uncertainty |
| **Publication rights** | What may be published: audio, lyrics, annotations, or metrics only |

## Fairness rules

- Same task and same input for every system in a track.
- Model-specific adapters are allowed but documented and versioned.
- Fixed budget policy: the number of attempts and any selection rule are declared before generation.
- **No cherry-picking.** Outputs are sampled according to the declared policy, never chosen by hand.
- Systems that need extra inputs (a score, a reference track) compete in a separate track, rather than gaining a silent advantage in a text-only test.

## Release policy

1. **Split the data.** Publish a development set; keep the test set private and frozen.
2. **Rotate.** Retire test items on a schedule, then publish them with hashes.
3. **Version everything.** Old results stay attached to the benchmark version they were measured on; they are never silently rewritten.
4. **Label provenance.** Distinguish *verified* results (run by MIB), *submitted* results (run by others with MIB tooling) and *developer-reported* claims.
5. **Preserve failures.** Every failed attempt and retry is kept in the record.

> [!NOTE] Reproducibility of proprietary systems
> Closed commercial systems can usually be reproduced only at the API or protocol level, not bit-for-bit. Results state which level applies.

## Pre-registration

Before a study starts, MIB publishes its task definitions, sampling plan, metrics, primary comparisons and exclusion rules. Deviations are logged and published with the results. See [statistical design](/spec/statistics) and [integrity & robustness](/spec/integrity).
