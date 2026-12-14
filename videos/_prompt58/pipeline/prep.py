#!/usr/bin/env python3
"""Med Pro prep (runs on GitHub Actions): script.json -> voiceover + lyrics + cues.
Per-line edge-tts (two Arabic neural voices), exact line timings from concatenation,
word timings proportional inside each line (same approach as batch58).

    python3 prep.py projects/<slug>
Reads  <slug>/script.json {lines:[{text, speaker(0|1)}]}
Writes <slug>/audio/voiceover.mp3, <slug>/data/lyrics.json, <slug>/data/cues.json
"""
import json, subprocess, sys, os
from pathlib import Path

VOICES = {0: "ar-EG-SalmaNeural", 1: "ar-SA-HamedNeural"}  # 0=expert(female), 1=zaqzouq(male)
RATE = "+8%"
LEAD, GAP, TAIL = 0.8, 0.45, 2.5

proj = Path(sys.argv[1]).resolve()
script = json.loads((proj / "script.json").read_text(encoding="utf-8"))
lines = script["lines"]
tmp = proj / "audio" / "_lines"
tmp.mkdir(parents=True, exist_ok=True)

def dur(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", str(p)], capture_output=True, text=True, check=True).stdout
    return float(out.strip())

def silence(sec, name):
    p = tmp / name
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                    "anullsrc=r=24000:cl=mono", "-t", str(sec), "-c:a", "libmp3lame", "-b:a", "128k", str(p)], check=True)
    return p

parts, lyrics_lines, t = [], [], LEAD
parts.append(silence(LEAD, "lead.mp3"))
for i, ln in enumerate(lines):
    mp3 = tmp / f"l{i:02d}.mp3"
    voice = VOICES[int(ln.get("speaker", 0))]
    subprocess.run(["edge-tts", "--voice", voice, f"--rate={RATE}", "--text", ln["text"],
                    "--write-media", str(mp3)], check=True)
    d = dur(mp3)
    words = ln["text"].replace("؟", " ؟").replace("!", " !").split()
    total_chars = sum(len(w) for w in words) or 1
    wt, wlist = t, []
    for w in words:
        wd = d * len(w) / total_chars
        wlist.append({"w": w, "start": round(wt, 3), "end": round(wt + wd, 3)})
        wt += wd
    lyrics_lines.append({"text": ln["text"], "start": round(t, 3), "end": round(t + d, 3), "words": wlist})
    parts.append(mp3)
    gap = TAIL if i == len(lines) - 1 else GAP
    parts.append(silence(gap, f"gap{i:02d}.mp3"))
    t += d + gap

lst = tmp / "concat.txt"
lst.write_text("".join(f"file '{p}'\n" for p in parts), encoding="utf-8")
out_mp3 = proj / "audio" / "voiceover.mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst),
                "-c:a", "libmp3lame", "-b:a", "160k", str(out_mp3)], check=True)

(proj / "data").mkdir(exist_ok=True)
(proj / "data" / "lyrics.json").write_text(json.dumps(
    {"source": "medpro prep: edge-tts line timings, proportional words", "lines": lyrics_lines},
    ensure_ascii=False, indent=1), encoding="utf-8")
(proj / "data" / "cues.json").write_text(json.dumps(
    {"plates": [["medpro_batch58", 0]]}), encoding="utf-8")
print(f"PREP OK {proj.name}: {len(lines)} lines, total {t:.1f}s, voiceover {out_mp3.stat().st_size} bytes")
