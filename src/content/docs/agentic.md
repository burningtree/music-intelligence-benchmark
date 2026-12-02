---
title: Agentic music production
description: AI agents that operate DAWs and tools to produce editable projects, not just rendered audio.
part: families
order: 27
code: F8
phase: Phase 4
---

Evaluates AI that **operates tools and creates editable musical projects**. Entrants may be a model plus agent harness, a DAW copilot or a scripted workflow. The environment is fixed and the complete stack is disclosed.

## Task tracks

| Task | Deliverable |
| --- | --- |
| Composition from brief | Editable 32-bar arrangement with tempo, meter and specified tracks |
| Sound design | Saved, editable synth patch with a requested timbre |
| Targeted revision | One section or track changed, everything else preserved |
| Production workflow | Multitrack mixed to a target with saved effects and automation |
| Error recovery | Recovery from a missing file or failed tool call without corrupting the project |

> [!EXAMPLE] Asymmetric arrangement
> Create a 32-bar electroclash composition at 132 BPM with five separate tracks, an unusual bass patch and rhythmic variation every eight bars. Export the audio and leave all tracks and parameters editable.

## Evaluation

| Dimension | Measurement |
| --- | --- |
| Execution | Tool success, valid saved project, compliance, reproducibility |
| Musical planning | Structure, variation, harmony, rhythm, from score and audio analysis |
| Editability | Project opened in a clean environment; tracks, assets, automation and patches inspected |
| Precision | Requested changes vs unintended changes to protected elements |
| Error recovery | Completion and data integrity after a controlled failure |
| Musical quality | Blind rendered-audio preference plus producer project review |
| Efficiency | Wall time, tool calls, retries, cost, human interventions |

## Environment

A sandboxed, reproducible DAW environment with licensed plug-ins and assets, fixed tool access and resource budgets. Tool traces and final project hashes are logged. Systems with **equivalent tools** are compared in the main track; unrestricted product workflows are evaluated separately.

## Candidates

Tool-enabled general models with a fixed DAW adapter, dedicated DAW assistants, live-coding agents, scripted MIDI/DAW workflows and human producers as reference. Entries identify the underlying model (when disclosed), orchestration, tool versions and environment.
