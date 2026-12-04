#!/usr/bin/env python3
"""mib adapter for Google Flow Music (flowmusic.app, Lyria) through flowmusic-cli
(github.com/JvanLeeuwen4/flowmusic-cli, unofficial; uses the signed-in account).

Runs `flowmusic --json generate --direct`: the prompt goes verbatim to Flow's
song tool (audio__create_song) instead of through Flow's LLM producer, which
would rewrite it; lyrics are registered as given. flowmusic names and places
its own files, so this adapter downloads into a temporary folder and moves the
WAV to --output, the one file mib keeps.

Needs only the standard library. Prints one line starting with "MIB_FLOWMUSIC "
holding JSON about the run (clip metadata, credits before and after), for mib's
record.
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path


def find_cli(given: str | None) -> str:
    for c in (given, os.environ.get("FLOWMUSIC_CLI"), shutil.which("flowmusic"), str(Path.home() / ".local/bin/flowmusic")):
        if c and Path(c).exists():
            return c
    sys.exit("flowmusic not found: install flowmusic-cli (uv tool install flowmusic-cli) or set FLOWMUSIC_CLI")


def run_json(cmd: list[str]) -> tuple[int, dict | list | None, str]:
    """flowmusic --json prints {"status": "ok", "data": …} or {"status": "fail", "error": …}."""
    r = subprocess.run(cmd, capture_output=True, text=True)
    try:
        env = json.loads(r.stdout) if r.stdout.strip() else None
    except json.JSONDecodeError:
        env = None
    if isinstance(env, dict) and env.get("status") == "ok":
        return r.returncode, env.get("data"), r.stderr or ""
    problem = json.dumps(env["error"], ensure_ascii=False) if isinstance(env, dict) and env.get("error") else (r.stdout or "")
    return r.returncode or 1, None, (r.stderr or "") + problem


def credits(cli: str, profile: list[str]) -> float | None:
    code, data, _ = run_json([cli, "--json", *profile, "credits"])
    try:
        return float(data["data"]["credits_remaining"]) if code == 0 else None  # type: ignore[index]
    except (KeyError, TypeError, ValueError):
        return None


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    p.add_argument("--prompt", required=True)
    p.add_argument("--lyrics", default="", help="the brief's lyrics, passed as given (empty: Lyria writes its own)")
    p.add_argument("--instrumental", action="store_true")
    p.add_argument("--model", default="Lyria 3.5", help="see `flowmusic models`")
    p.add_argument("--output", required=True, help="WAV path")
    p.add_argument("--timeout", type=int, default=900)
    p.add_argument("--profile", help="flowmusic account profile")
    p.add_argument("--cli", help="flowmusic path (default: $FLOWMUSIC_CLI or PATH)")
    a = p.parse_args()

    cli = find_cli(a.cli)
    profile = ["--profile", a.profile] if a.profile else []
    out = Path(a.output).resolve()
    info: dict = {"cli": cli, "model": a.model, "direct": True, "instrumental": a.instrumental,
                  "credits_before": credits(cli, profile)}

    with tempfile.TemporaryDirectory() as tmp:
        cmd = [cli, "--json", *profile, "generate", a.prompt, "--direct", "--model", a.model,
               "--format", "wav", "--timeout", str(a.timeout), "-o", tmp]
        if a.lyrics.strip():
            # A file, so flowmusic cannot mistake lyrics for a path (it reads a path if one exists).
            lf = Path(tmp) / "lyrics.txt"
            lf.write_text(a.lyrics, "utf-8")
            cmd += ["--lyrics", str(lf)]
        if a.instrumental:
            cmd.append("--instrumental")
        info["command"] = [c if c != tmp else "<tmp>" for c in cmd]
        t0 = time.time()
        code, data, errtext = run_json(cmd)
        info["generate_s"] = round(time.time() - t0, 1)
        info["exit_code"] = code
        clips = (data or {}).get("clips") if isinstance(data, dict) else None
        if isinstance(data, dict):
            info.update(conversation_id=data.get("conversation_id"), job_ids=data.get("job_ids"))
        info["clips"] = [{k: v for k, v in c.items() if k != "files"} for c in clips or []]
        info["credits_after"] = credits(cli, profile)
        if info["credits_before"] is not None and info["credits_after"] is not None:
            info["credits_used"] = info["credits_before"] - info["credits_after"]
        wavs = [f for c in clips or [] for f in c.get("files", []) if f.endswith(".wav")]
        if code == 0 and wavs:
            out.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(wavs[0], out)
            info["kept_clip"] = clips[0].get("id")  # type: ignore[index]
            if len(wavs) > 1:
                info["note"] = f"Flow returned {len(wavs)} clips; mib keeps the first, the rest stay in the Flow library"
        print("MIB_FLOWMUSIC " + json.dumps(info, ensure_ascii=False), flush=True)
        if code != 0:
            sys.exit(f"flowmusic failed (exit {code}): {errtext.strip()[-400:]}")
        if not wavs:
            sys.exit("flowmusic finished but returned no WAV")


if __name__ == "__main__":
    main()
