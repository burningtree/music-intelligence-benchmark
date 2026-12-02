---
title: Technical architecture
description: The shared pipeline from model adapters to public results, and the research infrastructure around it.
part: delivery
order: 41
---

The architecture is built once and shared by all nine families. Adding a family means adding task contracts and adapters, not a new system.

## Pipeline

| Layer | Responsibility |
| --- | --- |
| **1. Sources** | Commercial APIs and MCP servers; local inference for generation, separation and understanding models |
| **2. Adapters** | Unified task and model adapters; standardised requests and experiment metadata |
| **3. Runner** | Datasets, configurations and a job queue; budgets and retry policy enforced |
| **4. Storage** | Inputs, outputs, references, metadata, hashes; everything needed to reproduce |
| **5a. Evaluation engine** | Reference metrics, audio analysis, calibrated AI judges |
| **5b. Listening arena** | Preference battles and specialist annotations |
| **6. Statistics engine** | Ratings, confidence intervals, publication gates, stratified aggregation |
| **7. Publication** | Public website, API, datasets and result manifests |

Layers 5a and 5b run in parallel and feed the same statistics engine, but their outputs are stored and published as distinct result types.

## Beyond audio

Storage also covers symbolic scores, MIDI, synth patches, editable DAW project archives, agent tool traces and streaming timing logs.

## Research infrastructure

- **Consent-aware study registry** for human studies and contributor permissions.
- **Private held-out task store**, separated from the public development set.
- **Judge calibration dataset**, versioned independently of generators.
- **Versioned analysis manifests** linking every published number to its data and code.
- **Isolated agent sandboxes**, separated from contributor data, with task-specific resource budgets.
