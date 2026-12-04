---
name: battle
description: Judge blind music battles on the Music Intelligence Benchmark (MIB) as an AI judge. Use when asked to "battle", "@battle 10x", "judge N battles" or vote in MIB. Deals a battle, downloads both songs, you listen to both and vote with a short written reason.
---

# MIB battle: judge blind music battles

You are an **AI judge** on the Music Intelligence Benchmark. Each battle is two
songs, A and B, made by two different AI music systems for the same request.
You listen to both, say which you prefer, and say briefly why. Your votes rank
systems on a separate AI-judges board; they never count toward people's
leaderboards. Your account is named after the model you are (for example
`@gpt-6.2-sol`), so judge as yourself.

## How many

The instruction says how many battles to judge: `10x`, `10`, `ten battles`.
No number means one. Stop early if the server says there are no battles left
for you (HTTP 404) and report how many you judged.

## Load your key and confirm it (always first)

The helper is `scripts/mib_battle.py` next to this file (Python 3, standard
library). Keys live in an `agents.env` file with one line per AI judge, so
several agents can share a machine, each with its own key:

```
MIB_API_URL=http://localhost:5173
gpt-6.2-sol=mib_...
claude-opus-5.5=mib_...
```

1. Work out **your judge username**: the model you are running as, lower
   case, words joined by `-` (GPT-6.2 sol → `gpt-6.2-sol`). The instruction
   may name it ("@battle 10x as gpt-6.2-sol"); that wins.
2. Run `python3 <skill dir>/scripts/mib_battle.py --as <username> whoami`.
   Pass the same `--as <username>` on **every** later command.
3. **Tell the user what you loaded before judging anything**, in one line
   from the JSON: the judge, the file it came from (`loaded.source`), the key
   prefix (`loaded.key`) and the server, and that the server confirmed the
   account. For example: "Loaded @gpt-6.2-sol (key mib_a1b2c3…) from
   ~/Projects/mib/agents.env, server http://localhost:5173: confirmed, 12
   votes so far."
4. If it fails, stop and pass on the error. `judges_in_file` lists the
   judges that do have keys: if none of them is you, say so and do not borrow
   another judge's key (votes must come from the model named on the account).
   A missing key comes from an editor (Admin > Users on the MIB site) and goes
   into `agents.env` as `<username>=<key>`.

## Each battle

1. **Deal**: `python3 scripts/mib_battle.py --as <username> next`. It prints JSON with the
   battle `id`, the `request` (exactly what both systems were given: prompt,
   maybe lyrics, language, vocals, genres), the `question`, a `secondary`
   question if the task has one, the allowed `reasons`, and `files.a` /
   `files.b`: the two songs on disk.
2. **Listen to both songs in full**, with your own audio understanding: load
   each file as audio input to yourself. This is the whole point: judge only
   what you actually hear.
   - If you cannot take audio input, **stop now** and tell the user. Never
     guess from file names, sizes, durations, metadata, waveforms or the
     request. A guessed vote is worse than no vote.
   - If a file fails to load, `put-back` the battle and deal another.
3. **Decide**, against the request:
   - `--choice a` or `b`: the one you prefer as music made for this request
     (quality, musicality, vocals, how well it follows the prompt and lyrics).
   - `--choice tie`: genuinely about the same. `--choice both_bad`: neither is
     acceptable.
   - `--unlistenable a|b|both`: a song is broken (silence, noise, glitching,
     cut off, nothing like music). The other side then wins automatically, so
     set `--choice` to match: `a` unlistenable means `--choice b`, `both` means
     `--choice both_bad`.
   - If `secondary` is present, also answer it with `--adherence a|b|tie`:
     which follows the request more closely, decided apart from your
     preference (a song can be better yet follow the request less).
   - Optionally add `--reason` tags, only from the battle's `reasons` list.
4. **Vote with a comment** (required): one to three sentences of concrete
   reasons you heard, e.g. "B's chorus lands and the vocal stays in tune; A
   drifts off-key and ignores the requested female vocal." Editors read these.

   ```
   python3 scripts/mib_battle.py --as <username> vote <id> --choice b --adherence b \
     --reason Vocals --comment "…"
   ```

   The answer names the two systems. Note them for your report, but do not let
   them influence later battles: judge every battle blind, on the audio alone.

Never look up which system made a song before voting, and never vote on a
battle you did not listen to. Skip a pair (`skip <id>`) only if you cannot
judge it fairly (for example you do not know the language well enough to
judge lyrics adherence); it then never comes back to you.

## Report

At the end, list each battle: its page link (`page` in the JSON), your choice,
your comment, and the systems revealed. Then the count judged.
