"""Render board video frames from stroke_program.json (runs on GitHub Actions).

Incremental: completed strokes accumulate on a base image; each frame copies
the base and draws only the currently-growing partial strokes + pen dot.
Frames -> PNGs + concat list; ffmpeg muxes the original audio. 1080x1350.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

PROG = json.load(open("stroke_program.json", encoding="utf-8"))
W, H = PROG["board"]["W"], PROG["board"]["H"]
SS = 2
BG = (250, 246, 240)
RED = (178, 34, 34)
OUTW, OUTH = 1080, 1350
FRAMES = "frames"
os.makedirs(FRAMES, exist_ok=True)

def outline_pressure(pts, pressure, size, nib_strength=0.3, nib_angle_deg=35.0):
    pts = np.asarray(pts, dtype=float)
    if len(pts) < 2:
        return pts
    ang = math.radians(nib_angle_deg)
    nib = np.array([math.cos(ang), math.sin(ang)])
    d = np.gradient(pts, axis=0)
    n = np.hypot(d[:, 0], d[:, 1]); n[n == 0] = 1
    d = d / n[:, None]
    perp = np.column_stack([-d[:, 1], d[:, 0]])
    pr = np.asarray(pressure, dtype=float)
    if len(pr) != len(pts):
        pr = np.resize(pr, len(pts))
    wdt = size * (0.35 + 0.65 * pr) * (1 - nib_strength * np.abs(perp @ nib) * 0.5)
    left = pts + perp * wdt[:, None] * 0.5
    right = pts - perp * wdt[:, None] * 0.5
    return np.vstack([left, right[::-1]])

def draw_stroke(dr, s, frac=1.0):
    pts = np.asarray(s["pts"], dtype=float)
    if s.get("kind") == "dot" or len(pts) == 1:
        c = pts[0] * SS; r = s.get("pen", 6) * SS * 0.72
        dr.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=tuple(s["color"]))
        return pts[0]
    t = np.asarray(s["t_ms"], dtype=float)
    if frac < 1.0 and len(t) > 1:
        n = max(2, int(np.searchsorted(t, frac * t[-1]) + 1))
        pts = pts[:n]; pr = s["pressure"][:n]
    else:
        pr = s["pressure"]
    outline = outline_pressure(pts * SS, pr, size=s.get("pen", 5) * SS)
    if len(outline) >= 3:
        dr.polygon([tuple(p) for p in outline], fill=tuple(s["color"]))
    return pts[-1]

def main():
    audio_ms = int(float(sys.argv[1]) * 1000) if len(sys.argv) > 1 else 1580250
    # events: (time, page, stroke, frac)
    events = []
    page_first = []
    for pi, page in enumerate(PROG["pages"]):
        firsts = [s["start_ms"] for ms in page["micros"] for s in ms["strokes"]]
        page_first.append(min(firsts) if firsts else 0)
        for ms in page["micros"]:
            for s in ms["strokes"]:
                st, dur = s["start_ms"], max(s["dur_ms"], 40)
                for f in (0.35, 0.7, 1.0):
                    events.append((int(st + dur * f), pi, s, f))
    events.sort(key=lambda e: e[0])
    times = sorted(set([0] + [e[0] for e in events] + [audio_ms]))
    ev_by_time = {}
    for e in events:
        ev_by_time.setdefault(e[0], []).append(e)
    concat = []
    cur_page = -1
    base = None; base_dr = None
    partials = {}  # id(stroke) -> (stroke, frac)
    frame_no = 0
    for ti, t in enumerate(times):
        active = 0
        for pi, pf in enumerate(page_first):
            if pf <= t:
                active = pi
        if active != cur_page:
            cur_page = active
            base = Image.new("RGB", (W * SS, H * SS), BG)
            base_dr = ImageDraw.Draw(base)
            partials = {}
        last_pt = None
        for _, pi, s, f in ev_by_time.get(t, []):
            if pi != active:
                continue
            if f >= 1.0:
                last_pt = draw_stroke(base_dr, s, 1.0)
                partials.pop(id(s), None)
            else:
                partials[id(s)] = (s, f)
        img = base.copy()
        dr = ImageDraw.Draw(img)
        for s, f in partials.values():
            last_pt = draw_stroke(dr, s, f)
        if last_pt is not None and t < audio_ms:
            c = np.asarray(last_pt, dtype=float) * SS
            r = 11 * SS * 0.72
            dr.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=RED)
        out = img.resize((OUTW, OUTH), Image.LANCZOS)
        path = f"{FRAMES}/f{frame_no:05d}.png"
        out.save(path, optimize=False)
        nxt = times[ti + 1] if ti + 1 < len(times) else audio_ms
        dur = max((nxt - t) / 1000.0, 0.001)
        concat.append((path, dur))
        frame_no += 1
        if frame_no % 500 == 0:
            print("frames", frame_no, "t=", t, flush=True)
    with open("concat.txt", "w") as f:
        for path, dur in concat:
            f.write(f"file '{path}'\nduration {dur:.3f}\n")
        f.write(f"file '{concat[-1][0]}'\n")
    print("TOTAL_FRAMES", frame_no)

if __name__ == "__main__":
    main()
