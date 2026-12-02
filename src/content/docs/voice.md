---
title: Voice & vocal generation
description: Standalone singing synthesis, a cappella generation, voice conversion and vocal arrangement, each with its own input contract.
part: families
order: 21
code: F2
phase: Phase 2
---

Benchmarks systems that create or transform a **standalone vocal performance**. Here the vocal stem is the output itself, not a component extracted from a finished song (that is covered by [component evaluation in F1](/spec/music-generation#component-evaluation)). The two protocols are never pooled.

> [!PRINCIPLE] Separate input contracts
> Free composition, score rendering, accompaniment-conditioned singing and voice conversion are different tasks. One system is never given a reference melody that another must invent.

## Task tracks

| Track | Input → output | Objective evaluation | Human evaluation |
| --- | --- | --- | --- |
| **Free a cappella** | Lyrics + style → unaccompanied vocal | Lyric accuracy, range/style, no backing | Musicality, character, phrasing |
| **Score-to-singing (SVS)** | MIDI/MusicXML + lyrics + voice → dry vocal | Note and onset accuracy, pitch contour, phoneme alignment | Quality, naturalness or intended artificiality, artefacts |
| **Accompaniment-to-vocal** | Backing track + lyrics/style → aligned vocal | Timing, harmonic fit, lyric adherence | Solo quality and in-context fit |
| **Voice conversion (SVC)** | Source singing + licensed target voice → converted vocal | Melody, timing, phoneme preservation; speaker similarity | Target match, expression preserved, artefacts |
| **Speech-to-singing** | Spoken source + melody → singing | Text retention, note and timing accuracy | Phrasing, quality, expression |
| **Musical spoken voice** | Text + style/beat → narration, chant, whisper, rap | Transcript, timing, delivery constraints | Timbre, flow, character |
| **Harmonies & backing** | Lead vocal + harmony brief → backing stems | Notes, timing, number of voices | Blend, independence, fit |
| **Consistency & control** | Many phrases and instructions with a fixed voice | Identity stability, range, parameter response | Consistent character, expressive change |

## Listening protocol

1. **Solo A/B:** same task, lyrics and conditioning; isolated vocals, loudness-matched without altering dynamics.
2. **In-context A/B:** each vocal mixed with the identical backing track at a fixed gain; musical fit judged separately.
3. **Reference-aware:** for score or conversion tasks, evaluators get the same score or reference, and fidelity is judged separately from preference.

Native speakers evaluate pronunciation; vocalists assess technique; genre enthusiasts judge artistic fit. Results are sliced by language, technique, range, task and voicebank where samples allow.

Voicebanks are compared within **predeclared matched voice categories** with equal candidate budgets, never via unequal cherry-picking.

## Data & rights

Use original or licensed lyrics, melodies, backing tracks and **consenting voice references**. Cover sustained notes, melisma, rap, whispers, synthetic voices, duets and multiple languages, with held-out singers and phrases.

> [!WARNING]
> A published voice model or a paid subscription does not imply consent to clone arbitrary voices or redistribute the audio.

## Candidates

| System | Type | Eligible tasks |
| --- | --- | --- |
| [ACE Studio Vocal Synth](https://docs.acestudio.ai/ai-vocal-synth/creating-ai-vocals) | Commercial | MIDI + lyrics → singing; voice and expression controls |
| [Synthesizer V Studio 2 Pro](https://dreamtonics.com/synthesizerv/) | Commercial | Score + lyrics → singing; per-voicebank configurations |
| [DiffSinger](https://github.com/MoonInTheRiver/DiffSinger) | Research | Score-conditioned singing; specify checkpoint and singer |
| [SoulX-Singer](https://github.com/Soul-AILab/SoulX-Singer) | Research | Zero-shot singing synthesis; separate SVC variant |
| [Seed-VC](https://github.com/Plachtaa/seed-vc) | Research | Singing voice conversion (not composition) |

Starting candidates only. Verify weights, licences, versions and output rights before enrolment.
