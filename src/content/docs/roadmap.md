---
title: Roadmap
description: Benchmarks and features launch in phases over time, each opening only after it passes its release gate.
part: delivery
order: 42
---

The suite is built in parts. The shared task contract and storage support every family from day one, but each benchmark **launches only when it has a validated protocol and enough evidence for meaningful rankings**. Launching families over time also lets the listening community grow with the benchmark.

## Phases

| Phase | Deliverables | Release gate |
| --- | --- | --- |
| **0 · Foundation** | Task contracts, model adapters, provenance, datasets, rights review, pre-registered statistics | Reproducible pilot runs with failure tracking |
| **1 · Flagship** | Music generation arena (full-song, vocal, accompaniment, native instrumental); instruction challenges; genre-aware matchmaking; human reference music; separator validation; **symbolic vs audio perception pilot**; first judge calibration set | Stems audited; connected comparisons; uncertainty reported |
| **2 · Voice & sound** | Score-to-singing and voice conversion with specialist panels; samples, loops and instrument generation | Licensed reference voices; validated pitch, lyric and identity metrics; producer usability protocol |
| **3 · Manipulate & understand** | Public separation leaderboard; editing (change vs preservation); mixing, mastering, restoration; full understanding suite | Task-specific metrics and calibration validated independently |
| **4 · Advanced studies** | Parameter sweeps, best-of-N and budget trade-offs, fusion and language slices, symbolic composition, originality, robustness, playable instruments, agentic DAW production, real-time systems, human–AI collaboration studies | Comparable budgets and enough repeated trials |
| **5 · Ongoing** | Community-designed tasks, periodic frontier reports, public datasets, API, reproducible releases | Versioned comparisons; periodic audits |

> [!NOTE]
> Source separation validation starts in Phase 1 because vocal and accompaniment battles depend on it. The perception pilot also runs in Phase 1: it is cheap, automatic and needs no listeners.

## Flagship pilot (illustrative)

| Parameter | Planning value |
| --- | --- |
| Configurations | 8 |
| Genre strata | 8 |
| Musical briefs | 80 |
| Outputs | 1,280 (2 per brief and configuration) |

This is a planning example, not a power calculation. Vocal and native instrumental prompts need separate pools, and separate tracks may need more samples. Real targets come from the [pilot variance study](/spec/statistics).

## Priorities

| Priority | Additions |
| --- | --- |
| **P0 · Scientific foundation** | Human references; full-song vs excerpt studies; validated judges; pre-registered statistics; rights and stem-quality audits |
| **P1 · Expanded creative tests** | Symbolic composition; originality and memorisation screening; prompt robustness; listener disagreement; sound and separation pilots |
| **P2 · Workflow & interaction** | Agentic DAW production; real-time music; collaboration studies; broader editing, production and understanding tracks |

## Practical constraints

Commercial API access, redistribution rights, compute, evaluation validity and volunteer recruitment set the pace. Priorities are proposals, not commitments. A new task opens only when it has compatible entrants, reference material, validated measures and adequate evidence.
