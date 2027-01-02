"""
The standing figure's shape. source/shape.glb was generated from source/full.png
(a full-length picture of his own character) with Hunyuan3D-2; this cleans it up:
a stray flap behind his right arm goes (the other side of his back is mirrored
over it), the holes his glasses left are closed, and every point learns whether
the picture can see it and how far it follows the head or the waving arm.
  python tools/figure/paint.py && python tools/figure/body.py <folder> && node tools/figure/pack.mjs <folder> ali
"""
import json
import os
import struct
import sys

import cv2
import numpy as np
from scipy.ndimage import binary_dilation, distance_transform_edt, gaussian_filter, label
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

from face import frame, glasses, sculpt, sheet
from sdf import P, nets, normals, sample, save

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SCALE, TOP = 2.12, 0.9737  # its units to ours: feet to hair is 4.18, origin at the top of his head
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

mid = -0.0125  # his middle


def clean():
    """The raw shape with its faults gone: slow, so the result is kept."""
    raw = open("tools/figure/source/shape.glb", "rb").read()
    n = struct.unpack("<I", raw[12:16])[0]
    doc, data = json.loads(raw[20 : 20 + n]), raw[28 + n :]

    def read(i, kind, width):
        a = doc["accessors"][i]
        v = doc["bufferViews"][a["bufferView"]]
        return np.frombuffer(data, kind, a["count"] * width, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, width)

    prim = doc["meshes"][0]["primitives"][0]
    V, F = read(prim["attributes"]["POSITION"], np.float32, 3).astype(float), read(prim["indices"], np.uint32, 1).reshape(-1, 3).astype(int)
    fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N = sum(np.stack([np.bincount(F[:, a], fn[:, k], len(V)) for k in range(3)], 1) for a in range(3))
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12

    # The surface as distances on a grid.
    P.grid((-0.42, -1.03, -0.3), (0.4, 1.0, 0.28), 0.0042)
    H, LO = P.H, P.LO
    near = np.zeros(P.SHAPE, bool)
    for p in (V, V[F].mean(1)):
        near[tuple(np.round((p - LO) / H).astype(int).T)] = True
    near = binary_dilation(near, iterations=3)
    at = np.argwhere(near) * H + LO
    D, J = cKDTree(V).query(at, k=6, workers=-1)
    w = 1 / (D + 1e-4) ** 2
    d = distance_transform_edt(~near).astype(np.float32) * H + 3 * H
    pocket, n = label(~near)
    d[pocket != pocket[0, 0, 0]] *= -1
    d[near] = ((w / w.sum(1, keepdims=True)) * ((at[:, None] - V[J]) * N[J]).sum(-1)).sum(1)
    d = gaussian_filter(d, 0.55)

    # The other side of his back, mirrored over the flap.
    ix = np.clip(((2 * mid - P.X[:, 0, 0]) - LO[0]) / H, 0, P.SHAPE[0] - 1)
    lo = np.floor(ix).astype(int)
    t = (ix - lo)[:, None, None]
    mirror = d[lo] * (1 - t) + d[np.minimum(lo + 1, P.SHAPE[0] - 1)] * t
    take = step(0.03, -0.02, P.X) * step(-0.035, -0.075, P.Z) * step(-0.12, -0.06, P.Y) * step(0.7, 0.64, P.Y)
    d = d * (1 - take) + mirror * take

    # His glasses are in the picture; on the shape they only left holes.
    eyes = step(0.108, 0.094, abs(P.X + 0.005)) * step(0.722, 0.737, P.Y) * step(0.815, 0.8, P.Y) * step(0.02, 0.06, P.Z)
    shut = gaussian_filter(np.minimum(d, gaussian_filter(d, 2) + 0.002), (3.2, 2.6, 2.2))
    d = d * (1 - eyes) + shut * eyes
    d = d.astype(np.float32)

    pos, tri = nets(d)
    nor = normals(gaussian_filter(d, 0.8), pos)
    # Keep the one piece that is him.
    _, lab = connected_components(coo_matrix((np.ones(len(tri) * 2), (np.r_[tri[:, 0], tri[:, 1]], np.r_[tri[:, 1], tri[:, 2]])), (len(pos),) * 2), False)
    keep = lab == np.bincount(lab).argmax()
    ids = np.cumsum(keep) - 1
    tri = ids[tri[keep[tri[:, 0]]]]
    pos, nor = pos[keep], nor[keep]
    return d, pos, nor, tri


kept = f"{OUT}/clean.npz"
if not os.path.exists(kept):
    np.savez(kept, **dict(zip("dpnt", clean())))
P.grid((-0.42, -1.03, -0.3), (0.4, 1.0, 0.28), 0.0042)
H, LO = P.H, P.LO
d, pos, nor, tri = (np.load(kept)[k] for k in "dpnt")

# His own face on it.
pos, face, base = sculpt(pos, nor)
turned = np.zeros_like(pos)
cut = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
for a in range(3):
    np.add.at(turned, tri[:, a], cut)
turned /= np.linalg.norm(turned, axis=1, keepdims=True) + 1e-12
nor = np.where(face[:, None] > 0, turned, nor)

# Where the picture sits on him: outline to outline.
mask = cv2.imdecode(np.fromfile("tools/figure/source/full.png", np.uint8), -1)[..., 3]
shade = np.zeros_like(mask)
guess = np.array([[1155 / 1.974, 0, 416 + 0.0133 * 585], [0, -1155 / 1.974, 47 + TOP * 585]], float)
fit = lambda m, p: p[:, :2] @ m[:, :2].T + m[:, 2]
for t in np.round(fit(guess, pos)[tri[::3]]).astype(np.int32):
    cv2.fillConvexPoly(shade, t, 255)
soft = lambda a: cv2.GaussianBlur(a, (0, 0), 4)
score, warp = cv2.findTransformECC(soft(shade), soft(mask), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 200, 1e-6), None, 5)
full3 = np.vstack([warp, [0, 0, 1]]) @ np.vstack([guess, [0, 0, 1]])
print("outline match", round(score, 4), "x, y -> full picture px", full3[:2].round(3).tolist())

# How much of the front picture each point can take: in sight, and facing it.
sight = np.ones(len(pos), np.float32)
ahead = np.flatnonzero(nor[:, 2] > 0.02)
for k in range(1, 90):
    ahead = ahead[(sight[ahead] > 0) & (pos[ahead, 2] + k * 0.0065 < 0.27)]
    sight[ahead] = np.minimum(sight[ahead], np.clip(sample(d, pos[ahead] + nor[ahead] * 0.006 + [0, 0, k * 0.0065]) / 0.004 + 1, 0, 1))
front = np.maximum(sight * step(0.02, 0.4, nor[:, 2]), step(0, 0.3, face))

open_ = np.zeros(len(pos))
for t, w in ((0.014, 18), (0.033, 9), (0.066, 4.5), (0.11, 2.4)):
    open_ += np.clip(t - sample(d, pos + nor * t), 0, t) * w
open_ = np.clip(1 - open_ * 1.1, 0, 1)
open_ += (1 - open_) * face

# The head, and the neck inside the collar, which turns less the lower it is.
x, y, z = pos.T
inner = step(0.012, -0.004, abs(x - mid) - 0.05 - np.clip(y - 0.63, 0, 1) * 0.6) * step(-0.09, -0.06, z)
head = np.maximum(inner * step(0.53, 0.645, y), step(0.69, 0.72, y - 0.05 * step(0.03, -0.05, z)))
# The waving arm turns at the shoulder, under the pad. His fingers rest on his
# thigh, so the two are told apart from the inside.
core, _ = label((d < -0.008) & (P.Y < 0.31))
names = np.bincount(core[(P.X[:, 0, 0] < -0.3)].ravel())
names[0] = 0
nearest = distance_transform_edt(core == 0, return_distances=False, return_indices=True)
cell = np.round((pos - LO) / H).astype(int)
hang = (core == names.argmax())[tuple(nearest[:, cell[:, 0], cell[:, 1], cell[:, 2]])]
arm = np.where(y < 0.3, hang, step(-0.172, -0.2, x + 0.35 * np.clip(0.36 - y, -0.03, 0.2)) * step(0.455, 0.38, y))

# Nothing joins his fingers to his leg.
tri = tri[~((y[tri] < 0.3).all(1) & (np.ptp(arm[tri], axis=1) > 0.5))]
# His left hand is grown into his thigh, so it goes from the cuff down and the
# clean one is mirrored over it, as a piece of its own.
side, tall = (x - mid) * SCALE, (y - TOP) * SCALE
given = tri[((arm[tri] > 0.99) & (tall[tri] < -1.97)).all(1)][:, ::-1]
used, given = np.unique(given, return_inverse=True)
given = given.reshape(-1, 3)
tri = tri[~((tall[tri] < -2.0) & (tall[tri] > -2.66) & (side[tri] > np.where(tall[tri] > -2.15, 0.53, 0.492))).any(1)]
# Whatever that left loose goes.
_, piece = connected_components(coo_matrix((np.ones(len(tri) * 2), (np.r_[tri[:, 0], tri[:, 1]], np.r_[tri[:, 1], tri[:, 2]])), (len(pos),) * 2), False)
tri = tri[np.bincount(piece[tri[:, 0]], minlength=piece.max() + 1)[piece[tri[:, 0]]] > 4000]

# A crease across his forehead reads as a scar.
fu, fv = frame(*sheet(pos[:, 0], pos[:, 1]))
fore = np.flatnonzero((abs(fu) < 60) & (fv > -52) & (fv < 0) & (pos[:, 2] > 0.05) & (nor[:, 2] > 0.1))
close = cKDTree(pos[fore]).query(pos[fore], k=900, workers=-1)[1]
ease = (step(56, 44, abs(fu[fore])) * step(-46, -38, fv[fore]) * step(-6, -14, fv[fore]))[:, None]
calm = nor[fore][close].mean(1)
nor[fore] = nor[fore] * (1 - ease) + calm / np.linalg.norm(calm, axis=1, keepdims=True) * ease
open_[fore] = open_[fore] * (1 - ease[:, 0]) + open_[fore][close].mean(1) * ease[:, 0]

q = (pos - [0, TOP, 0]) * SCALE
save(f"{OUT}/0-body.raw", q, nor, np.stack([open_, np.where(head > 0, head, -arm), front]), tri)
flip = pos[used] * [-1, 1, 1] + [2 * mid, 0, 0]
save(f"{OUT}/2-hand.raw", (flip - [0, TOP, 0]) * SCALE, nor[used] * [-1, 1, 1], np.stack([open_[used], 0 * used, front[used]]), given)
wear, worn, rim = glasses(base)
one = np.ones(len(wear))
save(f"{OUT}/1-glasses.raw", (wear - [0, TOP, 0]) * SCALE, worn, np.stack([one, one, one]), rim)
print(len(pos), "points", len(tri), "triangles", q.min(0).round(2), q.max(0).round(2))
