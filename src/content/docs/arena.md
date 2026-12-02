---
title: Listening arena
description: The shared blind-listening platform used by every family, with one primary question per battle and listening protocols matched to the claim.
part: human
order: 30
phase: Phase 1
---

One listening arena serves the whole suite. A battle may present two songs, two sounds, two stems, two edits or two masters. Some battles need a reference recording; others need only the brief.

## How a battle works

> [!EXAMPLE] Battle #00842 · Electronic / Electroclash
> **Brief:** raw, hypnotic electroclash with distorted synthesizers, unconventional rhythms, synthetic spoken vocals and playful melodies.
>
> Track A ▸ · Track B ▸
>
> **Prefer A** · **Prefer B** · **Tie** · **Both bad** · **Cannot judge**
>
> Optional reason tags: groove · vocals · melody · sound design · production

- The same brief is used for both tracks; model identities are hidden and revealed only after voting, if at all.
- A/B positions are randomised; playback is loudness-normalised.
- A minimum listening time is enforced before voting.
- Each battle asks **one primary question**. Diagnostic tags are optional and never add weight.

## Primary question by family

| Family | Listener hears | Primary question |
| --- | --- | --- |
| Music generation | Same brief, two outputs | Which result do you prefer? |
| Voice | Matched score/lyrics; solo or same backing | Which performance better serves the brief? |
| Sound generation | Same specification, two samples | Which sound better serves the brief? |
| Source separation | Mix, two stems, reference where available | Which stem is more faithful or usable? |
| Music editing | Original, edit request, two edits | Which best achieves the change while preserving the rest? |
| Audio production | Original and loudness-matched outputs | Which better serves the production target? |
| Music understanding | Audio with a proposed answer | Is the answer correct? (Expert verification preferred over voting.) |
| Agentic production | Rendered audio or anonymised projects | Which is more musical, or easier to keep editing? |
| Real-time | Matched recorded inputs and outputs | Which responds musically and reliably? |

Listeners are routed to battles by their declared interests and familiarity (see [genres & matchmaking](/spec/genres)), then sampled for coverage. Vote handling follows the rules in [statistical design](/spec/statistics#vote-semantics).

## Listening methods

| Method | Use |
| --- | --- |
| **Blind A/B** | Overall preference and attribute-specific choices |
| **Absolute rating** | Anchored quality scales to separate "both bad" and polarising results |
| **Reference-based** | Stems, restoration or effects against a known source; fidelity scored separately from usability |
| **MUSHRA-style** | Intermediate-quality fidelity tests with a hidden reference, anchors and trained listeners. Follow [ITU-R BS.1534](https://www.itu.int/rec/R-REC-BS.1534/en) before claiming compliance. |
| **Expert annotation** | Known-answer or complex correctness, scored by rubric |
| **Full-composition** | Long-range structure, repetition, emotional arc, transitions |

## Listening windows

| Window | What it reveals |
| --- | --- |
| 1–10 s | Timbre, artefacts, samples |
| 15–30 s | Immediate appeal, groove, vocal character |
| 60–90 s | Arrangement, transitions, development |
| Entire piece | Long-form structure, repetition, emotional arc |

Excerpts are chosen by a predeclared rule, independent of model identity, never the best hook of one model only. **Excerpt leaderboards and full-song leaderboards are separate.**
