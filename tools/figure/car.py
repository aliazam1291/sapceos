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


AXLES, TRACK, WHEEL = (-1.4, 1.38), 0.8, 0.4
STEP = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0125

P.grid((-1.12, 0.05, -2.45), (1.12, 1.52, 2.45), STEP)
parts = {k: np.full(P.SHAPE, FAR, np.float32) for k in ("under", "paint", "trim", "light", "tail", "glass")}


def add(k, d, s=0.0):
    parts[k] = smin(parts[k], d, s) if s else np.minimum(parts[k], d)


half = np.abs(P.X)
nose, rear = np.clip((-P.Z - 1.1) / 1.2, 0, 1), np.clip((P.Z - 1.2) / 1.1, 0, 1)
# A low fastback: round nose, pulled-in waist, wide hips over the back wheels.
plan = half - (0.9 - 0.24 * nose**2.2 - 0.1 * rear**2 - 0.03 * np.exp(-((P.Z / 0.7) ** 2)))
hull = smax(side([(-2.3, 0.4), (-2.34, 0.55), (-2.1, 0.72), (-1.2, 0.87), (0.2, 0.93), (1.8, 0.99), (2.24, 0.95), (2.3, 0.78), (2.2, 0.42), (1.95, 0.22), (-2.05, 0.22)], 0.16), plan + 0.16 * np.clip(P.Y - 0.62, 0, 1), 0.14)
for z, wide, k in ((AXLES[0], 0.945, 0.12), (AXLES[1], 0.99, 0.17)):
    hip = smax(np.sqrt((P.Y - WHEEL - 0.03) ** 2 + ((P.Z - z) * 0.82) ** 2) - 0.53, half - wide + 0.1 * np.clip(P.Y - 0.55, 0, 1), 0.13)
    hull = smin(hull, smax(smax(hip, 0.45 - half, 0.1), 0.28 - P.Y, 0.04), k)
# The doors are scooped out below the shoulder, so light breaks along them.
hull = hull + 0.035 * np.exp(-(((P.Y - 0.47) / 0.13) ** 2)) * np.exp(-((P.Z / 0.85) ** 4))
arch = np.minimum.reduce([smax(np.sqrt((P.Y - WHEEL) ** 2 + (P.Z - z) ** 2) - 0.455, 0.5 - half, 0.02) for z in AXLES])
hull = smax(hull, -arch, 0.022)
lean = half - (0.8 - 0.5 * np.clip(P.Y - 0.9, 0, 1) - 0.14 * np.clip((P.Z - 0.9) / 1.2, 0, 1) ** 1.5)
cabin = smax(side([(-1.15, 0.84), (-0.1, 1.33), (0.4, 1.39), (1.0, 1.34), (2.12, 0.96), (2.0, 0.8), (-1.0, 0.8)], 0.17), lean, 0.12)

# Shut lines, thin enough to read as gaps rather than grooves.
near = 0.66 - half
cut = np.minimum.reduce([np.maximum(np.abs(P.Z - z - a * (P.Y - 0.6)) - 0.0055, near) for z, a in ((-0.78, -0.12), (0.52, 0.2))])
cut = np.minimum(cut, np.maximum(np.abs(P.Y - 0.3) - 0.0055, np.maximum(np.abs(P.Z + 0.13) - 0.66, near)))
cut = np.minimum(cut, np.maximum(np.abs(half - 0.6 - 0.07 * (P.Z + 2)) - 0.0055, np.maximum(P.Z + 0.95, 0.62 - P.Y)))
body = smax(hull, -cut, 0.008)

# The tail is one dark panel with a line of light in it; below it the plate.
panel = box((0, 0.775, 2.35), (0.82, 0.085, 0.34), 0.05)
plate = box((0, 0.56, 2.35), (0.27, 0.075, 0.3), 0.03)
back_ = 1.9 - P.Z
for d in (panel, plate):
    body = smax(body, -smax(d, back_, 0.02), 0.014)
    add("under", smax(hull + 0.028, smax(d, back_, 0.02), 0.01))
# And so is the nose.
mask = box((0, 0.6, -2.3), (0.76, 0.06, 0.42), 0.045)
body = smax(body, -mask, 0.014)
add("under", smax(hull + 0.022, mask, 0.01))
add("paint", body)
# A small lip where the air leaves.
add("paint", ell((0, 0.985, 2.16), (0.74, 0.04, 0.12), (0.16, 0, 0)), 0.05)

# One dark canopy, screen to tail, with painted rails either side of the roof.
add("glass", smax(cabin, 0.86 - P.Y, 0.01))
rail = np.abs(half - (0.795 - 0.5 * np.clip(P.Y - 0.9, 0, 1) - 0.14 * np.clip((P.Z - 0.9) / 1.2, 0, 1) ** 1.5 - 0.055)) - 0.032
side_top = side([(-1.2, 0.8), (-0.12, 1.3), (0.4, 1.355), (1.0, 1.3), (2.12, 0.93), (2.0, 0.7), (-1.0, 0.7)], 0.17)
add("paint", smax(smax(cabin - 0.012, rail, 0.014), -side_top - 0.045, 0.02))
add("trim", smax(smax(cabin - 0.006, np.abs(P.Y - 0.945 - 0.012 * P.Z) - 0.008, 0.004), 0.55 - half, 0.01))

# Sills, splitter, floor and diffuser in black.
add("under", smax(side([(-2.1, 0.17), (-2.14, 0.34), (2.2, 0.4), (2.05, 0.17)], 0.03), plan + 0.04, 0.06))
add("under", smax(smax(hull - 0.014, P.Y - 0.33, 0.012), -arch, 0.02))
add("under", smax(smax(hull - 0.012, smax(P.Y - 0.44 + 0.1 * half, 1.95 - P.Z, 0.03), 0.012), half - 0.72, 0.03))
for x in (-0.4, -0.2, 0, 0.2, 0.4):
    add("under", box((x, 0.275, 2.14), (0.008, 0.06, 0.13), 0.005, (0.25, 0, 0)))
for z in AXLES:
    lip = smax(np.abs(np.sqrt((P.Y - WHEEL) ** 2 + (P.Z - z) ** 2) - 0.462) - 0.014, hull - 0.01, 0.008)
    add("under", smax(smax(lip, 0.6 - half, 0.01), 0.27 - P.Y, 0.02))

# Lights: a thin blade each side of the nose, one unbroken line at the back.
blade = np.maximum(np.abs(P.Y - 0.625 - 0.05 * (half - 0.45)) - 0.013, np.maximum(0.3 - half, half - 0.74))
add("light", np.maximum(hull + 0.008, np.maximum(blade, P.Z + 1.75)))
add("light", np.maximum(hull + 0.014, np.maximum(np.abs(P.Y - 0.58) - 0.006, np.maximum(half - 0.3, P.Z + 1.9))))
add("tail", np.maximum(hull + 0.012, np.maximum(np.maximum(np.abs(P.Y - 0.8) - 0.013, half - 0.765), 1.9 - P.Z)))
for s in (-1, 1):
    add("tail", np.maximum(hull + 0.012, box((s * 0.66, 0.765, 2.3), (0.095, 0.042, 0.4), 0.012)))
    # Mirrors on thin arms, flush handles.
    add("paint", ell((s * 0.95, 0.985, -0.56), (0.075, 0.042, 0.075), (0, s * 0.25, 0)))
    add("under", cap((s * 0.76, 0.93, -0.5), (s * 0.92, 0.965, -0.55), 0.014, 0.012))
    add("trim", smax(hull - 0.004, box((s * 0.9, 0.745, 0.34), (0.1, 0.011, 0.09), 0.008), 0.003))

ids = {"under": 0, "paint": 8, "trim": 2, "light": 3, "tail": 9, "glass": 6}
write(sys.argv[1], parts, ids, ("under", "paint", "trim", "glass"), (0.45, 0.85, 0.3), smooth=("paint", "glass"))

# ── One wheel, its outer face toward +x ──────────────────────
P.grid((-0.17, -0.43, -0.43), (0.17, 0.43, 0.43), 0.0085)
parts = {k: np.full(P.SHAPE, FAR, np.float32) for k in ("under", "trim", "light")}
rad, ang = np.sqrt(P.Y**2 + P.Z**2), np.arctan2(P.Z, P.Y)
tyre = smax(smax(rad - 0.4, np.abs(P.X) - 0.14, 0.05), 0.3 - rad, 0.02)
tread = np.maximum(np.abs(np.mod(ang, 2 * np.pi / 40) - np.pi / 40) * 0.4 - 0.005, np.maximum(0.384 - rad, 0.05 - np.abs(P.X)))
add("under", smax(tyre, -tread, 0.006))
add("trim", smax(smax(rad - 0.31, 0.288 - rad, 0.008), np.abs(P.X) - 0.128, 0.01))
# Five broad blades that sweep back, a dark disc behind, a lit ring round the rim.
sweep = ang + 1.5 * (rad - 0.1)
spoke = np.mod(sweep, 2 * np.pi / 5) - np.pi / 5
blade = smax(np.abs(np.sin(spoke) * rad) - 0.022 - 0.1 * rad, np.abs(spoke) - 1.0, 0.01)
blade = smax(blade, 0.006 - np.abs(np.sin(spoke) * rad) - 9 * (rad < 0.12), 0.004)
add("trim", smax(smax(blade, rad - 0.295, 0.01), np.abs(P.X - 0.075 - 0.05 * (0.3 - rad)) - 0.02, 0.012), 0.012)
add("trim", smax(rad - 0.06, np.abs(P.X - 0.085) - 0.032, 0.015), 0.02)
add("under", smax(rad - 0.285, np.abs(P.X - 0.015) - 0.012, 0.008))
add("light", smax(np.abs(rad - 0.299) - 0.0045, np.abs(P.X - 0.128) - 0.004, 0.002))
write(sys.argv[2], parts, {"under": 0, "trim": 2, "light": 3}, ("under", "trim"), (0.45, 0.85, 0.3))
