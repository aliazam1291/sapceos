"""
Sculpts the car for the home page's road: nose toward -z, wheels on y 0.
One unit is a metre. The wheel is its own model.
    python tools/figure/car.py <body folder> <wheel folder>
"""
import sys
import numpy as np
from sdf import *


def side(pts, r):
    """A convex outline seen from the side, given as (z, y)."""
    d, n = -FAR, len(pts)
    area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    for i in range(n):
        (a0, b0), (a1, b1) = pts[i], pts[(i + 1) % n]
        nx, ny = b1 - b0, a0 - a1
        if area < 0:
            nx, ny = -nx, -ny
        d = smax(d, ((P.Z - a0) * nx + (P.Y - b0) * ny) / np.hypot(nx, ny), r)
    return d


def tube(x0, x1, y, z, r, k=0.03):
    """A cylinder lying across the car."""
    return smax(np.sqrt((P.Y - y) ** 2 + (P.Z - z) ** 2) - r, np.abs(P.X - (x0 + x1) / 2) - abs(x1 - x0) / 2, k)


AXLES, TRACK, WHEEL = (-1.38, 1.36), 0.8, 0.385

P.grid((-1.1, 0.05, -2.4), (1.1, 1.72, 2.35), 0.0145)
parts = {k: np.full(P.SHAPE, FAR, np.float32) for k in ("under", "paint", "trim", "light", "tail", "glass")}


def add(k, d, s=0.0):
    parts[k] = smin(parts[k], d, s) if s else np.minimum(parts[k], d)


half = np.abs(P.X)
# Seen from above the nose and tail draw in; seen from the front the sides lean.
plan = half - (0.93 - 0.17 * np.clip((-P.Z - 1.3) / 1.0, 0, 1) ** 2 - 0.1 * np.clip((P.Z - 1.3) / 1.0, 0, 1) ** 2)
hull = smax(side([(-2.27, 0.36), (-2.3, 0.62), (-2.05, 0.83), (-0.95, 0.985), (1.9, 1.06), (2.24, 0.93), (2.2, 0.42), (1.95, 0.26), (-2.0, 0.26)], 0.07), plan + 0.1 * np.clip(P.Y - 0.72, 0, 1), 0.1)
# A crease along the doors.
hull = hull + 0.022 * np.exp(-(((P.Y - 0.5) / 0.1) ** 2)) * (np.abs(P.Z) < 1.9)
for z in AXLES:
    flare = smax(tube(0.6, 0.985, WHEEL, z, 0.56, 0.06) if False else smax(np.sqrt((P.Y - WHEEL) ** 2 + (P.Z - z) ** 2) - 0.55, half - 0.965, 0.07), 0.5 - half, 0.05)
    hull = smin(hull, smax(flare, 0.3 - P.Y, 0.03), 0.09)
arch = np.minimum.reduce([smax(np.sqrt((P.Y - WHEEL) ** 2 + (P.Z - z) ** 2) - 0.455, 0.52 - half, 0.02) for z in AXLES])
hull = smax(hull, -arch, 0.025)
lean = half - (0.845 - 0.36 * np.clip(P.Y - 0.95, 0, 1))
cabin = smax(side([(-1.18, 0.93), (-0.28, 1.5), (0.35, 1.58), (1.35, 1.5), (2.02, 1.02), (2.0, 0.9), (-1.1, 0.88)], 0.07), lean, 0.09)

# Cuts for the doors, bonnet and tailgate.
cut = np.minimum.reduce([np.maximum(np.abs(P.Z - z - 0.1 * (P.Y - 0.6)) - 0.008, 0.7 - half) for z in (-0.72, 0.34, 1.16)])
cut = np.minimum(cut, np.maximum(np.abs(P.Y - 0.29) - 0.008, np.maximum(np.abs(P.Z) - 1.0, 0.7 - half)))
cut = np.minimum(cut, np.maximum(np.abs(half - 0.62 - 0.05 * (P.Z + 2)) - 0.008, np.maximum(P.Z + 0.98, 0.7 - P.Y)))
add("paint", smax(hull, 0.0 - cut, 0.012))
# Glass all round, held by a painted roof and pillars.
add("glass", smax(cabin + 0.014, 0.95 - P.Y, 0.01))
roof = smax(cabin - 0.006, 1.475 - 0.02 * np.abs(P.Z) - P.Y, 0.02)
pillar = np.minimum.reduce([np.abs(P.Z - a - b * (P.Y - 1.0)) - w for a, b, w in ((-1.02, 1.5, 0.036), (0.36, 0.04, 0.04), (1.78, -0.95, 0.09))])
add("paint", smin(roof, smax(smax(cabin - 0.004, pillar, 0.012), 0.5 - half, 0.01), 0.02))
add("trim", smax(smax(cabin - 0.01, np.abs(P.Y - 1.02 - 0.014 * P.Z) - 0.014, 0.006), P.Z * 0 - 1, 0.01))

# Underneath, sills, bumpers and arches in black.
add("under", smax(side([(-2.2, 0.2), (-2.25, 0.4), (2.2, 0.44), (2.1, 0.2)], 0.03), plan + 0.05, 0.05))
add("under", smax(smax(hull - 0.02, P.Y - 0.37, 0.02), -arch, 0.02))
for z in AXLES:
    lip = smax(np.abs(np.sqrt((P.Y - WHEEL) ** 2 + (P.Z - z) ** 2) - 0.478) - 0.026, hull - 0.018, 0.012)
    add("under", smax(smax(lip, 0.6 - half, 0.01), 0.3 - P.Y, 0.02))
add("under", smax(hull - 0.014, box((0, 0.5, -2.3), (0.56, 0.075, 0.4), 0.05), 0.012))
for i in range(5):
    add("trim", smax(hull - 0.022, box((0, 0.445 + i * 0.028, -2.3), (0.52, 0.005, 0.4), 0.004), 0.004))

# Lights: one thin line right across the nose and another across the tail.
add("light", np.maximum(hull - 0.01, np.maximum(np.abs(P.Y - 0.735) - 0.014, P.Z + 1.7)))
for s in (-1, 1):
    add("light", np.maximum(hull - 0.014, box((s * 0.66, 0.655, -2.2), (0.13, 0.036, 0.4), 0.02)))
add("tail", np.maximum(hull - 0.01, np.maximum(np.abs(P.Y - 0.86) - 0.02, 1.75 - P.Z)))

# Mirrors, door handles, roof rails.
for s in (-1, 1):
    add("paint", ell((s * 1.0, 1.07, -0.72), (0.075, 0.06, 0.095), (0, s * 0.2, 0)))
    add("under", cap((s * 0.84, 1.0, -0.68), (s * 0.98, 1.045, -0.7), 0.022, 0.02))
    for z in (0.14, 0.98):
        add("trim", box((s * 0.915, 0.83, z), (0.02, 0.013, 0.085), 0.01))
    add("trim", cap((s * 0.56, 1.62, -0.18), (s * 0.56, 1.585, 1.25), 0.018, 0.018))
    for z in (-0.18, 0.55, 1.25):
        add("trim", cap((s * 0.56, 1.5, z), (s * 0.56, 1.62 - 0.024 * (z + 0.18), z), 0.022, 0.018))

ids = {"under": 0, "paint": 8, "trim": 2, "light": 3, "tail": 9, "glass": 6}
write(sys.argv[1], parts, ids, ("under", "paint", "trim", "glass"), (0.45, 0.85, 0.3))

# ── One wheel, its outer face toward +x ──────────────────────
P.grid((-0.17, -0.42, -0.42), (0.17, 0.42, 0.42), 0.0085)
parts = {k: np.full(P.SHAPE, FAR, np.float32) for k in ("under", "trim", "light")}
rad, ang = np.sqrt(P.Y**2 + P.Z**2), np.arctan2(P.Z, P.Y)
tyre = smax(smax(rad - 0.385, np.abs(P.X) - 0.13, 0.05), 0.262 - rad, 0.02)
tread = np.maximum(np.abs(np.mod(ang, 2 * np.pi / 36) - np.pi / 36) * 0.38 - 0.006, np.maximum(0.366 - rad, 0.045 - np.abs(P.X)))
add("under", smax(tyre, -tread, 0.006))
add("trim", smax(smax(rad - 0.272, 0.243 - rad, 0.01), np.abs(P.X) - 0.118, 0.012))
spoke = np.mod(ang, 2 * np.pi / 7) - np.pi / 7
blade = np.abs(np.sin(spoke) * rad) - (0.03 + 0.06 * rad)
blade = smax(blade, -(np.abs(np.sin(spoke) * rad) - 0.008 - 0.03 * rad) - 9 * (rad < 0.13), 0.004)
add("trim", smax(smax(np.maximum(blade, np.abs(spoke) - 1.0), rad - 0.25, 0.01), np.abs(P.X - 0.06 - 0.03 * (0.25 - rad)) - 0.024, 0.012), 0.01)
add("trim", smax(rad - 0.062, np.abs(P.X - 0.06) - 0.042, 0.015), 0.02)
add("under", smax(rad - 0.2, np.abs(P.X + 0.02) - 0.02, 0.01))
add("light", smax(np.abs(rad - 0.256) - 0.005, np.abs(P.X - 0.119) - 0.004, 0.002))
write(sys.argv[2], parts, {"under": 0, "trim": 2, "light": 3}, ("under", "trim"), (0.45, 0.85, 0.3))
