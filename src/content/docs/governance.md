---
title: Openness & independence
description: How MIB treats open-weight models, what is published, how independence is protected and how the community contributes.
part: delivery
order: 43
---

**Music Intelligence Benchmark** is a working title for independent research infrastructure. It is not a music generation service. Name and domain availability have not yet been verified.

## Open weights

MIB welcomes open-weight models. A result for an open model can be checked by anyone with the same checkpoint, settings and hardware, while a hosted product can change silently between two test dates. Open models can also run offline in a studio and be studied for questions about training data and memorisation.

In practice this means:

- MIB runs open-weight models itself and publishes the checkpoint hash, settings, seeds and hardware, so anyone can rerun an entry.
- A new open-weight release can enter the queue as soon as its weights are downloadable.
- Leaderboards can be filtered to open-weight systems, and the [gap between open and proprietary frontiers](/spec/leaderboards#historical-progress) is tracked over time.
- Each row shows the weight licence. "Open weights" with a non-commercial licence is labelled as such.

The registry records the level of openness:

| Level | What is available |
| --- | --- |
| **Fully open** | Weights, inference and training code, training-data documentation and a permissive licence |
| **Open weights** | Downloadable weights and inference code; licence may restrict use |
| **Announced** | Weights promised but not yet downloadable; listed, not ranked |
| **Hosted** | Access only through an API, MCP server or product |

Openness never changes how a system is scored. Proprietary and open systems are tested on the same tasks under the same rules.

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
