"""Cut the four typefaces down to the scripts the site uses.

Run from the repository root:  python3 tools/subset-fonts.py
Needs fonttools and brotli. Writes woff2 files to public/fonts/. The output is
committed, so the site build never depends on Python. Run it again only when a
typeface changes.
"""
import os
from fontTools import subset
from fontTools.ttLib import TTFont

SRC, OUT = 'art/fonts', 'public/fonts'
LATIN = 'U+0020-007E,U+00A0-00FF,U+2018-201D,U+2026,U+20B9'
DEVANAGARI = 'U+0900-097F,U+200C-200D,U+25CC'
CAPS = 'U+0020-005F'  # Anton sets only the wordmark, stamps and ticket numbers

JOBS = [
    ('RozhaOne-Regular.ttf', 'rozha-one-latin.woff2', LATIN),
    ('RozhaOne-Regular.ttf', 'rozha-one-devanagari.woff2', DEVANAGARI),
    ('TiroDevanagariHindi-Regular.ttf', 'tiro-latin.woff2', LATIN),
    ('TiroDevanagariHindi-Regular.ttf', 'tiro-devanagari.woff2', DEVANAGARI),
    ('Kalam-Regular.ttf', 'kalam-400-latin.woff2', LATIN),
    ('Kalam-Bold.ttf', 'kalam-700-latin.woff2', LATIN),
    ('Anton-Regular.ttf', 'anton-caps.woff2', CAPS),
]

os.makedirs(OUT, exist_ok=True)
for src, out, ranges in JOBS:
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']       # keep every shaping rule: Devanagari needs them
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]   # keep the copyright and licence lines
    opts.notdef_outline = True
    opts.hinting = False
    font = TTFont(os.path.join(SRC, src))
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=subset.parse_unicodes(ranges))
    sub.subset(font)
    font.flavor = 'woff2'
    path = os.path.join(OUT, out)
    font.save(path)
    print(f'{out:32s} {os.path.getsize(path) / 1024:6.1f} KB')
