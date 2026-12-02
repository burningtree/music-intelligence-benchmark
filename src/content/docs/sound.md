---
title: Sound generation
description: "Instruments, one-shots, loops, textures, effects and playable instruments: the building blocks of music."
part: families
order: 22
code: F3
phase: Phase 2
---

Evaluates musical **building blocks** rather than complete compositions. Synthesising a new sound is separate from applying an effect to existing audio, which belongs to [audio production](/spec/production).

## Task tracks

| Track | Example challenge | Automated / reference metrics | Human evaluation |
| --- | --- | --- | --- |
| Acoustic instruments | Cello C3, mezzo-forte, sustained | Pitch error, duration, spectral and envelope features | Realism, expressiveness, artefacts |
| Synthetic instruments | Metallic detuned analog bass | Pitch, spectral descriptors, envelope | Character, musical usefulness |
| Drum one-shots | Dry industrial kick, no reverb tail | Onset, duration, decay, spectral energy | Punch, production readiness |
| Percussion loops | Four-bar polyrhythm at 132 BPM | Tempo, meter, loop seam, onset grid | Groove, usability |
| Melodic loops | Eight-bar kalimba sequence in D minor | Key, pitch, bar count, loop seam | Melodic quality, coherence |
| Sound effects | Mechanical impact with metallic decay | Duration, envelope, prompt alignment | Character, fidelity |
| Textures | Evolving granular atmosphere | Temporal variation, artefacts | Evolution, aesthetic fit |
| Vocal samples | Synthetic whispered phrase | Transcript accuracy, duration | Delivery, timbre, style |
| Sample variations | 20 variations of one snare | Diversity with class preserved | Meaningful variation, consistent character |
| Playable instruments | Consistent pitches and velocities across a range | Pitch accuracy, velocity response, timbre continuity | Playability, consistency |

## Blind sound battles

> [!EXAMPLE] Industrial kick drum
> "Generate one short industrial techno kick with a distorted body, strong low-frequency impact and no reverb tail."
>
> Question: *Which sample would you rather use in a production?*

Sounds are heard both **in isolation** and in a **standardised musical context**, for example the same drum loop with only the kick replaced. Preference and production readiness are recorded separately. Levels are matched where appropriate, but timing and envelopes are preserved so that loudness alone is never rewarded.

## Starting points

[NSynth](https://magenta.withgoogle.com/datasets/nsynth) provides annotated notes for pitch and timbre tasks. [TTA-Bench](https://nku-hlt.github.io/tta-bench/) is a starting point for text-to-audio evaluation. Verify licences before reuse.

## Candidates

| System | Type | Eligible tasks |
| --- | --- | --- |
| [Stable Audio Open](https://stability.ai/news-updates/introducing-stable-audio-open) | Open weights | Text → short sounds, samples, loops |
| [AudioGen](https://github.com/facebookresearch/audiocraft/blob/main/docs/AUDIOGEN.md) | Open weights | Text → sound effects |
| [AudioLDM 2](https://huggingface.co/docs/diffusers/api/pipelines/audioldm2) | Open weights | Text → audio, relevant sound tasks |
| [ElevenLabs Sound Effects](https://elevenlabs.io/docs/overview/capabilities/sound-effects) | Commercial | Prompt → effects and musical components |
| [ACE Studio AI Instruments](https://acestudio.ai/) | Commercial | Score-controlled instrument rendering (separate from text-to-sample) |
