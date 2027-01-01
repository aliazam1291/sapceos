"""
Sculpts Ali's standing figure from distance fields and writes one raw mesh per
material to the folder given. tools/figure/pack.mjs packs them for the site.
    python tools/figure/sculpt.py <out folder> [voxel size]

Units: 1 = 1000 px of public/images/ali-astronaut.webp, x right, y up, z toward
the viewer. x 0 is px 600 and y 0 is the top of the picture, so that picture
can be projected straight onto the head and chest.
"""
import sys
import numpy as np
from sdf import *

OUT = sys.argv[1]
H = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0095
P.grid((-0.88, -4.3, -0.62), (0.88, 0.08, 0.78), H)


parts = {k: np.full(P.SHAPE, FAR, np.float32) for k in ("suit", "plate", "trim", "light", "skin", "hair", "visor", "seam", "screen")}


W = ...


def add(k, d, s=0.0):
    """Merge a shape into a part, inside the window being worked on."""
    parts[k][W] = smin(parts[k][W], d, s) if s else np.minimum(parts[k][W], d)


def plate(body, region, up=0.03, k=0.018, to="plate"):
    add(to, smax(body - up, region, k))


def mirror(pts, s, cx=0.02):
    return [(cx + s * x, y) for x, y in pts]


# ── Body under the armour ────────────────────────────────────
torso = smin(ell((0.02, -1.14, -0.01), (0.37, 0.34, 0.235)), ell((0.015, -1.62, -0.01), (0.265, 0.42, 0.18)), 0.12)
torso = smin(torso, ell((0.01, -2.02, -0.01), (0.285, 0.22, 0.2)), 0.1)
torso = smin(torso, cap((-0.3, -0.93, -0.02), (0.34, -0.93, -0.02), 0.12, 0.12), 0.1)
neck = cap((0.02, -0.5, -0.03), (0.02, -0.86, -0.03), 0.128, 0.14)
add("suit", torso)
# Stomach: soft ribs between the plates.
rib = torso + 0.006 * np.cos(P.Y * 2 * np.pi / 0.062)
add("suit", np.maximum(rib - 0.006, band(-1.95, -1.4)))

add("suit", cap((0.02, -0.69, -0.03), (0.02, -0.86, -0.03), 0.148, 0.165), 0.03)

# ── Head, aligned to the picture ─────────────────────────────
with P.window((-0.4, -1.0, -0.45), (0.4, 0.08, 0.5)) as W:
    face = smin(ell((0.0, -0.36, -0.01), (0.196, 0.25, 0.225)), ell((0.0, -0.49, 0.05), (0.15, 0.138, 0.158)), 0.07)
    face = smin(face, ell((-0.002, -0.585, 0.15), (0.06, 0.042, 0.05)), 0.05)  # chin
    face = smin(face, cap((-0.01, -0.335, 0.2), (0.0, -0.425, 0.252), 0.017, 0.031), 0.035)  # nose
    face = smin(face, cap((-0.14, -0.325, 0.168), (0.13, -0.305, 0.172), 0.024, 0.024), 0.05)  # brow
    for x, y in ((-0.088, -0.378), (0.072, -0.357)):
        face = smax(face, -ell((x, y, 0.246), (0.052, 0.03, 0.036)), 0.03)
    for x, y in ((-0.1, -0.455), (0.1, -0.445)):
        face = smin(face, ell((x, y, 0.13), (0.06, 0.05, 0.06)), 0.05)
    face = smin(face, ell((0.005, -0.512, 0.2), (0.068, 0.024, 0.022)), 0.03)  # mouth
    add("skin", face)
    add("skin", neck[W], 0.03)
    for s, x, y in ((-1, -0.195, -0.455), (1, 0.2, -0.4)):
        add("skin", ell((x, y, -0.005), (0.022, 0.062, 0.04), (0, s * 0.35, -s * 0.15)), 0.015)

    # The scalp under the locks; the locks themselves are ribbons, made at the end.
    hair = smin(ell((-0.025, -0.24, -0.05), (0.226, 0.172, 0.222)), ell((-0.01, -0.38, -0.1), (0.208, 0.19, 0.166)), 0.06)
    hair = smax(hair, -ell((0.0, -0.41, 0.25), (0.172, 0.2, 0.25)), 0.02)
    add("hair", hair)

    # ── Visor, as in the masked picture ──────────────────────────
    egg = smin(ell((0.0, -0.39, 0.02), (0.214, 0.245, 0.285)), ell((0.004, -0.6, 0.14), (0.092, 0.135, 0.145)), 0.13)
    shell = smax(egg, -(P.Z - 0.045 + 0.25 * (P.Y + 0.4)), 0.02)
    shell = smax(shell, -(egg + 0.022), 0.006)
    add("visor", shell)
    add("seam", np.maximum(np.maximum(egg - 0.006, np.abs(P.X - 0.004 - 0.15 * np.clip(P.Y + 0.36, 0, 1)) - 0.0085), np.maximum(band(-0.56, -0.2), -(P.Z - 0.08))))
    for s in (-1, 1):
        add("seam", np.maximum(egg - 0.007, np.maximum(line((s * 0.15, -0.5), (s * 0.085, -0.63), 0.01), -(P.Z - 0.06))))
        add("visor", box((s * 0.212, -0.42, 0.0), (0.022, 0.062, 0.062), 0.02))
        add("seam", np.maximum(ring((s * 0.235, -0.42, 0.0), 0.036, 0.007, 1, (0, 0, np.pi / 2)), -FAR))

# ── Collar ───────────────────────────────────────────────────
W = ...
tilt = (0.3, 0, 0)
col = (0.03, -0.755, 0.01)
outer = smax(ring(col, 0.205, 0.072, 1.0, tilt, 1.05), -ring(col, 0.14, 0.056, 1.0, tilt, 1.9), 0.015)
gap = np.abs(np.mod(np.arctan2(P.X - 0.03, P.Z) + np.pi / 7, 2 * np.pi / 7) - np.pi / 7) * 0.25
add("plate", smax(outer, 0.006 - gap, 0.008))
add("suit", ring(col, 0.17, 0.05, 1.0, tilt, 1.1))
add("light", np.maximum(ring((0.03, -0.738, 0.012), 0.212, 0.0745, 1.0, tilt, 0.24), 0.035 - gap))

# ── Chest and back ───────────────────────────────────────────
for s in (-1, 1):
    plate(torso, flat(mirror([(0.1, -0.84), (0.3, -0.84), (0.3, -0.965), (0.2, -0.915), (0.1, -0.935)], s)), 0.036)
    plate(torso, flat(mirror([(0.085, -0.98), (0.2, -0.95), (0.31, -1.02), (0.31, -1.12), (0.22, -1.205), (0.085, -1.17)], s)), 0.046)
    plate(torso, flat(mirror([(0.03, -1.25), (0.3, -1.235), (0.32, -1.3), (0.2, -1.385), (0.03, -1.37)], s)), 0.034)
    plate(torso, flat(mirror([(0.025, -1.4), (0.2, -1.425), (0.215, -1.54), (0.025, -1.56)], s)), 0.022)
    plate(torso, flat(mirror([(0.025, -1.59), (0.2, -1.57), (0.195, -1.7), (0.025, -1.73)], s)), 0.02)
    plate(torso, flat(mirror([(0.03, -0.93), (0.32, -0.9), (0.32, -1.2), (0.1, -1.36), (0.03, -1.3)], s), side=-1), 0.045)
    plate(torso, flat(mirror([(0.03, -1.4), (0.19, -1.4), (0.17, -1.74), (0.03, -1.74)], s), side=-1), 0.025)
    for a, b, o in (((0.3, -1.03), (0.3, -1.1), 0.05), ((0.16, -1.3), (0.25, -1.285), 0.041)):
        add("light", np.maximum(torso - o, line((0.02 + s * a[0], a[1]), (0.02 + s * b[0], b[1]), 0.008)))
    add("light", np.maximum(torso - 0.05, line((0.02 + s * 0.065, -1.02), (0.02 + s * 0.065, -1.24), 0.009, -1)))
add("trim", smax(torso - 0.062, flat([(-0.03, -0.98), (0.07, -0.98), (0.09, -1.01), (0.09, -1.17), (0.07, -1.2), (-0.03, -1.2), (-0.05, -1.17), (-0.05, -1.01)]), 0.012))
add("light", np.maximum(torso - 0.07, line((0.02, -1.045), (0.02, -1.145), 0.014)))

for s in (-1, 1):
    cx = 0.02 + s * 0.2
    # A step across each chest plate and bolts at its corners.
    parts["plate"] = smax(parts["plate"], np.minimum(0.006 - line((0.02 + s * 0.1, -1.06), (0.02 + s * 0.3, -1.075), 0.0), 9), 0.006)
    for x, y in ((0.12, -0.995), (0.27, -1.02), (0.12, -1.16), (0.075, -1.45), (0.18, -1.47), (0.18, -1.62)):
        bx = 0.02 + s * x
        with P.window((bx - 0.03, y - 0.03, 0), (bx + 0.03, y + 0.03, 0.5)) as W:
            add("trim", np.maximum(torso[W] - 0.056 + (0.024 if y < -1.4 else 0), np.sqrt((P.X - bx) ** 2 + (P.Y - y) ** 2) - 0.0095))
    W = ...
    # Straps over the shoulders to the pack.
    strap = np.maximum(np.abs(P.X - 0.02 - s * 0.235) - 0.026, band(-1.0, -0.7))
    add("trim", smax(torso - 0.03, strap, 0.008))
    add("plate", box((0.02 + s * 0.235, -0.93, 0.2), (0.036, 0.022, 0.03), 0.01))
    # Ribs of armour down the side.
    for i in range(4):
        add("plate", smax(smax(torso - 0.016, np.abs(P.Y + 1.44 + i * 0.075) - 0.028, 0.01), 0.2 - s * (P.X - 0.01), 0.01))

W = ...

# ── Belt and hips ────────────────────────────────────────────
add("trim", smax(torso - 0.03, band(-1.9, -1.815), 0.015))
add("plate", box((0.012, -1.86, 0.215), (0.062, 0.05, 0.03), 0.014))
add("light", box((0.012, -1.86, 0.245), (0.032, 0.012, 0.006), 0.004))
for s in (-1, 1):
    add("plate", box((0.01 + s * 0.3, -1.95, 0.0), (0.04, 0.09, 0.09), 0.022, (0, 0, s * 0.12)))
plate(torso, flat([(-0.085, -1.93), (0.105, -1.93), (0.07, -2.14), (0.01, -2.2), (-0.05, -2.14)]), 0.034)

# ── Arms ─────────────────────────────────────────────────────
for s in (-1, 1):
    with P.window((-0.9, -2.6, -0.4) if s < 0 else (-0.1, -2.4, -0.4), (-0.2, -0.6, 0.4) if s < 0 else (0.9, -0.6, 0.78)) as W:
        sh = (0.01 + s * 0.455, -1.0, -0.01)
        el = (0.01 + s * 0.535, -1.63, -0.05)
        wr = (0.01 + s * 0.57, -2.13, 0.06)
        if s > 0:
            el = (0.545, -1.6, -0.09)
        up = smin(cap(sh, el, 0.125, 0.085), ell((sh[0] + s * 0.035, -1.28, 0.0), (0.1, 0.17, 0.11)), 0.06)
        lo = smin(cap(el, wr, 0.09, 0.064), ell((el[0] + s * 0.01, -1.76, -0.02), (0.095, 0.15, 0.1)), 0.05)
        add("suit", up, 0.02)
        # Shoulder: a big shell with a lit disc on its side, as in the picture.
        shell = ell((sh[0] + s * 0.01, -0.985, 0.0), (0.158, 0.165, 0.18), (0, 0, s * 0.3))
        add("plate", smax(smax(shell, -ell((sh[0] - s * 0.02, -1.08, 0), (0.13, 0.15, 0.15)), 0.01), -(P.Y + 1.13), 0.02))
        add("trim", ell((sh[0] + s * 0.125, -0.975, 0.045), (0.05, 0.078, 0.078), (0, 0, s * 0.1)))
        add("light", np.maximum(ring((sh[0] + s * 0.172, -0.975, 0.055), 0.046, 0.009, 1, (0, 0, np.pi / 2)), -FAR))
        add("plate", box((0.02 + s * 0.3, -0.835, 0.0), (0.07, 0.05, 0.13), 0.03, (0, 0, -s * 0.38)))
        add("light", box((0.02 + s * 0.305, -0.795, 0.03), (0.035, 0.008, 0.05), 0.004, (0, 0, -s * 0.38)))
        upper = np.maximum(band(-1.5, -1.2), -s * (P.X - sh[0]) - 0.03)
        add("plate", smax(up - 0.028, upper, 0.018))
        add("light", np.maximum(up - 0.036, line((sh[0] + s * 0.02, -1.25), (sh[0] + s * 0.06, -1.43), 0.0085)))
        room = P.X, P.Y, P.Z
        if s > 0:
            x, y, z = rot(P.X - el[0], P.Y - el[1], P.Z - el[2], (-1.22, -0.5, 0))
            x, y, z = rot(x, y, z, (0, np.pi / 2, 0))
            P.use((x + el[0], y + el[1], z + el[2]))
            lo = smin(cap(el, wr, 0.09, 0.064), ell((el[0] + s * 0.01, -1.76, -0.02), (0.095, 0.15, 0.1)), 0.05)
        add("suit", lo, 0.03)
        add("trim", smax(ell((el[0] + s * 0.01, el[1], el[2] - 0.02), (0.088, 0.06, 0.088)), -FAR, 0.01))
        add("plate", smax(smax(lo - 0.036, band(-2.05, -1.72), 0.02), 0.006 - np.abs(P.Y + 1.86), 0.008))
        add("light", np.maximum(lo - 0.046, line((el[0] + s * 0.03, -1.9), (wr[0] + s * 0.015, -2.03), 0.0085)))
        add("trim", smax(lo - 0.026, band(-2.115, -2.065), 0.01))
        # Hand: palm, four loosely curled fingers, thumb.
        hx = wr[0]
        add("suit", box((hx, -2.225, 0.075), (0.04, 0.08, 0.072), 0.034, (-0.12, 0, 0)), 0.03)
        for i in range(4):
            z = 0.136 - i * 0.041
            L = (0.9, 1.0, 0.95, 0.78)[i]
            k1 = (hx + s * 0.004, -2.285, z)
            k2 = (hx + s * 0.002, -2.285 - 0.066 * L, z + 0.006)
            k3 = (hx - s * 0.022, -2.285 - 0.118 * L, z + 0.01)
            add("suit", np.minimum(cap(k1, k2, 0.0225, 0.021), cap(k2, k3, 0.021, 0.017)), 0.006)
            add("plate", box(tuple((np.array(k1) + np.array(k2)) / 2 + np.array([s * 0.017, -0.004, 0])), (0.012, 0.024, 0.015), 0.007))
        add("suit", np.minimum(cap((hx - s * 0.015, -2.19, 0.13), (hx - s * 0.03, -2.26, 0.168), 0.027, 0.024), cap((hx - s * 0.03, -2.26, 0.168), (hx - s * 0.036, -2.325, 0.176), 0.024, 0.018)), 0.01)
        add("plate", box((hx + s * 0.03, -2.215, 0.075), (0.016, 0.05, 0.05), 0.012, (-0.12, 0, 0)))
        P.use(room)

# The tablet he shows you: a list with its first line ticked off.
at, lean = np.array([0.2, -1.66, 0.6]), (-0.42, 0.22, 0.06)


def on_tablet(c, b, r):
    x, y, z = rot(P.X - at[0], P.Y - at[1], P.Z - at[2], lean)
    room = P.X, P.Y, P.Z
    P.use((x, y, z))
    d = box(c, b, r)
    P.use(room)
    return d


with P.window((-0.1, -1.95, 0.3), (0.55, -1.4, 0.78)) as W:
    add("trim", on_tablet((0, 0, 0), (0.215, 0.155, 0.013), 0.012))
    add("screen", on_tablet((0, 0, 0.012), (0.2, 0.14, 0.014), 0.008))
    for i in range(4):
        y = 0.088 - i * 0.058
        add("light", on_tablet((-0.15, y, 0.024), (0.017, 0.017, 0.012), 0.006))
        add("light", on_tablet((0.035 - 0.018 * (i % 2), y, 0.024), (0.125 - 0.018 * (i % 2), 0.011, 0.012), 0.006))

# ── Backpack ─────────────────────────────────────────────────
with P.window((-0.35, -1.6, -0.62), (0.35, -0.75, -0.1)) as W:
    add("plate", smax(box((0.02, -1.12, -0.33), (0.2, 0.25, 0.09), 0.05), 0.007 - np.abs(P.Y + 1.2), 0.008))
    add("trim", box((0.02, -1.0, -0.4), (0.1, 0.07, 0.045), 0.02))
    for s in (-1, 1):
        add("trim", cap((0.02 + s * 0.13, -1.3, -0.34), (0.02 + s * 0.13, -1.43, -0.34), 0.055, 0.07))
        add("light", cap((0.02 + s * 0.13, -1.43, -0.34), (0.02 + s * 0.13, -1.452, -0.34), 0.052, 0.052))
        add("light", box((0.02 + s * 0.15, -1.06, -0.418), (0.008, 0.08, 0.006), 0.004))

# ── Legs: the weight on one, the other turned out ────────────
W = ...
with P.window((-0.6, -4.3, -0.5), (0.6, -1.8, 0.5)) as W:
    for s in (-1, 1):
        out = 0.0 if s < 0 else 0.05
        hip = (0.01 + s * 0.155, -2.08, 0.0)
        kn = (0.01 + s * (0.19 + out), -2.98, 0.045 + out * 0.5)
        an = (0.01 + s * (0.205 + out * 1.7), -3.86, -0.03)
        th = smin(cap(hip, kn, 0.17, 0.108), ell((hip[0] + s * 0.03, -2.38, 0.0), (0.155, 0.3, 0.16)), 0.06)
        ca = smin(cap(kn, an, 0.105, 0.075), ell((kn[0] + s * 0.01, -3.27, -0.035), (0.108, 0.22, 0.118)), 0.05)
        add("suit", th, 0.04)
        add("suit", ca, 0.04)
        front = np.maximum(-(P.Z + 0.05), -s * (P.X - hip[0]) - 0.09)
        add("plate", smax(smax(th - 0.032, band(-2.72, -2.24), 0.02), front, 0.02))
        add("plate", smax(smax(th - 0.03, band(-2.68, -2.3), 0.02), np.maximum(P.Z + 0.07, -FAR), 0.02))
        add("light", np.maximum(th - 0.042, line((hip[0] + s * 0.1, -2.33), (kn[0] + s * 0.05, -2.64), 0.0095)))
        add("trim", smax(smax(ell((kn[0], kn[1], kn[2] + 0.03), (0.105, 0.135, 0.125)), -(P.Z - kn[2] - 0.01), 0.02), -FAR, 0.01))
        add("plate", smax(smax(ell((kn[0], kn[1], kn[2] + 0.045), (0.08, 0.105, 0.13)), -(P.Z - kn[2] - 0.03), 0.015), -FAR, 0.01))
        add("plate", smax(smax(ca - 0.036, band(-3.7, -3.16), 0.025), 0.006 - np.abs(P.Z + 0.055), 0.008))
        add("light", np.maximum(ca - 0.046, line((kn[0], -3.24), (kn[0] + (an[0] - kn[0]) * 0.55, -3.52), 0.0095)))
        add("trim", smax(ca - 0.045, band(-3.78, -3.72), 0.012))
        # Boot.
        turn = (0, s * (0.12 + out * 4), 0)
        f = np.array([np.sin(turn[1]), 0, np.cos(turn[1])])
        c = np.array([an[0], 0, an[2]])
        boot = cap((an[0], -3.74, an[2]), (an[0], -4.02, an[2] + 0.01), 0.1, 0.098)
        toe = c + f * 0.16
        boot = smin(boot, ell((toe[0], -4.1, toe[2]), (0.1, 0.085, 0.175), turn), 0.07)
        add("trim", smax(boot - 0.014, band(-4.185, -4.115), 0.012))
        add("plate", smax(smax(boot, -(P.Y + 4.15), 0.012), 0.006 - np.abs(P.Y + 3.93), 0.008))
        add("plate", smax(boot - 0.02, band(-4.02, -3.95), 0.014))
        add("light", box((c[0] - f[0] * 0.088, -3.95, c[2] - f[2] * 0.088), (0.03, 0.05, 0.02), 0.008, turn))

W = ...
for s in (-1, 1):
    # Steps in the thigh and shin plates.
    for y0, y1 in ((-2.44, -2.5), (-2.5, -2.44), (-3.33, -3.38)):
        groove = np.abs(P.Y - y0 - (y1 - y0) * np.clip(s * P.X / 0.35, 0, 1)) - 0.005
        parts["plate"] = smax(parts["plate"], np.where(s * P.X > 0, -groove, -9).astype(np.float32), 0.006)

W = ...
# What armour hides need not be meshed, and lights sit on top of everything.
cover = np.minimum(parts["plate"], parts["trim"])
parts["suit"] = np.maximum(parts["suit"], -(cover + 0.03))
parts["skin"] = np.maximum(parts["skin"], -(P.Y + 0.86))
for k in ("suit", "plate", "trim", "light"):
    parts[k] = parts[k].astype(np.float32)
parts["hair"] = np.maximum(parts["hair"], -(parts["skin"] + 0.05))

ids = {k: i for i, k in enumerate(parts)} | {"screen": 10}
write(OUT, parts, ids, ("suit", "plate", "trim", "skin", "hair"))

# ── Hair: curved, tapering ribbons that lift, fall and flick out ──
rng = np.random.default_rng(11)
C, R = np.array([-0.022, -0.245, -0.05]), np.array([0.222, 0.182, 0.216])
V, N, E, T = [], [], [], []
SEG, RIM = 9, 6
count = 0
while count < 330:
    u = rng.normal(size=3)
    u /= np.linalg.norm(u)
    low = u[1] < -0.25
    if u[1] < -0.8 or (u[2] > 0.25 and u[1] < 0.12) or (low and u[2] > -0.1):
        continue
    if low and rng.random() < 0.35:
        continue
    count += 1
    top = np.clip(u[1], 0, 1)
    # Swept away from a parting on his left, back at the back.
    f = np.array([(u[0] - 0.22) * 1.5 - 0.25 * (u[2] > 0.3), -0.55 - 0.3 * low, 0.55 if u[2] > 0.1 else -0.5])
    f += rng.normal(size=3) * 0.28
    f -= u * (f @ u)
    f /= np.linalg.norm(f)
    axis = np.cross(f, u)
    length = (0.19 + 0.13 * top + rng.uniform(0, 0.07)) * (0.6 if low else 1)
    wide = rng.uniform(0.026, 0.042)
    flick = rng.random() < 0.22
    curl, phase = rng.uniform(0.75, 1.25), rng.uniform(-0.5, 0.5)
    p = C + u * R * (0.94 + 0.1 * rng.random())
    base = sum(len(v) for v in V)
    rings = []
    for k in range(SEG):
        a = k / (SEG - 1)
        # Angle off the scalp: up at the root, over, then a flick at the tip.
        lift = (0.95 - a * 2.6) * curl if a < 0.55 else (-0.48 + (a - 0.55) * (3.6 if flick else 0.9)) * curl
        sway = 0.85 * np.sin(a * 7.5 + phase * 6)
        d = f * np.cos(lift) + u * np.sin(lift) + axis * sway
        d /= np.linalg.norm(d)
        if k:
            p = p + d * length / (SEG - 1)
        q = (p - C) / R
        m = np.linalg.norm(q)
        if m < 1.02:
            p = C + q / m * 1.02 * R
        most = 1.3 + 0.32 * top
        if m > most:
            p = C + q / m * most * R
        # The fringe stops above the glasses.
        if p[2] > 0.1 and p[1] < -0.262:
            p[1] = -0.262 - (-0.262 - p[1]) * 0.2
        rings.append((p.copy(), d))
    for k, (p, d) in enumerate(rings):
        a = k / (SEG - 1)
        o = (p - C) / R**2
        o /= np.linalg.norm(o)
        o -= d * (o @ d)
        o /= max(np.linalg.norm(o), 1e-6)
        x = np.cross(d, o)
        w = wide * (0.55 + 0.45 * np.sin(min(1, a * 2.2) * np.pi / 2)) * (1 - a**7) * (1 - 0.35 * a) + 0.0015
        ang = np.arange(RIM) * 2 * np.pi / RIM
        V.append(p + np.outer(np.cos(ang), x) * w + np.outer(np.sin(ang), o) * w * 0.5)
        n = np.outer(np.cos(ang), x) * 0.5 + np.outer(np.sin(ang), o)
        N.append(n / np.linalg.norm(n, axis=1, keepdims=True))
        deep = np.clip((np.linalg.norm((p - C) / R) - 1) * 3.2, 0, 1)
        E.append(np.stack([0.4 + 0.6 * deep + 0.12 * np.sin(ang), np.cos(ang), np.full(RIM, 0.55 + 0.45 * top)]))
        if k:
            for i in range(RIM):
                j = (i + 1) % RIM
                q0, q1, q2, q3 = base + (k - 1) * RIM + i, base + (k - 1) * RIM + j, base + k * RIM + j, base + k * RIM + i
                T += [(q0, q2, q1), (q0, q3, q2)]
V, N, E, T = np.concatenate(V), np.concatenate(N), np.clip(np.concatenate(E, 1), -1, 1), np.array(T)
face = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
flip = (face * N[T[:, 0]]).sum(1) < 0
T[flip] = T[flip][:, ::-1]
save(f"{OUT}/{ids['hair']}-locks.raw", V, N, E, T)
