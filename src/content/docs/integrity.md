---
title: Integrity & robustness
description: The risks that can invalidate a benchmark, and the protocol MIB uses against each one.
part: method
order: 14
---

## Risks and protocols

### Contamination

Test prompts and references stay private until retirement. Duplicates and suspected training overlap are audited. Released subsets are published with dataset hashes.

### Prompt sensitivity

Each brief has several meaning-preserving paraphrases. MIB reports within-brief success, variability and **worst-case** performance, not only the average.

### Reproducibility

Independent reruns use pinned configurations and documented tolerances. Limits imposed by opaque providers are disclosed.

### Silent model updates

Commercial endpoints can change without notice. MIB records request dates and product identifiers and runs a fixed set of **sentinel prompts** on a schedule. A significant shift creates a new *observed revision* in the registry; hidden checkpoints are never guessed.

### Failed outputs

Refusals, empty or truncated audio, timeouts and every retry are logged. **Completion rate** and **quality among completed outputs** are published as separate numbers.

### Conflicts of interest

Funding, provider access, evaluator affiliations and donated compute are disclosed. There is no paid ranking placement.

### Rights and provenance

Licences, permissions, sources, output hashes and redistribution limits are recorded for every asset. There is a public correction and takedown process.

### Privacy

Only necessary, consented participant data is collected. Participants have pseudonymous IDs; small cohorts are aggregated or suppressed. Sensitive traits are never inferred.

### Listening conditions

Playback is tested and clipping avoided. Loudness is standardised for preference tasks while native levels are reported separately. Headphones, speakers and environment can be reported optionally.

## Stress tests

Robustness suites include unfamiliar languages, unusual instrumentation, long-form structure, hybrid genres and task-specific perturbations (noise, reverberation, tempo changes).

> [!PRINCIPLE] Unusual outputs
> An output that sounds strange fails only if it violates a stated constraint. Experimental results are judged against the brief, not against convention.
