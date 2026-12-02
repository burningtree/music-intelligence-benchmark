---
title: Efficiency & accessibility
description: What a usable result costs in time, money and hardware, and how open, portable and controllable each system is.
part: method
order: 15
---

Quality is not the only thing creators care about. MIB reports two additional profiles: **efficiency** (what a successful result costs) and **practical accessibility** (who can actually use the system, and how). Both sit beside quality rankings and are never folded into them.

## Efficiency & reliability

| Metric | Measurement |
| --- | --- |
| **Latency** | Seconds per output (per song, per sample, per input minute) |
| **Real-time factor** | Generation time relative to output duration |
| **Memory** | Peak RAM and VRAM |
| **Monetary cost** | Cost per usable result and per generated minute, including retries |
| **Energy** | Wh per generated minute, where measurable |
| **Quality scaling** | Improvement from additional compute (best-of-N, longer sampling) |
| **Success rate** | Share of attempts that produce a usable, complete output |

Per family:

- **Sound generation:** cost per usable sample and per generated second.
- **Separation, editing, production, understanding:** latency and cost per input minute or per completed task.
- **Real-time systems:** streaming latency is reported separately from offline throughput.

Local models are measured across NVIDIA, AMD, Apple Silicon and CPU configurations where supported. Commercial systems are compared through **observed** latency and pricing; internal compute is never estimated.

## Practical accessibility

| Dimension | Measurement |
| --- | --- |
| **Affordability** | Cost per usable result, subscription assumptions, retry costs |
| **Hardware** | Minimum tested viable RAM/VRAM, platform and quantisation |
| **Independence & privacy** | Offline capability, local vs remote processing, required accounts |
| **Extensibility** | Fine-tuning, custom instruments, voicebanks, plug-ins |
| **Interoperability** | MIDI, stems, WAV, scores, editable DAW project formats |
| **Reproducibility** | Seed control, deterministic settings, version pinning |
| **Openness** | Weights, source code, training data and licence, each recorded separately |

> [!PRINCIPLE] Reported separately from quality
> These attributes are descriptive. They never add points to a musical preference score. A proprietary quality leader and an open-weight accessibility leader can coexist on the same page.
