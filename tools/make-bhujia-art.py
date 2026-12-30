#!/usr/bin/env python3
"""
Pictures in which something is made of bhujia, drawn as bhujia is: thin strands (tools/bhujia.py).

  python3 tools/make-bhujia-art.py

Writes
  art/drawings/moustache-man.png   the Peri Peri label's man, his moustache filled with fine strands in place
                                   of the label's fat weave. The label's own outline round it is kept.
                                   Diksha, 30 December 2026: "Change the moustache to the fine texture."

The label art as it came is in art/sources/ and is never written to.
"""
import pathlib, sys
import numpy as np, cv2
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bhujia

ROOT = pathlib.Path(__file__).resolve().parent.parent
ring = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))


def moustache():
    im = np.array(Image.open(ROOT / 'art/sources/moustache-man-woven.png').convert('RGBA'))
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2HSV)
    h, s, v, a = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int), im[..., 3]
    H, W = a.shape
    # the weave: bhujia and skin share a hue, and bhujia is the saturated one (the same test as make-film-art.py)
    weave = ((a > 200) & (h >= 8) & (h <= 30) & (s > 150) & (v > 110)).astype(np.uint8) * 255
    m = cv2.morphologyEx(weave, cv2.MORPH_CLOSE, ring(13))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, ring(11))
    n, lab, stats, cent = cv2.connectedComponentsWithStats(m, 8)
    lower = [i for i in range(1, n) if stats[i][1] + stats[i][3] > H * 0.8]
    halves = sorted(lower, key=lambda i: -stats[i][4])[:2]
    body = np.isin(lab, halves).astype(np.uint8) * 255

    # his earring is the same gold and touches the moustache: it stays as painted
    ear = np.zeros((H, W), np.uint8)
    cv2.circle(ear, (2258, 1277), 57, 255, -1)

    # what is filled: the weave, its dark gaps, and the tips of its outer grains; never the outline round it
    fill = cv2.dilate(body, ring(7))
    cnts, _ = cv2.findContours(fill, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    solid = np.zeros_like(fill)
    cv2.drawContours(solid, cnts, -1, 255, -1)
    holes = solid & ~fill                       # small gaps in the weave are bhujia too; his nose is not
    n2, lab2, stats2, _ = cv2.connectedComponentsWithStats(holes, 8)
    for i in range(1, n2):
        if stats2[i][4] < 900:
            fill[lab2 == i] = 255
    fill[ear > 0] = 0
    fill[a < 128] = 0

    thick = 6.5      # of a picture 3550 across: the strands the film pours are this size when the camera has drawn back
    x0, y0, bw, bh = cv2.boundingRect(fill)
    pad = 40
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
    x1, y1 = min(W, x0 + bw + 2 * pad), min(H, y0 + bh + 2 * pad)
    rgb, alpha = bhujia.tangle(fill[y0:y1, x0:x1], thick, seed=1877)
    out = im.copy()
    out[y0:y1, x0:x1] = bhujia.lay(out[y0:y1, x0:x1], rgb, alpha)

    # the label's outline round it, drawn again where the strands now end, in the label's own maroon
    rim = cv2.dilate(body, ring(25)) & ~cv2.dilate(body, ring(9))
    dark = (rim > 0) & (a > 200) & (v < 170) & (s > 120) & ((h < 8) | (h > 160))
    maroon = tuple(int(c) for c in np.median(im[dark][:, :3], axis=0))
    cnts, _ = cv2.findContours(fill, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    line = np.zeros((H, W), np.uint8)
    cv2.drawContours(line, cnts, -1, 255, 9, cv2.LINE_AA)
    line[a < 8] = np.minimum(line[a < 8], cv2.dilate(fill, ring(9))[a < 8])     # never out onto the bare ground beyond the old outline
    flat = np.empty((H, W, 3), np.uint8); flat[:] = maroon
    out = bhujia.lay(out, flat, line)

    # the fat crumbs under it give way to a few loose strands
    loose_bits = cv2.morphologyEx(weave, cv2.MORPH_CLOSE, ring(5)) & ~cv2.dilate(fill, ring(31))
    loose_bits[: int(H * 0.5)] = 0
    loose_bits[ear > 0] = 0
    nc, labc, statsc, centc = cv2.connectedComponentsWithStats(loose_bits, 8)
    spots = np.zeros((H, W), np.uint8)
    cleared = 0
    for i in range(1, nc):
        if statsc[i][4] > 6000:
            continue
        blob = (labc == i).astype(np.uint8) * 255
        around = cv2.dilate(blob, ring(41)) & ~cv2.dilate(blob, ring(27))
        if a[around > 0].mean() > 40:
            continue                              # it lies on something painted: leave it be
        out[cv2.dilate(blob, ring(23)) > 0] = 0
        if statsc[i][4] > 120:
            cv2.circle(spots, (int(centc[i][0]), int(centc[i][1])), 15, 255, -1)
        cleared += 1
    rgb, alpha = bhujia.loose((H, W), spots, thick, seed=30, cover=1.3)
    out = bhujia.lay(out, rgb, alpha)

    out[ear > 0] = im[ear > 0]
    Image.fromarray(out).save(ROOT / 'art/drawings/moustache-man.png', optimize=True)
    print('moustache-man: filled', int((fill > 0).sum()), 'pixels with strands', thick, 'px thick; outline', maroon, ';', cleared, 'crumbs cleared')
    return fill


if __name__ == '__main__':
    moustache()
