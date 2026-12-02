---
title: Real-time music & collaboration
description: Live accompaniment, streaming generation and interactive systems, where latency and continuity matter as much as sound.
part: families
order: 28
code: F9
phase: Phase 4
---

Evaluates systems that respond **continuously** to a performer or to changing controls. A system that renders a great song offline may still fail live latency, timing or continuity requirements.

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

[Magenta RealTime](https://github.com/magenta/magenta-realtime), interactive synthesis and accompaniment systems, live-coding environments and conventional beat-following baselines. Offline renderers are compared only in compatible tracks.
