"""
The colours of the standing figure, as seen from the front, on one sheet:
public/figure/ali-skin.webp. The full-length picture (source/full.png) is on the
left; his own character picture, which is sharper, on the right for everything
from the chest up; under it a patch of hair for the back of his head, and his head on its own.
  python tools/figure/paint.py
"""
import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter

from face import PAINTED, beard, bell, curve, frame, step

read = lambda p: cv2.imdecode(np.fromfile(p, np.uint8), -1).astype(np.float32) / 255
full, bust = read("tools/figure/source/full.png"), cv2.imdecode(np.fromfile("public/images/ali-astronaut.webp", np.uint8), -1).astype(np.float32) / 255
H, W = full.shape[:2]

# Lay his picture over the full-length one (it was drawn from it, so they match).
k = 430 / 1199 * 0.8
start = np.array([[k, 0, 305 * 0.8], [0, k, 60 * 0.8]], np.float32)
grey = lambda a: cv2.GaussianBlur((a[..., :3].mean(-1) * a[..., 3] + 0.93 * (1 - a[..., 3])).astype(np.float32), (0, 0), 1)
small = cv2.resize(bust, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
back = cv2.invertAffineTransform(start)
back[:] *= 0.5
x0, y0 = 300, 40  # matched on the head and collar
shift = np.array([[1, 0, x0], [0, 1, y0], [0, 0, 1]], np.float32)
part = (back @ shift).astype(np.float32)
score, part = cv2.findTransformECC(grey(full)[y0:330, x0:520], grey(small), part, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 300, 1e-6), None, 5)
back = part @ np.linalg.inv(shift)
back[:] *= 2
print("match", round(score, 4), back.round(3).tolist())


def spread(a, inset):
    """Colours run a little way past the cut-out, then settle to dark, so an edge
    never picks up the background and lights leave no streaks."""
    solid = distance_transform_edt(a[..., 3] > 0.9) > inset
    far, near = distance_transform_edt(~solid, return_indices=True)
    rgb = a[near[0], near[1], :3]
    fade = np.clip((far - inset * 2) / (inset * 5), 0, 1)[..., None]
    return rgb * (1 - fade) + np.array([0.07, 0.07, 0.075]) * fade


# The upper sheet: 720 x 790, covering his own picture from edge to edge.
UW, UH = 720, 790
up = cv2.resize(np.dstack([spread(bust, 3), bust[..., 3]]), (UW, UH), interpolation=cv2.INTER_AREA)
to = back.copy()
to[0] *= UW / 1199
to[1] *= UH / 1312
body = spread(full, 2)

yy, xx = np.mgrid[:UH, :UW]
up = up[..., :3]
b, g, r = up[..., 0], up[..., 1], up[..., 2]
# His head: blue light comes off skin and hair.
headish = (yy < 365) & ((xx - 380) ** 2 / 215**2 + (yy - 190) ** 2 / 200**2 < 1)
headish &= ~((yy > 330) & ((xx < 300) | (xx > 455)))
m = gaussian_filter(headish.astype(np.float32), 3)[..., None]
glow = np.clip((np.minimum(b, g) - r + 0.06) * 4, 0, 1)
light = up.mean(-1)
skinny = ((xx - 358) ** 2 / 112**2 + (yy - 255) ** 2 / 130**2 < 1).astype(np.float32)
skinny = gaussian_filter(skinny, 4)
tone_skin = light[..., None] * np.array([0.72, 0.94, 1.34])
tone_hair = (light * 0.55)[..., None] * np.array([0.72, 0.92, 1.3])
lit_skin = np.clip((light - 0.25) * 6, 0, 1) * skinny
tone = tone_hair * (1 - lit_skin[..., None]) + np.minimum(tone_skin, 0.85) * lit_skin[..., None]
fixed = up * (1 - glow[..., None]) + tone * glow[..., None]
up = up * (1 - m) + fixed * m


def suit(a, keep, inside, reach):
    """Suit in neutral dark grey. Its light strips stay; light caught on the outline goes."""
    b, g, r = a[..., 0], a[..., 1], a[..., 2]
    l = a.mean(-1)
    strip = np.clip((np.minimum(b, g) - r - 0.22) * 5, 0, 1) * np.clip((g - 0.55) * 6, 0, 1) * np.clip((inside - reach) / reach, 0, 1)
    dull = l[..., None] * np.array([1.06, 1.0, 0.97])
    dull = np.minimum(dull, 0.25 + 0.35 * dull)
    out = dull * (1 - strip[..., None]) + a * strip[..., None]
    return a * keep[..., None] + out * (1 - keep[..., None])


# His head on its own: skin and hair carried on round the sides, and down behind
# the collar, from the nearest part that the picture shows properly.
HW, HH = 440, 460
part = up[:HH, 140 : 140 + HW]
py, px_ = yy[:HH, :HW], xx[:HH, 140 : 140 + HW]
within = cv2.resize(distance_transform_edt(bust[..., 3] > 0.5).astype(np.float32), (UW, UH))[:HH, 140 : 140 + HW] * UW / 1199 > 5
is_skin = (part[..., 2] - part[..., 0] > 0.2) & (part[..., 2] > 0.4)
tinted = gaussian_filter((glow[:HH, 140 : 140 + HW] * lit_skin[:HH, 140 : 140 + HW]).astype(np.float32), 2) > 0.12
good = within & ~tinted & ((py < 285) | ((is_skin | (abs(px_ - 365) < 62)) & (py < 322)) | (is_skin & (abs(px_ - 378) < 78) & (py < 425)))
good = distance_transform_edt(good) > 2
far, near = distance_transform_edt(~good, return_indices=True)
carried = part[near[0], near[1]]
smooth = np.stack([gaussian_filter(carried[..., c], 7) for c in range(3)], -1)
mixin = np.clip(far / 6, 0, 1)[..., None]
alone = carried * (1 - mixin) + smooth * mixin

neck = gaussian_filter((((xx - 372) ** 2 / 82**2 + (yy - 400) ** 2 / 62**2 < 1) & (yy < 450)).astype(np.float32), 3)
up = suit(up, np.maximum(m[..., 0], neck * np.clip((up[..., 2] - up[..., 0] - 0.1) * 8, 0, 1)), cv2.resize(distance_transform_edt(bust[..., 3] > 0.5).astype(np.float32), (UW, UH)) * UW / 1199, 6)
hy, hx = np.mgrid[:H, :W]
face = gaussian_filter(((hy < 215) & (abs(hx - 412) < 50 + 45 * (hy < 160))).astype(np.float32), 3)
body = suit(body, face, distance_transform_edt(full[..., 3] > 0.5) * (hy < 1000), 3.5)

hair = cv2.resize(up[30:112, 262:470], (300, 300), interpolation=cv2.INTER_CUBIC)
sheet = np.zeros((1264, 1280, 3), np.float32)
sheet[:1200, :500] = body[30:1230, 170:670]
sheet[1200:, :500] = body[1229, 170:670]
sheet[:UH, 520 : 520 + UW] = up
sheet[:UH, 500:520] = up[:, :1]
sheet[:UH, 1240:] = up[:, -1:]
sheet[UH + 20 : UH + 320, 520:820] = hair
# His glasses are a frame of their own (face.py), so the painted ones go.
worn = np.zeros((HH, HW), np.uint8)
for line, closed in PAINTED:
    cv2.polylines(worn, [np.round(curve(line, closed, 120) * 8).astype(np.int32)], closed, 255, 7, cv2.LINE_8, 3)
eight = np.clip(alone * 255, 0, 255).astype(np.uint8)
bare = cv2.inpaint(eight, worn, 4, cv2.INPAINT_TELEA).astype(np.float32) / 255
off = gaussian_filter((worn > 0).astype(np.float32), 0.7)[..., None]
off = np.clip(off * 1.6, 0, 1)
alone = alone * (1 - off) + bare * off
# His hair is nearly black, and he wears a beard: thousands of short strokes.
gu, gv = np.meshgrid(np.arange(HW, dtype=float), np.arange(HH, dtype=float))
u, v = frame(gu, gv)
grey = alone @ [0.1, 0.5, 0.4]
hair_here = np.maximum(step(0.62, 0.38, grey + 0.25 * step(-30, -14, v)), step(76, 86, np.hypot(u, (v - 25) * 0.8)) * step(30, 10, v))
hair_here = gaussian_filter(hair_here * step(40, 15, v) * np.maximum(step(-16, -24, v), step(54, 62, abs(u))), 1.2)[..., None]
dark = np.clip(grey, 0, 1)[..., None] ** 1.15 * np.array([0.5, 0.53, 0.6])
alone = alone * (1 - hair_here) + dark * hair_here
# One even light on his skin, in one colour: the sunset in the picture lit one
# side orange, and the cut-out had left the edges of his cheeks grey.
lab = cv2.cvtColor(np.clip(alone, 0, 1).astype(np.float32), cv2.COLOR_BGR2LAB)
bald = (1 - hair_here[..., 0]) * step(38, 50, lab[..., 0]) * step(-46, -40, v)
inside = bald * step(56, 46, abs(u)) * step(98, 92, v) * (abs(u) > 8)
want = [np.median(lab[..., c][inside > 0.9]) for c in range(3)]
want = np.array([want[0] * 0.5 + 32.5, want[1] * 0.3 + 11.2, want[2] * 0.3 + 15.4])
lips = step(36, 28, abs(u)) * step(42, 46, v + 0.006 * u * u) * step(70, 65, v + 0.006 * u * u)
eyes = bell(abs(u) - 31, 16) * bell(v, 9)
for c, wide, much in ((0, 20, 0.62), (1, 9, 0.9), (2, 9, 0.9)):
    low = gaussian_filter(lab[..., c] * bald, wide) / (gaussian_filter(bald, wide) + 1e-3)
    lab[..., c] += (want[c] - low) * much * gaussian_filter(bald, 2) * (1 - lips * (0.5 if c == 0 else 0.85)) * (1 - 0.7 * eyes)
alone = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
# One stray hair across his forehead reads as a scar.
brow = gaussian_filter(step(8, 14, u) * step(54, 49, u) * step(-45, -41, v) * step(-23, -27, v), 2)[..., None]
alone = alone * (1 - brow) + np.stack([gaussian_filter(alone[..., c], 6) for c in range(3)], -1) * brow
print("skin", (np.array([*cv2.cvtColor(np.float32([[want]]), cv2.COLOR_LAB2RGB)[0, 0]]) ** 2.2).round(3))
rng = np.random.default_rng(4)
SS = 4
grow = beard(u, v)
strokes = np.zeros((HH * SS, HW * SS), np.uint8)
for _ in range(60000):
    x, y = rng.uniform(60, HW - 40), rng.uniform(190, 385)
    if rng.random() > grow[int(y), int(x)] ** 1.3:
        continue
    lean = np.clip((x - 223) / 90, -1, 1) * 0.5 + rng.normal(0, 0.4)
    size = rng.uniform(1.8, 4.2)
    ends = [(int(a * SS), int(b * SS)) for a, b in ((x, y), (x + np.sin(lean) * size, y + np.cos(lean) * size))]
    cv2.line(strokes, *ends, int(rng.uniform(130, 255)), 1 + (rng.random() > 0.7), cv2.LINE_AA)
strokes = cv2.resize(strokes, (HW, HH), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
cover = np.clip(0.62 * gaussian_filter(grow, 2) + 0.5 * strokes, 0, 0.94)[..., None]
alone = alone * (1 - cover) + np.array([0.072, 0.074, 0.084]) * cover
sheet[1264 - HH :, 1280 - HW :] = alone
patch = sheet[:, 520:820][-454:-154]
patch[:] = (patch @ [0.1, 0.5, 0.4])[..., None] * [0.62, 0.64, 0.7]
cv2.imencode(".webp", (np.clip(sheet, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])[1].tofile("public/figure/ali-skin.webp")
print("full picture px -> upper sheet px", to.round(4).tolist())
