---
title: Source separation
description: Demixing recordings into stems, measured against known references and by producers who would actually use the stems.
part: families
order: 23
code: F4
phase: Phase 1 validation · Phase 3 public
---

Uses recordings with **known source stems** to measure separation objectively, alongside blind listening by producers and remixers. Demixing here means source separation, not extracting channels from a container file.

**How a test works:** reference stems are mixed into a controlled input; the system separates it; each estimated stem is compared with its original reference.

## Task tracks

| Track | Task |
| --- | --- |
| Two-stem | Vocals and accompaniment |
| Four-stem | Vocals, drums, bass, other |
| Multi-stem | Guitar, piano, synths, strings, percussion |
| Vocal decomposition | Lead vs backing vocals |
| Target extraction | Extract one specified instrument |
| Karaoke | Remove vocals while preserving the backing |
| Drum decomposition | Kick, snare, hi-hats, percussion |

## Scoring

- Declared **SDR / SI-SDR variants**, reference alignment, leakage, signal preservation, residual-mix consistency, artefacts, runtime and memory.
- Silent-reference handling and aggregation (per source, per track) are defined in advance. Scores computed with different metric definitions are never compared.
- **Blind stem battles** use the same mix and target stem: *which estimate is cleaner, or more usable for remixing?* Listeners may hear the mix and the reference.
- **Isolation** and **source fidelity** are reported separately, because aggressively removing bleed can damage the target sound.

## Datasets

Start with [MUSDB18-HQ](https://sigsep.github.io/datasets/musdb.html), [MoisesDB](https://github.com/moises-ai/moises-db) and the Sound Demixing Challenge methodology, subject to licensing. Add held-out electronic and experimental material where rights and stems are available.

## Why this starts early

The flagship's vocal and accompaniment battles depend on a fixed separator. F4 picks that separator and audits it across genres, so **separator validation begins in Phase 1**, before the public separation leaderboard.

> [!NOTE]
> A strong separator reduces but does not remove confounding. Native stems, extracted stems and native instrumentals stay distinct everywhere.

## Candidates

| System | Type | Eligible tasks |
| --- | --- | --- |
| [HTDemucs / htdemucs_ft / htdemucs_6s](https://github.com/facebookresearch/demucs) | Open weights | Four- or six-stem; report checkpoint |
| [BS-RoFormer](https://github.com/lucidrains/BS-RoFormer) | Architecture / checkpoints | Vocal and instrument separation; specify weights |
| [Mel-Band RoFormer, SCNet, MDX23C](https://github.com/ZFTurbo/Music-Source-Separation-Training/blob/main/docs/pretrained_models.md) | Model families | Compare individual target-specific checkpoints |
| [Moises](https://moises.ai/features/stem-separation/) | Commercial | Stem splitting; exact mode and test date |
| [MVSEP](https://www.mvsep.com/en/algorithms) | Hosted models & ensembles | Named algorithms compared separately; ensemble composition recorded |
