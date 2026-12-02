---
title: Real-time music & collaboration
description: Live accompaniment, streaming generation and interactive systems, where latency and continuity matter as much as sound.
part: families
order: 28
code: F9
phase: Phase 4
---

Evaluates systems that respond **continuously** to a performer or to changing controls. A system that renders a great song offline may still fail live latency, timing or continuity requirements.

## Why this family

Music is performed, not only rendered. Live accompaniment, jamming, interactive instruments and streaming generation need a system that responds within milliseconds to a person who is responding to it in turn. Latency, timing and continuity become pass-or-fail conditions, not refinements.

Offline benchmarks cannot capture this. A model that takes thirty seconds to render a beautiful track is useless on stage. This family therefore measures timing under declared hardware and buffer settings, and it asks **performers**, not only listeners, whether the system was a good musical partner.

It is the youngest area, with few systems and no established benchmarks, which is why it comes in Phase 4. Defining the tasks now gives early systems a clear target and keeps live use in view while the rest of the suite is built.

## Task tracks

| Task | Evidence |
| --- | --- |
| Live accompaniment | Beat, tempo and harmonic alignment with a performer |
| Improvisation | Responsive musical development and coherence |
| Streaming generation | Continuous usable audio, start-up time, dropout rate |
| Interactive synthesis | Control-to-audio latency, requested timbral response |
| Live style transformation | Style adaptation with timing and continuity preserved |
| Synchronisation | Beat phase, tempo tracking, recovery after changes |
| Interactive collaboration | Responsiveness, human creative agency, usefulness |

## Evaluation

- **Replayable inputs:** recorded performer input, tempo changes and MIDI control traces, plus live trials.
- **Timing:** end-to-end onset and control latency (median, p95, worst observed), jitter, underruns, drift, recovery time and throughput, under declared hardware and buffer settings.
- **Conditions:** audio interface, sample rate, network and buffering published with every result.
- **Budgets:** task-specific latency budgets are set before testing. Missed deadlines and audible discontinuities are reported even if the offline audio sounds excellent.
- **Two kinds of judges:** performers judge responsiveness and cooperation; blind listeners independently judge the recorded output.

## Candidates

| System | Access | Tracks |
| --- | --- | --- |
| [Magenta RealTime](https://github.com/magenta/magenta-realtime) | Open weights | Streaming generation, live style control |
| [RAVE](https://github.com/acids-ircam/RAVE) | Open source | Interactive synthesis, live timbre transformation |
| Somax2 | Research software | Improvisation and co-creative interaction |
| BeatNet and other real-time beat trackers | Open source | Synchronisation baselines |
| Lyria RealTime | Proprietary | Streaming generation, live steering |
| Neutone FX and real-time plugin hosts | Host software; model licences vary | Live style and timbre transformation |
| Live-coding environments with agents ([Strudel](https://strudel.cc/), TidalCycles, Sonic Pi) | Open source | Interactive collaboration |
| Conventional accompaniment software | Proprietary | Non-AI accompaniment baseline |

Offline renderers are compared only in compatible tracks.
