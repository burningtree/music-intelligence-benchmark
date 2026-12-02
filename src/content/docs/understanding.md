---
title: Music understanding
description: Transcription, analysis and musical reasoning, including how frontier generalist models compare with music specialists across modalities.
part: families
order: 26
code: F7
phase: Phase 1 pilot · Phase 3 full
---

Evaluates how well systems **interpret existing music**. Understanding models may later serve as judges for other families, but only after [independent calibration](/spec/evaluators).

## Task tracks

| Track | Task | Metric |
| --- | --- | --- |
| Audio-to-MIDI | Transcribe notes | Note / onset / offset F1, pitch error |
| Chord recognition | Identify progressions | Time-weighted chord accuracy |
| Rhythm analysis | Tempo, meter, beat, polyrhythm | Tempo error, beat F1, meter accuracy |
| Key detection | Tonality and modulation | Key and segment accuracy |
| Instrument recognition | Instruments in an arrangement | Multi-label precision, recall, F1 |
| Genre recognition | Overlapping styles | Multi-label F1, human agreement |
| Structure analysis | Sections and transitions | Boundary and segment accuracy |
| Lyrics transcription | Sung or spoken words | WER / CER per language |
| Captioning | Describe music in language | Grounded attribute accuracy, expert ratings |
| Musical reasoning | Answer composition questions | Reference accuracy, expert rubric |
| Similarity | Retrieve related music | Retrieval metrics, human relevance |

## Generalist vs specialist

Frontier generalist models are tested alongside dedicated music models. A powerful reasoner is not necessarily a capable listener. MIB separates **knowledge**, **perception** and **reasoning**, and records exactly how musical information reaches the system.

| Track | Input & example | Evaluation |
| --- | --- | --- |
| **Musical knowledge** | Text only: explain a harmonic convention | Reference accuracy, rubric; no listening claim |
| **Symbolic reasoning** | MIDI events, ABC or score: find a transposed motif | Exact or validated structured answer |
| **Native auditory** | Audio only: identify the same motif | Known-answer accuracy, uncertainty, temporal grounding |
| **Tool-assisted auditory** | Audio + fixed analysis toolkit | End-to-end correctness, tool errors, cost, latency |
| **Cross-modal** | Audio + score: detect performance deviations | Alignment and discrepancy accuracy |

### The paired perception–reasoning experiment

The same musical content and the same question ("Is the second melody a transposition of the first?") are presented three ways:

| Condition | The model receives |
| --- | --- |
| Symbolic | Note events only |
| Native audio | Rendered audio only |
| Tool-assisted | Audio plus a standardised toolkit |

The **symbolic–audio gap** estimates a modality gap for each eligible model. **Tool uplift** measures the benefit of the specified tools, not native hearing. Unsupported modalities are marked as such.

Controlled items cover intervals, inversions, meter, syncopation, polyrhythm, motif development, transposition, instrumentation, dynamics and long-range recurrence, varied across instruments, keys and tempi to test invariance. Audio-only and text-only control questions, plausible distractors, hidden variants and an abstain option detect guessing and linguistic shortcuts.

> [!NOTE] Motivation
> Recent work, *[LLMs can read music, but struggle to hear it](https://proceedings.mlr.press/v303/carone26a.html)*, reports much weaker performance on audio than on MIDI for its core perception tasks. That motivates separate modality tracks, not a general conclusion about every model.

> [!MVP]
> The paired symbolic/audio test is cheap, fully automatic, has known answers and needs no listeners. It runs as a pilot in Phase 1, alongside the flagship.

## Candidates

| Family | Role | Enrolment conditions |
| --- | --- | --- |
| [Claude](https://www.anthropic.com/claude) reasoning models | Text/score reasoning, symbolic composition, tool-assisted analysis, DAW agents | Exact endpoint and modalities; native audio not assumed |
| [Gemini](https://ai.google.dev/gemini-api/docs/audio) Pro / Flash | Multimodal reasoning, native audio where supported | Model, reasoning mode, audio preprocessing, limits |
| [GPT](https://platform.openai.com/docs/models) / audio-capable endpoints | Knowledge, symbolic, audio and tool-enabled tracks | Per-endpoint capability; speech support is not music perception |
| Qwen Omni & open multimodal models | Native audio and multimodal reasoning | Checkpoint, audio encoder, settings, licence |
| [MOSS-Music](https://www.moss-ai.com/models/moss-music), [Music Flamingo](https://musicflamingo.github.io/) | Specialised understanding; candidate judges | Pinned checkpoint, validated input duration |
| DSP/MIR + reasoning agent | Tool-assisted baseline ([Essentia](https://essentia.upf.edu/), [Basic Pitch](https://github.com/spotify/basic-pitch), separation, [Whisper](https://github.com/openai/whisper)) | Every component pinned; tools and budget disclosed |

## Evaluation

Versioned, held-out reference annotations, with ambiguous items reviewed by humans. Results are sliced by genre, language, instrumentation and recording conditions.

External benchmarks such as [MMAU](https://sakshi113.github.io/mmau_homepage/), [MMAU-Pro](https://sonalkum.github.io/mmau-pro/), [MUSE](https://arxiv.org/abs/2510.19055), [MuChoMusic](https://mulab-mir.github.io/muchomusic/), [MARBLE](https://github.com/fengshi-cherish/MARBLE-Benchmark) and [MIREX](https://www.music-ir.org/mirex/wiki/MIREX_HOME) are reproduced with their original protocols; MIB-specific results remain distinct.
