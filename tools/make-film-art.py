#!/usr/bin/env python3
"""
The film's own art, cut from the label paintings so the pour is drawn in the paintings' hand.

  python3 tools/make-film-art.py

Writes
  public/film/weave.webp        a seamless tile of the moustache's weave, combed one way; what gets poured
  film/shapes.generated.json    for each world, the outline of the bhujia that is already in its painting,
                                as fractions of the picture's width and height; what the pour settles into:
                                a moustache, what a tiger is drinking, and rain with a heap in an umbrella

Nothing here is drawn by the script. The tile is quilted from patches of the painted moustache, and the outlines
are traced from the paintings' own colours.
"""
import json, pathlib
import numpy as np, cv2
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)

def load(name):
    im = np.array(Image.open(ROOT / 'art' / 'drawings' / name).convert('RGBA'))
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2HSV)
    return im[..., :3], im[..., 3], hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)

def ring(k):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))

def outlines(mask, eps, w, h, holes=False):
    """The edges of a mask, biggest first, each as x, y, x, y, ... in fractions of the picture."""
    cnts, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP if holes else cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in sorted(cnts, key=cv2.contourArea, reverse=True):
        p = cv2.approxPolyDP(c, eps, True)[:, 0, :]
        if len(p) >= 3:
            out.append([v for x, y in p for v in (round(float(x) / w, 5), round(float(y) / h, 5))])
    return out

def strokes(mask, w, h, most=6000):
    """
    Thin upright marks, such as drops of rain, as the lines down their middles: far fewer points than their
    edges, and a line drawn wider stands off from them just as well. Returns the mask without those marks, the
    lines as x, y, x, y, ... in fractions of the picture, and the width they share, in pixels.
    """
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    rest = mask.astype(np.uint8).copy()
    lines, widths = [], []
    for i in range(1, n):
        x0, y0, bw, bh, area = stats[i]
        if area > most or bh < 2.2 * bw:
            continue                                  # a heap, or something that is not an upright mark
        piece = lab[y0:y0 + bh, x0:x0 + bw] == i
        across = piece.sum(1)
        width = float(np.median(across[across > 0]))
        top, bottom = y0 + width / 2, y0 + bh - width / 2      # a round end adds half the width back
        if bottom - top < 4:
            continue
        pts = []
        for y in np.linspace(top, bottom, max(2, int(round((bottom - top) / 18)) + 1)):
            rows = piece[max(0, int(y - y0) - 3):int(y - y0) + 4]
            xs = np.nonzero(rows.any(0))[0]
            if len(xs):
                pts += [round((x0 + float(xs.mean())) / w, 5), round(float(y) / h, 5)]
        if len(pts) >= 4:
            lines.append(pts); widths.append(width); rest[lab == i] = 0
    return rest, lines, float(np.median(widths)) if widths else 0.0

def shape(mask, eps, w, h, lead=0):
    """
    A painting's own bhujia, kept twice. `fine` follows the paint. `coarse` is for when the poured mass still
    stands far off: for one big shape it is the same edge in fewer points; for many small ones (`lead` above 0)
    it is the edge of all of them grown by `lead` pixels and run together, so the mass can stand `lead` nearer
    to it and look the same. Where there are many small upright marks, `fine` keeps only what is not one of
    them, and the marks go in `lines`.
    """
    out = {'size': [w, h], 'lead': lead}
    if lead:
        grown = cv2.dilate(mask.astype(np.uint8), ring(2 * lead + 1))
        out['coarse'] = outlines(grown, 3.5, w, h, holes=True)
        rest, lines, width = strokes(mask, w, h)
        out['fine'] = outlines(rest, eps, w, h)
        out['lines'] = {'width': round(width, 2), 'paths': lines}
    else:
        out['coarse'] = outlines(mask, eps * 4.5, w, h)
        out['fine'] = outlines(mask, eps, w, h)
        out['lines'] = {'width': 0, 'paths': []}
    return out

# ------------------------------------------------------------------ the moustache
rgb, a, h, s, v = load('moustache-man.png')
H, W = a.shape
# bhujia and skin share a hue; bhujia is the saturated one
weave = ((a > 200) & (h >= 8) & (h <= 30) & (s > 150) & (v > 110)).astype(np.uint8) * 255
m = cv2.morphologyEx(weave, cv2.MORPH_CLOSE, ring(13))
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, ring(11))
n, lab, stats, _ = cv2.connectedComponentsWithStats(m, 8)
# its two halves are the two biggest pieces that reach into the lower half of the picture
lower = [i for i in range(1, n) if stats[i][1] + stats[i][3] > H * 0.8]
halves = sorted(lower, key=lambda i: -stats[i][4])[:2]
moustache = np.isin(lab, halves)
shapes = {'moustache-man': shape(moustache, 3.2, W, H)}

# ------------------------------------------------------------------ the weave tile
P, T = 150, 1024
R = int(P * 0.72)                      # a turned patch has to stay inside the weave
inner = cv2.erode(moustache.astype(np.uint8), ring(2 * R + 1))
ys, xs = np.nonzero(inner)
gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)
gx = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
k = (61, 61)
Jxx, Jyy, Jxy = (cv2.GaussianBlur(q, k, 0) for q in (gx * gx, gy * gy, gx * gy))
flow = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy) + np.pi / 2      # the strands run across the gradient
yy, xx = np.mgrid[0:P, 0:P]
stamp = np.clip((P / 2 - np.hypot(xx - P / 2 + 0.5, yy - P / 2 + 0.5)) / 30, 0, 1)[..., None].astype(np.float32)
tile = np.zeros((T, T, 3), np.float32)
cells = [(cx, cy) for cy in range(0, T, 64) for cx in range(0, T, 64)]
rng.shuffle(cells)
for cx, cy in cells * 2:
    i = rng.integers(len(ys)); px, py = int(xs[i]), int(ys[i])
    M = cv2.getRotationMatrix2D((float(px), float(py)), float(np.degrees(flow[py, px])), 1.0)
    M[0, 2] += P / 2 - px; M[1, 2] += P / 2 - py
    patch = cv2.warpAffine(rgb, M, (P, P), flags=cv2.INTER_CUBIC).astype(np.float32)
    if rng.random() < 0.5:
        patch = patch[:, ::-1]
    yi = (np.arange(P) + cy + rng.integers(-20, 21) - P // 2) % T
    xi = (np.arange(P) + cx + rng.integers(-20, 21) - P // 2) % T
    tile[np.ix_(yi, xi)] = tile[np.ix_(yi, xi)] * (1 - stamp) + patch * stamp
(ROOT / 'public' / 'film').mkdir(parents=True, exist_ok=True)
Image.fromarray(np.clip(tile, 0, 255).astype(np.uint8)).save(ROOT / 'public' / 'film' / 'weave.webp', quality=80, method=6)
mean = np.clip(tile, 0, 255).reshape(-1, 3).mean(0).astype(int).tolist()

# ------------------------------------------------------------------ what the tiger is drinking
rgb, a, h, s, v = load('tiger.png')
H, W = a.shape
roi = np.zeros((H, W), bool); roi[560:980, 1400:1720] = True
strands = (roi & (a > 200) & (h >= 18) & (h <= 28) & (s > 140) & (v > 195)).astype(np.uint8) * 255
strands = cv2.morphologyEx(strands, cv2.MORPH_CLOSE, ring(9))
n, lab, stats, _ = cv2.connectedComponentsWithStats(strands, 8)
keep = [i for i in range(1, n) if stats[i][4] >= 70]
shapes['tiger'] = shape(np.isin(lab, keep), 1.6, W, H)

# ------------------------------------------------------------------ the rain, and the heap in the umbrella
rgb, a, h, s, v = load('rain-scene.png')
H, W = a.shape
yellow = ((h >= 17) & (h <= 34) & (s > 95) & (v > 165)).astype(np.uint8) * 255
yellow[: int(H * 0.243)] = 0                 # the lightning in the cloud is not bhujia
yellow[1790:1850, 930:1100] = 0              # nor the man's shoes
# nor the peacock's beak, feet and the eyes of its tail: whatever is yellow inside the bird's own outline
x0, y0, x1, y1 = 1340, 1330, 1930, 1945
ground = np.median(rgb[600:900, 100:400].reshape(-1, 3)[~yellow[600:900, 100:400].reshape(-1).astype(bool)], axis=0)
apart = (np.abs(rgb[y0:y1, x0:x1].astype(int) - ground).sum(2) > 90).astype(np.uint8)
apart[yellow[y0:y1, x0:x1] > 0] = 0
apart[rgb[y0:y1, x0:x1, 0].astype(int) - rgb[y0:y1, x0:x1, 2] > 70] = 0      # the pink city is not the bird
apart = cv2.morphologyEx(apart, cv2.MORPH_CLOSE, ring(41))
n, lab, stats, _ = cv2.connectedComponentsWithStats(apart, 8)
bird = (lab == 1 + int(np.argmax(stats[1:, 4]))).astype(np.uint8)
bird = cv2.dilate(bird, ring(15))
yellow[y0:y1, x0:x1][bird > 0] = 0
n, lab, stats, _ = cv2.connectedComponentsWithStats(yellow, 8)
keep = [i for i in range(1, n) if stats[i][4] >= 60]
shapes['rain-scene'] = shape(np.isin(lab, keep), 1.5, W, H, lead=40)

(ROOT / 'film').mkdir(exist_ok=True)
(ROOT / 'film' / 'shapes.generated.json').write_text(json.dumps({'weave': {'size': T, 'mean': mean}, 'shapes': shapes}, separators=(',', ':')) + '\n')
for name, sh in shapes.items():
    print(name, 'fine', len(sh['fine']), 'outlines', sum(len(p) // 2 for p in sh['fine']), 'points; coarse', len(sh['coarse']), 'outlines', sum(len(p) // 2 for p in sh['coarse']), 'points; lead', sh['lead'], '; lines', len(sh['lines']['paths']), 'of width', sh['lines']['width'], 'with', sum(len(p) // 2 for p in sh['lines']['paths']), 'points')
print('weave mean rgb', mean, 'tile bytes', (ROOT / 'public' / 'film' / 'weave.webp').stat().st_size)
