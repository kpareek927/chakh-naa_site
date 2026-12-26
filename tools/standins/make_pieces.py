#!/usr/bin/env python3
"""Draw the stand-in pieces the scenes are made of.

Until the artist's reworked drawings arrive, every drawn thing on the site is a
stand-in: either cut from the current label art in art/label-art/, or drawn here
with the motif library in the same hand. This script writes each piece as a PNG
on a clear ground into art/drawings/, and records its size and origin, in scene
units, in art/drawings/pieces.json. It also writes the ground patterns and the
paper grain into public/.

Run from the repository root:  python3 tools/standins/make_pieces.py [name ... | grounds | icons]
Needs Python with Pillow, numpy, opencv-python and playwright, and Google Chrome.
"""
import json
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(HERE))
import motifs as M  # noqa: E402
from motifs import place  # noqa: E402

ART = ROOT / 'art'
OUT = ART / 'drawings'
K = 2.4  # pixels per scene unit in the originals: enough for a 1.2 px unit on a 2x screen

KAGAZ, SYAHI, PURANA = '#F6E3BE', '#6E1820', '#E8CFAE'
BHUJIA, GOLD, DEEP_GOLD = '#EBA41E', '#F0B84A', '#E39A16'
RANI, GEHRI, NEEL, NEEL_LIGHT = '#D43D70', '#B92C5C', '#2A2F58', '#3B416E'
PUDINA, DLIME, RET, SAND = '#BCCA32', '#A3B422', '#EBD3A6', '#DFC08A'
STEEL, STEEL_LIGHT = '#DAD8D0', '#ECEAE2'


# ------------------------------------------------------------------ small drawing helpers
def smooth(pts):
    d = f'M {pts[0][0]:.1f},{pts[0][1]:.1f}'
    for i in range(1, len(pts)):
        p0 = pts[i - 2] if i > 1 else pts[i - 1]
        p1, p2 = pts[i - 1], pts[i]
        p3 = pts[i + 1] if i + 1 < len(pts) else pts[i]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C {c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d


def strand(rnd, x, y, ang, length, w, fill, ow=1.5):
    """One piece of bhujia: a short kinked noodle with an ink outline."""
    k = rnd.choice((2, 3, 3, 4))
    bend = rnd.uniform(-.9, .9)
    pts = []
    for i in range(k + 1):
        t = i / k
        side = math.sin(t * math.pi * rnd.choice((1, 1, 2))) * length * .16 * bend
        px = x + math.cos(ang) * length * (t - .5) + math.cos(ang + math.pi / 2) * side
        side = math.sin(t * math.pi * rnd.choice((1, 1, 2))) * length * .16 * bend
        py = y + math.sin(ang) * length * (t - .5) + math.sin(ang + math.pi / 2) * side
        pts.append((px, py))
    d = smooth(pts)
    cap = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
    return (f'<path d="{d}" {cap} stroke="{SYAHI}" stroke-width="{w + 2 * ow:.1f}"/>'
            f'<path d="{d}" {cap} stroke="{fill}" stroke-width="{w:.1f}"/>')


def flowers(items, leaf=DLIME):
    o = ''
    for x, h, kind in items:
        c1, c2 = (BHUJIA, M.ORANGE) if kind == 'marigold' else (RANI, KAGAZ)
        o += place(M.stem_flower(kind, h=h, c1=c1, c2=c2, leaf=leaf), x, 0, 1.25)
    return o


def kadhai():
    rnd = random.Random(3)
    heap = ''
    for _ in range(150):
        u, v = rnd.uniform(-1, 1), rnd.random()
        x = u * 66
        y = -14 - v * (34 * (1 - u * u)) + rnd.uniform(-3, 3)
        heap += strand(rnd, x, y, rnd.uniform(0, math.pi), rnd.uniform(12, 22), rnd.uniform(3.4, 4.4),
                       rnd.choice((BHUJIA, GOLD, BHUJIA)), ow=1.3)
    flames = ''.join(
        f'<path d="M {x},58 C {x - 13},44 {x - 6},30 {x},18 C {x + 7},30 {x + 13},44 {x},58 Z" fill="{c}" '
        f'stroke="{SYAHI}" stroke-width="3.2" stroke-linejoin="round"/>'
        for x, c in ((-34, M.ORANGE), (0, RANI), (34, M.ORANGE)))
    pan = (f'<path d="M -92,-8 C -78,60 78,60 92,-8 Z" fill="{NEEL}" stroke="{SYAHI}" stroke-width="4.2" stroke-linejoin="round"/>'
           f'<ellipse cx="0" cy="-8" rx="92" ry="15" fill="{NEEL_LIGHT}" stroke="{SYAHI}" stroke-width="4.2"/>'
           f'<path d="M -92,-8 C -116,-16 -116,12 -90,6" fill="none" stroke="{SYAHI}" stroke-width="5.4" stroke-linecap="round"/>')
    return flames + pan + heap


def camel_with_cans():
    cans = ''.join(
        f'<g transform="translate({x},-37) rotate({r})"><rect x="-5.5" y="-17" width="11" height="20" rx="1.6" fill="{c}" '
        f'stroke="{SYAHI}" stroke-width="1.7"/><rect x="-5.5" y="-19.5" width="11" height="4.6" rx="1.6" fill="#DADADD" '
        f'stroke="{SYAHI}" stroke-width="1.4"/></g>'
        for x, r, c in ((-13, -7, PUDINA), (-1, 2, RANI), (10, 9, NEEL)))
    return cans + M.camel(body=BHUJIA, saddle=RANI, sw=3.4)


def thali(r=500):
    rnd = random.Random(9)
    plate = (f'<circle r="{r}" fill="{STEEL}" stroke="{SYAHI}" stroke-width="7"/>'
             f'<circle r="{r - 46}" fill="{STEEL_LIGHT}" stroke="{SYAHI}" stroke-width="3.4"/>'
             f'<circle r="{r - 92}" fill="none" stroke="{SYAHI}" stroke-width="2.2" opacity=".55"/>'
             f'<path d="M {-r + 70},-120 A {r - 70},{r - 70} 0 0 1 -190,{-r + 92}" fill="none" stroke="#fff" '
             f'stroke-width="12" stroke-linecap="round" opacity=".8"/>')
    heap = ''
    for _ in range(620):
        a = rnd.uniform(0, 2 * math.pi)
        d = abs(rnd.gauss(0, 1)) * 150
        if d > 330:
            continue
        heap += strand(rnd, math.cos(a) * d, -20 + math.sin(a) * d * .92, rnd.uniform(0, math.pi), rnd.uniform(26, 46),
                       rnd.uniform(6, 7.6), rnd.choice((BHUJIA, GOLD, BHUJIA, DEEP_GOLD)), ow=1.7)
    return plate + heap


def falling():
    rnd = random.Random(9)
    o = ''
    for _ in range(46):
        t = rnd.random()
        x = 30 + t * 520 + rnd.uniform(-60, 60)
        y = 20 + t * 520 + rnd.uniform(-70, 70)
        o += strand(rnd, x, y, math.pi * .28 + rnd.uniform(-.2, .2), rnd.uniform(26, 42), rnd.uniform(5.4, 6.6),
                    rnd.choice((BHUJIA, GOLD)), ow=1.6)
    return o


def rain(width=1700):
    rnd = random.Random(4)
    o = ''
    for _ in range(150):
        x, y = rnd.uniform(10, width - 10), rnd.uniform(150, 420)
        o += strand(rnd, x, y, math.pi / 2 + rnd.uniform(-.12, .12), rnd.uniform(26, 44), rnd.uniform(5, 6.4),
                    rnd.choice((BHUJIA, GOLD, BHUJIA)), ow=1.6)
    return o


def cloud_band(width=1700):
    return (f'<rect x="-20" y="-20" width="{width + 40}" height="140" fill="{NEEL}"/>'
            + M.cloud_band(-20, width + 20, 132, fill=NEEL, sw=5, lobe=120, depth=44, seed=5))


def shelf():
    return (f'<path d="M 24,0 L 572,0 L 596,32 L 0,32 Z" fill="{KAGAZ}" stroke="{SYAHI}" stroke-width="5" stroke-linejoin="round"/>'
            f'<path d="M 0,32 L 596,32 L 596,62 L 0,62 Z" fill="{PURANA}" stroke="{SYAHI}" stroke-width="5" stroke-linejoin="round"/>')


def arrow():
    rnd = random.Random(5)
    (x0, y0), (x1, y1) = (0, 0), (66, -38)
    mx, my, dx, dy = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
    cx, cy = mx + dy * .28, my - dx * .28
    pts = []
    for i in range(7):
        t = i / 6
        pts.append(((1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1 + rnd.uniform(-1.6, 1.6),
                    (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1 + rnd.uniform(-1.6, 1.6)))
    a = math.atan2(y1 - cy, x1 - cx)
    h1 = (x1 - 21 * math.cos(a - .5), y1 - 21 * math.sin(a - .5))
    h2 = (x1 - 21 * math.cos(a + .55), y1 - 21 * math.sin(a + .55))
    cap = f'fill="none" stroke="{SYAHI}" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"'
    return (f'<path d="{smooth(pts)}" {cap}/>'
            f'<path d="M {h1[0]:.1f},{h1[1]:.1f} L {x1},{y1} L {h2[0]:.1f},{h2[1]:.1f}" {cap}/>')


def banner_cloth(spec):
    return M.ribbon_hi('', w=spec['w'], h=spec['h'], bow=spec['bow'], fs=spec['fs'], tail=spec['tail'], sw=5.6)


# ------------------------------------------------------------------ the pieces
# name: (svg in scene units, drawn around the piece's origin; box to render: x0, y0, x1, y1)
def drawn_pieces():
    banners = json.loads((ROOT / 'carriers' / 'banners.json').read_text())
    ridge = ('M -10,792 C 260,742 520,836 820,790 C 1100,748 1280,700 1560,752 C 1800,796 2000,728 2210,772 '
             'L 2210,1010 L -10,1010 Z')
    front = 'M -10,936 C 300,886 700,966 1100,916 C 1500,870 1900,952 2210,902 L 2210,1010 L -10,1010 Z'
    line = f'stroke="{SYAHI}" stroke-width="5" stroke-linejoin="round"'
    pieces = {
        'cloud-big': (place(M.cloud(sw=4.6), 0, 0, 1.25), (-160, -110, 160, 110)),
        'cloud-small': (place(M.cloud_small(fill=KAGAZ, sw=4.4), 0, 0, 1.2), (-120, -90, 120, 90)),
        'crane': (place(M.crane(sw=4.0), 0, 0, .95), (-100, -90, 110, 60)),
        'flowers-three': (flowers(((0, 84, 'marigold'), (66, 64, 'lotus'), (128, 92, 'marigold'))), (-70, -190, 200, 14)),
        'flowers-two': (flowers(((0, 62, 'lotus'), (60, 90, 'marigold'))), (-70, -190, 130, 14)),
        'sun': (place(M.sun_mooch(sw=1.15), 0, 0, 6.4), (-360, -360, 360, 360)),
        'camel': (place(camel_with_cans(), 0, 0, 1.7), (-120, -130, 140, 90)),
        'kadhai': (place(kadhai(), 0, 0, 1.5), (-200, -120, 170, 110)),
        'dune-ridge': (f'<path d="{ridge}" fill="{RET}" {line}/>', (-20, 680, 2220, 1016)),
        'dune-front': (f'<path d="{front}" fill="{SAND}" {line}/>', (-20, 860, 2220, 1016)),
        'buti': (place(M.buti(fill=RANI, sw=3.2), 0, 0, 1.2), (-70, -110, 70, 40)),
        'kite-yellow': (place(M.kite(c1=BHUJIA, c2=KAGAZ, sw=4.4), 0, 0, 1.5), (-70, -80, 70, 200)),
        'kite-green': (place(M.kite(c1=PUDINA, c2=KAGAZ, sw=4.4), 0, 0, 1.3), (-70, -80, 70, 180)),
        'cloud-band': (cloud_band(), (-20, -20, 1720, 200)),
        'bolt': (place(M.bolt(sw=4.4), 0, 0, 1.5), (-50, -80, 50, 80)),
        'rain': (rain(), (0, 110, 1700, 460)),
        'shelf': (shelf(), (-10, -10, 606, 72)),
        'thali': (thali(), (-520, -520, 520, 520)),
        'falling': (falling(), (-60, -80, 680, 660)),
        'arrow': (arrow(), (-14, -60, 84, 14)),
        'fish': (M.fish(body=BHUJIA, head=RANI, fin=PUDINA, sw=4.8), (-110, -70, 110, 70)),
    }
    for name, spec in banners.items():
        half = spec['w'] / 2 + spec['tail'] + 20
        pieces[f'banner-{name}'] = (banner_cloth(spec), (-half, -spec['h'], half, spec['h'] + 40))
    return pieces


def page_html(svg, box, k, wobble=True):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    filt = (f'<filter id="wob" filterUnits="userSpaceOnUse" x="{x0 - 20}" y="{y0 - 20}" width="{w + 40}" height="{h + 40}">'
            '<feTurbulence type="fractalNoise" baseFrequency="0.024" numOctaves="2" seed="4" result="n"/>'
            '<feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>')
    body = f'<g filter="url(#wob)">{svg}</g>' if wobble else svg
    return ('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block}</style>'
            f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w * k:.0f}" '
            f'height="{h * k:.0f}" viewBox="{x0} {y0} {w} {h}"><defs>{filt}</defs>{body}</svg>')


def shoot(browser, html, w, h):
    page = browser.new_page(viewport={'width': int(w), 'height': int(h)}, device_scale_factor=1)
    tmp = OUT / '_page.html'
    tmp.write_text(html)
    page.goto(f'file://{tmp}')
    page.wait_for_timeout(250)
    tmp_png = OUT / '_shot.png'
    page.screenshot(path=str(tmp_png), omit_background=True, clip={'x': 0, 'y': 0, 'width': int(w), 'height': int(h)})
    page.close()
    im = Image.open(tmp_png).convert('RGBA')
    tmp.unlink()
    tmp_png.unlink()
    return im


def crop(im, box, k, pad=4):
    """Crop to the painted area and return (image, entry) with the origin in units."""
    x0, y0 = box[0], box[1]
    alpha = np.asarray(im)[..., 3]
    ys, xs = np.where(alpha > 6)
    left, top = max(0, xs.min() - pad), max(0, ys.min() - pad)
    right, bottom = min(im.width, xs.max() + 1 + pad), min(im.height, ys.max() + 1 + pad)
    out = im.crop((left, top, right, bottom))
    entry = {'w': round(out.width / k, 2), 'h': round(out.height / k, 2),
             'ox': round(float(-x0 - left / k), 2), 'oy': round(float(-y0 - top / k), 2)}
    return out, entry


# ------------------------------------------------------------------ pieces cut from the label art
INK = np.array([116, 28, 36], np.float32)


def clean_fringe(rgba):
    """The cut-out kept a thin band of the label's pink ground outside the ink outline. Take it off."""
    import cv2
    a = rgba.astype(np.float32)
    R, G, B, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    pinkish = (R > 140) & (G < 152) & (B > 95) & (R - G > 38) & (al > 0)
    outside = (al < 20).astype(np.uint8)
    kernel = np.ones((3, 3), np.uint8)
    grow = (cv2.dilate(outside, kernel, iterations=3) > 0) & pinkish
    for _ in range(36):
        nxt = (cv2.dilate(grow.astype(np.uint8), kernel) > 0) & pinkish
        if (nxt == grow).all():
            break
        grow = nxt
    soft = cv2.GaussianBlur(grow.astype(np.float32), (0, 0), 1.1)
    out = a.copy()
    out[..., 3] = al * np.clip(1 - soft * 1.6, 0, 1)
    return np.clip(out, 0, 255).astype(np.uint8)


def fit_dome(alpha, y1=380):
    """The turban's outline is close to an ellipse. Fit one to the part the label shows."""
    pts = []
    for y in range(0, y1, 4):
        xs = np.where(alpha[y, 800:2800] > 128)[0] + 800
        pts += [(xs.min(), y), (xs.max(), y)]
    pts = np.array(pts, np.float64)
    X, Y = pts[:, 0], pts[:, 1]
    p, q, r, s = np.linalg.lstsq(np.c_[Y ** 2, X, Y, np.ones_like(X)], -X ** 2, rcond=None)[0]
    cx, cy = -q / 2, -r / (2 * p)
    A2 = cx ** 2 + p * cy ** 2 - s
    return float(cx), float(cy), math.sqrt(A2), math.sqrt(A2 / p)


def ink_lines(row, x0, x1):
    """The middles of the thin ink lines a row of the picture crosses between x0 and x1."""
    dark = row[x0:x1, :3].sum(-1) < 330
    mids, start = [], None
    for i, d in enumerate(dark):
        if d and start is None:
            start = i
        if not d and start is not None:
            if 2 <= i - start <= 30:
                mids.append(x0 + (start + i - 1) / 2)
            start = None
    return mids


def turban_cap(rgba, seed=7):
    """The label's top edge cuts the turban flat. On a page that flat cut shows, so the missing top is drawn
    in here: the outline is carried round as an ellipse, and each stripe is carried on at its own lean.
    Returns the taller picture and how many rows were added above the old top."""
    import cv2
    a = rgba.astype(np.float32)
    H, W = a.shape[:2]
    cx, cy, A, B = fit_dome(a[..., 3])
    P = int(math.ceil(B - cy)) + 14
    k0 = 10  # the old row the new top grows from
    xs = np.arange(W, dtype=np.float32)
    inside = np.where(a[k0, :, 3] > 250)[0]
    # the stripes lie between the outline's two bands of ink
    dark = a[k0, :, :3].sum(-1) < 330
    xl = inside.min()
    while not dark[xl]:
        xl += 1
    while dark[xl]:
        xl += 1
    xr = inside.max()
    while not dark[xr]:
        xr -= 1
    while dark[xr]:
        xr -= 1
    xl, xr = xl + 8, xr - 8
    # how far each ink line leans: where it crosses row k0, and where it crosses a row 60 below
    drop = 60
    top, low = ink_lines(a[k0], xl, xr), ink_lines(a[k0 + drop], xl - 200, xr)
    lean_x, lean = [], []
    for x1 in top:
        guess = x1 - drop / math.tan(math.radians(33))
        near = min(low, key=lambda x2: abs(x2 - guess), default=None)
        if near is not None and abs(near - guess) < 30:
            lean_x.append(x1)
            lean.append((x1 - near) / drop)
    if len(lean) < 3:
        lean_x, lean = [xl, xr], [1 / math.tan(math.radians(33))] * 2
    cot = cv2.GaussianBlur(np.interp(xs, lean_x, lean).astype(np.float32)[None, :], (0, 0), 40)[0]
    # one clean line of colour to grow the stripes from: a few old rows, each slid along the stripes onto row k0
    stack = [np.stack([np.interp(xs - (k - k0) * cot, xs, a[k, :, c]) for c in range(3)], -1) for k in range(k0, k0 + 14)]
    profile = cv2.bilateralFilter(np.median(np.stack(stack), 0)[None].astype(np.float32), 9, 28, 4)[0]
    profile[:xl] = np.median(profile[xl:xl + 14], 0)
    profile[xr:] = np.median(profile[xr - 14:xr], 0)
    rows = np.arange(-P, k0 + 1).astype(np.float32)
    up = (k0 - rows)[:, None]
    rng = np.random.default_rng(seed)
    wob = cv2.GaussianBlur(rng.standard_normal((len(rows), W)).astype(np.float32), (0, 0), 50)
    wob *= 4.0 / (np.abs(wob).max() + 1e-6) * np.clip(up / 70.0, 0, 1)
    # each new pixel sits on a line that left row k0 at src:  x = src + up * cot(src)
    src = np.repeat(xs[None, :], len(rows), 0) - up * 1.5
    for _ in range(8):
        src = xs[None, :] - up * np.interp(src.ravel(), xs, cot).reshape(src.shape)
    src = src + wob
    cap = np.stack([np.interp(src.ravel(), xs, profile[:, c]).reshape(src.shape) for c in range(3)], -1).astype(np.float32)
    # paper grain, fine and soft, to sit with the old part
    fine = cv2.GaussianBlur(rng.standard_normal(cap.shape[:2]).astype(np.float32), (0, 0), 0.9)
    soft = cv2.GaussianBlur(rng.standard_normal(cap.shape[:2]).astype(np.float32), (0, 0), 3.2)
    cap += (fine / fine.std() * 3.6 + soft / soft.std() * 3.0)[..., None]
    # the dome and its ink line, a little uneven like the drawn one, passing through the old outline's two ends
    yy, xx = np.meshgrid(rows, xs, indexing='ij')
    ang = np.arctan2(yy - cy, xx - cx)
    wav = 1.3 * np.sin(ang * 17 + 1.3) + 0.8 * np.sin(ang * 41 + 0.4)
    reach = math.sqrt(1 - ((k0 - cy) / B) ** 2)
    half = np.where(xx < cx, (cx - inside.min()) / reach, (inside.max() - cx) / reach)
    rad = np.sqrt(((xx - cx) / half) ** 2 + ((yy - cy) / B) ** 2)
    edge = (1 - rad) * (half + B) / 2 + wav * np.clip(up / 60.0, 0, 1)
    alpha = np.clip(edge + 0.5, 0, 1)
    ink = np.clip((19.0 + 0.6 * wav - edge) + 0.5, 0, 1)
    cap = cap * (1 - ink[..., None]) + INK * ink[..., None]
    out = np.zeros((H + P, W, 4), np.float32)
    out[P:] = a
    n = len(rows)
    new = np.dstack([np.clip(cap, 0, 255), alpha * 255])
    t = np.clip(up / 9.0, 0, 1)[..., None]  # hand over from new to old across the last rows
    out[:n] = new * t + out[:n] * (1 - t)
    return np.clip(out, 0, 255).astype(np.uint8), P


def moustache_man(browser):
    """The face from the Peri Peri label. Three things are done to it here. The pink fringe the cut-out left
    round it comes off. The turban gets the top the label's edge cut away. And the moustache, which ran to
    both edges of the label, has its two ends cut to a taper. 1900 units wide in the road scene."""
    src = ART / 'label-art' / 'moustache-man.png'
    art = clean_fringe(np.asarray(Image.open(src).convert('RGBA')))
    art, P = turban_cap(art)
    whole = OUT / '_face.png'
    Image.fromarray(art, 'RGBA').save(whole)
    H0 = art.shape[0] - P
    H, W = art.shape[:2]
    xa, xb, yt, yb, ym = W * .075, W * .925, P + H0 * .54, P + H0 * .83, P + H0 * .705
    clip = (f'<clipPath id="c" clipPathUnits="userSpaceOnUse"><rect x="{xa}" y="-5" width="{xb - xa}" height="{H + 10}"/>'
            f'<path d="M {xa + 1},{yt} C {W * .05},{yt + 15} {W * .022},{ym - 97} 11,{ym + 11} C {W * .03},{ym + 64} {W * .05},{yb - 19} {xa + 1},{yb} Z"/>'
            f'<path d="M {xb - 1},{yt} C {W * .95},{yt + 15} {W * .978},{ym - 97} {W - 11},{ym + 11} C {W * .97},{ym + 64} {W * .95},{yb - 19} {xb - 1},{yb} Z"/></clipPath>')
    html = ('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}svg{display:block}</style>'
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{clip}</defs>'
            f'<image href="file://{whole}" width="{W}" height="{H}" clip-path="url(#c)"/></svg>')
    im = shoot(browser, html, W, H)
    whole.unlink()
    # the turban's old top, in units: scenes that place the banner over the old lettering count from here
    return im, {'w': 1900, 'h': round(1900 * H / W, 2), 'ox': 0, 'oy': 0, 'capTop': round(1900 * P / W, 2)}


def tiger():
    im = Image.open(ART / 'label-art' / 'tiger.png').convert('RGBA')
    return im, {'w': 1360, 'h': round(1360 * im.height / im.width, 2), 'ox': 0, 'oy': 0}


def rain_city():
    """The lower part of the Classic label: the man, the peacock and the city as one flat picture. Its top edge
    is faded so it melts into the scene's ground. 1700 units wide in the rain scene."""
    im = Image.open(ART / 'label-art' / 'rain-scene.png').convert('RGB')
    W, H = im.size
    part = im.crop((0, int(H * .44), W, H))
    a = np.asarray(part).astype(np.float32)
    alpha = np.full(a.shape[:2], 255, np.float32)
    ramp = int(part.height * .16)
    alpha[:ramp, :] = (np.linspace(0, 1, ramp)[:, None] ** 1.4) * 255
    out = Image.fromarray(np.dstack([a, alpha]).astype(np.uint8), 'RGBA')
    return out, {'w': 1700, 'h': round(1700 * out.height / out.width, 2), 'ox': 0, 'oy': 0}


def umbrella_man():
    """The man with the umbrella, cut out of the same flat picture for the founders. A rough cut-out."""
    import cv2
    im = cv2.imread(str(ART / 'label-art' / 'rain-scene.png'))
    H, W = im.shape[:2]
    x0, x1 = int(W * .335), int(W * .60)
    y0, y1 = int(H * .44 + (H * .56) * .10), int(H * .44 + (H * .56) * .86)
    roi = im[y0:y1, x0:x1].copy()
    h, w = roi.shape[:2]
    hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)
    mint = cv2.inRange(hsv, (40, 40, 120), (75, 140, 220))
    pink = cv2.inRange(hsv, (155, 110, 140), (179, 255, 255))
    dark = cv2.inRange(hsv, (0, 0, 0), (179, 255, 95))
    yy, xx = np.mgrid[0:h, 0:w]
    fy, fx = yy / h, xx / w
    mask = np.full((h, w), cv2.GC_PR_FGD, np.uint8)
    mask[mint > 0] = cv2.GC_PR_BGD
    mask[(pink > 0) & (fy < .46) & (fx < .36)] = cv2.GC_FGD                      # his turban
    mask[(pink > 0) & (fy > .74)] = cv2.GC_BGD                                   # domes and the wall
    mask[(dark > 0) & (fy > .86) & (fy < .955) & (fx > .18) & (fx < .50)] = cv2.GC_FGD   # his shoes
    mask[:, :int(w * .01)] = cv2.GC_BGD
    mask[:, int(w * .90):] = cv2.GC_BGD
    mask[:int(h * .02), :] = cv2.GC_BGD
    mask[int(h * .965):, :] = cv2.GC_BGD
    bgd, fgd = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    cv2.grabCut(roi, mask, None, bgd, fgd, 8, cv2.GC_INIT_WITH_MASK)
    fg = ((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD)).astype(np.uint8)
    _, lab, stats, _ = cv2.connectedComponentsWithStats(fg, 8)
    fg = (lab == 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
    flood = fg.copy()
    cv2.floodFill(flood, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 2)
    fg[flood == 0] = 1
    # Filling the holes also fills the pockets of sky that the figure encloses, such as the one between his arm,
    # his side and the umbrella's handle. Those are sky, so they come back out: on any ground but the picture's
    # own green they would show as a green patch.
    sky = cv2.inRange(hsv, (38, 30, 110), (95, 160, 235))
    sky = cv2.morphologyEx(sky, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    sky = cv2.dilate(sky, np.ones((3, 3), np.uint8))
    fg[sky > 0] = 0
    alpha = cv2.GaussianBlur(fg * 255, (0, 0), 1.1)
    out = Image.fromarray(np.dstack([cv2.cvtColor(roi, cv2.COLOR_BGR2RGB), alpha]), 'RGBA')
    box = out.getbbox()
    out = out.crop(box)
    k = W / 1700  # pixels per unit in the rain scene
    return out, {'w': round(out.width / k, 2), 'h': round(out.height / k, 2), 'ox': 0, 'oy': 0}


# ------------------------------------------------------------------ grounds
def write_grounds():
    pat = ROOT / 'public' / 'patterns'
    pat.mkdir(parents=True, exist_ok=True)

    def jeera(colour):
        return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122 104" width="122" height="104">'
                f'{place(M.jeera_sil(colour), 30, 26, .84, -36)}{place(M.jeera_sil(colour), 91, 78, .84, 36)}'
                f'<circle cx="91" cy="22" r="3.4" fill="{colour}"/><circle cx="30" cy="77" r="3.4" fill="{colour}"/></svg>')
    (pat / 'jeera-pudina.svg').write_text(jeera(DLIME))
    (pat / 'jeera-rani.svg').write_text(jeera(GEHRI))
    (pat / 'dots-ret.svg').write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 70" width="80" height="70">'
        f'<circle cx="20" cy="17" r="3" fill="{RET}"/><circle cx="60" cy="52" r="3" fill="{RET}"/></svg>')
    # the paper grain: black speckle at very low alpha, laid over everything painted
    import cv2
    rng = np.random.default_rng(7)
    tile = np.tile(rng.random((128, 128)).astype(np.float32), (3, 3))     # blur a 3 by 3 tiling so the edges wrap
    noise = cv2.GaussianBlur(tile, (0, 0), .7)[128:256, 128:256]
    noise = (noise - noise.min()) / (noise.max() - noise.min())
    alpha = np.clip((noise - .35) * 2.2, 0, 1) * 30
    grain = np.zeros((128, 128, 4), np.uint8)
    grain[..., 3] = alpha.astype(np.uint8)
    tex = ROOT / 'public' / 'textures'
    tex.mkdir(parents=True, exist_ok=True)
    Image.fromarray(grain, 'RGBA').save(tex / 'grain.png')


def write_icons():
    """The site's icon, for browser tabs and phone home screens: the fish from the label's border on syahi.
    A stand-in like the rest, until there is a brand mark for it."""
    fish = Image.open(OUT / 'fish.png').convert('RGBA')
    app = ROOT / 'app'

    def icon(size, radius):
        big = size * 4
        tile = Image.new('RGBA', (big, big), (0, 0, 0, 0))
        mask = Image.new('L', (big, big), 0)
        from PIL import ImageDraw
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, big - 1, big - 1), radius=int(big * radius), fill=255)
        tile.paste(Image.new('RGBA', (big, big), SYAHI), (0, 0), mask)
        w = int(big * .92)
        f = fish.resize((w, round(w * fish.height / fish.width)), Image.LANCZOS)
        tile.alpha_composite(f, ((big - w) // 2, (big - f.height) // 2))
        return tile.resize((size, size), Image.LANCZOS)

    icon(192, .2).save(app / 'icon.png')
    icon(180, 0).convert('RGB').save(app / 'apple-icon.png')
    icon(48, .2).save(app / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])


def main(only):
    OUT.mkdir(parents=True, exist_ok=True)
    manifest_path = OUT / 'pieces.json'
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    drawn = drawn_pieces()
    cut = {'tiger': lambda b: tiger(), 'moustache-man': moustache_man,
           'rain-city': lambda b: rain_city(), 'umbrella-man': lambda b: umbrella_man()}
    if only == ['grounds']:
        return write_grounds()
    if only == ['icons']:
        return write_icons()
    names = only or list(drawn) + list(cut)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', args=['--no-sandbox', '--allow-file-access-from-files'])
        for name in names:
            if name in drawn:
                svg, box = drawn[name]
                k = 3.0 if name == 'fish' else K
                im = shoot(browser, page_html(svg, box, k), (box[2] - box[0]) * k, (box[3] - box[1]) * k)
                im, entry = crop(im, box, k)
            else:
                im, entry = cut[name](browser)
            im.save(OUT / f'{name}.png')
            manifest[name] = entry
            print(f'{name:16s} {im.width:5d} x {im.height:<5d} {entry}')
        browser.close()
    manifest_path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + '\n')
    write_grounds()


if __name__ == '__main__':
    main(sys.argv[1:])
