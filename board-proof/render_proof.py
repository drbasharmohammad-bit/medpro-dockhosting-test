"""Render word-synced board proof: CFR 30fps, continuous stroke reveal.

Each stroke reveals by arc length with 2/3-power-law point timing inside its
[t0,t1] window (windows come from spoken-word timestamps). Pen nib rides the
tip. Frames -> ffmpeg + original lecture audio (first 90s).
Runs on GitHub Actions.
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ink import stroke_outline

PROG = json.load(open("proof_program.json", encoding="utf-8"))
W, H = PROG["board"]["W"], PROG["board"]["H"]
FPS = 30
SS = 2
BG = (250, 246, 240)
DUR = float(PROG["duration"])
FRAMES = "frames"
os.makedirs(FRAMES, exist_ok=True)

def point_times(pts, t0, t1):
    """Per-point reveal times: 2/3 power law (v ~ r^(1/3)), total = t1-t0."""
    pts = np.asarray(pts, float)
    if len(pts) < 2:
        return np.array([t0])
    d = np.hypot(*np.diff(pts, axis=0).T)
    # curvature radius per segment (from turning angle)
    v = np.diff(pts, axis=0)
    ang = np.arctan2(v[:, 1], v[:, 0])
    turn = np.abs(np.diff(ang))
    turn = np.minimum(turn, 2 * np.pi - turn)
    r = np.ones(len(d))
    seg_turn = np.concatenate([[0], turn, [0]])
    r = np.maximum(6.0, 30.0 / (seg_turn[1:] + 0.08))
    speed = r ** (1.0 / 3.0)
    dt = d / np.maximum(speed, 1e-6)
    dt = dt / max(dt.sum(), 1e-9) * (t1 - t0)
    return t0 + np.concatenate([[0], np.cumsum(dt)])

def draw_partial(dr, s, t):
    pts = np.asarray(s["pts"], float)
    if s["kind"] == "dot" or len(pts) == 1:
        if t >= s["t0"]:
            c = pts[0] * SS; r = s["pen"] * SS * 0.6
            dr.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=tuple(s["color"]))
            return pts[0]
        return None
    pt = s["_pt"]
    if t < pt[0]:
        return None
    n = int(np.searchsorted(pt, t))
    n = max(2, min(n, len(pts)))
    sub = pts[:n]
    ol = stroke_outline(sub * SS, size=s["pen"] * SS, thinning=0.5)
    if len(ol) >= 3:
        dr.polygon([tuple(p) for p in ol], fill=tuple(s["color"]))
    return sub[-1]

def pen_nib(dr, tip, tangent):
    c = np.asarray(tip, float) * SS
    d = np.asarray(tangent, float)
    n = np.hypot(*d)
    d = d / n if n else np.array([1.0, 0.0])
    perp = np.array([-d[1], d[0]])
    L = 26 * SS; Wd = 7 * SS
    tip_p = c
    back = c - d * L
    poly = [tuple(tip_p), tuple(back + perp * Wd), tuple(back - perp * Wd)]
    dr.polygon(poly, fill=(40, 40, 48))
    r = 3.2 * SS
    dr.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=(178, 34, 34))

def main():
    for s in PROG["strokes"]:
        s["_pt"] = point_times(s["pts"], s["t0"], s["t1"]) if len(s["pts"]) > 1 else np.array([s["t0"]])
    n_frames = int(DUR * FPS)
    base = Image.new("RGB", (W * SS, H * SS), BG)
    base_dr = ImageDraw.Draw(base)
    done = set()
    for f in range(n_frames):
        t = f / FPS
        # commit finished strokes to base
        for i, s in enumerate(PROG["strokes"]):
            if i not in done and t >= s["t1"]:
                draw_partial(base_dr, s, s["t1"] + 1)
                done.add(i)
        img = base.copy()
        dr = ImageDraw.Draw(img)
        tip = None; tang = None
        for i, s in enumerate(PROG["strokes"]):
            if i in done: continue
            if s["t0"] <= t < s["t1"]:
                p = draw_partial(dr, s, t)
                if p is not None and len(s["pts"]) > 1:
                    pts = np.asarray(s["pts"], float)
                    n = max(2, min(int(np.searchsorted(s["_pt"], t)), len(pts)))
                    tip = p; tang = pts[n - 1] - pts[max(0, n - 3)]
        if tip is not None:
            pen_nib(dr, tip, tang)
        img.resize((W, H), Image.LANCZOS).save(f"{FRAMES}/f{f:05d}.png")
        if f % 300 == 0:
            print("frame", f, "t=", round(t, 1), flush=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-framerate", str(FPS),
                    "-i", f"{FRAMES}/f%05d.png", "-i", "lecture90.mp3",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20",
                    "-c:a", "aac", "-shortest", "proof.mp4"], check=True)
    print("DONE")

if __name__ == "__main__":
    main()
