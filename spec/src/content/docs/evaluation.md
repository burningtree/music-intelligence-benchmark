---
title: Evaluation method
description: Which kind of evidence each claim needs, what every experiment must record, and how votes become published rankings.
part: method
order: 10
---

Every family in the suite follows the same method. It has three parts: **choose the evidence** that fits the claim, **record the experiment** so it can be traced and repeated, and **apply the statistics** that decide when a difference is real enough to publish.

## Choosing the evidence

A preference judgement, an objectively correct answer and the time needed to produce an output are **different kinds of evidence**. Each claim MIB makes must use the evidence that fits it.

### Capability dimensions

| Dimension | Question | Evidence |
| --- | --- | --- |
| **Perceptual quality** | Is the output musically or practically desirable? | Blind human comparisons; validated perceptual judges |
| **Task correctness** | Does it recover the known answer or meet the specified target? | Reference metrics, verified annotations |
| **Creative control** | Does it follow instructions and respond predictably to changes? | Constraint tests, counterfactual prompts, parameter sweeps |
| **Preservation** | Does an edit, effect or separation keep what should stay? | Reference signals, musical features, human verification |
| **Diversity** | Does it produce useful variation across repeated inputs? | Within-prompt diversity, conditional on quality and adherence |
| **Originality** | Are the ideas interesting, surprising and not copied? | Blind originality comparisons, similarity screening, expert review |
| **Robustness** | Does performance hold across paraphrases and perturbations? | Paired stress tests, failure rates, score dispersion |
| **Efficiency & reliability** | What does a successful output cost? | Latency, cost, memory, energy, success rate |
| **Collaboration** | Does the system improve a human creative workflow? | Controlled workflow studies, project audits, time, satisfaction |

Not every dimension applies to every task. For transcription, note accuracy matters far more than aesthetics. For generative composition, where many outputs are valid, human judgement is essential.

> [!PRINCIPLE] Publish dimensions separately
> Individual metrics are published as they are. MIB never builds an arbitrary aggregate across families, and never mixes objective compliance with taste.

### Choosing an evaluation method

| If the claim is about… | Use |
| --- | --- |
| A known right answer (notes, chords, stems, lyrics) | Reference metrics on held-out annotated data |
| Whether explicit constraints were met (tempo, key, instruments) | Deterministic analysis, validated detectors, human verification of edge cases |
| What people prefer | Blind pairwise listening with randomised order and matched loudness |
| Fidelity to a reference at intermediate quality | MUSHRA-style tests with trained listeners |
| Long-form musical structure | Full-composition listening sessions, not excerpts |
| Cost or speed | Measured runs under declared hardware or observed API timings |
| Usefulness to creators | Controlled workflow studies |

### Safeguards

- Version the task set and evaluators; reserve held-out prompts.
- Validate automated judges against human or reference data on the same task before use, and report their uncertainty (see [evaluators](/spec/integrity#ai-judges)).
- Never use a model as the sole judge of its own outputs.
- Keep "unusual" separate from "wrong": an output fails only when it violates a stated constraint.

## Experiment protocol

Every published result must be traceable to a **versioned task, system configuration, input, output and evaluation procedure**. The infrastructure is common to all families; the scoring is not.

### The experiment record

| Field | Contents |
| --- | --- |
| **Task & dataset** | Task version, input, reference (if any), expected output and acceptance rules |
| **System configuration** | Exact version, settings, inference budget, provider, hardware, seed where supported, test date |
| **Evaluation** | Reference metrics, human protocol or judge configuration, with versions |
| **Evidence** | Input and output hashes, per-item measurements, failures, retries, evaluator uncertainty |
| **Publication rights** | What may be published: audio, lyrics, annotations, or metrics only |

### Fairness rules

- Same task and same input for every system in a track.
- Model-specific adapters are allowed but documented and versioned.
- Fixed budget policy: the number of attempts and any selection rule are declared before generation.
- **No cherry-picking.** Outputs are sampled according to the declared policy, never chosen by hand. Demo songs a developer selected, with undisclosed candidates and settings, are never ranked; they can only be cited as developer-reported claims.
- Every system receives exactly the brief fields the task supplies, and voters see the same request.
- Systems that need extra inputs (a score, a reference track) compete in a separate track, rather than gaining a silent advantage in a text-only test.
- **Song length.** A system that decides its own length and ending is never told one. A system that cannot (it needs a duration, like Stable Audio 3) is told the task's single requested length, the same for every such system, and the leaderboard marks it *fixed length*. Choosing a fitting length and ending is part of what listeners judge, so the mark stays visible.

### Release policy

1. **Split the data.** Publish a development set; keep the test set private and frozen.
2. **Rotate.** Retire test items on a schedule, then publish them with hashes.
3. **Version everything.** Old results stay attached to the benchmark version they were measured on; they are never silently rewritten.
4. **Label provenance.** Distinguish *verified* results (run by MIB), *submitted* results (run by others with MIB tooling) and *developer-reported* claims. Automatic scores and human preference are reported separately, and a best-of-N result picked by an automatic scorer is not compared with single outputs without saying so.
5. **Preserve failures.** Every failed attempt and retry is kept in the record.

> [!NOTE] Reproducibility of proprietary systems
> Closed commercial systems can usually be reproduced only at the API or protocol level, not bit-for-bit. Results state which level applies.

### Pre-registration

Before a study starts, MIB publishes its task definitions, sampling plan, metrics, primary comparisons and exclusion rules. Deviations are logged and published with the results. See [statistical design](/spec/evaluation#statistics) and [integrity & robustness](/spec/integrity).

## Statistics

Studies are designed around the **smallest practically meaningful difference**, not a fixed vote target. Pilots estimate listener variance, prompt variance, tie rates and effect sizes; power is simulated under the planned comparison schedule, and the assumptions are published.

### From votes to ratings

| Component | Rule |
| --- | --- |
| **Sampling** | Stratify by task, prompt genre and listener cohort. Randomise A/B positions. Sample outputs under the declared policy. |
| **Coverage** | Keep the comparison graph connected with shared anchor configurations. Allocate new battles to under-covered pairs and strata, never based on predicted winners. |
| **Model** | Fit a tie-aware Bradley–Terry model or a suitable hierarchical paired model, **separately for each task**. |
| **Dependence** | Account for repeated listeners, prompts and outputs (clustered bootstrap or mixed effects). |
| **Uncertainty** | Publish 95% intervals plus counts of listeners, prompts, outputs, valid votes and failures. Statistically tied ranks are shown as tied. |
| **Multiple comparisons** | Predefine primary outcomes; label exploratory slices clearly. |

### Vote semantics

These rules hold in every arena task:

- **Tie**, **both bad** and **cannot judge** are distinct responses. *Both bad* is an absolute-quality signal, not a vote for either side. *Cannot judge* is an abstention.
- **One vote is one observation.** A battle tagged with three genres may appear in three genre views, but counts once in the overall ranking.
- **Optional reason tags explain preferences**; they never add weight to a vote.
- **Ratings from different tasks are different scales.** A vocal rating and an instrumental rating are not comparable numbers.
- **XP, reputation and professional status never change vote weight.**

### Publication gates

A ranking is published only when:

1. its comparison graph is connected;
2. it meets the predeclared minimum coverage across prompts and listeners;
3. it reaches the predeclared precision.

Underpowered language, genre, cohort and fusion slices are **suppressed**, not shown with wide caveats.

### Balanced rankings

Overall rankings use **fixed genre and task strata or normalised weights**, never raw vote volume. Otherwise the most popular genre on the platform would decide the overall leaderboard.

> [!WARNING]
> Confidence intervals quantify uncertainty under the chosen model. They do not fix systematic selection bias in who votes or what is sampled.

### External verification

Datasets, analysis scripts, metric implementations and result manifests are versioned so that third parties can rerun the analysis. Selected experiments are rerun independently.
