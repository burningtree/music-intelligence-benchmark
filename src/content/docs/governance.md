---
title: Openness & independence
description: Why MIB is on the side of open-weight models, what is published, how independence is protected and how the community contributes.
part: delivery
order: 43
---

**Music Intelligence Benchmark** is a working title for independent research infrastructure. It is not a music generation service. Name and domain availability have not yet been verified.

## We are fans of open weights

MIB is not neutral about openness. We think music AI is healthier when models can be downloaded, studied, run locally and built upon, and the benchmark is designed to help that happen.

Open-weight models matter for music in particular:

- **Reproducibility.** A result for an open model can be checked by anyone with the same checkpoint, settings and hardware. A hosted product can change silently between two test dates.
- **Musicians' control.** Open models run offline, inside a studio, without uploading unreleased work to a third party and without depending on a service staying online.
- **Research and teaching.** Researchers can inspect what a model learned, fine-tune it for a tradition, an instrument or a language the big services ignore, and publish what they find.
- **Accountability.** Questions about training data, memorisation and similarity can only be studied in depth when the model is available.

### What this means in practice

| Commitment | How it shows up |
| --- | --- |
| **Open-weight frontier on every leaderboard** | Each task shows the best open-weight result next to the overall best, and the gap is [tracked over time](/spec/leaderboards#historical-progress) |
| **MIB runs open models itself** | Exact checkpoint hash, settings, seeds and hardware are published so anyone can rerun the entry |
| **Fast enrolment** | A new open-weight release enters the queue as soon as weights are downloadable, without waiting for its authors to apply |
| **Open-only views** | Every leaderboard can be filtered to open-weight systems, and to systems that can run on consumer hardware |
| **Licences shown, not hidden** | Each row shows the weight licence. "Open weights" with a non-commercial licence is labelled as such |
| **Open tooling** | The harness, adapters, metrics and reference environments are open source; agentic tasks use an open-source DAW as the reference environment |
| **Community compute** | Volunteers can run open-model entries on their own hardware; results are verified by a second independent run before publication |

### Levels of openness

Not every "open" release is equally open. The registry records which level applies:

| Level | What is available |
| --- | --- |
| **Fully open** | Weights, inference and training code, training-data documentation and a permissive licence |
| **Open weights** | Downloadable weights and inference code; licence may restrict use; training data undocumented |
| **Announced** | Weights promised but not yet downloadable; listed, never ranked |
| **Hosted** | Access only through an API, MCP server or product |

> [!PRINCIPLE] Fans, not referees with a thumb on the scale
> Being on the side of openness changes *what MIB measures and publishes*, never *how a system is scored*. Proprietary systems are welcome, are tested on the same tasks under the same rules, and can rank first. An open model gets no bonus points for being open.

## What is open in MIB itself

- Benchmark definitions and task contracts
- Reference implementations of adapters, metrics and statistics
- Result schemas and versioned result manifests
- Development sets, retired test sets and permitted evaluation data
- Permitted audio and anonymised, consented human judgements

## Independence

- Funding and provider involvement are disclosed.
- Inclusion criteria are documented, and apply equally to all.
- Corrections are traceable, with a public [changelog](/spec/changelog).
- **Nobody can buy a higher rank.** Providers may report factual errors; they may not remove unfavourable results.

## Community contributions

Contributors can propose tasks, prompts and genre challenges, contribute reference material and annotations, review flagged outputs and run listening sessions. Contributions improve coverage and datasets; they never change how votes are weighted.

## Core proposition

> [!NOTE] Summary
> An independent, community-powered benchmark suite for musical AI. It compares open-weight and proprietary systems through task-specific evaluation, calibrated automated metrics and human listening, and measures how effectively AI helps people create, understand and shape music.
