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


parts = {k: np.full(P.SHAPE, FAR, np.float32) for k in ("suit", "plate", "trim", "light", "skin", "hair", "visor", "seam", "screen", "cloth")}


W = ...


def add(k, d, s=0.0):
    """Merge a shape into a part, inside the window being worked on."""
    parts[k][W] = smin(parts[k][W], d, s) if s else np.minimum(parts[k][W], d)


def plate(body, region, up=0.03, k=0.018, to="plate"):
    add(to, smax(body - up, region, k))


def mirror(pts, s, cx=0.02):
    return [(cx + s * x, y) for x, y in pts]


def cham(a, b, c):
    """Both shapes at once, with a flat bevel of width c where they meet."""
    return np.maximum(np.maximum(a, b), (a + b + c) * 0.7071)


def armour(body, region, up=0.034, c=0.016, step=0.026, to="plate"):
    """A bevelled plate over the body, with a smaller one raised on top of it."""
    add(to, cham(body - up, region, c))
    if step:
        add(to, cham(body - up - 0.013, region + step, 0.01))


# ── Body under the armour ────────────────────────────────────
torso = smin(ell((0.02, -1.11, -0.01), (0.39, 0.34, 0.235)), ell((0.015, -1.62, -0.01), (0.238, 0.42, 0.17)), 0.12)
torso = smin(torso, ell((0.01, -2.02, -0.01), (0.272, 0.2, 0.19)), 0.1)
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

# ── Scarf: two loose turns of cloth, twisted into folds ───────
W = ...


def wrap(c, R, r, tilt, n, m, fold, phase, tall=1.0):
    """A ring whose skin is ridged along lines that wind round it."""
    x, y, z = rot(P.X - c[0], P.Y - c[1], P.Z - c[2], tilt)
    q = np.sqrt(x**2 + (z * 1.08) ** 2) - R
    a = n * np.arctan2(y / tall, q) + m * np.arctan2(x, z) + phase
    ridge = np.abs(np.sin(a / 2)) ** 0.7 * 2 - 1.2 + 0.35 * np.sin(2.0 * a + 3 * np.arctan2(x, z))
    return ((np.sqrt(q**2 + (y / tall) ** 2) - r - fold * ridge) * 0.72).astype(np.float32)


with P.window((-0.5, -1.2, -0.5), (0.54, -0.55, 0.55)) as W:
    add("cloth", wrap((0.03, -0.765, 0.0), 0.185, 0.072, (0.2, 0, -0.1), 4, 2, 0.017, 0.4, 1.15))
    add("cloth", wrap((0.02, -0.865, 0.035), 0.245, 0.074, (0.42, 0, 0.12), 5, -2, 0.019, 1.9, 1.05), 0.012)
    # The end of it, thrown over his shoulder and down the back.
    for k in range(7):
        a, b = k / 7, (k + 1) / 7
        add("cloth", box((-0.2 - 0.03 * a + 0.012 * np.sin(k * 2.1), -0.92 - 0.27 * a, -0.27 - 0.02 * a), (0.075, 0.035, 0.022 + 0.01 * np.sin(k * 1.7) ** 2), 0.014, (0.12, 0, 0.05)), 0.03)
W = ...
add("trim", smax(cap((0.02, -0.64, -0.03), (0.02, -0.8, -0.03), 0.152, 0.17), band(-0.8, -0.655), 0.01))
for s in (-1, 1):
    add("light", np.maximum(cap((0.02, -0.64, -0.03), (0.02, -0.8, -0.03), 0.158, 0.176), line((0.02 + s * 0.07, -0.69), (0.02 + s * 0.12, -0.675), 0.009)))

# ── Chest and back ───────────────────────────────────────────
for s in (-1, 1):
    m = lambda *pts: flat(mirror(pts, s), 0.005)
    b = lambda *pts: flat(mirror(pts, s), 0.005, -1)
    # Breastplates, cut at their corners, over a second layer that shows below.
    armour(torso, m((0.1, -1.0), (0.17, -0.935), (0.3, -0.935), (0.318, -1.06), (0.308, -1.225), (0.235, -1.3), (0.15, -1.265), (0.1, -1.17)), 0.05, 0.02, 0.03)
    armour(torso, m((0.07, -1.2), (0.16, -1.29), (0.25, -1.325), (0.315, -1.27), (0.305, -1.35), (0.22, -1.415), (0.07, -1.4)), 0.03, 0.014, 0)
    add("light", np.maximum(torso - 0.068, line((0.02 + s * 0.262, -1.235), (0.02 + s * 0.292, -1.13), 0.0105)))
    add("light", np.maximum(torso - 0.058, line((0.02 + s * 0.125, -1.165), (0.02 + s * 0.165, -1.243), 0.0105)))
    # A narrow vent high on each side.
    vent = line((0.02 + s * 0.2, -0.985), (0.02 + s * 0.31, -0.995), 0.01)
    parts["plate"] = np.maximum(parts["plate"], -np.maximum(vent, 0.046 - torso))
    # Stomach: three rows closing in on the waist, and a guard at the side.
    armour(torso, m((0.012, -1.43), (0.15, -1.44), (0.165, -1.5), (0.14, -1.545), (0.012, -1.545)), 0.026, 0.012, 0.018)
    armour(torso, m((0.012, -1.565), (0.135, -1.565), (0.148, -1.62), (0.125, -1.67), (0.012, -1.67)), 0.024, 0.012, 0.018)
    armour(torso, m((0.012, -1.69), (0.12, -1.69), (0.125, -1.75), (0.09, -1.8), (0.012, -1.8)), 0.022, 0.012, 0.018)
    armour(torso, m((0.19, -1.45), (0.33, -1.39), (0.32, -1.55), (0.25, -1.77), (0.18, -1.78), (0.165, -1.7), (0.185, -1.56)), 0.026, 0.014, 0.022)
    add("light", np.maximum(torso - 0.041, line((0.02 + s * 0.222, -1.6), (0.02 + s * 0.205, -1.7), 0.0105)))
    armour(torso, b((0.05, -0.95), (0.35, -0.93), (0.37, -1.12), (0.25, -1.34), (0.05, -1.4)), 0.042, 0.018, 0.03)
    armour(torso, b((0.05, -1.43), (0.24, -1.4), (0.2, -1.75), (0.05, -1.78)), 0.026, 0.014, 0.025)
    # Webbing from the scarf to the breastplate, with a buckle.
    strap = np.maximum(np.abs(P.X - 0.02 - s * (0.235 + 0.1 * (P.Y + 0.95))) - 0.03, band(-0.99, -0.72))
    add("trim", cham(torso - 0.056, strap, 0.008))
    add("plate", box((0.02 + s * 0.232, -0.985, 0.262), (0.042, 0.032, 0.02), 0.006, (0.28, s * 0.3, 0)))
    add("trim", box((0.02 + s * 0.232, -0.985, 0.272), (0.022, 0.013, 0.02), 0.004, (0.28, s * 0.3, 0)))
# The breastbone: a tall hexagon with the one bright bar in it.
core = flat([(-0.02, -0.985), (0.06, -0.985), (0.09, -1.04), (0.09, -1.17), (0.06, -1.24), (-0.02, -1.24), (-0.05, -1.17), (-0.05, -1.04)], 0.004)
add("trim", cham(torso - 0.056, core, 0.018))
add("plate", cham(torso - 0.064, core + 0.024, 0.008))
add("light", np.maximum(torso - 0.071, flat([(0.005, -1.05), (0.035, -1.05), (0.035, -1.165), (0.005, -1.165)], 0.004)))
armour(torso, flat([(-0.035, -1.255), (0.075, -1.255), (0.06, -1.36), (0.02, -1.41), (-0.02, -1.36)], 0.004), 0.05, 0.014, 0.02, "trim")
# Spine.
for i in range(7):
    add("trim", box((0.02, -1.02 - i * 0.115, -0.24 + 0.05 * min(1, i / 4)), (0.034, 0.045, 0.035), 0.01))

# ── Belt and hips ────────────────────────────────────────────
add("trim", cham(torso - 0.034, band(-1.905, -1.825), 0.012))
add("plate", box((0.012, -1.865, 0.2), (0.07, 0.052, 0.03), 0.008))
add("plate", box((0.012, -1.865, 0.215), (0.045, 0.032, 0.03), 0.006))
add("light", box((0.012, -1.865, 0.244), (0.026, 0.007, 0.006), 0.003))
for s in (-1, 1):
    for x, z, t in ((0.165, 0.165, 0.5), (0.262, 0.075, 1.15)):
        add("plate", box((0.01 + s * x, -1.88, z), (0.04, 0.052, 0.034), 0.01, (0, s * t, 0)))
        add("trim", box((0.01 + s * x, -1.848, z), (0.043, 0.016, 0.038), 0.008, (0, s * t, 0)))
armour(torso, flat([(-0.075, -1.925), (0.095, -1.925), (0.085, -2.08), (0.01, -2.2), (-0.065, -2.08)], 0.004), 0.032, 0.016, 0.022)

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
        # Shoulder: a faceted shell in two layers, a light along its outer edge.
        shell = ell((sh[0] + s * 0.012, -1.0, 0.0), (0.172, 0.18, 0.185), (0, 0, s * 0.25))
        lean = (P.Y + 1.1) * -0.9 + s * (P.X - sh[0]) * -0.42
        inner = -s * (P.X - sh[0]) - 0.1
        hollow = -ell((sh[0], -1.05, 0), (0.135, 0.17, 0.15))
        add("plate", smax(cham(cham(shell, lean, 0.016), inner, 0.014), hollow, 0.01))
        add("plate", cham(cham(shell - 0.014, lean + 0.055, 0.012), inner + 0.05, 0.012))
        add("plate", smax(cham(cham(shell + 0.012, lean - 0.085, 0.014), inner + 0.06, 0.012), hollow, 0.01))
        for a, b, o in (((0.02, -0.87), (0.118, -0.935), 0.02), ((0.118, -0.935), (0.148, -1.03), 0.02), ((0.05, -1.19), (0.125, -1.155), 0.006)):
            add("light", np.maximum(shell - o, line((sh[0] + s * a[0], a[1]), (sh[0] + s * b[0], b[1]), 0.0105)))
        add("plate", box((0.02 + s * 0.33, -0.86, 0.02), (0.062, 0.03, 0.12), 0.01, (0, 0, -s * 0.42)))
        add("light", box((0.02 + s * 0.338, -0.826, 0.06), (0.026, 0.006, 0.02), 0.003, (0, 0, -s * 0.42)))
        out_ = -s * (P.X - sh[0]) - 0.02
        armour(up, np.maximum(band(-1.5, -1.255), out_), 0.026, 0.016, 0.03)
        add("trim", cham(up - 0.014, band(-1.43, -1.395), 0.006))
        add("light", np.maximum(up - 0.041, line((sh[0] + s * 0.075, -1.3), (sh[0] + s * 0.085, -1.44), 0.0105)))
        room = P.X, P.Y, P.Z
        if s > 0:
            x, y, z = rot(P.X - el[0], P.Y - el[1], P.Z - el[2], (-1.22, -0.5, 0))
            x, y, z = rot(x, y, z, (0, np.pi / 2, 0))
            P.use((x + el[0], y + el[1], z + el[2]))
            lo = smin(cap(el, wr, 0.09, 0.064), ell((el[0] + s * 0.01, -1.76, -0.02), (0.095, 0.15, 0.1)), 0.05)
        add("suit", lo, 0.03)
        # Cloth bunches at the elbow under a small guard.
        add("suit", np.maximum(lo - 0.008 - 0.007 * np.cos(P.Y * 150), band(-1.72, -1.56)))
        add("trim", cham(ell((el[0] + s * 0.01, el[1], el[2] - 0.03), (0.092, 0.085, 0.088)), P.Z - el[2] + 0.005, 0.02))
        # The gauntlet flares towards the elbow.
        flare = lo - 0.03 - 0.035 * np.clip((P.Y + 2.05) / 0.3, 0, 1) ** 2
        add("plate", cham(flare, band(-2.06, -1.735), 0.02))
        guard = flat([(el[0] - 0.055, -1.775), (el[0] + 0.07, -1.775), (wr[0] + 0.045, -2.0), (wr[0] - 0.02, -2.03)], 0.005)
        add("plate", cham(flare - 0.014, guard, 0.01))
        add("light", np.maximum(flare - 0.02, line((el[0] + s * 0.01, -1.83), (wr[0], -1.96), 0.0105)))
        add("trim", cham(lo - 0.026, band(-2.125, -2.075), 0.008))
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
        h = lambda *pts: flat([(hip[0] + s * x + (kn[0] - hip[0]) * np.clip((-2.1 - y) / 0.9, 0, 1), y) for x, y in pts], 0.005)
        # Cloth gathers above and below the knee.
        add("suit", np.maximum(smin(th, ca, 0.04) - 0.006 - 0.008 * np.cos(P.Y * 110 + P.X * 14), np.maximum(band(-3.16, -2.78), -FAR)), 0.01)
        # Hip guard, thigh guard and the strap that holds it.
        armour(smin(torso[W], th, 0.05), h((-0.03, -1.935), (0.15, -1.93), (0.19, -2.1), (0.1, -2.24), (0.0, -2.12)), 0.045, 0.016, 0.026)
        armour(th, h((-0.1, -2.3), (0.02, -2.265), (0.15, -2.2), (0.19, -2.42), (0.12, -2.72), (0.02, -2.79), (-0.08, -2.66)), 0.032, 0.018, 0.03)
        armour(th, np.maximum(band(-2.64, -2.26), -s * (P.X - hip[0]) + 0.085 - 0.12 * np.clip((-2.2 - P.Y), 0, 1)), 0.036, 0.018, 0.03)
        add("trim", cham(th - 0.02, np.maximum(band(-2.58, -2.535), -s * (P.X - hip[0]) - 0.06), 0.006))
        add("light", np.maximum(th - 0.064, line((hip[0] + s * 0.105, -2.32), (kn[0] + s * 0.055, -2.63), 0.0105)))
        # Knee: a wedge with a brow, not a ball.
        cap_ = ell((kn[0], kn[1], kn[2] + 0.02), (0.125, 0.19, 0.135))
        k_ = lambda *pts: flat([(kn[0] + x, kn[1] + y) for x, y in pts], 0.004)
        add("plate", cham(cap_, k_((-0.085, 0.1), (0.085, 0.1), (0.105, 0.0), (0.045, -0.15), (-0.045, -0.15), (-0.105, 0.0)), 0.022))
        add("plate", cham(cap_ - 0.016, k_((-0.05, 0.06), (0.05, 0.06), (0.066, 0.0), (0.025, -0.1), (-0.025, -0.1), (-0.066, 0.0)), 0.014))
        add("light", np.maximum(cap_ - 0.021, np.minimum(line((kn[0] - 0.034, kn[1] + 0.008), (kn[0], kn[1] - 0.022), 0.0105), line((kn[0] + 0.034, kn[1] + 0.008), (kn[0], kn[1] - 0.022), 0.0105))))
        # Greave: a keel down the front and a plate behind.
        cx = kn[0] + (an[0] - kn[0]) * np.clip((kn[1] - P.Y) / 0.88, 0, 1)
        keel = ca - 0.03 - 0.045 * np.clip(1 - np.abs(P.X - cx) / 0.085, 0, 1) * (P.Z > -0.03)
        f = lambda *pts: flat([(kn[0] + x + (an[0] - kn[0]) * np.clip((kn[1] - y) / 0.88, 0, 1), y) for x, y in pts], 0.005)
        add("plate", cham(keel, f((-0.075, -3.14), (0.075, -3.14), (0.135, -3.24), (0.13, -3.5), (0.095, -3.77), (-0.095, -3.77), (-0.13, -3.5), (-0.135, -3.24)), 0.018))
        add("plate", cham(keel - 0.012, f((-0.04, -3.2), (0.04, -3.2), (0.07, -3.3), (0.045, -3.62), (0.0, -3.7), (-0.045, -3.62), (-0.07, -3.3)), 0.012))
        add("plate", cham(ca - 0.03, np.maximum(band(-3.62, -3.17), P.Z + 0.075), 0.018))
        add("light", np.maximum(keel - 0.009, line((kn[0] + s * 0.098, -3.28), (kn[0] + (an[0] - kn[0]) * 0.55 + s * 0.09, -3.52), 0.0105)))
        add("trim", cham(ca - 0.04, band(-3.8, -3.745), 0.01))
        # Boot.
        turn = (0, s * (0.12 + out * 4), 0)
        f = f_ = np.array([np.sin(turn[1]), 0, np.cos(turn[1])])
        c = np.array([an[0], 0, an[2]])
        boot = cap((an[0], -3.74, an[2]), (an[0], -4.02, an[2] + 0.01), 0.1, 0.098)
        toe = c + f * 0.16
        boot = smin(boot, ell((toe[0], -4.115, toe[2]), (0.092, 0.068, 0.185), turn), 0.06)
        add("trim", smax(boot - 0.014, band(-4.185, -4.115), 0.012))
        add("suit", smax(boot - 0.002, -(P.Y + 4.15), 0.012))
        add("plate", cham(boot - 0.016, np.maximum(band(-4.14, -3.8), (c[0] * f_[0] + c[2] * f_[2]) + 0.1 - (P.X * f_[0] + P.Z * f_[2]) + 0.35 * (-4.0 - P.Y)), 0.014))
        add("plate", cham(boot - 0.014, np.maximum(band(-4.14, -3.9), (P.X * f_[0] + P.Z * f_[2]) - (c[0] * f_[0] + c[2] * f_[2]) + 0.02), 0.012))
        add("trim", cham(boot - 0.022, band(-3.99, -3.945), 0.008))
        add("light", box((c[0] - f[0] * 0.088, -3.95, c[2] - f[2] * 0.088), (0.03, 0.05, 0.02), 0.008, turn))

W = ...
# What armour hides need not be meshed, and lights sit on top of everything.
cover = np.minimum(parts["plate"], parts["trim"])
parts["suit"] = np.maximum(parts["suit"], -(cover + 0.03))
parts["skin"] = np.maximum(parts["skin"], -(P.Y + 0.8))
for k in ("suit", "plate", "trim", "light", "cloth"):
    parts[k] = parts[k].astype(np.float32)
parts["hair"] = np.maximum(parts["hair"], -(parts["skin"] + 0.05))

ids = {k: i for i, k in enumerate(parts)} | {"screen": 10}
write(OUT, parts, ids, ("suit", "plate", "trim", "skin", "hair", "cloth"))

# ── Hair: curved, tapering ribbons that lift, fall and flick out ──
rng = np.random.default_rng(11)
C, R = np.array([-0.022, -0.245, -0.05]), np.array([0.222, 0.182, 0.216])
V, N, E, T = [], [], [], []
SEG, RIM = 9, 6
count = 0
while count < 380:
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
    length = (0.17 + 0.2 * top + rng.uniform(0, 0.08)) * (0.6 if low else 1)
    wide = rng.uniform(0.025, 0.041)
    flick = rng.random() < 0.26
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
        most = 1.17 + 0.42 * top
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
