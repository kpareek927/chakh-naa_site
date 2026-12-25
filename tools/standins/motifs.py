"""Chakh-Naa motif library. Every motif is drawn around (0,0), roughly 100 units wide,
facing right where it has a direction. Functions return SVG markup (no outer <svg>)."""
import math, itertools

INK = '#6E1820'
CREAM = '#F6E3BE'
PINK = '#D43D70'
DPINK = '#B92C5C'
LIME = '#BCCA32'
DLIME = '#A3B422'
YEL = '#EBA41E'
GOLD = '#F0B84A'
NAVY = '#2A2F58'
MINT = '#90B988'
DMINT = '#74A377'
ORANGE = '#DD771D'
TEAL = '#2F7F86'

_uid = itertools.count(1)


def uid(p='c'):
    return f'{p}{next(_uid)}'


def st(sw=4, color=INK, fill=None):
    f = f' fill="{fill}"' if fill is not None else ' fill="none"'
    return f'{f} stroke="{color}" stroke-width="{sw:.2f}" stroke-linejoin="round" stroke-linecap="round"'


def place(content, x=0, y=0, s=1.0, r=0.0, flip=False):
    sx = -s if flip else s
    return f'<g transform="translate({x:.1f},{y:.1f}) rotate({r:.1f}) scale({sx:.3f},{s:.3f})">{content}</g>'


def smooth(pts, closed=False):
    """Catmull-Rom spline through pts -> cubic bezier path data."""
    n = len(pts)
    if n < 3:
        return 'M ' + ' L '.join(f'{x:.2f},{y:.2f}' for x, y in pts)
    d = f'M {pts[0][0]:.2f},{pts[0][1]:.2f}'
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[0]
        p1 = pts[i % n]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[-1]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C {c1[0]:.2f},{c1[1]:.2f} {c2[0]:.2f},{c2[1]:.2f} {p2[0]:.2f},{p2[1]:.2f}'
    return d + (' Z' if closed else '')


def spiral(cx, cy, r0, r1, turns, a0=0.0, cw=True):
    n = max(8, int(turns * 20))
    pts = []
    for i in range(n + 1):
        t = i / n
        a = math.radians(a0) + (1 if cw else -1) * 2 * math.pi * turns * t
        r = r0 + (r1 - r0) * t
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return smooth(pts)


def scallop_ring(r, n, bulge=1.0, a0=0.0):
    """Closed ring of n outward round petals on radius r."""
    d = ''
    for i in range(n + 1):
        a = math.radians(a0) + 2 * math.pi * i / n
        x, y = r * math.cos(a), r * math.sin(a)
        if i == 0:
            d += f'M {x:.2f},{y:.2f}'
        else:
            chord = 2 * r * math.sin(math.pi / n)
            rr = chord / 2 * bulge
            d += f' A {rr:.2f},{rr:.2f} 0 0 1 {x:.2f},{y:.2f}'
    return d + ' Z'


# ---------------------------------------------------------------- fish
def fish(body=CREAM, head=YEL, fin=LIME, eye=CREAM, sw=4.6, scales=True, ink=INK):
    c = uid('fb')
    body_d = 'M -40,-5 C -24,-25 22,-27 50,0 C 22,27 -24,25 -40,5 Z'
    tail_d = 'M -37,-6 C -48,-9 -60,-20 -71,-28 C -63,-12 -63,12 -71,28 C -60,20 -48,9 -37,6 Z'
    dorsal_d = 'M -21,-18 Q -18,-33 -9,-30 Q -4,-38 5,-32 Q 11,-36 16,-21 Z'
    ventral_d = 'M -9,20 Q -6,32 4,29 Q 6,24 10,20 Z'
    o = f'<path d="{tail_d}"{st(sw, ink, fin)}/>'
    o += ''.join(f'<path d="{d}"{st(sw * .45, ink)}/>' for d in ('M -45,-4 L -62,-15', 'M -46,0 L -64,0', 'M -45,4 L -62,15'))
    o += f'<path d="{dorsal_d}"{st(sw, ink, fin)}/><path d="{ventral_d}"{st(sw, ink, fin)}/>'
    o += f'<clipPath id="{c}"><path d="{body_d}"/></clipPath>'
    o += f'<path d="{body_d}" fill="{body}"/>'
    inner = f'<path d="M 25,-32 C 15,-11 15,11 25,32 L 62,32 L 62,-32 Z" fill="{head}"/>'
    if scales:
        for j, y in enumerate((-17, -8.5, 0, 8.5, 17)):
            for x in range(-34, 20, 10):
                xx = x + (5 if j % 2 else 0)
                inner += f'<path d="M {xx},{y - 5:.1f} q -6.5,5 0,10"{st(sw * .42, ink)}/>'
    inner += f'<path d="M 25,-32 C 15,-11 15,11 25,32"{st(sw * .6, ink)}/>'
    o += f'<g clip-path="url(#{c})">{inner}</g>'
    o += f'<path d="{body_d}"{st(sw, ink)}/>'
    o += f'<circle cx="36" cy="-5" r="6.2"{st(sw * .55, ink, eye)}/><circle cx="37.2" cy="-5" r="2.6" fill="{ink}"/>'
    o += f'<path d="M 47.5,4 q -4,3.5 -8,2.5"{st(sw * .5, ink)}/>'
    return o


# ---------------------------------------------------------------- clouds
def cloud(fill=CREAM, curl=INK, sw=4.6, ink=INK, curl_w=None):
    d = ('M -62,12 C -73,4 -67,-11 -52,-9 C -55,-25 -34,-33 -22,-22 C -18,-39 11,-43 19,-24 '
         'C 29,-37 53,-31 50,-12 C 65,-14 73,2 62,12 C 54,22 38,20 32,13 C 24,23 4,23 -4,13 '
         'C -12,23 -32,21 -38,13 C -44,20 -56,19 -62,12 Z')
    cw = curl_w or sw * .55
    o = f'<path d="{d}"{st(sw, ink, fill)}/>'
    o += f'<path d="{spiral(-31, -6, 11, 2.2, 1.45, 200, True)}"{st(cw, curl)}/>'
    o += f'<path d="{spiral(1, -13, 13, 2.6, 1.5, 180, True)}"{st(cw, curl)}/>'
    o += f'<path d="{spiral(33, -5, 11, 2.2, 1.45, -20, False)}"{st(cw, curl)}/>'
    return o


def cloud_small(fill=CREAM, curl=INK, sw=4.6, ink=INK):
    d = ('M -34,10 C -45,4 -39,-11 -26,-8 C -27,-23 -6,-27 0,-14 C 8,-25 31,-19 26,-4 '
         'C 39,-4 41,10 30,12 C 20,19 -24,19 -34,10 Z')
    o = f'<path d="{d}"{st(sw, ink, fill)}/>'
    o += f'<path d="{spiral(-7, -2, 10, 2, 1.4, 190, True)}"{st(sw * .55, curl)}/>'
    o += f'<path d="{spiral(15, 1, 6.5, 1.6, 1.2, -10, False)}"{st(sw * .55, curl)}/>'
    return o


# ---------------------------------------------------------------- jeera
def jeera(fill=GOLD, sw=4.0, ink=INK, ridges=True):
    o = f'<path d="M -23,2 C -12,-10 12,-10 23,-1 C 12,9 -12,10 -23,2 Z"{st(sw, ink, fill)}/>'
    if ridges:
        o += f'<path d="M -15,-0.5 C -6,-4.5 8,-4.5 16,-1.5"{st(sw * .45, ink)}/>'
        o += f'<path d="M -14,3.5 C -5,2.5 7,2 15,1"{st(sw * .45, ink)}/>'
    o += f'<path d="M 23,-1 L 29.5,-4.5"{st(sw * .8, ink)}/>'
    return o


def jeera_sil(fill=DPINK):
    """Plain seed silhouette for tone-on-tone ground patterns."""
    return f'<path d="M -23,2 C -12,-10 12,-10 23,-1 C 12,9 -12,10 -23,2 Z" fill="{fill}"/>'


def jeera_sprig(stem=INK, dot=YEL, leaf=LIME, sw=3.7):
    o = f'<path d="M 0,50 C -5,26 5,8 0,-8"{st(sw, stem)}/>'
    # feathery leaves
    for (y, sgn) in ((30, -1), (18, 1), (40, 1)):
        x1 = sgn * 22
        o += f'<path d="M 0,{y} C {sgn * 8},{y - 6} {sgn * 15},{y - 6} {x1},{y - 15}"{st(sw * .7, stem)}/>'
        o += f'<path d="M {sgn * 10},{y - 5} l {sgn * 9},{-1}"{st(sw * .6, stem)}/>'
        o += f'<path d="M {sgn * 15},{y - 8} l {sgn * 3},{-9}"{st(sw * .6, stem)}/>'
    # umbel
    rays = [-160, -132, -106, -90, -74, -48, -20]
    for a in rays:
        L = 27 if a not in (-160, -20) else 21
        x, y = L * math.cos(math.radians(a)), -8 + L * math.sin(math.radians(a))
        o += f'<path d="M 0,-8 L {x:.1f},{y:.1f}"{st(sw * .6, stem)}/>'
        for da, rr in ((-28, 6.5), (0, 8), (28, 6.5)):
            xx = x + rr * math.cos(math.radians(a + da))
            yy = y + rr * math.sin(math.radians(a + da))
            o += f'<circle cx="{xx:.1f}" cy="{yy:.1f}" r="2.9"{st(sw * .45, stem, dot)}/>'
    return o


# ---------------------------------------------------------------- pagdi
def pagdi(c1=LIME, c2=YEL, c3=CREAM, plume=PINK, jewel=YEL, sw=4.6, ink=INK):
    c = uid('pg')
    dome = 'M -46,20 C -55,-2 -37,-35 -2,-39 C 31,-42 53,-18 46,16 C 30,28 -30,30 -46,20 Z'
    o = f'<path d="M -42,17 C -53,28 -46,41 -57,51 L -45,55 C -39,43 -42,31 -33,22 Z"{st(sw, ink, c2)}/>'
    o += f'<path d="M 17,-36 C 9,-55 20,-63 26,-52 C 30,-67 45,-63 41,-50 C 53,-56 57,-42 47,-37 C 38,-31 26,-32 17,-36 Z"{st(sw, ink, plume)}/>'
    o += ''.join(f'<path d="{d}"{st(sw * .45, ink)}/>' for d in ('M 24,-37 L 23,-50', 'M 31,-36 L 37,-51', 'M 38,-36 L 47,-44'))
    o += f'<clipPath id="{c}"><path d="{dome}"/></clipPath>'
    cols = [c1, c2, c3]
    inner = ''
    for k in range(-1, 8):
        yb = 44 - 13 * k
        d = f'M -62,{yb} Q -6,{yb - 30} 62,{yb - 60}'
        inner += f'<path d="{d}" fill="none" stroke="{cols[k % 3]}" stroke-width="13.6"/>'
    for k in range(-1, 8):
        yb = 44 - 13 * k + 6.5
        d = f'M -62,{yb} Q -6,{yb - 30} 62,{yb - 60}'
        inner += f'<path d="{d}"{st(sw * .42, ink)}/>'
    # front wrap band
    inner += f'<path d="M -52,10 C -22,-4 20,-4 54,6 L 54,34 L -52,34 Z"{st(sw * .6, ink, c3)}/>'
    inner += f'<path d="M -52,19 C -22,7 20,7 54,16"{st(sw * .42, ink)}/>'
    o += f'<path d="{dome}" fill="{c1}"/><g clip-path="url(#{c})">{inner}</g>'
    o += f'<path d="{dome}"{st(sw, ink)}/>'
    o += f'<circle cx="0" cy="-12" r="5.6"{st(sw * .6, ink, jewel)}/><circle cx="0" cy="-2" r="2.4" fill="{ink}"/>'
    return o


# ---------------------------------------------------------------- chilli
def chilli(fill=PINK, cap=LIME, sw=4.6, ink=INK):
    o = f'<path d="M -30,-9 C -8,-21 26,-11 41,13 C 22,2 -4,5 -22,11 C -35,13 -41,-3 -30,-9 Z"{st(sw, ink, fill)}/>'
    o += f'<path d="M -17,-6 C -3,-10 12,-6 23,1"{st(sw * .45, ink)}/>'
    o += f'<path d="M -37,-10 C -45,-15 -47,-23 -42,-29"{st(sw, ink)}/>'
    o += f'<path d="M -36,3 C -43,-6 -38,-17 -28,-13 C -23,-10 -24,-3 -28,0 Z"{st(sw * .9, ink, cap)}/>'
    return o


# ---------------------------------------------------------------- flowers
def marigold(c_out=YEL, c_in=ORANGE, sw=4.2, ink=INK, center=INK):
    o = f'<path d="{scallop_ring(27, 12, 1.05)}"{st(sw, ink, c_out)}/>'
    o += f'<path d="{scallop_ring(18, 9, 1.05, 20)}"{st(sw * .55, ink, c_in)}/>'
    o += f'<path d="{scallop_ring(9.5, 6, 1.05, 0)}"{st(sw * .5, ink, c_out)}/>'
    o += f'<circle r="2.6" fill="{center}"/>'
    return o


def lotus(c1=PINK, c2=CREAM, sw=4.2, ink=INK, leaf=None):
    pet = 'M 0,-36 C 13,-21 13,-2 0,11 C -13,-2 -13,-21 0,-36 Z'
    o = ''
    if leaf:
        o += f'<path d="M -52,13 C -40,2 -18,4 -8,13 Z"{st(sw, ink, leaf)}/><path d="M 52,13 C 40,2 18,4 8,13 Z"{st(sw, ink, leaf)}/>'
    for a, s, col in ((-62, .78, c2), (62, .78, c2), (-32, .92, c1), (32, .92, c1), (0, 1, c2)):
        o += f'<g transform="translate(0,11) rotate({a}) scale({s}) translate(0,-11)"><path d="{pet}"{st(sw / s, ink, col)}/></g>'
    o += f'<path d="M 0,-14 L 0,6"{st(sw * .45, ink)}/>'
    return o


def buti(fill=CREAM, sw=3.2, ink=INK, c2=YEL):
    """Small block-print sprig: three petals on a stem with two leaves."""
    o = f'<path d="M 0,26 C -2,14 2,6 0,-2"{st(sw, ink)}/>'
    o += f'<path d="M 0,16 C -9,14 -14,8 -15,1 C -8,2 -2,8 0,16 Z"{st(sw * .8, ink, c2)}/>'
    o += f'<path d="M 0,12 C 9,10 14,4 15,-3 C 8,-2 2,4 0,12 Z"{st(sw * .8, ink, c2)}/>'
    for a in (-38, 0, 38):
        o += f'<g transform="translate(0,-2) rotate({a})"><path d="M 0,0 C 7,-8 7,-18 0,-25 C -7,-18 -7,-8 0,0 Z"{st(sw * .8, ink, fill)}/></g>'
    return o


# ---------------------------------------------------------------- sun with a moustache
def sun_mooch(face=YEL, ray=CREAM, sw=4.3, ink=INK, eye=CREAM):
    o = ''
    for i in range(16):
        a = 360 / 16 * i
        if i % 2 == 0:
            d = 'M -7,-27 L 0,-50 L 7,-27 Z'
        else:
            d = 'M -5,-27 C -9,-36 3,-38 -2,-47 C 8,-41 2,-34 6,-27 Z'
        o += f'<g transform="rotate({a})"><path d="{d}"{st(sw * .8, ink, ray)}/></g>'
    o += f'<circle r="27"{st(sw, ink, face)}/>'
    # brows, eyes, nose
    o += f'<path d="M -18,-11 C -14,-16 -7,-16 -3,-12"{st(sw * .7, ink)}/><path d="M 18,-11 C 14,-16 7,-16 3,-12"{st(sw * .7, ink)}/>'
    for sx in (-1, 1):
        o += f'<path d="M {sx * 16},-5 C {sx * 13},-10 {sx * 7},-10 {sx * 4},-5 C {sx * 7},-1 {sx * 13},-1 {sx * 16},-5 Z"{st(sw * .55, ink, eye)}/>'
        o += f'<circle cx="{sx * 9.5 + 1.2}" cy="-5.2" r="2.5" fill="{ink}"/>'
    o += f'<path d="M 0,-4 C -1,2 -3,4 -3,6 C -1,8 1,8 3,6"{st(sw * .6, ink)}/>'
    half = 'M 0,9 C -5,5 -13,6 -18,12 C -21,16 -28,16 -30,9 C -30,16 -25,22 -17,19 C -11,17 -6,13 0,13 Z'
    o += f'<path d="{half}" fill="{ink}"/><g transform="scale(-1,1)"><path d="{half}" fill="{ink}"/></g>'
    return o


# ---------------------------------------------------------------- sky things
def kite(c1=PINK, c2=CREAM, sw=4.4, ink=INK, string=True):
    o = ''
    if string:
        o += f'<path d="M 0,40 C 12,58 -10,70 4,90 C 12,102 2,112 8,122"{st(sw * .55, ink)}/>'
    o += f'<path d="M -9,53 L 0,40 L 9,53 Z"{st(sw * .8, ink, c1)}/>'
    o += f'<path d="M 0,-40 L 30,0 L 0,40 Z"{st(sw, ink, c2)}/><path d="M 0,-40 L -30,0 L 0,40 Z"{st(sw, ink, c1)}/>'
    o += f'<path d="M -30,0 Q 0,-17 30,0"{st(sw * .55, ink)}/>'
    return o


def bolt(fill=YEL, sw=4.4, ink=INK):
    return f'<path d="M 9,-42 L -17,4 L -3,4 L -13,42 L 19,-9 L 4,-9 Z"{st(sw, ink, fill)}/>'


def star4(fill=CREAM, sw=0, ink=INK, r=14):
    k = r / 14
    d = f'M 0,{-14 * k} Q {2.4 * k},{-2.4 * k} {14 * k},0 Q {2.4 * k},{2.4 * k} 0,{14 * k} Q {-2.4 * k},{2.4 * k} {-14 * k},0 Q {-2.4 * k},{-2.4 * k} 0,{-14 * k} Z'
    return f'<path d="{d}" fill="{fill}"' + (f' stroke="{ink}" stroke-width="{sw}" stroke-linejoin="round"' if sw else '') + '/>'


def crane(fill=CREAM, sw=4.0, ink=INK, beak=YEL):
    o = f'<path d="M -14,-2 C -17,-23 -8,-35 3,-39 C 0,-27 -1,-13 -3,-3 Z"{st(sw, ink, fill)}/>'
    o += f'<path d="M -50,12 L -22,3 C -10,-5 4,-7 14,-5 C 24,-13 31,-19 40,-18 C 45,-18 46,-13 42,-12 C 36,-11 28,-5 20,2 C 12,9 -6,10 -22,8 Z"{st(sw, ink, fill)}/>'
    o += f'<path d="M 43,-17.5 L 60,-14 L 43,-12 Z"{st(sw * .8, ink, beak)}/>'
    o += f'<path d="M -8,-4 C -3,-27 11,-39 26,-41 C 19,-29 15,-15 9,-5 Z"{st(sw, ink, fill)}/>'
    o += f'<path d="M 1,-12 C 6,-22 12,-30 19,-35"{st(sw * .45, ink)}/>'
    o += f'<circle cx="38" cy="-15" r="1.7" fill="{ink}"/>'
    return o


def drop(fill=GOLD, sw=0, ink=INK):
    """One bhujia strand: a short bent stroke."""
    d = 'M -3,-13 C 4,-7 -5,2 2,13'
    o = ''
    if sw:
        o += f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{6.2 + sw * 1.6:.1f}" stroke-linecap="round"/>'
    return o + f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="6.2" stroke-linecap="round"/>'


def mooch_icon(fill=INK):
    half = 'M 0,-3 C -7,-9 -18,-7 -25,1 C -29,6 -38,6 -41,-3 C -42,7 -34,15 -24,11 C -15,8 -8,3 0,3 Z'
    return f'<path d="{half}" fill="{fill}"/><g transform="scale(-1,1)"><path d="{half}" fill="{fill}"/></g>'


def dots(n=3, r=3, gap=11, fill=CREAM):
    x0 = -(n - 1) * gap / 2
    return ''.join(f'<circle cx="{x0 + i * gap:.1f}" cy="0" r="{r}" fill="{fill}"/>' for i in range(n))


# ---------------------------------------------------------------- lettering furniture
def ribbon(text, w=260, h=44, bow=16, fill=CREAM, text_fill=INK, fold=YEL, fs=None, sw=4.6, ink=INK,
           font='Anton', ls=2.5, tail=34):
    """Arched banner centred on (0,0); bow>0 arches upward in the middle. Tails sit behind and a little lower."""
    fs = fs or h * .62
    pid = uid('rb')
    hw, hh = w / 2, h / 2
    band = (f'M {-hw},{-hh + bow} Q 0,{-hh - bow} {hw},{-hh + bow} L {hw},{hh + bow} '
            f'Q 0,{hh - bow} {-hw},{hh + bow} Z')
    drop = h * .30
    g = 15
    o = ''
    for sx in (-1, 1):
        xe = sx * hw
        yt, yb = -hh + bow + drop, hh + bow + drop
        d = (f'M {xe - sx * g},{yt} L {xe + sx * tail},{yt} L {xe + sx * (tail - 14)},{(yt + yb) / 2} '
             f'L {xe + sx * tail},{yb} L {xe - sx * g},{yb} Z')
        o += f'<path d="{d}"{st(sw, ink, fill)}/>'
        d2 = f'M {xe},{hh + bow} L {xe - sx * g},{hh + bow - 1} L {xe - sx * g},{yb} Z'
        o += f'<path d="{d2}"{st(sw * .8, ink, fold)}/>'
    o += f'<path d="{band}"{st(sw, ink, fill)}/>'
    base = fs * .37
    o += f'<path id="{pid}" d="M {-hw + 8},{bow + base} Q 0,{-bow + base} {hw - 8},{bow + base}" fill="none"/>'
    if text:
        o += (f'<text font-family="{font}" font-size="{fs:.1f}" fill="{text_fill}" letter-spacing="{ls}">'
              f'<textPath href="#{pid}" startOffset="50%" text-anchor="middle">{text}</textPath></text>')
    return o


def roundel(top, bottom, r=58, fill=CREAM, ring=YEL, text_fill=INK, sw=4.6, ink=INK, fs=15, inner='', font='Anton', ls=2.2):
    pid, pid2 = uid('rt'), uid('rt')
    o = f'<path d="{scallop_ring(r + 6, 24, 1.0)}"{st(sw, ink, ring)}/>'
    o += f'<circle r="{r - 2}"{st(sw * .7, ink, fill)}/>'
    ri = r - fs * 1.62
    o += f'<circle r="{ri:.1f}"{st(sw * .5, ink, fill)}/>'
    rt = ri + fs * .38            # top text baseline radius
    o += f'<path id="{pid}" d="M {-rt},0 A {rt},{rt} 0 0 1 {rt},0" fill="none"/>'
    rb = ri + fs * 1.18           # bottom text baseline radius
    o += f'<path id="{pid2}" d="M {-rb},0 A {rb},{rb} 0 0 0 {rb},0" fill="none"/>'
    o += (f'<text font-family="{font}" font-size="{fs}" fill="{text_fill}" letter-spacing="{ls}">'
          f'<textPath href="#{pid}" startOffset="50%" text-anchor="middle">{top}</textPath></text>')
    o += (f'<text font-family="{font}" font-size="{fs}" fill="{text_fill}" letter-spacing="{ls}">'
          f'<textPath href="#{pid2}" startOffset="50%" text-anchor="middle">{bottom}</textPath></text>')
    rm = (ri + r - 2) / 2
    o += f'<circle cx="{-rm:.1f}" cy="0" r="2.8" fill="{text_fill}"/><circle cx="{rm:.1f}" cy="0" r="2.8" fill="{text_fill}"/>'
    return o + inner


# ---------------------------------------------------------------- bands
def wave_row(x0, x1, y, wl=34, amp=9, sw=3, color=INK):
    d = f'M {x0},{y}'
    x = x0
    while x < x1:
        d += f' q {wl / 4:.1f},{-amp} {wl / 2:.1f},0 q {wl / 4:.1f},{amp} {wl / 2:.1f},0'
        x += wl
    return f'<path d="{d}"{st(sw, color)}/>'


def scallop_row(x0, x1, y, w=36, depth=None, fill=CREAM, sw=3.4, ink=INK, down=True, dot=None):
    depth = depth or w / 2
    n = int(round((x1 - x0) / w))
    w = (x1 - x0) / n
    sgn = 1 if down else -1
    d = f'M {x0},{y}'
    for i in range(n):
        d += f' a {w / 2:.2f},{depth:.2f} 0 0 {0 if down else 1} {w:.2f},0'
    d += ' Z'
    o = f'<path d="{d}"{st(sw, ink, fill)}/>'
    if dot:
        for i in range(n):
            o += f'<circle cx="{x0 + w * (i + .5):.1f}" cy="{y + sgn * depth * .45:.1f}" r="{w * .09:.1f}" fill="{dot}"/>'
    return o


def zigzag_row(x0, x1, y, w=22, h=12, sw=3, color=INK, fill=None):
    n = int(round((x1 - x0) / w))
    w = (x1 - x0) / n
    d = f'M {x0},{y}'
    for i in range(n):
        d += f' l {w / 2:.2f},{-h} l {w / 2:.2f},{h}'
    return f'<path d="{d}"{st(sw, color, fill)}/>'


def dot_row(x0, x1, y, gap=18, r=3, fill=CREAM):
    n = int(round((x1 - x0) / gap))
    gap = (x1 - x0) / n
    return ''.join(f'<circle cx="{x0 + gap * (i + .5):.1f}" cy="{y}" r="{r}" fill="{fill}"/>' for i in range(n))


# ---------------------------------------------------------------- one-colour "block print" versions
def fish_sil(color=CREAM, eye=YEL):
    o = (f'<path d="M -40,-5 C -24,-25 22,-27 50,0 C 22,27 -24,25 -40,5 Z" fill="{color}"/>'
         f'<path d="M -34,-7 C -48,-9 -60,-20 -71,-28 C -63,-12 -63,12 -71,28 C -60,20 -48,9 -34,7 Z" fill="{color}"/>'
         f'<path d="M -21,-18 Q -18,-33 -9,-30 Q -4,-38 5,-32 Q 11,-36 16,-21 Z" fill="{color}"/>')
    o += f'<circle cx="34" cy="-5" r="5.4" fill="{eye}"/>'
    o += f'<path d="M 22,-15 C 15,-6 15,6 22,15" fill="none" stroke="{eye}" stroke-width="4" stroke-linecap="round"/>'
    for x in (-18, -2):
        o += f'<path d="M {x},-9 q -8,9 0,18" fill="none" stroke="{eye}" stroke-width="3.6" stroke-linecap="round"/>'
    return o


def cloud_sil(color=CREAM, curl=LIME):
    d = ('M -62,12 C -73,4 -67,-11 -52,-9 C -55,-25 -34,-33 -22,-22 C -18,-39 11,-43 19,-24 '
         'C 29,-37 53,-31 50,-12 C 65,-14 73,2 62,12 C 54,22 38,20 32,13 C 24,23 4,23 -4,13 '
         'C -12,23 -32,21 -38,13 C -44,20 -56,19 -62,12 Z')
    o = f'<path d="{d}" fill="{color}"/>'
    o += f'<path d="{spiral(-30, -5, 10, 2.5, 1.2, 200, True)}" fill="none" stroke="{curl}" stroke-width="5" stroke-linecap="round"/>'
    o += f'<path d="{spiral(6, -11, 12, 3, 1.25, 180, True)}" fill="none" stroke="{curl}" stroke-width="5" stroke-linecap="round"/>'
    o += f'<path d="{spiral(38, -3, 9, 2.5, 1.1, -20, False)}" fill="none" stroke="{curl}" stroke-width="5" stroke-linecap="round"/>'
    return o


def twin_fish(r=70, fill=CREAM, ring=YEL, c1=(YEL, PINK, LIME), c2=(LIME, YEL, PINK), sw=4.6, ink=INK, water=PINK):
    o = f'<path d="{scallop_ring(r + 6, 24, 1.0)}"{st(sw, ink, ring)}/>'
    o += f'<circle r="{r - 2}"{st(sw * .7, ink, fill)}/>'
    for rr, a0 in ((r - 12, 20), (r - 12, 200)):
        pts = [(rr * math.cos(math.radians(a0 + k * 8)), rr * math.sin(math.radians(a0 + k * 8))) for k in range(0, 9)]
        o += f'<path d="{smooth(pts)}"{st(sw * .5, water)}/>'
    s = r / 70 * .66
    o += place(fish(*c1, sw=sw / s * .78, ink=ink), 2, -19 * r / 70, s, -8)
    o += place(fish(*c2, sw=sw / s * .78, ink=ink), -2, 19 * r / 70, s, 172)
    o += f'<circle r="3.4" fill="{ink}"/>'
    return o


def crest(r=70, fill=CREAM, ring=YEL, pag=(LIME, YEL, CREAM, PINK, YEL), ch=(PINK, LIME), sw=4, ink=INK, dot=None):
    """Pagdi above two crossed chillies, in a scalloped medallion."""
    o = f'<path d="{scallop_ring(r + 6, 24, 1.0)}"{st(sw, ink, ring)}/>'
    o += f'<circle r="{r - 2}"{st(sw * .7, ink, fill)}/>'
    k = r / 70
    o += place(chilli(ch[0], ch[1], sw=sw / (.62 * k) * .8, ink=ink), -3 * k, 30 * k, .62 * k, 32)
    o += place(chilli(ch[0], ch[1], sw=sw / (.62 * k) * .8, ink=ink), 3 * k, 30 * k, .62 * k, 32, flip=True)
    o += place(pagdi(*pag, sw=sw / (.6 * k) * .8, ink=ink), 2 * k, -14 * k, .6 * k, -3)
    if dot:
        for a in range(0, 360, 30):
            o += f'<circle cx="{(r - 9) * math.cos(math.radians(a)):.1f}" cy="{(r - 9) * math.sin(math.radians(a)):.1f}" r="1.9" fill="{dot}"/>'
    return o


def storm_crest(r=70, fill=CREAM, ring=YEL, sw=4, ink=INK, cl=NAVY, bolt_c=YEL, drop_c=GOLD):
    """Cloud, bolt and bhujia rain in a scalloped medallion."""
    o = f'<path d="{scallop_ring(r + 6, 24, 1.0)}"{st(sw, ink, ring)}/>'
    o += f'<circle r="{r - 2}"{st(sw * .7, ink, fill)}/>'
    k = r / 70
    for (dx, dy, rr) in ((-30, 22, 8), (-12, 34, -6), (26, 26, 10), (38, 6, -8), (-40, 2, 4)):
        o += place(drop(drop_c), dx * k, dy * k, .62 * k, rr)
    o += place(bolt(bolt_c, sw=sw / (.5 * k) * .8, ink=ink), 6 * k, 20 * k, .5 * k, 8)
    o += place(cloud(cl, curl=CREAM, sw=sw / (.7 * k) * .8, ink=ink), 0, -18 * k, .7 * k)
    return o


def stem_flower(kind='marigold', h=70, c1=YEL, c2=ORANGE, leaf=LIME, sw=4.2, ink=INK):
    """A flower on a stalk with two leaves, rooted at (0,0), growing up."""
    o = f'<path d="M 0,0 C -4,{-h * .4:.1f} 4,{-h * .7:.1f} 0,{-h}"{st(sw, ink)}/>'
    o += f'<path d="M 0,{-h * .28:.1f} C -12,{-h * .32:.1f} -20,{-h * .46:.1f} -22,{-h * .62:.1f} C -10,{-h * .58:.1f} -2,{-h * .46:.1f} 0,{-h * .28:.1f} Z"{st(sw * .85, ink, leaf)}/>'
    o += f'<path d="M 0,{-h * .46:.1f} C 12,{-h * .5:.1f} 20,{-h * .64:.1f} 22,{-h * .8:.1f} C 10,{-h * .76:.1f} 2,{-h * .64:.1f} 0,{-h * .46:.1f} Z"{st(sw * .85, ink, leaf)}/>'
    if kind == 'marigold':
        o += place(marigold(c1, c2, sw=sw / .72, ink=ink), 0, -h - 8, .72)
    else:
        o += place(lotus(c1, c2, sw=sw / .7, ink=ink), 0, -h - 4, .7)
    return o


def cloud_band(x0, x1, y_base, fill=NAVY, ink=INK, sw=4.4, lobe=74, depth=30, seed=3, top=-20):
    """Solid cloud mass from `top` down to a scalloped lower edge around y_base (for the monsoon label)."""
    import random
    rnd = random.Random(seed)
    n = int(round((x1 - x0) / lobe))
    w = (x1 - x0) / n
    d = f'M {x0},{top} L {x0},{y_base}'
    for i in range(n):
        dep = depth * (0.75 + 0.5 * rnd.random())
        d += f' a {w / 2:.2f},{dep:.2f} 0 0 0 {w:.2f},0'
    d += f' L {x1},{top} Z'
    return f'<path d="{d}"{st(sw, ink, fill)}/>'


def emblem(r=70, fill=CREAM, ring=YEL, pag=(PINK, YEL, CREAM, LIME, YEL), sw=4.6, ink=INK, spark=None):
    """The brand's face without the face: a pagdi over a moustache, in a scalloped medallion."""
    o = f'<path d="{scallop_ring(r + 6, 24, 1.0)}"{st(sw, ink, ring)}/>'
    o += f'<circle r="{r - 2}"{st(sw * .7, ink, fill)}/>'
    k = r / 70
    o += place(pagdi(*pag, sw=sw / (.78 * k) * .85, ink=ink), 3 * k, -16 * k, .78 * k, -2)
    o += place(mooch_icon(ink), 0, 36 * k, 1.12 * k)
    if spark:
        o += place(star4(spark), -46 * k, 6 * k, .5 * k) + place(star4(spark), 47 * k, 4 * k, .5 * k)
    return o


# ================================================================ round 5 additions
RED = '#E4472B'
LEAF = '#4E9A3C'
EM = {'BHUJIA': 2.6295, 'भुजिया': 2.5581, 'PERI PERI': 3.4083, 'PUDINA': 2.6491, 'CLASSIC': 2.9805,
      'निकालो मत': 4.422, 'सीधा डालो': 3.9011, 'CHAKH-NAA': 4.2095}
ANTON_CAP = 0.859


def camel(body=YEL, saddle=PINK, sw=4.2, ink=INK, dot=CREAM):
    """Bikaner's animal, for the provenance stamp. Faces right, about 100 wide."""
    o = ''
    legs = ('M 30,12 L 32,26 L 31,40', 'M 22,14 L 19,27 L 20,40', 'M -21,14 L -18,27 L -19,40', 'M -29,12 L -32,26 L -31,40')
    for d in legs:
        o += f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{5.4 + 2 * sw * .62:.2f}" stroke-linecap="round" stroke-linejoin="round"/>'
    for d in legs:
        o += f'<path d="{d}" fill="none" stroke="{body}" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>'
    o += f'<path d="M -35,-5 C -44,0 -43,10 -41,17"{st(sw * .62, ink)}/><circle cx="-41" cy="18.5" r="2.8" fill="{ink}"/>'
    bodyd = ('M -30,14 C -37,10 -39,0 -35,-7 C -31,-13 -24,-12 -18,-17 C -15,-33 3,-35 7,-18 C 13,-13 20,-13 25,-12 '
             'C 31,-16 33,-28 34,-39 C 34,-45 37,-49 42,-49 C 49,-50 57,-46 61,-41 C 62,-38 60,-36 57,-36 '
             'C 53,-36 49,-36 46,-37 C 45,-28 45,-16 40,-6 C 37,2 35,8 33,14 C 18,19 -14,19 -30,14 Z')
    o += f'<path d="{bodyd}"{st(sw, ink, body)}/>'
    o += f'<path d="M 39,-48 L 36,-55"{st(sw * .7, ink)}/><circle cx="51" cy="-44" r="1.9" fill="{ink}"/>'
    o += f'<path d="M -21,-14 C -17,-31 4,-33 8,-17 L 9,3 C 0,6 -12,6 -22,3 Z"{st(sw * .8, ink, saddle)}/>'
    o += f'<path d="M -21,-3 C -12,0 0,0 9,-3"{st(sw * .45, ink)}/>'
    for x in (-13, -6, 1):
        o += f'<circle cx="{x}" cy="-12" r="2.1" fill="{dot}"/>'
    return o


def mint_leaf(fill=LEAF, sw=3.6, ink=INK, veins=True):
    """One pudina leaf, base at (0,0), pointing right, about 34 long."""
    d = ('M 0,0 Q 4,-9 10,-8 Q 14,-13 19,-9 Q 24,-12 28,-6 Q 32,-6 35,0 '
         'Q 32,6 28,6 Q 24,12 19,9 Q 14,13 10,8 Q 4,9 0,0 Z')
    o = f'<path d="{d}"{st(sw, ink, fill)}/>'
    if veins:
        o += f'<path d="M 3,0 L 30,0 M 10,0 l 5,-5 M 10,0 l 5,5 M 19,0 l 5,-5 M 19,0 l 5,5"{st(sw * .42, ink)}/>'
    else:
        o += f'<path d="M 3,0 L 28,0"{st(sw * .42, ink)}/>'
    return o


def mint_sprig(h=78, fill=LEAF, sw=3.8, ink=INK):
    """A pudina sprig rooted at (0,0): square stem, leaves in opposite pairs."""
    o = f'<path d="M 0,0 C -2,{-h * .3:.1f} 2,{-h * .62:.1f} 0,{-h * .96:.1f}"{st(sw, ink)}/>'
    for (fy, s, a) in ((.22, 1.0, 26), (.5, .82, 30), (.75, .62, 34)):
        y = -h * fy
        o += f'<g transform="translate(0,{y:.1f}) rotate({-a}) scale({s})">{mint_leaf(fill, sw / s, ink)}</g>'
        o += f'<g transform="translate(0,{y:.1f}) scale(-1,1) rotate({-a}) scale({s})">{mint_leaf(fill, sw / s, ink)}</g>'
    o += f'<g transform="translate(0,{-h * .95:.1f}) rotate(-62) scale(.42)">{mint_leaf(fill, sw / .42 * .8, ink, veins=False)}</g>'
    o += f'<g transform="translate(0,{-h * .95:.1f}) scale(-1,1) rotate(-62) scale(.42)">{mint_leaf(fill, sw / .42 * .8, ink, veins=False)}</g>'
    return o


def pill(text, pfs, fill=PINK, text_fill=CREAM, ink=INK, sw=3.0):
    """Flavour tag centred on (0,0). Returns (svg, width, height)."""
    pls = pfs * .10
    tw = EM[text] * pfs + (len(text) - 1) * pls
    padx, pady = pfs * .62, pfs * .27
    w, h = tw + 2 * padx, pfs * ANTON_CAP + 2 * pady
    o = f'<rect x="{-w / 2:.1f}" y="{-h / 2:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{h / 2:.1f}"{st(sw, ink, fill)}/>'
    o += (f'<text x="{pls / 2:.1f}" y="{pfs * ANTON_CAP / 2:.1f}" text-anchor="middle" font-family="Anton" font-size="{pfs:.1f}" '
          f'letter-spacing="{pls:.2f}" fill="{text_fill}">{text}</text>')
    return o, w, h


def ribbon_hi(text, w=214, h=50, bow=13, fill=CREAM, text_fill=INK, fold=YEL, fs=32, sw=4.6, ink=INK, tail=34, base_k=.31):
    """Same banner, lettered in Devanagari (no letter-spacing, so the headline stays joined)."""
    pid = uid('rh')
    hw, hh = w / 2, h / 2
    band = (f'M {-hw},{-hh + bow} Q 0,{-hh - bow} {hw},{-hh + bow} L {hw},{hh + bow} '
            f'Q 0,{hh - bow} {-hw},{hh + bow} Z')
    drop_, g = h * .30, 15
    o = ''
    for sx in (-1, 1):
        xe = sx * hw
        yt, yb = -hh + bow + drop_, hh + bow + drop_
        d = (f'M {xe - sx * g},{yt} L {xe + sx * tail},{yt} L {xe + sx * (tail - 14)},{(yt + yb) / 2} '
             f'L {xe + sx * tail},{yb} L {xe - sx * g},{yb} Z')
        o += f'<path d="{d}"{st(sw, ink, fill)}/>'
        o += f'<path d="M {xe},{hh + bow} L {xe - sx * g},{hh + bow - 1} L {xe - sx * g},{yb} Z"{st(sw * .8, ink, fold)}/>'
    o += f'<path d="{band}"{st(sw, ink, fill)}/>'
    base = fs * base_k
    o += f'<path id="{pid}" d="M {-hw + 8},{bow + base} Q 0,{-bow + base} {hw - 8},{bow + base}" fill="none"/>'
    o += (f'<text font-family="Rozha One" font-size="{fs:.1f}" fill="{text_fill}">'
          f'<textPath href="#{pid}" startOffset="50%" text-anchor="middle">{text}</textPath></text>')
    return o


def stamp(r=72, fill=CREAM, ring=YEL, fs=19, ls=2.2, sw=4.6, ink=INK, cam=(YEL, PINK)):
    """Provenance seal: CERTIFIED / BIKANERI around a camel."""
    ri = r - fs * 1.62
    k = ri / 70 * .98
    inner = place(camel(cam[0], cam[1], sw=sw / k * .62, ink=ink), -6 * k, 6 * k, k)
    return roundel('CERTIFIED', 'BIKANERI', r=r, fill=fill, ring=ring, fs=fs, inner=inner, ls=ls, sw=sw, ink=ink)
