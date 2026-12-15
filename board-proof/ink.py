"""Ink renderer: perfect-freehand-style variable-width strokes + broad-nib model.

Reimplemented from the MIT perfect-freehand algorithm description
(streamline -> velocity-simulated pressure -> outline) with an Arabic
broad-nib (qalam) width modulation: width depends on stroke direction
relative to a fixed nib angle, so downstrokes thicken like a real pen.
Timing uses the 2/3 power law (velocity proportional to radius^(1/3)).
"""
import math
import numpy as np


def rdp(points, eps):
    pts = np.asarray(points, dtype=float)
    if len(pts) < 3:
        return pts
    keep = np.zeros(len(pts), dtype=bool)
    keep[0] = keep[-1] = True

    def rec(a, b):
        if b - a < 2:
            return
        p0, p1 = pts[a], pts[b]
        d = p1 - p0
        L = np.hypot(*d)
        seg = pts[a + 1:b]
        if L == 0:
            dist = np.hypot(*(seg - p0).T)
        else:
            dist = np.abs(np.cross(d, seg - p0)) / L
        i = int(np.argmax(dist))
        if dist[i] > eps:
            keep[a + 1 + i] = True
            rec(a, a + 1 + i)
            rec(a + 1 + i, b)

    rec(0, len(pts) - 1)
    return pts[keep]


def chaikin(points, iters=2, corner_deg=60.0):
    pts = [np.asarray(p, dtype=float) for p in points]
    if len(pts) < 3:
        return np.array(pts)
    for _ in range(iters):
        out = [pts[0]]
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]
            out.append(0.75 * a + 0.25 * b)
            out.append(0.25 * a + 0.75 * b)
        out.append(pts[-1])
        pts = out
    return np.array(pts)


def resample(points, step=3.0):
    pts = np.asarray(points, dtype=float)
    if len(pts) < 2:
        return pts
    d = np.hypot(*np.diff(pts, axis=0).T)
    s = np.concatenate([[0], np.cumsum(d)])
    total = s[-1]
    if total == 0:
        return pts[:1]
    n = max(2, int(total / step) + 1)
    t = np.linspace(0, total, n)
    return np.column_stack([np.interp(t, s, pts[:, 0]), np.interp(t, s, pts[:, 1])])


def streamline(points, factor=0.45):
    pts = np.asarray(points, dtype=float)
    if len(pts) < 3:
        return pts
    out = [pts[0]]
    prev = pts[0].copy()
    for p in pts[1:]:
        prev = prev + (p - prev) * (1 - factor)
        out.append(prev.copy())
    out[-1] = pts[-1]
    return np.array(out)


def simulate_pressure(points):
    """Velocity from the 2/3 power law: slow into curves -> high pressure."""
    pts = np.asarray(points, dtype=float)
    n = len(pts)
    if n < 3:
        return np.ones(n)
    v1 = np.diff(pts, axis=0)
    ang = np.arctan2(v1[:, 1], v1[:, 0])
    dang = np.abs(np.diff(ang))
    dang = np.minimum(dang, 2 * math.pi - dang)
    curv = np.concatenate([[dang[0]], dang, [dang[-1]]])
    # local turning radius proxy: speed ~ (1/(curv+eps))^(1/3), normalized
    speed = (1.0 / (curv + 0.08)) ** (1.0 / 3.0)
    speed = speed / speed.max()
    pressure = 1.0 - 0.55 * speed  # fast = light, slow = heavy
    # smooth pressure
    k = np.array([0.25, 0.5, 0.25])
    pressure = np.convolve(np.pad(pressure, 1, mode="edge"), k, mode="valid")
    # taper at ends (pen touch-down / lift)
    taper = np.ones(n)
    m = min(6, n // 2)
    if m > 0:
        taper[:m] = np.linspace(0.35, 1.0, m)
        taper[-m:] = np.linspace(1.0, 0.3, m)
    return np.clip(pressure * taper, 0.08, 1.0)


def stroke_outline(points, size=7.0, thinning=0.55, nib_angle_deg=35.0,
                   nib_strength=0.45, step=3.0):
    """Return outline polygon (Nx2) for one stroke centerline."""
    pts = resample(streamline(np.asarray(points, dtype=float)), step=step)
    if len(pts) < 2:
        return pts
    pressure = simulate_pressure(pts)
    v = np.diff(pts, axis=0)
    ang = np.arctan2(v[:, 1], v[:, 0])
    ang = np.concatenate([ang, ang[-1:]])
    nib = math.radians(nib_angle_deg)
    nib_factor = 1.0 - nib_strength + nib_strength * np.abs(np.sin(ang - nib))
    radius = (size / 2.0) * (1 - thinning + thinning * pressure) * nib_factor
    radius = np.maximum(radius, 0.4)
    # normals
    tang = np.column_stack([np.cos(ang), np.sin(ang)])
    norm = np.column_stack([-tang[:, 1], tang[:, 0]])
    left = pts + norm * radius[:, None]
    right = pts - norm * radius[:, None]
    # round caps
    def cap(center, direction, r, flip):
        a0 = math.atan2(direction[1], direction[0])
        angs = a0 + np.linspace(-math.pi / 2, math.pi / 2, 7) * (1 if flip else -1) + (math.pi if flip else 0)
        return center + np.column_stack([np.cos(angs), np.sin(angs)]) * r

    start_cap = cap(pts[0], -tang[0], radius[0], True)
    end_cap = cap(pts[-1], tang[-1], radius[-1], False)
    outline = np.vstack([left, end_cap, right[::-1], start_cap])
    return outline


def stroke_duration_ms(points, base_speed=420.0):
    """2/3 power-law timing: duration from arc length and curvature."""
    pts = resample(np.asarray(points, dtype=float), step=4.0)
    if len(pts) < 2:
        return 90
    d = np.hypot(*np.diff(pts, axis=0).T)
    v1 = np.diff(pts, axis=0)
    ang = np.arctan2(v1[:, 1], v1[:, 0])
    dang = np.abs(np.diff(ang))
    dang = np.minimum(dang, 2 * math.pi - dang)
    curv = np.concatenate([[0], dang, [0]])
    speed = base_speed * (1.0 / (1.0 + 6.0 * curv)) ** (1.0 / 3.0)
    speed = np.maximum(speed, 60.0)
    t = float(np.sum(d / speed[:-1] * 1000.0)) if len(d) else 90
    return int(min(max(t, 90), 2600))


def mean_turning_angle(points):
    pts = resample(np.asarray(points, dtype=float), step=3.0)
    if len(pts) < 3:
        return 0.0
    v = np.diff(pts, axis=0)
    ang = np.arctan2(v[:, 1], v[:, 0])
    d = np.abs(np.diff(ang))
    d = np.minimum(d, 2 * math.pi - d)
    return float(np.degrees(d).mean())
