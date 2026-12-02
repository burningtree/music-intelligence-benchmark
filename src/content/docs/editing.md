---
title: Music editing
description: Inpainting, continuation, remixing and transformation, measuring both the requested change and what must stay the same.
part: families
order: 24
code: F5
phase: Phase 3
---

Tests systems on **existing audio** with controlled inputs and explicit edit requests. Two things are measured independently: **did the requested change happen**, and **was everything else preserved**.

## Task tracks

| Track | Example |
| --- | --- |
| Inpainting | Replace a four-bar section |
| Continuation | Extend a 30-second musical idea |
| Remixing | Transform house into electroclash |
| Style transfer | Turn an acoustic piano piece into industrial techno |
| Instrument replacement | Replace piano with harpsichord |
| Vocal replacement | Change sung vocals into spoken vocals |
| Reharmonisation | Change the chord progression |
| Tempo transformation | 120 BPM → 140 BPM |
| Arrangement editing | Remove percussion from the intro |
| Timbre transformation | Clean bass → distorted analog bass |

## The two axes

Results are plotted on two axes: **requested-change accuracy** against **identity preservation**.

| Outcome | Change | Preservation |
| --- | --- | --- |
| Precise edit | High | High |
| Uncontrolled transformation | High | Low |
| Insufficient change | Low | High |
| Failed edit | Low | Low |

## Evaluation

- Time-aligned reference metrics on **unchanged regions**.
- Symbolic or audio analysis of the **requested change**.
- Blind human comparisons with the **original input available**.
- Transition artefacts, quality, adherence and preservation reported separately.

For continuation and large style transfers, the task specifies which musical properties must be preserved, rather than demanding identical audio.

## Candidates

| System | Type | Eligible tasks |
| --- | --- | --- |
| [ACE-Step 1.5](https://github.com/ACE-Music/ACE-Step-1.5) | Open weights | Cover, repaint, vocal-to-accompaniment, each mode separately |
| [MusicGen-Style](https://github.com/facebookresearch/audiocraft/blob/main/docs/MUSICGEN_STYLE.md) | Open weights | Reference-conditioned generation; not guaranteed targeted editing |
| Commercial song editors | Commercial | Continuation and local editing; verify each mode before enrolment |
