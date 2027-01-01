"""
Small distance-field toolkit: shapes are functions of the grid in P, and
`write` turns a set of them into one raw mesh per material for pack.mjs.
"""
from contextlib import contextmanager

import numpy as np
from scipy.ndimage import gaussian_filter


class P:
    """The grid every shape is measured on. `use` swaps in turned coordinates."""

    X = Y = Z = LO = SHAPE = H = None

    @classmethod
    def grid(cls, lo, hi, h):
        ax = [np.arange(lo[i], hi[i] + h, h, dtype=np.float32) for i in range(3)]
        cls.X, cls.Y, cls.Z = np.meshgrid(*ax, indexing="ij", sparse=True)
        cls.SHAPE, cls.LO, cls.H = tuple(len(a) for a in ax), np.array(lo, float), h

    @classmethod
    @contextmanager
    def window(cls, lo, hi):
        """Work on a small box of the grid; gives the slice that it is."""
        room = cls.X, cls.Y, cls.Z
        sl = tuple(slice(max(0, int((a - o) / cls.H)), min(n, int((b - o) / cls.H) + 2)) for a, b, o, n in zip(lo, hi, cls.LO, cls.SHAPE))
        cls.X, cls.Y, cls.Z = cls.X[sl[0]], cls.Y[:, sl[1]], cls.Z[:, :, sl[2]]
        try:
            yield sl
        finally:
            cls.X, cls.Y, cls.Z = room

    @classmethod
    def use(cls, xyz):
        cls.X, cls.Y, cls.Z = xyz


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
        c, s = float(np.cos(-t)), float(np.sin(-t))
        if axis == 2:
            x, y = c * x - s * y, s * x + c * y
        elif axis == 1:
            x, z = c * x + s * z, -s * x + c * z
        else:
            y, z = c * y - s * z, s * y + c * z
    return x, y, z


def ell(c, r, t=(0, 0, 0)):
    x, y, z = rot(P.X - c[0], P.Y - c[1], P.Z - c[2], t)
    k0 = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2)
    k1 = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
    return (k0 * (k0 - 1) / np.maximum(k1, 1e-6)).astype(np.float32)


def box(c, b, r, t=(0, 0, 0)):
    q = [np.abs(v) - h + r for v, h in zip(rot(P.X - c[0], P.Y - c[1], P.Z - c[2], t), b)]
    out = np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q))
    return (out + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r).astype(np.float32)


def cap(a, b, ra, rb):
    a, b = [float(v) for v in a], [float(v) for v in b]
    d = [v - u for u, v in zip(a, b)]
    h = np.clip(((P.X - a[0]) * d[0] + (P.Y - a[1]) * d[1] + (P.Z - a[2]) * d[2]) / sum(v * v for v in d), 0, 1)
    return (np.sqrt((P.X - a[0] - d[0] * h) ** 2 + (P.Y - a[1] - d[1] * h) ** 2 + (P.Z - a[2] - d[2] * h) ** 2) - (ra + (rb - ra) * h)).astype(np.float32)


def ring(c, R, r, squash=1.0, t=(0, 0, 0), tall=1.0):
    x, y, z = rot(P.X - c[0], P.Y - c[1], P.Z - c[2], t)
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
        d = smax(d, ((P.X - x0) * nx + (P.Y - y0) * ny) / m, r)
    return np.maximum(d, -side * P.Z + 0.01)


def line(a, b, w, side=1):
    d = (b[0] - a[0], b[1] - a[1])
    h = np.clip(((P.X - a[0]) * d[0] + (P.Y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1)
    return np.maximum(np.sqrt((P.X - a[0] - d[0] * h) ** 2 + (P.Y - a[1] - d[1] * h) ** 2) - w, -side * P.Z + 0.01)


def band(y0, y1):
    return np.maximum(P.Y - y1, y0 - P.Y)


def nets(d):
    """Surface nets: one vertex in every cell the surface passes through."""
    inside = d < 0
    c = np.zeros(tuple(n - 1 for n in P.SHAPE), np.uint8)
    for i in (0, 1):
        for j in (0, 1):
            for k in (0, 1):
                c += inside[i : P.SHAPE[0] - 1 + i, j : P.SHAPE[1] - 1 + j, k : P.SHAPE[2] - 1 + k]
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
    pos = (idx + pos / cnt[:, None]) * P.H + P.LO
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
    p = (pos - P.LO) / P.H
    i = np.clip(np.floor(p).astype(int), 1, np.array(P.SHAPE) - 3)
    f = np.clip(p - i, 0, 1)
    for a in range(3):
        o = np.eye(3, dtype=int)[a]
        for c in range(8):
            k = np.array([c >> 2 & 1, c >> 1 & 1, c & 1])
            w = np.prod(np.where(k, f, 1 - f), 1)
            j = i + k
            g[:, a] += w * (d[tuple((j + o).T)] - d[tuple((j - o).T)])
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def sample(d, p):
    q = np.clip((p - P.LO) / P.H, 0, np.array(P.SHAPE) - 1.001)
    i = np.floor(q).astype(int)
    f = q - i
    return sum(d[i[:, 0] + a, i[:, 1] + b, i[:, 2] + c] * np.abs(1 - a - f[:, 0]) * np.abs(1 - b - f[:, 1]) * np.abs(1 - c - f[:, 2]) for a in (0, 1) for b in (0, 1) for c in (0, 1))


def look(d, whole, pos, nor, sun):
    """Per point: how open it is, how sharp its edge is, and how lit by the sun."""
    o = np.zeros(len(pos))
    for t, w in ((0.03, 9), (0.07, 4.5), (0.14, 2.2), (0.24, 1.1)):
        o += np.clip(t - sample(whole, pos + nor * t), 0, t) * w
    side = np.cross(nor, [0.31, 0.9, 0.3])
    side /= np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-6)
    up = np.cross(nor, side)
    e = P.H * 2
    bend = sum(sample(d, pos + v * e) for v in (side, -side, up, -up)) / (4 * e)
    sun = np.array(sun) / np.linalg.norm(sun)
    lit, t = np.ones(len(pos)), 0.05
    for _ in range(14):
        lit = np.minimum(lit, 0.5 + 5 * sample(whole, pos + nor * 0.02 + sun * t) / t)
        t *= 1.27
    return np.stack([np.clip(1 - o * 1.25, 0, 1), np.clip(bend * 2, -1, 1), np.clip(lit, 0, 1)])


def save(path, pos, nor, extra, tri):
    with open(path, "wb") as fh:
        np.array([len(pos), len(tri)], np.uint32).tofile(fh)
        for a in (pos, nor, *extra):
            a.astype(np.float32).tofile(fh)
        tri.astype(np.uint32).tofile(fh)


def write(out, parts, ids, solid, sun=(0.45, 0.6, 0.75), smooth=()):
    """`smooth` parts get blurred normals, so paint and glass reflect cleanly."""
    whole = np.minimum.reduce([parts[k] for k in solid])
    for name, d in parts.items():
        pos, tri = nets(d)
        nor = normals(gaussian_filter(d, 1.6) if name in smooth else d, pos)
        save(f"{out}/{ids[name]}-{name}.raw", pos, nor, look(d, whole, pos, nor, sun), tri)
        print(name, len(pos), len(tri))
    return whole
