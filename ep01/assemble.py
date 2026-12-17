#!/usr/bin/env python3
"""Assemble ep01 from assets/ + timeline.json -> ep01-final-iphone.mp4 (+720p small)."""
import json, os, subprocess, sys

BASE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE, "assets")
tl = json.load(open(os.path.join(BASE, sys.argv[1] if len(sys.argv)>1 else "timeline.json"), encoding="utf-8"))
segs = tl["segments"]
total = sum(s["dur"] for s in segs)
intro = tl["intro_dur"]
print(f"segments={len(segs)} total={total:.1f}s intro={intro}s", flush=True)

cmd = ["ffmpeg", "-y", "-v", "error", "-stats"]
for s in segs:
    src = os.path.join(ASSETS, s["src"])
    if s["kind"] == "image":
        cmd += ["-i", src]  # single frame; zoompan expands to segment duration
    else:
        cmd += ["-stream_loop", "-1", "-t", f"{s['offset'] + s['dur']:.3f}", "-i", src]
cmd += ["-i", os.path.join(ASSETS, "dialogue.m4a")]
audio_idx = len(segs)

filters = []
for i, s in enumerate(segs):
    dur = s["dur"]
    if s["kind"] == "image":
        frames = max(1, int(round(dur * 30)))
        # slow zoom-in (even i) or zoom-out (odd i) on a 2560-wide canvas
        if i % 2 == 0:
            z = f"min(1+0.10*on/{frames},1.10)"
        else:
            z = f"max(1.10-0.10*on/{frames},1.0)"
        filters.append(
            f"[{i}:v]scale=2560:1440:flags=lanczos,"
            f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
            f":d={frames}:s=1920x1080:fps=30,trim=end={dur:.3f},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[v{i}]"
        )
    else:
        zoom = s.get("zoom", 1.0)
        if zoom > 1.0:
            w, h = int(1920 * zoom) // 2 * 2, int(1080 * zoom) // 2 * 2
            vf = (f"scale={w}:{h}:flags=lanczos,crop=1920:1080")
        else:
            vf = "scale=1920:1080:flags=lanczos"
        filters.append(
            f"[{i}:v]trim=start={s['offset']:.3f}:end={s['offset'] + dur:.3f},"
            f"setpts=PTS-STARTPTS,fps=30,{vf},setsar=1,format=yuv420p[v{i}]"
        )
concat_in = "".join(f"[v{i}]" for i in range(len(segs)))
filters.append(f"{concat_in}concat=n={len(segs)}:v=1:a=0[vout]")
filters.append(
    f"[{audio_idx}:a]aresample=48000,adelay={int(intro * 1000)}:all=1,"
    f"apad,atrim=0:{total:.3f},asetpts=PTS-STARTPTS[aout]"
)

out = os.path.join(BASE, sys.argv[2] if len(sys.argv)>2 else "ep01-final-iphone.mp4")
cmd += [
    "-filter_complex", ";".join(filters),
    "-map", "[vout]", "-map", "[aout]",
    "-c:v", "libx264", "-profile:v", "high", "-level", "4.2",
    "-preset", os.environ.get("PRESET","medium"), "-crf", "19", "-pix_fmt", "yuv420p", "-r", "30",
    "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
    "-movflags", "+faststart", "-t", f"{total:.3f}", out,
]
print("running main encode...", flush=True)
subprocess.run(cmd, check=True)

small = os.path.join(BASE, sys.argv[3] if len(sys.argv)>3 else "ep01-small-iphone.mp4")
if os.path.basename(small) != "none":
  subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", out,
    "-vf", "scale=1280:720:flags=lanczos", "-r", "30",
    "-c:v", "libx264", "-profile:v", "high", "-preset", "medium", "-crf", "23",
    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-ar", "48000", "-ac", "2",
    "-movflags", "+faststart", small,
], check=True)

for f in ((out,) if os.path.basename(small)=="none" else (out, small)):
    probe = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration,size:stream=codec_name,width,height,r_frame_rate,channels",
        "-of", "default=noprint_wrappers=1", f]).decode()
    print(f, os.path.getsize(f), "\n", probe, flush=True)
print("ASSEMBLE DONE")
