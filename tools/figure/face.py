"""
His face, measured on his own picture. The generated shape has the right head
but hardly a face: this pushes each point in front or back, never sideways, so
the picture still lands exactly and the nose, sockets and lips it shows are
really there. His glasses become a frame of their own.
Points are on the head's own sheet (paint.py), in its pixels; depths are in mm.
"""
import numpy as np

MM = 1 / 0.66  # sheet pixels in a mm: his eyes are 95 px apart
UNIT = MM / 1162.7  # and a mm on the shape
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
bell = lambda x, w: np.exp(-((x / w) ** 2))

# The thin glasses in the picture, which paint.py takes off.
PAINTED = [
    ([(119, 221), (140, 213), (167, 207), (190, 206), (199, 212), (198, 233), (192, 250), (180, 260), (150, 265), (135, 262), (127, 247), (122, 232)], True),
    ([(223, 212), (227, 202), (253, 194), (280, 188), (298, 188), (303, 193), (304, 210), (301, 232), (290, 242), (260, 249), (243, 246), (233, 233)], True),
    ([(190, 206), (209, 203), (227, 201)], False),
    ([(199, 215), (210, 211), (222, 213)], False),
    ([(119, 221), (109, 224)], False),
    ([(303, 191), (312, 189)], False),
    ([(226, 213), (228, 222), (233, 231)], False),
    ([(198, 218), (197, 228), (193, 238)], False),
]
# The ones he wears: black, square and thick. In mm on his face.
LENS = [(66, -9), (52, -10.5), (30, -11), (11, -9.5), (8, -5), (9.5, 8), (15, 22), (25, 29), (46, 30), (58, 25), (63.5, 10)]


def sheet(x, y):
    px, py = 554.436 * x + 1.415 * y + 421.766, -0.95 * x - 569.947 * y + 613.912
    return 2.0971 * px + 8.24 - 660, 2.1013 * py - 100.7


def shape(gx, gy):
    """Inverse of sheet()."""
    px, py = (np.asarray(gx, float) + 651.76) / 2.0971, (np.asarray(gy, float) + 100.7) / 2.1013
    m = np.linalg.inv([[554.436, 1.415], [-0.95, -569.947]])
    a, b = px - 421.766, py - 613.912
    return m[0, 0] * a + m[0, 1] * b, m[1, 0] * a + m[1, 1] * b


def frame(gx, gy):
    """Across and down his face in mm, from between his eyes. His head tilts."""
    across = gx - np.interp(gy, [150, 219, 262, 300, 355, 380], [208, 215, 221, 223, 228, 230])
    return across / MM, (gy - 219 + 0.147 * across) / MM


def unframe(u, v):
    """Inverse of frame()."""
    across = np.asarray(u, float) * MM
    gy = np.asarray(v, float) * MM + 219 - 0.147 * across
    return across + np.interp(gy, [150, 219, 262, 300, 355, 380], [208, 215, 221, 223, 228, 230]), gy


def beard(u, v):
    """How thick it grows, 0 to 1: full along his jaw and chin, thin up the
    cheeks, and joined to his sideburns."""
    s = abs(u)
    jaw = np.interp(s, [0, 12, 20, 30, 40, 48, 54, 60, 66, 80], [104, 104, 102, 98, 92, 87, 82, 78, 74, 70])
    cheek = np.interp(s, [0, 22, 28, 36, 44, 52, 58, 63, 90], [70, 66, 58, 54, 46, 38, 28, 0, -14])
    full = step(cheek - 3, cheek + 9, v) * step(jaw + 3, jaw - 3, v)
    thick = 0.45 + 0.55 * step(jaw - 34, jaw - 12, v)
    thick = np.where(s < 34, np.maximum(thick, 0.8), thick)
    lip = step(39, 43, v - 0.012 * u * u) * step(50.5, 47, v + 0.006 * u * u) * step(37, 30, s) * (1 - 0.3 * bell(u, 3))
    ends = step(25, 29, s) * step(40, 34, s) * step(43, 49, v) * step(84, 70, v)
    patch = bell(u, 8) * step(61, 65, v) * step(84, 74, v)
    full = full * step(78, 70, s)
    return np.clip(np.maximum.reduce([full * thick, lip * 0.85, ends * 0.8, patch * 0.75]), 0, 1)


def features(u, v):
    s = abs(u)
    z = 4.5 * bell(v + 15, 7) * bell(s - 20, 24)  # brow
    z += -7.5 * bell(s - 31, 13) * bell(v, 9.5) - 3.5 * bell(s - 13, 7) * bell(v + 2, 9)  # sockets
    z += 5 * bell(s - 32, 9.5) * bell(v - 0.5, 6)  # the eyes in them
    ridge = np.interp(v, [-14, -6, 4, 14, 23, 28, 33, 38, 42], [0, 1, 5, 11, 17, 19.5, 16, 6, 0])
    wide = np.interp(v, [-14, 4, 20, 28, 38], [6, 7, 9, 10.5, 10])
    z += ridge * bell(u, wide)  # nose
    z += 7.5 * bell(s - 13, 5.5) * bell(v - 31, 6.5)  # and its wings
    z += 4 * bell(s - 38, 17) * bell(v - 30, 15)  # cheeks, lifted by the smile
    curl = v + 0.006 * u * u  # the mouth curves up at its ends
    lip = step(33, 20, s)
    z += lip * (4 * bell(curl - 47.5, 4.5) + 5 * bell(curl - 60.5, 5) * step(28, 12, s) - 3.5 * bell(curl - 54.5, 2.2))
    z += 3 * bell(u, 30) * bell(v - 54, 16)  # the teeth behind them
    z -= 2.5 * bell(s - 33, 5) * bell(curl - 50, 8)  # corners
    z -= 2.2 * bell(s - 28 - (v - 38) * 0.35, 4) * bell(v - 42, 12)  # smile lines
    z -= 3.5 * bell(u, 20) * bell(v - 71, 6)  # under the lip
    z += 6 * bell(u, 17) * bell(v - 87, 11)  # chin
    return z


def jaw(pos):
    """The generated jaw hangs 30 mm below his own: up it goes, and the neck follows."""
    u, v = frame(*sheet(pos[:, 0], pos[:, 1]))
    s, z = abs(u), pos[:, 2] * 2.12
    at = [0, 20, 35, 45, 52, 60, 70]
    end, own = np.interp(s, at, [138, 132, 120, 111, 103, 86, 62]), np.interp(s, at, [106, 104, 96, 87, 77, 63, 52])
    top = np.interp(s, [0, 45, 60, 70], [66, 60, 42, 30])
    lift = (end - own) * np.where(v < end, np.clip((v - top) / (end - top), 0, 1), np.clip(1 - (v - end) / 55, 0, 1))
    lift *= step(0.02, 0.14, z) * step(70, 58, s) * np.where(v > end + 6, step(0.3, 0.26, z), 1)
    out = pos.copy()
    out[:, 1] += lift * UNIT
    return out, step(0, 4, lift)


def sculpt(pos, nor):
    """New depths for the points of his face, and how much each one is face."""
    pos, moved = jaw(pos)
    u, v = frame(*sheet(pos[:, 0], pos[:, 1]))
    front = (pos[:, 2] > 0) & (nor[:, 2] > 0.05)
    oval = np.hypot(u / 60, (v - 32) / 68)
    w = step(1, 0.72, oval) * step(-25, -14, v) * front
    # The broad curve of the head under his features, from the cheeks, jaw and brow.
    terms = lambda u, v: np.stack([np.ones_like(u), u, v, u * u, u * v, v * v, u * u * v, v * v * v, u**4 / 1e3], 1) / [1, 50, 50, 2500, 2500, 2500, 125000, 125000, 2500]
    core = (abs(u) < 24) & (v > -12) & (v < 70) | (abs(u) < 46) & (abs(v) < 14)
    rim = front & (oval < 1.05) & (v > -24) & ~core
    A, b = terms(u[rim], v[rim]), pos[rim, 2] / UNIT
    k = np.ones(len(b))
    for _ in range(12):
        fit = np.linalg.lstsq(A * k[:, None], b * k, rcond=None)[0]
        k = 1 / np.sqrt(1 + ((A @ fit - b) / 3) ** 2)
    base = lambda u, v: terms(u, v) @ fit
    out = pos.copy()
    out[:, 2] += w * ((base(u, v) + features(u, v) - 1) * UNIT - pos[:, 2])
    return out, np.maximum(w, moved), base


def curve(points, closed, n):
    """A smooth line through the points."""
    p = np.array(points, float)
    k = len(p)
    i = np.linspace(0, k if closed else k - 1, n, endpoint=not closed)
    a = np.minimum(i.astype(int), k - 1 if closed else k - 2)
    t = (i - a)[:, None]
    q = [p[(a + o) % k] if closed else p[np.clip(a + o, 0, k - 1)] for o in (-1, 0, 1, 2)]
    return 0.5 * (2 * q[1] + (q[2] - q[0]) * t + (2 * q[0] - 5 * q[1] + 4 * q[2] - q[3]) * t**2 + (3 * q[1] - q[0] - 3 * q[2] + q[3]) * t**3)


def tube(path, r, closed, deep=1.0):
    """`deep` stretches it front to back."""
    n, m = len(path), 10
    go = np.roll(path, -1, 0) - np.roll(path, 1, 0) if closed else np.gradient(path, axis=0)
    go /= np.linalg.norm(go, axis=1, keepdims=True)
    side = np.cross(go, np.where(abs(go[:, 2:]) > 0.8, [[0, 1, 0]], [[0, 0, 1]]))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    up = np.cross(side, go)
    a = np.arange(m) / m * 2 * np.pi
    nor = side[:, None] * np.cos(a)[None, :, None] + up[:, None] * np.sin(a)[None, :, None]
    pos = path[:, None] + nor * r * [1, 1, deep]
    i, j = np.meshgrid(np.arange(n if closed else n - 1), np.arange(m), indexing="ij")
    at = lambda i, j: (i % n) * m + j % m
    quad = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
    tri = np.concatenate([np.stack([quad[0], quad[2], quad[1]], -1).reshape(-1, 3), np.stack([quad[0], quad[3], quad[2]], -1).reshape(-1, 3)])
    pos, nor = pos.reshape(-1, 3), nor.reshape(-1, 3)
    t = pos[tri]
    if (np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]) * nor[tri[:, 0]]).sum() < 0:
        tri = tri[:, ::-1]
    return pos, nor, tri


def glasses(base):
    def lay(line):
        u, v = np.array(line, float).T
        x, y = shape(*unframe(u, v))
        # Flat across his face, a little wrapped, resting on the nose.
        z = base(np.zeros(1), np.zeros(1))[0] + 9.5 - (u / 66) ** 2 * 7 - v * 0.07
        return np.stack([x, y, z * UNIT], 1)

    parts = []
    for side in (-1, 1):
        lens = curve(LENS, True, 90) * [side, 1]
        # Thicker along the top.
        parts.append(tube(lay(lens), (2.3 + 1.3 * step(4, -8, lens[:, 1]))[:, None, None] * UNIT, True, 1.25))
        p = lay([(side * 66, -8.5), (side * 71, -8)])
        back = p[1] + np.array([[side, 0, -5], [side * 3, 0, -40], [side * 4, -1, -82], [side * 3, -9, -98]]) * UNIT
        parts.append(tube(curve(np.vstack([p, back]), False, 34), 2.7 * UNIT, False))
    parts.append(tube(lay(curve([(-11, -7.5), (0, -9), (11, -7.5)], False, 14)), 3.1 * UNIT, False, 1.2))
    pos, nor, tri, n = [], [], [], 0
    for a, b, c in parts:
        pos.append(a), nor.append(b), tri.append(c + n)
        n += len(a)
    return np.vstack(pos), np.vstack(nor), np.vstack(tri)
