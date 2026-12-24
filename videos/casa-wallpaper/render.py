#!/usr/bin/env python3
"""LA CASA DE MEDICINA - animated 3D-depth iPhone wallpaper, GitHub Actions.
Depth-map parallax warp (sky/building far, ground mid, red figures + logo near),
camera sway loop, window/entrance glow breathing, wet-ground shimmer,
fine rain + drifting fog, logo red pulse. Seamless 10s loop."""
import math, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

W, H, FPS, DUR = 1080, 2340, 30, 10.0
SRC = Image.open('wallpaper.webp').convert('RGB').resize((W, H), Image.LANCZOS)
a = np.asarray(SRC).astype(np.float32)
R, G, B = a[:, :, 0], a[:, :, 1], a[:, :, 2]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---- depth map heuristic ----
depth = 0.18 + 0.45 * np.clip((yy / H - 0.45) / 0.55, 0, 1) ** 1.5   # ground nearer below
red = (R > 60) & (R > G * 1.45) & (R > B * 1.3)
red = ndimage.binary_closing(red, structure=np.ones((9, 9)))
red = ndimage.binary_fill_holes(red)
depth = np.where(red & (yy > H * 0.42), 1.0, depth)                    # figures nearest
logo_zone = (yy > H * 0.90)
depth = np.where(logo_zone, 0.92, depth)                               # logo near
depth = ndimage.gaussian_filter(depth, 6).astype(np.float32)

# warm light mask (windows + entrance) for glow breathing
warm = np.clip((R - B - 25) / 120.0, 0, 1) * np.clip(R / 200.0, 0, 1)
warm = ndimage.gaussian_filter(warm, 10).astype(np.float32)
# wet ground shimmer mask: bright reflections on lower pavement
ground = np.clip((yy / H - 0.68) / 0.2, 0, 1)
shimmer = (np.clip((R + G + B) / 3 / 160.0, 0, 1) * ground).astype(np.float32)
shimmer = ndimage.gaussian_filter(shimmer, 4)
# logo glow mask: bright/red pixels in logo band
logo_mask = np.where(logo_zone, np.clip(np.maximum(R, 255 - np.abs(R - 220)) / 255.0, 0, 1), 0)
logo_mask = ndimage.gaussian_filter(logo_mask.astype(np.float32), 8)

# rain particles (periodic wrap)
rng = np.random.default_rng(11)
NRAIN = 420
rx = rng.uniform(0, W, NRAIN); ry = rng.uniform(0, H, NRAIN)
rsp = rng.uniform(0.55, 1.0, NRAIN); rlen = rng.uniform(14, 30, NRAIN)
# fog blobs
fog = Image.new('L', (W // 4, H // 4), 0)
fd = ImageDraw.Draw(fog)
for _ in range(26):
    fx, fy = rng.uniform(0, W // 4), rng.uniform(H // 8, H // 4)
    fr = rng.uniform(60, 170)
    fd.ellipse([fx - fr, fy - fr * 0.35, fx + fr, fy + fr * 0.35], fill=int(rng.uniform(14, 34)))
fog = fog.filter(ImageFilter.GaussianBlur(18)).resize((W, H))
FOG = np.asarray(fog).astype(np.float32) / 255.0

# top dark gradient for iPhone clock + vignette
top = np.clip(1 - yy / (H * 0.30), 0, 1) ** 1.6 * 0.55
dist = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
VIG = np.clip(1 - 0.38 * np.clip(dist - 0.55, 0, 1) ** 1.5, 0.6, 1)

base = a / 255.0

def frame(t):
    ph = 2 * math.pi * t / DUR
    camx = math.sin(ph) * 16.0            # sway left-right, loop-safe
    camy = math.sin(ph * 2) * 5.0
    zoom = 1.045 + 0.012 * math.sin(ph + 1.2)   # breathing push, edges covered
    # sample coords: nearer layers shift more against camera
    sx = (xx - W / 2) / zoom + W / 2 - camx * depth
    sy = (yy - H / 2) / zoom + H / 2 - camy * depth
    out = np.empty_like(base)
    for c in range(3):
        out[:, :, c] = ndimage.map_coordinates(base[:, :, c], [sy, sx], order=1, mode='nearest')
    # glow breathing: windows/entrance
    glow = 0.16 + 0.13 * math.sin(ph * 2 + 0.7)
    out[:, :, 0] += warm * glow * 1.0
    out[:, :, 1] += warm * glow * 0.62
    out[:, :, 2] += warm * glow * 0.28
    # wet-ground shimmer travelling wave
    wave = 0.5 + 0.5 * np.sin(yy / 46.0 - ph * 3 + np.sin(xx / 130.0) * 1.4)
    out += (shimmer * wave * 0.10)[:, :, None] * np.array([1.0, 0.85, 0.6], np.float32)
    # logo red pulse
    pulse = 0.10 + 0.09 * (0.5 + 0.5 * math.sin(ph * 2))
    out[:, :, 0] += logo_mask * pulse
    out[:, :, 1] += logo_mask * pulse * 0.12
    # drifting fog (wrap shift, loop-safe over DUR)
    fshift = int((t / DUR) * W) % W
    fog_now = np.roll(FOG, fshift, axis=1) * (0.55 + 0.45 * math.sin(ph + 2.0) ** 2)
    out += fog_now[:, :, None] * np.array([0.55, 0.62, 0.75], np.float32) * 0.5
    out = np.clip(out, 0, 1)
    img = Image.fromarray((out * 255).astype(np.uint8))
    # fine rain streaks
    d = ImageDraw.Draw(img, 'RGBA')
    fall = (t * 620.0) % H
    for i in range(NRAIN):
        y0 = (ry[i] + fall * rsp[i]) % H
        x0 = (rx[i] + math.sin(ph) * 8 * rsp[i]) % W
        d.line([x0, y0, x0 - 3, y0 + rlen[i]], fill=(190, 205, 225, 52), width=2)
    arr = np.asarray(img).astype(np.float32) / 255.0
    arr *= (VIG * (1 - top))[:, :, None]
    return (np.clip(arr, 0, 1) * 255).astype(np.uint8)

cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
       '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'medium',
       '-movflags', '+faststart', 'wallpaper-live.mp4']
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
n = int(FPS * DUR)
for i in range(n):
    p.stdin.write(frame(i / FPS).tobytes())
    if i % 60 == 0:
        print('frame', i, '/', n, flush=True)
p.stdin.close(); p.wait()
print('done', p.returncode)
sys.exit(p.returncode)
