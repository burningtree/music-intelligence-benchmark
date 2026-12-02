---
title: Statistical design
description: How votes become rankings, how uncertainty is reported and when a result is allowed to be published.
part: method
order: 13
---

Studies are designed around the **smallest practically meaningful difference**, not a fixed vote target. Pilots estimate listener variance, prompt variance, tie rates and effect sizes; power is simulated under the planned comparison schedule, and the assumptions are published.

## From votes to ratings

| Component | Rule |
| --- | --- |
| **Sampling** | Stratify by task, prompt genre and listener cohort. Randomise A/B positions. Sample outputs under the declared policy. |
| **Coverage** | Keep the comparison graph connected with shared anchor configurations. Allocate new battles to under-covered pairs and strata, never based on predicted winners. |
| **Model** | Fit a tie-aware Bradley–Terry model or a suitable hierarchical paired model, **separately for each task**. |
| **Dependence** | Account for repeated listeners, prompts and outputs (clustered bootstrap or mixed effects). |
| **Uncertainty** | Publish 95% intervals plus counts of listeners, prompts, outputs, valid votes and failures. Statistically tied ranks are shown as tied. |
| **Multiple comparisons** | Predefine primary outcomes; label exploratory slices clearly. |

## Vote semantics

These rules hold in every arena task:

- **Tie**, **both bad** and **cannot judge** are distinct responses. *Both bad* is an absolute-quality signal, not a vote for either side. *Cannot judge* is an abstention.
- **One vote is one observation.** A battle tagged with three genres may appear in three genre views, but counts once in the overall ranking.
- **Optional reason tags explain preferences**; they never add weight to a vote.
- **Ratings from different tasks are different scales.** A vocal rating and an instrumental rating are not comparable numbers.
- **XP, reputation and professional status never change vote weight.**

## Publication gates

A ranking is published only when:

1. its comparison graph is connected;
2. it meets the predeclared minimum coverage across prompts and listeners;
3. it reaches the predeclared precision.

Underpowered language, genre, cohort and fusion slices are **suppressed**, not shown with wide caveats.

## Balanced rankings

Overall rankings use **fixed genre and task strata or normalised weights**, never raw vote volume. Otherwise the most popular genre on the platform would decide the overall leaderboard.

> [!WARNING]
> Confidence intervals quantify uncertainty under the chosen model. They do not fix systematic selection bias in who votes or what is sampled.

## External verification

Datasets, analysis scripts, metric implementations and result manifests are versioned so that third parties can rerun the analysis. Selected experiments are rerun independently.
