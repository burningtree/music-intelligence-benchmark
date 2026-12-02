---
title: Evaluation framework
description: The capability dimensions MIB measures and which kind of evidence is valid for each.
part: method
order: 10
---

A preference judgement, an objectively correct answer and the time needed to produce an output are **different kinds of evidence**. Each claim MIB makes must use the evidence that fits it.

## Capability dimensions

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

## Choosing an evaluation method

| If the claim is about… | Use |
| --- | --- |
| A known right answer (notes, chords, stems, lyrics) | Reference metrics on held-out annotated data |
| Whether explicit constraints were met (tempo, key, instruments) | Deterministic analysis, validated detectors, human verification of edge cases |
| What people prefer | Blind pairwise listening with randomised order and matched loudness |
| Fidelity to a reference at intermediate quality | MUSHRA-style tests with trained listeners |
| Long-form musical structure | Full-composition listening sessions, not excerpts |
| Cost or speed | Measured runs under declared hardware or observed API timings |
| Usefulness to creators | Controlled workflow studies |

## Safeguards

- Version the task set and evaluators; reserve held-out prompts.
- Validate automated judges against human or reference data on the same task before use, and report their uncertainty (see [evaluators](/spec/evaluators)).
- Never use a model as the sole judge of its own outputs.
- Keep "unusual" separate from "wrong": an output fails only when it violates a stated constraint.
