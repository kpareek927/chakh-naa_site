"""
Bhujia, drawn, for pictures that are made before the site is built. It follows film/strands.ts, which draws the
same strands in the browser: thin, short, separate, each a small curve with a darker edge, the deepest ones the
darkest. Keep the two alike: a picture made here stands beside bhujia poured there.

Used by tools/make-bhujia-art.py.
"""
import math
import numpy as np, cv2

# the same colours as film/strands.ts, as red, green, blue
GAP = (0xBD, 0x86, 0x14)
EDGE = (0xB0, 0x76, 0x0E)
TONES = [(0xD7, 0xA4, 0x2B), (0xE2, 0xB2, 0x38), (0xEB, 0xBF, 0x47), (0xF1, 0xCA, 0x57), (0xF6, 0xD5, 0x69)]

SHIFT = 4          # cv2 takes points in sixteenths of a pixel
ONE = 1 << SHIFT


def curl(rng, thick, turn=None):
    """A strand: how long, how far turned, how much it bows and how much it snakes. As in strands.ts."""
    return {
        'len': thick * (6.5 + rng.random() * rng.random() * 11),
        'turn': rng.random() * math.pi if turn is None else turn,
        'bow': (rng.random() - 0.5) * 0.62,
        'snake': (rng.random() - 0.5) * (0.5 if rng.random() < 0.3 else 0.16),
    }


def points(x, y, k, steps=14):
    """The strand as a run of points along its curve, its middle at x, y."""
    cos, sin, h = math.cos(k['turn']), math.sin(k['turn']), k['len'] / 2
    at = lambda lx, ly: (x + lx * cos - ly * sin, y + lx * sin + ly * cos)
    a, b = at(-h, 0), at(h, 0)
    p, q = at(-h / 3, (k['bow'] + k['snake']) * k['len']), at(h / 3, (k['bow'] - k['snake']) * k['len'])
    t = np.linspace(0, 1, steps)[:, None]
    curve = (1 - t) ** 3 * np.array(a) + 3 * (1 - t) ** 2 * t * np.array(p) + 3 * (1 - t) * t ** 2 * np.array(q) + t ** 3 * np.array(b)
    return np.round(curve * ONE).astype(np.int32).reshape(-1, 1, 2)


def tone_of(tone):
    return TONES[min(len(TONES) - 1, max(0, round(tone * (len(TONES) - 1))))]


def draw(img, x, y, k, thick, tone, edge=EDGE, alpha=None):
    """One strand on an image of red, green, blue: a darker edge, then the strand. `alpha`, if given, is marked where it lies."""
    pts = [points(x, y, k)]
    outer = max(1, round(thick + max(1.1, thick * 0.42)))
    cv2.polylines(img, pts, False, edge, outer, cv2.LINE_AA, SHIFT)
    cv2.polylines(img, pts, False, tone_of(tone), max(1, round(thick)), cv2.LINE_AA, SHIFT)
    if alpha is not None:
        cv2.polylines(alpha, pts, False, 255, outer, cv2.LINE_AA, SHIFT)


def tangle(mask, thick, seed, cover=3.1, over=2):
    """
    A heap you cannot see through, in the shape of `mask` (0 or 255, one byte a pixel). Returns the picture and
    how much of it shows at each pixel, both at the size of the mask. It is drawn `over` times larger and
    brought down, so a thin strand keeps a clean edge.
    """
    h, w = mask.shape
    big = cv2.resize(mask, (w * over, h * over), interpolation=cv2.INTER_LINEAR)
    near = cv2.dilate(big, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(thick * over * 20) | 1,) * 2)) > 0
    img = np.empty((h * over, w * over, 3), np.uint8)
    img[:] = GAP
    rng = np.random.default_rng(seed)
    t = thick * over
    count = round(cover * (w * over) * (h * over) / (t * t * 11))
    for i in range(count):
        k = curl(rng, t)
        x, y = rng.random() * w * over, rng.random() * h * over
        tone = min(1.0, (i / count) * 1.15 + (rng.random() - 0.5) * 0.3)
        if near[min(h * over - 1, int(y)), min(w * over - 1, int(x))]:
            draw(img, x, y, k, t, tone)
    return cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA), cv2.resize(big, (w, h), interpolation=cv2.INTER_AREA)


def loose(shape, where, thick, seed, cover=0.3, over=2):
    """
    Loose strands lying where `where` (0 or 255) allows a strand's middle to be. Returns red, green, blue and
    how much shows, at the size given by `shape` (height, width).
    """
    h, w = shape
    big = cv2.resize(where, (w * over, h * over), interpolation=cv2.INTER_NEAREST) > 0
    img = np.zeros((h * over, w * over, 3), np.uint8)
    alpha = np.zeros((h * over, w * over), np.uint8)
    rng = np.random.default_rng(seed)
    t = thick * over
    count = round(cover * (w * over) * (h * over) / (t * t * 11))
    for _ in range(count):
        k = curl(rng, t)
        x, y = rng.random() * w * over, rng.random() * h * over
        tone = 0.6 + rng.random() * 0.4
        if big[min(h * over - 1, int(y)), min(w * over - 1, int(x))]:
            draw(img, x, y, k, t, tone, alpha=alpha)
    return cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA), cv2.resize(alpha, (w, h), interpolation=cv2.INTER_AREA)


def lay(under, over_rgb, over_alpha):
    """Lays a picture over red, green, blue, alpha, where `over_alpha` (0 to 255) says how much of it shows."""
    a = over_alpha.astype(np.float32)[..., None] / 255
    out = under.astype(np.float32).copy()
    base_a = out[..., 3:4] / 255
    out_a = a + base_a * (1 - a)
    rgb = np.where(out_a > 0, (over_rgb.astype(np.float32) * a + out[..., :3] * base_a * (1 - a)) / np.maximum(out_a, 1e-6), 0)
    out[..., :3] = rgb
    out[..., 3:4] = out_a * 255
    return np.clip(np.round(out), 0, 255).astype(np.uint8)
