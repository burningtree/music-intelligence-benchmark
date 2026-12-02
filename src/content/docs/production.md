---
title: Audio production
description: Mixing, mastering, restoration and effects, covering both reference-fidelity tasks and creative production.
part: families
order: 25
code: F6
phase: Phase 3
---

Evaluates systems operating on **existing material**: tasks with a known clean or processed reference, and subjective creative production tasks.

## Why this family

Mixing, mastering and restoration are where AI already ships inside professional tools: online mastering services, noise reduction and plugin assistants. It often ships without independent evidence of how well it works. Users choose based on marketing and A/B demos played at unequal loudness.

This family exists because the input is a recording or multitrack, and the job is to **improve the sound without changing the music**. Some tasks have a known answer, such as restoring audio that was deliberately degraded from a clean original. Others are judgment calls, such as a good mix. MIB keeps the two apart and controls the strongest bias in production listening: louder sounds better, so every preference test is loudness-matched.

Effects and amp models are included because they are judged on the same two axes: fidelity to a reference, or a deliberate creative character.

## Task tracks

| Track | Criteria |
| --- | --- |
| Automatic mixing | Balance, clarity, separation, musical preference |
| Mastering | Dynamics, tonal balance, loudness, artefacts |
| Noise removal | Suppression vs signal preservation |
| Restoration | Recovery of damaged recordings |
| Super-resolution | High-frequency reconstruction, fidelity |
| Dereverberation | Removal of unwanted room sound |
| Pitch correction | Accuracy and naturalness |
| Audio effects | Effect quality, controllability, parameter response |
| Amp modelling | Fidelity to reference hardware |
| Stereo processing | Spatial image, mono compatibility |

## Evaluation

- **Same inputs for all:** identical multitracks or dry recordings.
- **Restoration:** documented degradations generated from clean references, so the right answer is known.
- **Mixing & mastering:** preference is judged on **loudness-matched** playback. Loudness, true peak, dynamic range and clipping are measured separately, so "louder" never wins by default.
- **Effects:** judged both for **reference fidelity** and **creative usability**. A desirable effect may distort the signal on purpose.
- **Listeners:** trained producers handle technical diagnostics; broader panels judge musical preference.

Paired dry/processed datasets such as [ToneTwist](https://github.com/mcomunita/tonetwist-afx-dataset) support repeatable effects tasks.

## Candidates

### Open-source

| System | Eligible tasks |
| --- | --- |
| [Matchering](https://github.com/sergree/matchering) | Reference mastering baseline (non-neural, not an AI model) |
| [Neural Amp Modeler](https://github.com/sdatkinson/neural-amp-modeler) | Amp emulation; specify capture and hardware reference |
| [DeepFilterNet](https://github.com/Rikorose/DeepFilterNet) | Noise removal |
| [AudioSR](https://github.com/haoheliu/versatile_audio_super_resolution) | Super-resolution |
| [RAVE](https://github.com/acids-ircam/RAVE) | Creative timbre effects |

### Proprietary

| System | Eligible tasks |
| --- | --- |
| [LANDR Mastering](https://www.landr.com/online-audio-mastering) | Automatic or reference mastering, modes separated |
| iZotope Ozone (Master Assistant) | Mastering |
| iZotope RX | Noise removal, restoration, dereverberation |
| Logic Pro Mastering Assistant | Mastering, as built into the DAW |
| BandLab Mastering, eMastered | Automatic mastering |
| RoEx Automix | Automatic mixing |
| IK Multimedia TONEX | Amp and pedal modelling |

Human engineers working on the same multitracks are the reference stratum for mixing and mastering.
