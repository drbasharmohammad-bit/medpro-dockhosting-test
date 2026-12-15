#!/usr/bin/env python3
"""Contact sheet at line starts + 1 s.
  python3 tools/sheet.py times                  -> comma times for capture.mjs frames
  python3 tools/sheet.py tile <frames> <out>    -> tile frames (in line order) into one sheet jpg
"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
lines = json.loads((ROOT / "data/lines.json").read_text(encoding="utf-8"))["lines"]
times = [round(l["start"] + 1, 2) for l in lines]

if sys.argv[1] == "times":
    print(",".join(f"{t:.2f}" for t in times))
elif sys.argv[1] == "tile":
    frames, out = Path(sys.argv[2]), Path(sys.argv[3])
    tmp = Path(tempfile.mkdtemp(prefix="sheet-"))
    for i, t in enumerate(times):
        src = frames / f"t{t:.2f}.jpg"
        if not src.exists():
            raise SystemExit(f"missing frame {src}")
        shutil.copy(src, tmp / f"f{i:03d}.jpg")
    cols = 5
    rows = (len(times) + cols - 1) // cols
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "1", "-i", str(tmp / "f%03d.jpg"),
                    "-vf", f"scale=216:384,tile={cols}x{rows}:padding=4:color=black",
                    "-frames:v", "1", "-q:v", "3", str(out)], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{out} ({len(times)} frames at line starts+1s)")
else:
    raise SystemExit("usage: sheet.py times | tile <frames> <out>")
