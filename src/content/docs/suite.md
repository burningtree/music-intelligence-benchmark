---
title: Suite overview
description: Nine benchmark families grouped into four capability areas, sharing one protocol, one evaluation engine and one listening community.
part: overview
order: 2
---

MIB is organised as **nine benchmark families**. They share an experiment protocol, an evaluation engine and a contributor community. Each family defines its own task tracks, eligible configurations, datasets and scoring.

Music generation is the **flagship**, launched first. It is not the parent category of the other families.

## The nine families

| Area | Code | Family | Examples |
| --- | --- | --- | --- |
| **Create** | F1 | [Music & symbolic composition](/spec/music-generation) | Full songs, instrumentals, MIDI, scores |
| | F2 | [Voice & vocal generation](/spec/voice) | Singing synthesis, a cappella, voice conversion |
| | F3 | [Sound generation](/spec/sound) | Samples, instruments, loops, effects |
| **Manipulate** | F4 | [Source separation](/spec/separation) | Demixing, stems, target extraction |
| | F5 | [Music editing](/spec/editing) | Remixing, continuation, inpainting, transformation |
| | F6 | [Audio production](/spec/production) | Mixing, mastering, effects, restoration |
| **Understand** | F7 | [Music understanding](/spec/understanding) | Transcription, classification, musical reasoning |
| **Interact** | F8 | [Agentic music production](/spec/agentic) | DAW projects, tool use, creative workflows |
| | F9 | [Real-time music & collaboration](/spec/realtime) | Live generation, accompaniment, interaction |

[Human–AI collaboration studies](/spec/collaboration) can run across any family.

## Four sources of evidence

Every result comes from one or more of four evidence sources, chosen for the claim being measured:

| Source | What it provides |
| --- | --- |
| **Reference-based evaluation** | Known targets and objective measurements (stems, scores, annotations) |
| **Human evaluation** | Blind preferences and specialist annotations from the [listening arena](/spec/arena) |
| **Calibrated automated judges** | Audio analysis and model-based metrics, used only where [validated](/spec/evaluators) |
| **Efficiency measurements** | Latency, resources, cost and success rate |

Results flow into **task-specific leaderboards** with uncertainty, sample sizes, audio examples where permitted and historical progress.

## The benchmark unit

The unit of evaluation is a **versioned system + task + configuration**.

- A *system* may be an exposed model checkpoint, an opaque commercial feature, an ensemble, an agent stack or a clearly labelled non-AI baseline.
- A system that supports generation, editing and separation gets **separate entries** in each family, never one combined rank.
- Two configurations of the same model (for example "standard" and "best-of-8") are different entries.

See [systems, configurations & access](/spec/systems-and-access) for how entries are registered.
