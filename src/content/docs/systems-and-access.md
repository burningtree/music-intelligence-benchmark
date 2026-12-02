---
title: Systems, configurations & access
description: How systems enter the registry, which configuration modes are tested and how commercial services are accessed within their terms.
part: method
order: 12
---

The registry identifies **exactly what was tested**. It is not a product directory.

## Registry entries

Each entry records:

- System name and **exact version**: checkpoint ID or hash, or product version plus observation date.
- Mode, voicebank, ensemble composition or agent stack where applicable.
- Parameters, input contract, output format, budget and hardware.
- Selection policy (for example "first output" or "best of 8 by declared rule").
- **Weights availability and licence**, recorded separately. Open weights do not imply unrestricted use.

> [!PRINCIPLE] Undisclosed versions
> If a provider does not disclose which model serves a request, the registry says so. Behavioural changes are tracked as new *observed revisions* (see [silent updates](/spec/integrity#silent-model-updates)).

## Configuration modes

| Mode | Definition |
| --- | --- |
| **Default** | Identical prompts, default settings |
| **Optimised** | Model-specific tuned settings, documented in full |
| **Budget-constrained** | Fixed compute, time or monetary budget |

Best-of-N, quantised and accelerated variants are separate entries (for example *YuE2 Standard*, *YuE2 Best-of-8*, *YuE2 Q4*).

## Access policy for commercial systems

Many commercial music services expose official APIs or MCP servers, and most do not prohibit benchmarking. MIB still treats access as part of the experiment record:

- **Use official interfaces**: public APIs, MCP servers or documented product features. No scraping, no circumventing rate limits or technical restrictions.
- **Record the terms.** Archive the applicable terms of service and output licence on each test date.
- **Respect output rights.** Generation is not the same as redistribution: audio is published only where the terms and rights allow, otherwise only metrics and hashes.
- **Disclose special access.** Free credits, early access or provider-supplied endpoints are disclosed with the result.
- **Equal treatment.** A provider cannot request removal of unfavourable results, only corrections of factual errors.

## AI judge registry

Automated judges have their own registry: judge model or endpoint, modality, rubric, tool stack, calibration dataset, eligible tasks and cohorts, cost and version. A model's general reasoning rank says nothing about its hearing. See [evaluators](/spec/evaluators).
