"""
The standing figure, from his own character art and nothing else: the sharp
bust (public/images/ali-astronaut.webp) laid over the full-length picture drawn
from it (source/full.png), the same man with his visor down (ali-masked.webp),
and how far forward every point stands, read from source/shape.npz (a 3D shape
generated earlier from the same picture).
  python tools/figure/relief.py
Writes public/figure/ali-art.webp, ali-visor.webp and ali-depth.png.
Depth file: red = depth, green = how far a point follows the head,
blue = whether any of him is there.
"""
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter

X0, Y0, W, H = 185, 30, 460, 1190  # the part of full.png that is kept
S = 2048 / H
CELL = 6  # one depth point for this many picture points
OUT = "public/figure/"
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
rgba = lambda f: np.asarray(Image.open(f).convert("RGBA")).astype(np.float32) / 255
size = (round(W * S), 2048)


def place(img, m):
    """Warps a picture onto the sheet, with its colour weighted by its alpha."""
    p = np.dstack([img[..., :3] * img[..., 3:], img[..., 3]])
    shrink = abs(m[0, 0])
    if shrink < 0.8:
        p = cv2.GaussianBlur(p, (0, 0), 0.35 / shrink)
    return np.clip(cv2.warpAffine(p, m[:2].astype(np.float32), size, flags=cv2.INTER_CUBIC), 0, 1)


full, bust, visor = rgba("tools/figure/source/full.png"), rgba("public/images/ali-astronaut.webp"), rgba("public/images/ali-masked.webp")
base = place(full, np.array([[S, 0, -X0 * S], [0, S, -Y0 * S]]))

# The bust over the full picture: a guess from their outlines, then a fine fit.
k = 345 / 1199 * S
guess = np.array([[k, 0, (245 - X0) * S], [0, k, (47 - Y0) * S]], np.float32)
gray = lambda p: cv2.GaussianBlur((p[..., :3].mean(-1) * 255).astype(np.uint8), (0, 0), 2)
area = np.zeros(bust.shape[:2], np.uint8)
area[:1200] = 255
back = cv2.invertAffineTransform(guess)
score, back = cv2.findTransformECC(gray(base), (bust[..., :3].mean(-1) * bust[..., 3] * 255).astype(np.uint8), back, cv2.MOTION_AFFINE, (3, 300, 1e-7), area, 9)
fit = cv2.invertAffineTransform(back)
print("bust fit", round(score, 4), fit.round(4).tolist())
yy, xx = np.mgrid[0 : size[1], 0 : size[0]].astype(np.float32)
fy, fx = yy / S + Y0, xx / S + X0


def over(top, low, a, b):
    k = step(b, a, fy)[..., None]
    return top * k + low * (1 - k)


art = over(place(bust, fit), base, 372, 408)
down = over(place(visor, fit), art, 352, 392)


def write(p, name, crop=None):
    a = p[..., 3:]
    rgb = p[..., :3] / np.maximum(a, 1e-3)
    # The long picture was cut out roughly, so its outline is smoothed.
    k = step(360, 400, fy)[..., None]
    a = a * (1 - k) + step(0.4, 0.8, gaussian_filter(a[..., 0], 3.2))[..., None] * k
    # Colour carried past the outline, so no dark rim is drawn round him.
    far = distance_transform_edt(a[..., 0] < 0.9, return_distances=False, return_indices=True)
    rgb = np.where(a < 0.9, rgb[far[0], far[1]], rgb)
    o = (np.clip(np.dstack([rgb, a]), 0, 1) * 255).round().astype(np.uint8)
    if crop:
        o = o[:crop]
    Image.fromarray(o).save(OUT + name, quality=88, alpha_quality=92, method=6, exact=True)
    return o


a1 = write(art, "ali-art.webp")
a2 = write(down, "ali-visor.webp", 1024)

# Depth: the nearest surface of the shape at each point of the sheet.
n = np.load("tools/figure/source/shape.npz")
pos, tri = n["pos"], n["tri"]
mask = art[..., 3]
w, h = size[0] // CELL + 1, size[1] // CELL + 1
K = 3  # drawn finer than it is kept
q = pos[:, :2] * [1155 / 4.18, -1155 / 4.18]
g = np.array([[1, 0, 417.5 - X0], [0, 1, 47 - Y0]], float)
to = lambda m, p: (p @ m[:, :2].T + m[:, 2]) * S * K / CELL
small = cv2.resize(mask, (w * K, h * K), interpolation=cv2.INTER_AREA)
shade = np.zeros_like(small)
for t in np.round(to(g, q)[tri[::2]]).astype(np.int32):
    cv2.fillConvexPoly(shade, t, 1.0)
soft = lambda a: cv2.GaussianBlur(a.astype(np.float32), (0, 0), 3)
sc, warp = cv2.findTransformECC(soft(shade), soft(small), np.eye(2, 3, dtype=np.float32), cv2.MOTION_AFFINE, (3, 200, 1e-6), None, 5)
print("shape fit", round(sc, 4))
p = np.hstack([to(g, q), np.ones((len(q), 1))]) @ warp.T
z = pos[:, 2]
order = np.argsort(z[tri].mean(1))
depth = np.full(small.shape, np.nan, np.float32)
for t, zz in zip(np.round(p[tri[order]]).astype(np.int32), z[tri[order]].mean(1)):
    cv2.fillConvexPoly(depth, t, float(zz))
inside = ~np.isnan(depth) & (small > 0.5)
near = distance_transform_edt(~inside, return_distances=False, return_indices=True)
depth = depth[near[0], near[1]]
depth = cv2.medianBlur(depth.astype(np.float32), 5)
depth = gaussian_filter(depth, 2.2)
depth = depth[K // 2 :: K, K // 2 :: K]
lo, hi = depth.min(), depth.max()
gy, gx = np.mgrid[0:h, 0:w]
gy, gx = (gy + 0.5) * CELL / S + Y0, (gx + 0.5) * CELL / S + X0
him = cv2.dilate(cv2.resize((mask > 0.01).astype(np.float32), (w, h), interpolation=cv2.INTER_AREA), np.ones((3, 3))) > 0
# The head, then the neck inside the collar, less the lower it is.
side = abs(gx - 420)
head = np.maximum(step(216, 200, gy), step(262, 214, gy) * step(58, 44, side + np.clip(gy - 226, 0, 99) * 0.3))
Image.fromarray(np.dstack([(depth - lo) / (hi - lo) * 255, gaussian_filter(head, 1) * 255, him * 255]).round().astype(np.uint8)).save(OUT + "ali-depth.png", optimize=True)
print("sheet", size, "depth", (w, h), "z", round(float(lo), 3), round(float(hi), 3))
if __import__("os").environ.get("LOOK"):
    look = np.zeros((1024, 2400, 3), np.uint8) + np.uint8([8, 11, 24])
    for i, o in enumerate((a1[:1024], a2)):
        al = o[..., 3:] / 255
        look[:, i * 800 : i * 800 + o.shape[1]] = o[..., :3] * al + look[:, i * 800 : i * 800 + o.shape[1]] * (1 - al)
    d = np.asarray(Image.open(OUT + "ali-depth.png").resize((396, 1023)))
    look[: d.shape[0], 1650:2046] = d
    Image.fromarray(look).save(__import__("os").environ["LOOK"])
