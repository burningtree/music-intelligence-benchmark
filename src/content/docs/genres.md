---
title: Genres & matchmaking
description: Overlapping genre labels, a genre graph, listener matchmaking and a dedicated genre-fusion benchmark.
part: human
order: 31
phase: Phase 1
---

Genres are **overlapping musical and cultural categories**, not mutually exclusive boxes. Prompts, generated tracks and listeners can all belong to several genres, which matters most when fusion is the creative goal.

Genre metadata is shared across families where it is meaningful (songs, loops, stem mixtures, edits, production tasks) and optional where it is not (isolated sounds, reference tasks).

## A genre graph, not a tree

Genres are stored as a graph with typed, many-to-many links: *parent*, *influence*, *related style*, *fusion*. Electroclash, for example, relates to techno, synth-pop, electro, EBM and new wave at the same time.

## Intended vs observed genres

| | Stored on | Set by |
| --- | --- | --- |
| **Intended genres** | The prompt | Task author, optionally with weights (e.g. 70% baroque / 30% acid) normalised to 100% |
| **Observed genres** | Each generated track | Audio classifiers and independent human assessments, with confidence and provenance |

> [!PRINCIPLE] Genre labels on failed outputs
> A failed techno challenge is never relabelled as pop to improve a model's ranking. The intended tags define the task.

Intended weights describe stylistic emphasis, not measured proportions of the audio.

## Listener matchmaking

Listeners select genres they know and enjoy and optionally describe their familiarity. Two modes:

- **Specialist mode** recommends battles in their genres.
- **Discovery mode** lets them explore outside them.

Matching compares the listener's familiarity with the battle's **intended** tags, never with a model's identity or observed output. A simple starting score is the familiarity-weighted mean across intended genres. For fusion challenges, the listener must also know **each** core style: a high average can hide unfamiliarity with one component.

Results from different listener populations stay distinguishable.

## Beyond genre

| Dimension | Examples |
| --- | --- |
| Era | 1980s, 2000s, contemporary |
| Mood & energy | Dark, euphoric, calm, aggressive |
| Complexity & rhythm | Minimal, layered, straight, broken, polyrhythmic |
| Instrumentation | Acoustic, electronic, hybrid |
| Vocal style | Spoken, synthetic, operatic |
| Production | Lo-fi, raw, polished |
| Context | Club, cinematic, ambient listening; conventional vs experimental |

## Genre fusion benchmark

Tests whether models genuinely **integrate** traditions rather than alternating between them or defaulting to one.

| Challenge | Focus |
| --- | --- |
| Techno × Baroque | Electronic and classical integration |
| Jazz × Drum & Bass | Harmony and rhythmic complexity |
| Flamenco × Industrial | Stylistic and sonic integration |
| Ambient × Metal | Contrasting dynamics and textures |
| Electroclash × Tango | Rhythmic and stylistic fusion |
| Gregorian chant × Acid house | Vocal and instrumental contrast |

Genre-informed listeners rate three things independently: **presence of each style**, **coherence of the fusion** and **preference**.

## Statistics

One vote may appear in several genre views but is **one observation** overall. General, enthusiast and professional populations are kept separate. Genre-balanced overall scores use fixed strata or normalised weights. Underpowered fusion rankings are suppressed. Hierarchical models may later share strength across related genres.
