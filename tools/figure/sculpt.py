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

OUT = sys.argv[1]
H = float(sys.argv[2]) if len(sys.argv) > 2 else 0.011
LO, HI = np.array([-0.86, -4.3, -0.5]), np.array([0.86, 0.06, 0.52])
ax = [np.arange(LO[i], HI[i] + H, H, dtype=np.float32) for i in range(3)]
X, Y, Z = np.meshgrid(*ax, indexing="ij", sparse=True)
SHAPE = tuple(len(a) for a in ax)
FAR = np.float32(9)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def rot(x, y, z, r):
    """Turn points by -r, so the shape itself turns by r (x, then y, then z)."""
    for axis, t in ((2, r[2]), (1, r[1]), (0, r[0])):
        if not t:
            continue
        c, s = np.cos(-t), np.sin(-t)
        if axis == 2:
            x, y = c * x - s * y, s * x + c * y
        elif axis == 1:
            x, z = c * x + s * z, -s * x + c * z
        else:
            y, z = c * y - s * z, s * y + c * z
    return x, y, z


def ell(c, r, t=(0, 0, 0)):
    x, y, z = rot(X - c[0], Y - c[1], Z - c[2], t)
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
    return (k0 * (k0 - 1) / np.maximum(k1, 1e-6)).astype(np.float32)


def box(c, b, r, t=(0, 0, 0)):
    q = [np.abs(v) - h + r for v, h in zip(rot(X - c[0], Y - c[1], Z - c[2], t), b)]
    out = np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q))
    return (out + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r).astype(np.float32)


def cap(a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    h = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1)
    return (np.sqrt((X - a[0] - d[0] * h) ** 2 + (Y - a[1] - d[1] * h) ** 2 + (Z - a[2] - d[2] * h) ** 2) - (ra + (rb - ra) * h)).astype(np.float32)


def ring(c, R, r, squash=1.0, t=(0, 0, 0), tall=1.0):
    x, y, z = rot(X - c[0], Y - c[1], Z - c[2], t)
    q = np.sqrt(x**2 + (z / squash) ** 2) - R
    return ((np.sqrt(q**2 + (y / tall) ** 2) - r) * 0.9).astype(np.float32)


def flat(pts, r=0.012, side=1):
    """A polygon seen from the front (side 1) or the back (-1), run through the body."""
    d, n = -FAR, len(pts)
    area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
        nx, ny = y1 - y0, x0 - x1
        if area < 0:
            nx, ny = -nx, -ny
        m = np.hypot(nx, ny)
        d = smax(d, ((X - x0) * nx + (Y - y0) * ny) / m, r)
    return np.maximum(d, -side * Z + 0.01)


def line(a, b, w, side=1):
    d = (b[0] - a[0], b[1] - a[1])
    h = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1)
    return np.maximum(np.sqrt((X - a[0] - d[0] * h) ** 2 + (Y - a[1] - d[1] * h) ** 2) - w, -side * Z + 0.01)


def band(y0, y1):
    return np.maximum(Y - y1, y0 - Y)


parts = {k: np.full(SHAPE, FAR, np.float32) for k in ("suit", "plate", "trim", "light", "skin", "hair", "visor", "seam")}


def add(k, d, s=0.0):
    parts[k] = smin(parts[k], d, s) if s else np.minimum(parts[k], d)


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
rib = torso + 0.006 * np.cos(Y * 2 * np.pi / 0.062)
add("suit", np.maximum(rib - 0.006, band(-1.95, -1.4)))

# ── Head, aligned to the picture ─────────────────────────────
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
add("skin", neck, 0.03)
for s, x, y in ((-1, -0.195, -0.455), (1, 0.2, -0.4)):
    add("skin", ell((x, y, -0.005), (0.022, 0.062, 0.04), (0, s * 0.35, -s * 0.15)), 0.015)

# Curls: short bent strands rooted over the scalp, longest on top.
rng = np.random.default_rng(7)
hair = smin(ell((-0.025, -0.235, -0.05), (0.25, 0.185, 0.24)), ell((-0.01, -0.38, -0.1), (0.216, 0.2, 0.175)), 0.06)
clear = ell((0.0, -0.41, 0.25), (0.172, 0.2, 0.25))  # the face stays open
hair = smax(hair, -clear, 0.02)
n = 0
while n < 190:
    u = rng.normal(size=3)
    u /= np.linalg.norm(u)
    if u[1] < -0.45:
        continue
    root = np.array([-0.025, -0.25, -0.05]) + u * np.array([0.25, 0.185, 0.24])
    if root[2] > 0.05 and root[1] < -0.22:
        continue
    if root[1] < -0.5:
        continue
    side = np.cross(u, [0.2, 1, 0.1])
    side /= np.linalg.norm(side)
    up = max(0.0, u[1])
    length = 0.085 + 0.06 * up + rng.uniform(0, 0.05)
    a = root - u * 0.012
    b = a + side * length * rng.choice([-1, 1]) * 0.8 + u * (0.03 + 0.03 * up)
    c = b + (b - a) * 0.25 - u * 0.012 - np.array([0, 0.045, 0])
    e = c - (b - a) * 0.3 - np.array([0, 0.03, 0]) + u * 0.012
    r = rng.uniform(0.026, 0.038)
    lo, hi = np.min([a, b, c, e], 0) - 0.1, np.max([a, b, c, e], 0) + 0.1
    sl = tuple(slice(max(0, int((lo[i] - LO[i]) / H)), min(SHAPE[i], int((hi[i] - LO[i]) / H) + 1)) for i in range(3))
    keep = X, Y, Z
    X, Y, Z = X[sl[0]], Y[:, sl[1]], Z[:, :, sl[2]]
    d = smin(smin(cap(a, b, r, r * 0.9), cap(b, c, r * 0.9, r * 0.6), 0.012), cap(c, e, r * 0.6, r * 0.15), 0.01)
    X, Y, Z = keep
    hair[sl] = smin(hair[sl], d, 0.01)
    n += 1
add("hair", hair)

# ── Visor, as in the masked picture ──────────────────────────
egg = smin(ell((0.0, -0.39, 0.02), (0.214, 0.245, 0.285)), ell((0.004, -0.6, 0.14), (0.092, 0.135, 0.145)), 0.13)
shell = smax(egg, -(Z - 0.045 + 0.25 * (Y + 0.4)), 0.02)
shell = smax(shell, -(egg + 0.022), 0.006)
add("visor", shell)
add("seam", np.maximum(np.maximum(egg - 0.006, np.abs(X - 0.004 - 0.15 * np.clip(Y + 0.36, 0, 1)) - 0.0085), np.maximum(band(-0.56, -0.2), -(Z - 0.08))))
for s in (-1, 1):
    add("seam", np.maximum(egg - 0.007, np.maximum(line((s * 0.15, -0.5), (s * 0.085, -0.63), 0.01), -(Z - 0.06))))
    add("visor", box((s * 0.212, -0.42, 0.0), (0.022, 0.062, 0.062), 0.02))
    add("seam", np.maximum(ring((s * 0.235, -0.42, 0.0), 0.036, 0.007, 1, (0, 0, np.pi / 2)), -FAR))

# ── Collar ───────────────────────────────────────────────────
tilt = (0.3, 0, 0)
col = (0.03, -0.755, 0.01)
outer = smax(ring(col, 0.205, 0.072, 1.0, tilt, 1.05), -ring(col, 0.14, 0.056, 1.0, tilt, 1.9), 0.015)
gap = np.abs(np.mod(np.arctan2(X - 0.03, Z) + np.pi / 7, 2 * np.pi / 7) - np.pi / 7) * 0.25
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

# ── Belt and hips ────────────────────────────────────────────
add("trim", smax(torso - 0.03, band(-1.9, -1.815), 0.015))
add("plate", box((0.012, -1.86, 0.215), (0.062, 0.05, 0.03), 0.014))
add("light", box((0.012, -1.86, 0.245), (0.032, 0.012, 0.006), 0.004))
for s in (-1, 1):
    add("plate", box((0.01 + s * 0.3, -1.95, 0.0), (0.04, 0.09, 0.09), 0.022, (0, 0, s * 0.12)))
plate(torso, flat([(-0.085, -1.93), (0.105, -1.93), (0.07, -2.14), (0.01, -2.2), (-0.05, -2.14)]), 0.034)

# ── Arms ─────────────────────────────────────────────────────
for s in (-1, 1):
    sh = (0.01 + s * 0.455, -1.0, -0.01)
    el = (0.01 + s * 0.535, -1.63, -0.05)
    wr = (0.01 + s * 0.57, -2.13, 0.06)
    up = smin(cap(sh, el, 0.125, 0.085), ell((sh[0] + s * 0.035, -1.28, 0.0), (0.1, 0.17, 0.11)), 0.06)
    lo = smin(cap(el, wr, 0.09, 0.064), ell((el[0] + s * 0.01, -1.76, -0.02), (0.095, 0.15, 0.1)), 0.05)
    add("suit", up, 0.02)
    add("suit", lo, 0.03)
    # Shoulder: a big shell with a lit disc on its side, as in the picture.
    shell = ell((sh[0] + s * 0.01, -0.985, 0.0), (0.158, 0.165, 0.18), (0, 0, s * 0.3))
    add("plate", smax(smax(shell, -ell((sh[0] - s * 0.02, -1.08, 0), (0.13, 0.15, 0.15)), 0.01), -(Y + 1.13), 0.02))
    add("trim", ell((sh[0] + s * 0.125, -0.975, 0.045), (0.05, 0.078, 0.078), (0, 0, s * 0.1)))
    add("light", np.maximum(ring((sh[0] + s * 0.172, -0.975, 0.055), 0.046, 0.009, 1, (0, 0, np.pi / 2)), -FAR))
    add("plate", box((0.02 + s * 0.3, -0.835, 0.0), (0.07, 0.05, 0.13), 0.03, (0, 0, -s * 0.38)))
    add("light", box((0.02 + s * 0.305, -0.795, 0.03), (0.035, 0.008, 0.05), 0.004, (0, 0, -s * 0.38)))
    upper = np.maximum(band(-1.5, -1.2), -s * (X - sh[0]) - 0.03)
    add("plate", smax(up - 0.028, upper, 0.018))
    add("light", np.maximum(up - 0.036, line((sh[0] + s * 0.02, -1.25), (sh[0] + s * 0.06, -1.43), 0.0085)))
    add("trim", smax(ell((el[0] + s * 0.01, el[1], el[2] - 0.02), (0.088, 0.06, 0.088)), -FAR, 0.01))
    add("plate", smax(smax(lo - 0.036, band(-2.05, -1.72), 0.02), 0.006 - np.abs(Y + 1.86), 0.008))
    add("light", np.maximum(lo - 0.046, line((el[0] + s * 0.03, -1.9), (wr[0] + s * 0.015, -2.03), 0.0085)))
    add("trim", smax(lo - 0.026, band(-2.115, -2.065), 0.01))
    # Hand: palm, four loosely curled fingers, thumb.
    hx = wr[0]
    add("suit", box((hx, -2.225, 0.075), (0.034, 0.075, 0.062), 0.03, (-0.12, 0, 0)), 0.03)
    for i in range(4):
        z = 0.128 - i * 0.036
        L = (0.9, 1.0, 0.95, 0.78)[i]
        k1 = (hx + s * 0.004, -2.285, z)
        k2 = (hx + s * 0.002, -2.285 - 0.066 * L, z + 0.006)
        k3 = (hx - s * 0.022, -2.285 - 0.118 * L, z + 0.01)
        add("suit", np.minimum(cap(k1, k2, 0.0185, 0.0175), cap(k2, k3, 0.0175, 0.0145)), 0.006)
    add("suit", np.minimum(cap((hx - s * 0.015, -2.19, 0.13), (hx - s * 0.03, -2.26, 0.168), 0.022, 0.02), cap((hx - s * 0.03, -2.26, 0.168), (hx - s * 0.036, -2.315, 0.172), 0.02, 0.016)), 0.01)
    add("plate", box((hx + s * 0.03, -2.215, 0.075), (0.016, 0.05, 0.05), 0.012, (-0.12, 0, 0)))

# ── Legs: the weight on one, the other turned out ────────────
for s in (-1, 1):
    out = 0.0 if s < 0 else 0.05
    hip = (0.01 + s * 0.155, -2.08, 0.0)
    kn = (0.01 + s * (0.19 + out), -2.98, 0.045 + out * 0.5)
    an = (0.01 + s * (0.205 + out * 1.7), -3.86, -0.03)
    th = smin(cap(hip, kn, 0.17, 0.108), ell((hip[0] + s * 0.03, -2.38, 0.0), (0.155, 0.3, 0.16)), 0.06)
    ca = smin(cap(kn, an, 0.105, 0.075), ell((kn[0] + s * 0.01, -3.27, -0.035), (0.108, 0.22, 0.118)), 0.05)
    add("suit", th, 0.04)
    add("suit", ca, 0.04)
    front = np.maximum(-(Z + 0.05), -s * (X - hip[0]) - 0.09)
    add("plate", smax(smax(th - 0.032, band(-2.72, -2.24), 0.02), front, 0.02))
    add("plate", smax(smax(th - 0.03, band(-2.68, -2.3), 0.02), np.maximum(Z + 0.07, -FAR), 0.02))
    add("light", np.maximum(th - 0.042, line((hip[0] + s * 0.1, -2.33), (kn[0] + s * 0.05, -2.64), 0.0095)))
    add("trim", smax(smax(ell((kn[0], kn[1], kn[2] + 0.03), (0.105, 0.135, 0.125)), -(Z - kn[2] - 0.01), 0.02), -FAR, 0.01))
    add("plate", smax(smax(ell((kn[0], kn[1], kn[2] + 0.045), (0.08, 0.105, 0.13)), -(Z - kn[2] - 0.03), 0.015), -FAR, 0.01))
    add("plate", smax(smax(ca - 0.036, band(-3.7, -3.16), 0.025), 0.006 - np.abs(Z + 0.055), 0.008))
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
    add("plate", smax(smax(boot, -(Y + 4.15), 0.012), 0.006 - np.abs(Y + 3.93), 0.008))
    add("plate", smax(boot - 0.02, band(-4.02, -3.95), 0.014))
    add("light", box((c[0] - f[0] * 0.088, -3.95, c[2] - f[2] * 0.088), (0.03, 0.05, 0.02), 0.008, turn))

# What armour hides need not be meshed, and lights sit on top of everything.
cover = np.minimum(parts["plate"], parts["trim"])
parts["suit"] = np.maximum(parts["suit"], -(cover + 0.03))
parts["skin"] = np.maximum(parts["skin"], -(Y + 0.86))
for k in ("suit", "plate", "trim", "light"):
    parts[k] = parts[k].astype(np.float32)
parts["hair"] = np.maximum(parts["hair"], -(shell - 0.004))
parts["hair"] = np.maximum(parts["hair"], -(parts["skin"] + 0.05))


def nets(d):
    """Surface nets: one vertex in every cell the surface passes through."""
    inside = d < 0
    c = np.zeros(tuple(n - 1 for n in SHAPE), np.uint8)
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                c += inside[i : SHAPE[0] - 1 + i, j : SHAPE[1] - 1 + j, k : SHAPE[2] - 1 + k]
    cell = (c > 0) & (c < 8)
    idx = np.argwhere(cell)
    ids = np.full(cell.shape, -1, np.int32)
    ids[cell] = np.arange(len(idx))
    corner = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    vals = np.stack([d[idx[:, 0] + i, idx[:, 1] + j, idx[:, 2] + k] for i, j, k in corner], 1)
    pos, cnt = np.zeros((len(idx), 3)), np.zeros(len(idx))
    for p in range(8):
        for q in range(p + 1, 8):
            diff = np.array(corner[q]) - np.array(corner[p])
            if np.abs(diff).sum() != 1:
                continue
            a, b = vals[:, p], vals[:, q]
            hit = (a < 0) != (b < 0)
            t = np.where(hit, a / np.where(hit, a - b, 1), 0)
            pos += np.where(hit[:, None], np.array(corner[p]) + t[:, None] * diff, 0)
            cnt += hit
    pos = (idx + pos / cnt[:, None]) * H + LO
    tris = []
    for axis in range(3):
        u, v = (axis + 1) % 3, (axis + 2) % 3
        a = [slice(1, -1)] * 3
        b = [slice(1, -1)] * 3
        a[axis], b[axis] = slice(0, -1), slice(1, None)
        cross = inside[tuple(a)] != inside[tuple(b)]
        e = np.argwhere(cross) + 1
        e[:, axis] -= 1
        flip = inside[tuple(a)][cross]
        du, dv = np.eye(3, dtype=int)[u], np.eye(3, dtype=int)[v]
        q = [ids[tuple((e - o).T)] for o in (du + dv, dv, 0 * du, du)]
        quad = np.stack(q, 1)
        quad[~flip] = quad[~flip][:, ::-1]
        tris += [quad[:, [0, 1, 2]], quad[:, [0, 2, 3]]]
    return pos, np.concatenate(tris)


def normals(d, pos):
    g = np.zeros_like(pos)
    p = (pos - LO) / H
    i = np.clip(np.floor(p).astype(int), 1, np.array(SHAPE) - 3)
    f = np.clip(p - i, 0, 1)
    for a in range(3):
        o = np.eye(3, dtype=int)[a]
        for c in range(8):
            k = np.array([c >> 2 & 1, c >> 1 & 1, c & 1])
            w = np.prod(np.where(k, f, 1 - f), 1)
            j = i + k
            g[:, a] += w * (d[tuple((j + o).T)] - d[tuple((j - o).T)])
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


whole = np.minimum.reduce([parts[k] for k in ("suit", "plate", "trim", "skin", "hair")])


def sample(d, p):
    q = np.clip((p - LO) / H, 0, np.array(SHAPE) - 1.001)
    i = np.floor(q).astype(int)
    f = q - i
    return sum(d[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * np.abs(1 - a - f[:, 0]) * np.abs(1 - b - f[:, 1]) * np.abs(1 - c - f[:, 2]) for a in (0, 1) for b in (0, 1) for c in (0, 1))


def occlusion(pos, nor):
    """How open the surface is to the room: 1 in the open, 0 in a crease."""
    o = np.zeros(len(pos))
    for t, w in ((0.03, 9), (0.07, 4.5), (0.14, 2.2), (0.24, 1.1)):
        o += np.clip(t - sample(whole, pos + nor * t), 0, t) * w
    return np.clip(1 - o * 1.25, 0, 1)


for i, (name, d) in enumerate(parts.items()):
    pos, tri = nets(d)
    nor = normals(d, pos)
    with open(f"{OUT}/{i}-{name}.raw", "wb") as fh:
        np.array([len(pos), len(tri)], np.uint32).tofile(fh)
        pos.astype(np.float32).tofile(fh)
        nor.astype(np.float32).tofile(fh)
        occlusion(pos, nor).astype(np.float32).tofile(fh)
        tri.astype(np.uint32).tofile(fh)
    print(name, len(pos), len(tri))
