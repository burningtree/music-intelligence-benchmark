---
title: Introduction
description: What the Music Intelligence Benchmark measures, why it exists and the principles every part of the suite follows.
part: overview
order: 1
---

The **Music Intelligence Benchmark (MIB)** is an independent suite for measuring how well AI systems **create, understand, transform and collaborate on music**: from a single drum hit to a full song, an editable DAW project or a live performance.

It measures the *capabilities* of music AI, not the popularity of music AI products. Proprietary and open-weight systems are tested on the same tasks under declared conditions, and progress is tracked over time. The primary outputs are benchmark results, reproducible experiments and evidence-backed comparisons. The model registry and the listening community exist to support those outputs.

> [!NOTE] How to read this specification
> This is a whitepaper for the complete vision. It describes the whole stack, but it will be built and launched in parts. Each page states the phase in which its capability is planned (see the [roadmap](/spec/roadmap)). Nothing in this document is a measured result: every number, chart and interface shown is illustrative.

## Research questions

| Question | Covers |
| --- | --- |
| **What can AI create?** | Songs, voices, instruments, samples and musical ideas |
| **How precisely can it be directed?** | Instructions, musical constraints, editing and controls |
| **How well can it recover or improve music?** | Stems, mixing, restoration and production |
| **How well does it understand music?** | Transcription, structure, classification and reasoning |
| **How much does it help people?** | Real creative workflows, editability, collaboration |

## Principles

These rules apply to every family, task and leaderboard in the suite.

1. **No universal winner.** Quality, correctness, creative control and efficiency are separate capabilities. Fundamentally different tasks are never forced into a single score.
2. **Taste is plural.** Musical preference depends on genre, culture and individual listeners. Rankings are differentiated by genre, task and listener cohort, and disagreement is reported, not averaged away.
3. **Compare exact systems.** A result belongs to a specific version and configuration, tested under declared conditions, whatever its access type.
4. **Match the method to the claim.** Preferences, objectively correct answers and resource costs are different kinds of evidence (see the [evaluation framework](/spec/evaluation#choosing-the-evidence)).
5. **Judges are tested too.** Automated evaluators are models under test, not ground truth. No model judges its own outputs.
6. **Show failures.** Refusals, broken outputs and retries are published alongside successful results.
7. **Open by default.** Methodology, code, datasets, results and permitted audio are published, along with limitations.
8. **On the side of open weights.** MIB openly favours open-weight models and open research. Every leaderboard tracks the open-weight frontier next to the overall one, and MIB runs open models itself so anyone can reproduce the result. Openness is never added to a quality score: an open model earns its rank like any other (see [openness](/spec/governance)).
9. **No paid placement.** Funding and provider involvement are disclosed; nobody can buy a rank.

## Music as a lens on general intelligence

MIB also evaluates general-purpose frontier AI: language-only reasoning models, multimodal audio-language models and tool-using agents. Music demands temporal perception, abstraction, structured reasoning, creativity and cultural sensitivity all at once.

Comparing generalist and specialist systems on controlled musical tasks shows which capabilities transfer from general intelligence and which require musical specialisation. For example, a model may reason perfectly over a score yet fail to hear the same motif in audio. See [music understanding](/spec/understanding).

> [!WARNING] Scope of the claim
> MIB does not claim that musical performance alone measures general intelligence. It reports musical capabilities, not an AGI score.

## What MIB is not

- **Not a generation service.** It does not host or sell music generation.
- **Not a product directory.** The registry identifies exactly which system was tested, and nothing more.
- **Not a popularity contest.** Listener votes measure blind preference on controlled tasks, not brand loyalty.
- **Not a copyright authority.** Similarity screening flags cases for review; it does not decide infringement.
