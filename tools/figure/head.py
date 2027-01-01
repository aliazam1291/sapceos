"""
Builds Ali's head from his own picture, so it is his face and his hair: the
picture is cut out, given depth, and closed at the back with more of his hair.
    python tools/figure/head.py <folder with the sculpted raw files>
Writes 5-front.raw and 5-back.raw there, and public/figure/ali-head.webp (the
front on the left, the back on the right). Units are those of sculpt.py.
"""
import sys

import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, label
from sdf import save

OUT = sys.argv[1]
X0, W, HI = 250, 650, 760  # the crop of the picture that is his head, in pixels
STEP = 5  # pixels between points

im = np.asarray(Image.open("public/images/ali-astronaut.webp").convert("RGBA")).astype(np.float32)[:HI, X0 : X0 + W] / 255
rgb, alpha = im[..., :3].copy(), im[..., 3]
yy, xx = np.mgrid[0:HI, 0:W].astype(np.float32)
px = xx + X0


def shape(*pts):
    m = np.zeros((HI, W), np.uint8)
    cv2.fillPoly(m, [np.array([(x - X0, y) for x, y in pts], np.int32)], 1, cv2.LINE_8)
    return m.astype(bool)


# The collar and everything below the neck is not his head.
body = shape((250, 440), (378, 440), (448, 540), (470, 568), (489, 580), (494, 660), (500, 760), (250, 760)) | shape((900, 470), (800, 470), (790, 520), (757, 560), (757, 640), (764, 690), (752, 760), (900, 760))
mask = (alpha > 0.5) & ~body
# Wisps thinner than a lock come loose when the head turns, so they go.
disc = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
mask = cv2.morphologyEx(cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_CLOSE, disc(13)), cv2.MORPH_OPEN, disc(19)).astype(bool) & ~body
parts, _ = label(mask)
mask = parts == np.bincount(parts[mask]).argmax()

# His face, up to the hairline, and his ears; the rest of the head is hair.
face = shape((424, 400), (432, 345), (450, 318), (505, 322), (530, 290), (545, 232), (600, 214), (665, 206), (720, 208), (735, 262), (752, 300), (768, 330), (776, 400), (772, 470), (758, 560), (757, 760), (494, 760), (488, 575), (445, 505), (440, 465))
ears = shape((384, 405), (425, 400), (442, 470), (446, 512), (420, 510), (395, 470)) | shape((782, 350), (826, 340), (824, 400), (805, 462), (776, 466), (776, 400))
skin = gaussian_filter(((face | ears) & mask).astype(np.float32), 5)
hair = gaussian_filter((mask & ~face & ~ears).astype(np.float32), 5)
hair = hair / np.maximum(hair + skin, 1e-3)

x, y = (px - 600) / 1000, -yy / 1000


def bump(cx, cy, sx, sy, h):
    return h * np.exp(-(((px - cx) / sx) ** 2) - ((yy - cy) / sy) ** 2)


# Depth of the face: a rounded skull, then each feature where the picture has it.
q = np.clip(np.abs((px - 608) / 206) ** 2.1 + np.abs((yy - 372) / 288) ** 2.3, 0, 1)
head = 0.062 + 0.17 * (1 - q) ** 0.5
t = np.clip((yy - 345) / 95, 0, 1)
ridge = 584 + 16 * t
head += 0.07 * t**1.3 * np.exp(-(((px - ridge) / (17 + 15 * t)) ** 2)) * np.where(yy > 440, np.exp(-(((yy - 440) / 20) ** 2)), 1)
head += bump(572, 447, 20, 16, 0.016) + bump(634, 441, 20, 16, 0.016)
head += bump(512, 346, 62, 16, 0.014) + bump(676, 318, 62, 16, 0.014)
head += bump(513, 380, 40, 20, -0.02) + bump(668, 355, 40, 20, -0.02)
head += bump(498, 452, 48, 40, 0.014) + bump(716, 440, 48, 40, 0.014)
head += bump(612, 500, 74, 26, 0.016) + bump(612, 540, 50, 12, -0.008) + bump(618, 590, 52, 28, 0.022)
neck = 0.118 * np.sqrt(np.clip(1 - ((px - 622) / 142) ** 2, 0, 1)) - 0.02
jaw = np.interp(px, [440, 490, 545, 620, 690, 745, 776], [480, 572, 612, 628, 604, 548, 470])
under = np.clip((yy - jaw) / 16, 0, 1)
under = under * under * (3 - 2 * under)
head = head * (1 - under) + neck * under
head = np.where(ears & ~face, 0.085 - 0.03 * np.clip((np.abs(px - 606) - 175) / 50, 0, 1), head)

# Depth of the hair: full in the middle, thin at the curls, raised along each lock.
edge = distance_transform_edt(np.pad(mask, ((1, 0), (1, 1))))[1:, 1:-1] / 1000
edge = gaussian_filter(edge, 5)
grey = rgb @ np.array([0.35, 0.45, 0.2], np.float32)
locks = np.clip(gaussian_filter(grey, 2.5) - gaussian_filter(grey, 20), -0.12, 0.12)
round_ = np.sqrt(np.clip(1 - (1 - np.clip(edge / 0.15, 0, 1)) ** 2, 0, 1))
low = np.clip((yy - 300) / 200, 0, 1)
crown = 0.27 * round_ * (1 - 0.62 * low) + locks * 0.16 * np.clip(edge / 0.03, 0, 1)
front = np.maximum(gaussian_filter(head * (1 - hair) + np.maximum(crown, (head + 0.016) * (edge > 0.05)) * hair, 2.2), 0.002)

# Front and back both come down to nothing at the outline, so they meet there.
shut = lambda inside: 1 - np.exp(-np.maximum(distance_transform_edt(inside) - 1, 0) / 9)
front = front * (1 - (1 - shut(mask)) * hair) + 0.001

# The back: the same outline without ears or neck, and fuller behind.
behind = (mask & (yy <= 330)) | ((yy > 330) & (np.abs(px - 606) < np.interp(yy, [330, 420, 585], [232, 190, 138])))
behind &= yy < 585 - 0.0011 * (px - 608) ** 2
far = gaussian_filter(distance_transform_edt(np.pad(behind, ((1, 0), (1, 1))))[1:, 1:-1] / 1000, 5)
back = 0.255 * np.sqrt(np.clip(1 - (1 - np.clip(far / 0.19, 0, 1)) ** 2, 0, 1))

# Colours run past the cut-out, so its edge never picks up the background.
solid = mask & (distance_transform_edt(alpha > 0.9) > 2)
near = distance_transform_edt(~solid, return_distances=False, return_indices=True)
rgb = rgb[near[0], near[1]]
# The picture's blue light comes off his skin; the scene has its own.
glow = np.clip((np.minimum(rgb[..., 1], rgb[..., 2]) - rgb[..., 0] + 0.1) * 3, 0, 1)
tone = (rgb.mean(-1) * 0.8)[..., None] * np.array([1.36, 0.94, 0.7], np.float32)
blue = (gaussian_filter((glow > 0.05).astype(np.float32), 6) * 1.6).clip(0, 1) * skin
rgb = rgb * (1 - blue[..., None]) + np.minimum(tone, 0.82) * blue[..., None]
# Bright specks left between curls by the cut-out.
bright = rgb.max(-1)
rgb *= (1 - hair * (1 - np.minimum(1, 0.5 / np.maximum(bright, 1e-3))) * (rgb.min(-1) > 0.3))[..., None]
# The back is laid in rows from the crown down, each one a length of his own hair.
lock = cv2.resize(rgb[36:204, 150:480], (400, 250), interpolation=cv2.INTER_CUBIC) * 0.72
lock = lock * (1 - 0.6 * np.clip(lock[..., 2:] - lock[..., :1], 0, 1))
v, u = np.mgrid[0:250, 0:400] / np.array([250, 400]).reshape(2, 1, 1)
fade = np.clip(np.minimum(u, 1 - u) / 0.25, 0, 1) * np.clip(v / 0.3, 0, 1) * np.clip((1 - v) / 0.18, 0, 1)
fade = fade * fade * (3 - 2 * fade)
nape = np.broadcast_to(lock.mean((0, 1)), rgb.shape).astype(np.float32).copy()
nape = np.where((yy < 330)[..., None], rgb * 0.85, nape)
for row, top_ in enumerate((380, 300, 225, 150, 90)):
    for k in range(-1, 4):
        x_, patch = k * 200 - 60 + 100 * (row % 2), lock[:, ::-1] if (k + row) % 2 else lock
        ya, xa, xb = top_, max(0, x_), min(W, x_ + 400)
        if xb - xa < 20:
            continue
        f = fade[:, xa - x_ : xb - x_, None]
        nape[ya : ya + 250, xa:xb] = nape[ya : ya + 250, xa:xb] * (1 - f) + patch[:, xa - x_ : xb - x_] * f
locks_b = np.clip(gaussian_filter(nape.mean(-1), 2.5) - gaussian_filter(nape.mean(-1), 20), -0.12, 0.12)
back = np.maximum(back + locks_b * 0.16 * np.clip(far / 0.03, 0, 1), 0.002)

back = back * shut(behind) + 0.001

soft = lambda m: np.clip(gaussian_filter(m.astype(np.float32), 1.1) * 1.6 - 0.3, 0, 1)
sheet = np.concatenate([np.dstack([rgb, np.minimum(soft(mask), np.maximum(alpha, ~mask))]), np.dstack([nape, soft(behind)])], 1)
Image.fromarray((np.clip(sheet, 0, 1) * 255).astype(np.uint8), "RGBA").save("public/figure/ali-head.webp", quality=88, method=6, exact=True)


def mesh(name, z, keep, side):
    keep = cv2.dilate(keep.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    gy, gx = np.mgrid[0 : HI : STEP, 0 : W : STEP]
    ids = np.full(gy.shape, -1)
    near_ = keep[gy, gx]
    cell = near_[:-1, :-1] | near_[1:, :-1] | near_[:-1, 1:] | near_[1:, 1:]
    used = np.zeros(gy.shape, bool)
    for a, b in ((slice(0, -1), slice(0, -1)), (slice(1, None), slice(0, -1)), (slice(0, -1), slice(1, None)), (slice(1, None), slice(1, None))):
        used[a, b] |= cell
    ids[used] = np.arange(used.sum())
    dy, dx = np.gradient(gaussian_filter(z, 1.5), 0.001)
    r, c = gy[used], gx[used]
    pos = np.stack([x[r, c], y[r, c], side * z[r, c]], 1)
    nor = np.stack([-dx[r, c], dy[r, c], np.full(len(r), 1.0)], 1)
    nor[:, 2] *= side
    nor /= np.linalg.norm(nor, axis=1, keepdims=True)
    i, j = np.nonzero(cell)
    a, b, d, e = ids[i, j], ids[i + 1, j], ids[i + 1, j + 1], ids[i, j + 1]
    tri = np.concatenate([np.stack([a, b, d], 1), np.stack([a, d, e], 1)])
    if side < 0:
        tri = tri[:, ::-1]
    # How hairy each point is travels where other parts keep their edge wear.
    hairy = hair[r, c] if side > 0 else np.ones(len(r))
    save(f"{OUT}/5-{name}.raw", pos, nor, np.stack([np.ones(len(r)), hairy, np.ones(len(r))]), tri)
    print(name, len(pos), len(tri))


mesh("front", front, mask, 1)
mesh("back", back, behind, -1)
