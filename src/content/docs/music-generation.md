---
title: Music & symbolic composition
description: The flagship family. Full songs, native instrumentals, vocal performances, symbolic composition, creative control, diversity and originality.
part: families
order: 20
code: F1
phase: Phase 1 · flagship
---

Evaluates systems that create compositions or performances from text, lyrics, scores or reference audio. The same configuration can appear in several tracks and earn different results in each.

## Task tracks

| Track | Task | Primary evidence |
| --- | --- | --- |
| **Text-to-song** | Create a complete song from a brief | Overall preference; adherence and structure |
| **Lyrics-to-song** | Perform supplied lyrics in a specified style | Vocal preference, lyric accuracy, pronunciation |
| **Native instrumental** | Compose without vocals | Instrumental preference; no unwanted vocals |
| **Component evaluation** | Vocals, accompaniment and integration of generated songs | Separate listening tasks, stem-quality checks |
| **Score-to-music** | Render supplied MIDI or ABC | Musical fidelity, timing, production quality |
| **Reference-conditioned** | Create music from a supplied reference | Conditioning fidelity and creative quality |

Shared tasks run only across configurations with compatible inputs. Score- and reference-conditioned generation are separate tracks.

## Candidate configurations

| System | Configuration | Access |
| --- | --- | --- |
| Suno v6 | Standard · Max mode | Proprietary |
| ACE Music v1 | Standard · v1.1 preview | Proprietary |
| ACE Music v1 Flash | Standard | Open weights (announced) |
| YuE2 | Standard · Best-of-8 · Q4 quantised | Open weights |
| HeartMuLa | Standard | Open weights |
| [ACE-Step 1.5](https://github.com/ACE-Music/ACE-Step-1.5) | Turbo | Open weights |

> [!NOTE]
> Illustrative candidates, not verified enrolments. Announced weights are not ranked until they are accessible.

## Component evaluation

Musical quality is not one capability. A model can produce excellent accompaniment with weak vocals, or convincing singers over repetitive backing. MIB evaluates four views independently:

| View | What is rated |
| --- | --- |
| **Full song** | Overall preference and composition |
| **Native instrumental** | Music generated without vocals |
| **Vocal performance** | Voice, delivery, expression and precision |
| **Integration** | How voice and arrangement work together |

### Vocal dimensions

| Dimension | Target |
| --- | --- |
| Naturalness & expression | Convincing delivery, emotion, articulation and intended aesthetic |
| Lyrics & pronunciation | Word and phoneme accuracy, language, accent, intelligibility |
| Pitch & rhythm | Intonation and timing relative to the melody or beat |
| Timbre & consistency | Voice character and identity stability |
| Diversity & control | Distinct voices; requested range, technique and style |
| Vocal arrangement | Harmonies, backing vocals, duets, choirs |
| Artefacts | Glitches, distortion, unnatural transitions |

Vocal style challenges include natural singing, spoken word, robotic or vocoded voices, whispering, growls and screams, opera, rap, choir, duet, experimental phrasing and multilingual vocals.

> [!PRINCIPLE] Artificial-sounding voices
> Robotic, vocoded or deliberately artificial voices are judged against the brief, not against a universal naturalness standard.

**Multilingual vocals** use original, matched lyric challenges in English, French, Spanish, German, Czech, Japanese, Mandarin and more, plus deliberate code-switching. Native or fluent listeners opt into pronunciation tasks. Lyric accuracy is scored separately from preference, and transcription tools are validated on singing in each language before use.

### Instrumental dimensions

| Dimension | Target |
| --- | --- |
| Melody & harmony | Memorability, development, harmonic coherence |
| Rhythm & groove | Timing, meter, complexity, feel |
| Arrangement & composition | Instrument interaction, structure, development |
| Sound design | Timbre, texture, sonic originality |
| Instrument realism & range | Acoustic fidelity and variety, when requested |
| Production & dynamics | Mix clarity, space, intensity, expression |

**Integration** asks whether the voice complements the arrangement, fits the rhythm and harmony, stays intelligible and takes part in transitions and dynamics. A strong voice plus a strong backing track does not automatically make a strong song.

## Component listening battles

Each battle asks **one primary question**. No listener rates every component of every song.

| Battle | Audio presented | Question |
| --- | --- | --- |
| Full song | Original mixes | Which song do you prefer overall? |
| Vocal performance | Vocal stems (mix available as context) | Which vocal performance do you prefer for this brief? |
| Accompaniment | Instrumental stems from vocal songs | Which accompaniment do you prefer? |
| Native instrumental | Tracks generated without vocals | Which instrumental do you prefer? |
| Integration | Original mixes with vocals | Which integrates vocals and instrumentation better? |

The overall song rating is **measured directly**, never computed as an average of component ratings.

### Building the battles

1. Generate from the same prompt under a fixed protocol, keeping **all** outputs per configuration.
2. Build two pools:
   - **Vocal-song pool:** original mixes plus vocal and backing stems extracted with one fixed, versioned separator.
   - **Native instrumental pool:** vocal-free generations from a separate prompt set.
3. Run task-specific A/B battles from each pool.
4. Fit independent ratings per task, with genre, vocal style, language and cohort slices.

### Controls

- Randomise models and A/B order; match prompt, budget and playback conditions.
- Audit the separator for leakage, distortion and failed extraction, and validate it across genres using [F4](/spec/separation). Native stems, extracted stems and native instrumentals stay distinct.
- Match loudness while preserving dynamics.
- Choose excerpts by a predeclared rule (e.g. matched-length vocal-active passages), never each model's best moment. Full-song sessions cover long-range structure.
- Avoid showing the same song pair in several tasks to the same listener, to limit halo effects.

> [!WARNING] Missing vocals
> If a vocal-required generation has no usable vocals, it is an **instruction failure**, reported as vocal availability, not as poor timbre. Excluded stems and their reasons are published.

### Listener cohorts

| Cohort | Suited to | Optional diagnostics |
| --- | --- | --- |
| Genre enthusiasts | All relevant tasks | Does the groove, voice or production fit the genre? |
| Vocalists & singers | Vocal performance | Delivery, phrasing, expression, timbre |
| Instrumentalists & producers | Accompaniment, instrumentals | Melody, groove, arrangement, production |
| Native / fluent speakers | Language-specific vocals | Pronunciation, intelligibility, phrasing |
| General listeners | Full song, integration | Enjoyment and musical fit |

> [!MVP]
> Launch with **full-song**, **vocal** and **accompaniment** battles from one vocal-song pool, plus a small native instrumental pool. Add integration battles and multilingual diagnostics once participation allows. All questions and sampling rules are piloted before publication as a standard.

## Creative instruction adherence

A standardised set of musical challenges tests whether models execute precise instructions.

> [!EXAMPLE] Challenge #042: Asymmetric Machine
> Generate a minimal electronic track at **132 BPM** in **D minor**, in **7/8**, using **harpsichord**, **analog bass** and **spoken French vocals**, with a **16-bar instrumental intro**.
>
> Each constraint is checked independently. A result might read "4 of 7 satisfied", with per-constraint detail.

Challenges cover tempo, rhythm, harmony, instrumentation, structure, lyrics, vocals, melody, transitions, dynamics and **negative constraints** ("no drums"). Evaluation combines deterministic audio analysis, validated detectors and human verification.

**Counterfactual prompts** change one musical parameter at a time, repeated across several generations, to test whether the model actually responds to that parameter.

## Parameter effectiveness

Models expose controls (for example Suno's *Weirdness*, *Variety* and *Style influence*, or YuE2's sampling parameters). MIB sweeps each control and measures its effect on **novelty**, **quality** and **adherence**. This shows whether a feature works predictably, how strongly it acts and what it trades off. Controls with the same name across models are not assumed to be equivalent.

## Creative diversity

Models generate repeatedly from identical prompts. Diversity is measured across melody, rhythm, harmony, instrumentation, vocal character and arrangement, using musical embeddings and feature analysis.

Diversity counts **only when quality and adherence hold**: random noise is diverse but useless.

## Symbolic composition

Evaluates musical planning independently of audio rendering. Outputs are MIDI, ABC, MusicXML, chord charts, executable musical code or synthesizer patches. Scores are rendered with a fixed, versioned instrument engine; native audio remains a separate task.

| Task | Output & evidence |
| --- | --- |
| Melody | MIDI/ABC; constraints, motif development, blind preference |
| Harmony | Chord sequences; constraints, voice leading, preference |
| Rhythm | Patterns; meter, timing, groove, polyrhythm |
| Polyphony | Multiple voices; counterpoint, independence, coherence |
| Orchestration | Multitrack scores; ranges, instrumentation, structure |
| Algorithmic composition | Executable code; validity, reproducibility, musical output |
| Synthesizer programming | Patch parameters; target timbre, playability |

Entrants include score-capable music models, general-purpose models with structured output, and rule-based composition baselines. Only documented output modes are tested.

## Originality & creativity

*Diversity* is variation across outputs. *Originality* is meaningful unfamiliarity relative to a reference corpus. Neither is the same as noise.

| Dimension | Evaluation |
| --- | --- |
| Originality | Blind A/B: which contains more interesting original ideas? |
| Surprise | Expert judgements of unexpected but coherent developments |
| Stylistic defaults | Detection of redundant motifs and unintended conventionality across prompts |
| Memorisation | Fingerprint, motif and embedding nearest-neighbour screening against licensed collections; manual review of matches |
| Creative fusion | Presence of each requested style, integration and originality, rated separately (see [genres](/spec/genres)) |

Originality has its own leaderboard, independent of enjoyment and compliance.

> [!WARNING]
> Similarity is not proof of infringement. Screening flags material for human review only.
