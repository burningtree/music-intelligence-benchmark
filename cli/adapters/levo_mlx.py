#!/usr/bin/env python3
"""mib adapter for LeVo 2 (Tencent SongGeneration v2) through SongGeneration-MLX.

Runs inside the SongGeneration-MLX checkout's .venv (MLX token generation), then
calls its PyTorch decoder bridge in .venv-decoder (Flow1dVAE, MPS) to write the
song. Behaves like upstream SongGeneration where the MLX port does not:

- Length: upstream generates up to the model's max_dur (270 s for v2) and stops
  once every token stream has emitted end-of-song; it then cuts the tokens at the
  first end-of-song before decoding. The MLX port's generate_tokens always runs
  to the requested length and decodes everything, so this adapter carries its own
  copy of that loop with upstream's early stop and cut. The cap is the smaller of
  the model's max_dur and --max-duration (the task's limit).
- Lyrics: upstream wants "[verse] line. line. ; [chorus] line. ;" with a fixed set
  of section tags. The brief's sections are converted one to one; tags LeVo lacks
  are mapped to the nearest one it has. The mapping is printed for the record.
- Description: passed as given (upstream recommends comma-separated tags; the
  benchmark gives every system the brief's own prompt unchanged).
- Instrumentals (--bgm): upstream's own pure-music route for v2 (generate.py
  --generate_type bgm): lyrics ".", the description lower-cased after
  "[Musicality-very-high], [Pure-Music], ", and only the accompaniment stream
  decoded.

Prints one line starting with "MIB_LEVO " holding JSON about the run, for mib's
record.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

LYRIC_TAGS = {"verse", "chorus", "bridge"}
# Brief tags LeVo has no tag for, mapped to the nearest lyric-bearing one.
LYRIC_MAP = {"pre-chorus": "verse", "prechorus": "verse", "post-chorus": "chorus", "hook": "chorus", "refrain": "chorus",
             "intro": "verse", "outro": "verse", "interlude": "verse", "break": "verse"}
# Sections without words.
EMPTY_MAP = {"intro": "intro-short", "outro": "outro-short", "inst": "inst-short", "instrumental": "inst-short",
             "interlude": "inst-short", "break": "inst-short", "solo": "inst-short"}


def is_chinese(lines: list[str]) -> bool:
    """Han characters without kana or hangul. Upstream: Chinese blocks join phrases
    with "." and do not end with one (English blocks end with "."), as in its samples."""
    t = "".join(lines)
    return bool(re.search(r"[一-鿿]", t)) and not re.search(r"[぀-ヿ가-힯]", t)


def convert_lyrics(text: str) -> tuple[str, list[dict]]:
    """Brief lyrics ([section] then lines) to LeVo's one-line format."""
    sections: list[tuple[str, list[str]]] = []
    for raw in text.splitlines():
        line = raw.strip()
        m = re.fullmatch(r"\[([^\]]+)\]", line)
        if m:
            sections.append((m.group(1).strip().lower(), []))
        elif line:
            if not sections:
                sections.append(("verse", []))
            sections[-1][1].append(line)
    out, mapping = [], []
    for tag, lines in sections:
        base = re.sub(r"\s*\d+$", "", tag)  # "verse 2" -> "verse"
        if lines:
            levo = base if base in LYRIC_TAGS else LYRIC_MAP.get(base, "verse")
            # Upstream separates phrases with "." and ends a lyric block with one.
            phrases = [re.sub(r"[\s.,;:!?…]+$", "", l) for l in lines]
            body = ".".join(p.replace(";", ",") for p in phrases if p) if is_chinese(lines) else ". ".join(p.replace(";", ",") for p in phrases if p) + "."
            out.append(f"[{levo}] {body}")
        else:
            levo = EMPTY_MAP.get(base, "inst-short")
            out.append(f"[{levo}]")
        if levo != base:
            mapping.append({"brief": tag, "levo": levo, "lines": len(lines)})
    return " ; ".join(out), mapping


def generate(model_dir: Path, lyrics: str, description: str, max_duration: float, seed: int, top_k: int, temperature: float):
    import mlx.core as mx
    import numpy as np
    from songgeneration_mlx.model import build_pattern_sequence, load_model, revert_pattern_sequence

    mx.random.seed(seed)
    model, tokenizer, _ = load_model(model_dir)
    cfg = model.config
    timesteps = int(max_duration * cfg.frame_rate)
    model.reset_cache()
    conditions = model.prepare_condition_tensors(tokenizer, [lyrics], [description])
    gen_codes = mx.full((1, cfg.code_depth, timesteps), -1, dtype=mx.int32)
    gen_sequence, mask = build_pattern_sequence(gen_codes, cfg.special_token_id)
    output_sequence = mx.full(gen_sequence.shape, cfg.eos_token_id, dtype=gen_sequence.dtype)
    is_end = mx.zeros((1, cfg.code_depth, 1), dtype=mx.bool_)
    pool: list = []
    prev, steps, stopped = 0, gen_sequence.shape[-1], False
    for offset in range(1, steps):
        nxt = model.sample_next(gen_sequence[:, :, prev:offset], conditions, top_k=top_k, temperature=temperature, sampled_token_pool=pool)
        mx.eval(nxt)
        pool.append(np.array(nxt[0, :, 0]))
        nxt = mx.where(mask[:, offset : offset + 1][None, :, :], nxt, cfg.special_token_id)
        nxt = mx.where(is_end, cfg.special_token_id, nxt)
        is_end = mx.logical_or(is_end, nxt == cfg.eos_token_id)
        slot = gen_sequence[:, :, offset : offset + 1]
        gen_sequence = mx.slice_update(gen_sequence, mx.where(slot == -1, nxt, slot), mx.array([0, 0, offset], dtype=mx.int32), axes=[0, 1, 2])
        prev = offset
        if offset % 250 == 0:
            print(f"step {offset}/{steps - 1}", flush=True)
        # Upstream (lm_levo.py): stop once every stream has ended.
        if bool(mx.all(is_end).item()):
            stopped = True
            break
    output_sequence = mx.slice_update(output_sequence, gen_sequence, mx.array([0, 0, 0], dtype=mx.int32), axes=[0, 1, 2])
    tokens = np.array(revert_pattern_sequence(output_sequence, timesteps, special_token=-1))
    # Upstream (codeclm.py): cut at the first end-of-song in any stream.
    hits = np.argwhere(tokens == cfg.eos_token_id)
    length = int(hits[:, -1].min()) if len(hits) else tokens.shape[-1]
    tokens = tokens[..., :length]
    return tokens, {"frame_rate": cfg.frame_rate, "cap_steps": timesteps, "tokens": length, "ended": bool(len(hits)), "stopped_early": stopped}


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--model", required=True, help="MLX checkpoint directory (relative to the checkout or absolute)")
    p.add_argument("--lyrics")
    p.add_argument("--bgm", action="store_true", help="pure music: upstream's --generate_type bgm")
    p.add_argument("--description", required=True)
    p.add_argument("--max-duration", type=float, required=True, help="the task's limit in seconds")
    p.add_argument("--seed", type=int, required=True)
    p.add_argument("--top-k", type=int, default=50)
    p.add_argument("--temperature", type=float, default=0.9)
    p.add_argument("--output", required=True)
    a = p.parse_args()
    if a.bgm == (a.lyrics is not None):
        p.error("give --lyrics for a song, or --bgm for pure music")

    import yaml

    model_dir = Path(a.model).resolve()
    max_dur = float(yaml.safe_load((model_dir / "config.official.yaml").read_text())["max_dur"])
    cap = min(max_dur, a.max_duration)
    if a.bgm:
        levo_lyrics, mapping = ".", []
        description = "[Musicality-very-high], [Pure-Music], " + a.description.lower()
    else:
        levo_lyrics, mapping = convert_lyrics(a.lyrics)
        description = a.description
    info = {"gen_type": "bgm" if a.bgm else "mixed", "description": description, "model": str(model_dir), "model_max_dur": max_dur, "cap_s": cap, "seed": a.seed, "top_k": a.top_k,
            "temperature": a.temperature, "lyrics": levo_lyrics, "section_mapping": mapping}

    t0 = time.time()
    tokens, gen = generate(model_dir, levo_lyrics, description, cap, a.seed, a.top_k, a.temperature)
    info.update(gen, generate_s=round(time.time() - t0, 1), song_s=round(gen["tokens"] / gen["frame_rate"], 2))
    if gen["tokens"] == 0:
        raise SystemExit("the model ended the song before producing any audio")

    import numpy as np

    with tempfile.TemporaryDirectory() as tmp:
        npz = Path(tmp) / "tokens.npz"
        np.savez(npz, tokens=tokens, metadata=json.dumps({"seed": a.seed}))
        t1 = time.time()
        # absolute(), not resolve(): the venv's python is a symlink to the base interpreter.
        decoder = [str(Path(".venv-decoder/bin/python").absolute()), "scripts/decode_tokens_official.py",
                   "--mlx-model", str(model_dir), "--tokens", str(npz), "--output", str(Path(a.output).resolve()), "--device", "mps", "--gen-type", "bgm" if a.bgm else "mixed"]
        env = {**os.environ, "PYTORCH_ENABLE_MPS_FALLBACK": "1", "SONGGEN_DEVICE": "mps"}
        r = subprocess.run(decoder, env=env)
        info["decode_s"] = round(time.time() - t1, 1)
        if r.returncode != 0:
            print("MIB_LEVO " + json.dumps(info, ensure_ascii=False), flush=True)
            sys.exit(f"decoder failed with exit code {r.returncode}")
    print("MIB_LEVO " + json.dumps(info, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
