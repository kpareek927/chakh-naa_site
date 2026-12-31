// How the moustache man's ears and hoops are drawn, for the site's pictures (mend-earring.mjs) and for the labels
// (label-earring.mjs). Each picture gives its own measurements:
//
// `axis`: a point at x on one side of the face is at axis - x on the other. `old`: what the first ring covered, an
// ellipse. `speck`: a stray mark at the foot of the other ear, which is not brought across: x, y, how wide, and how
// far above it there is clean skin. `seam`: how sharp the edge of the patch is, for flat colour more than for a can's
// shading. `ground`: on a can, a band further down, from y to y, where the pink behind him shows all the way across. The
// painting has nothing behind it.
//
// `ears`, each: `out`, which way is away from the face. `lobe`, the new edge of the skin as curves, from the outer
// edge of the ear round to inside his hair. `line`, how thick the outline is there and
// lower down, and how ragged. `face`, down the
// middle of his hair and the line of his cheek, and `foot`, a y in the moustache: his own lines, which stay. `was`, just outside the ear as
// it was, and the first mend. `rim`, along the line round the top of the moustache, where the moustache is a weave with
// dark gaps and so cannot be told from its line by going up from `foot`. `fold`, the lower line inside the ear, which ran on too far down: where to clear it, which way there is
// clean skin, and a shorter one with its thickness at each end. `hoop`: the hole, half its width and height, how thick the gold and the outline are.

export const BRIGHT = { bright: '#fbbf2a', shine: '#fff0a8', shade: '#dd9312', edge: '#6d1720' }
export const DIM = { bright: '#dca02a', shine: '#f6d884', shade: '#b0740f', edge: '#4f0f17' }

/** Lay the foot of his other ear, turned over, where the first ring was, matched to the light on this side. */
export function coverRing(data, W, H, job) {
  const [cx, cy, rx, ry] = job.old
  const at = (x, y, c) => data[(y * W + x) * 4 + c]
  const far = (x, y) => Math.hypot((x - cx) / rx, (y - cy) / ry)
  const other = (x, y) => [job.axis - x, y + job.dy]

  // how much darker or lighter this side is than the other, as a line across: a can is round, and lit from the left
  let [n, sx, sy, sxx, sxy] = [0, 0, 0, 0, 0]
  for (let y = Math.round(cy - ry * 1.8); y < cy + ry * 1.8; y += 1) {
    for (let x = Math.round(cx - rx * 1.6); x < Math.min(W, cx + rx * 1.6); x += 1) {
      const [mx, my] = other(x, y)
      if (far(x, y) < 1.04 || far(x, y) > 1.7 || mx < 0 || mx >= W || my >= H || at(x, y, 3) < 250 || at(mx, my, 3) < 250) continue
      const [here, there] = [at(x, y, 0), at(mx, my, 0)]
      if (here < 90 || there < 110 || Math.abs(at(x, y, 1) / here - at(mx, my, 1) / there) > 0.08) continue // not the same thing painted
      const v = Math.log(here / there)
      n += 1; sx += x; sy += v; sxx += x * x; sxy += x * v
    }
  }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx)
  const light = (x) => Math.exp(sy / n + slope * (x - sx / n))

  const mended = Buffer.from(data)
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y += 1) {
    for (let x = Math.ceil(cx - rx); x <= Math.min(W - 1, cx + rx); x += 1) {
      const share = Math.min(1, (1 - far(x, y)) * (job.seam ?? 9)) // the seam is soft
      if (share <= 0) continue
      const [mx, foot] = other(x, y)
      // skin from a little higher up covers the speck
      const my = job.speck && Math.hypot(x - job.speck[0], y - job.speck[1]) < job.speck[2] ? foot - job.speck[3] : foot
      const i = (y * W + x) * 4
      const a = lerp(at(x, y, 3), at(mx, my, 3), share)
      for (let c = 0; c < 3; c += 1) {
        const here = at(x, y, c) * at(x, y, 3)
        const there = Math.min(255, at(mx, my, c) * light(x)) * at(mx, my, 3)
        mended[i + c] = a > 0 ? Math.round(lerp(here, there, share) / a) : 0
      }
      mended[i + 3] = Math.round(a)
    }
  }
  return { mended, light: light(cx) }
}

/**
 * Close an ear in a rounded lobe, and put back what is behind him where the rest of the ear was. `ground` is nothing
 * (cut out), the band of a can to read its pink from, or a function that gives the colour behind him at a point.
 */
export function shorten(px, W, H, ear, ground) {
  const before = Buffer.from(px)
  const at = (x, y, c) => before[(y * W + x) * 4 + c]
  const { out, soft, ink } = ear
  const [slim, thick, ragged, every] = ear.line
  const lobe = curve(ear.lobe)
  const top = Math.round(ear.lobe[0][1])
  const last = ear.lobe.at(-1)
  const whole = [...lobe, [last[0], top - 400], [ear.lobe[0][0], top - 400]] // all of the ear above the lobe too
  const isInk = (x, y) => at(x, y, 3) > 128 && at(x, y, 0) < ear.skin * 0.7 && at(x, y, 1) < at(x, y, 0) * 0.42 && at(x, y, 2) < at(x, y, 0) * 0.44
  const inkShare = (x, y) => (clamp((ear.skin * 0.94 - at(x, y, 0)) / (ear.skin * 0.94 - ink[0])) * at(x, y, 3)) / 255

  // his own lines: out from the middle of his hair and cheek line to its edge, and the first met going up from the moustache
  const reach = [...ear.lobe, ...ear.was, ...ear.face].map(([x]) => x)
  const [x0, x1] = [Math.max(0, Math.floor(Math.min(...reach)) - 2), Math.min(W - 1, Math.ceil(Math.max(...reach)) + 2)]
  const side = new Map()
  for (let y = top; y < ear.foot; y += 1) {
    let x = Math.round(across(ear.face, y))
    while (x > x0 && x < x1 && isInk(x, y)) x += out
    side.set(y, x)
  }
  const runs = new Map()
  for (let x = x0; x <= x1; x += 1) {
    let foot = ear.foot
    if (ear.rim) {
      const mid = Math.round(across(ear.rim.map(([a, b]) => [b, a]), x))
      const near = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((k) => [mid + k, mid - k]).find((v) => isInk(x, v))
      if (near === undefined) {
        runs.set(x, [mid, Math.round(ear.thick * 0.6)])
        continue
      }
      foot = near
      while (foot < mid + 8 && isInk(x, foot + 1)) foot += 1
    } else while (foot > top && !isInk(x, foot)) foot -= 1
    let y = foot
    while (y > top && isInk(x, y)) y -= 1
    if (foot > top) runs.set(x, [foot, foot - y])
  }
  const rim = new Map()
  for (const [x, [foot, tall]] of runs) rim.set(x, foot - tall)
  // where the ear met it the line runs on up: there, draw it as thick as it is to either side
  const beside = (x, far, k) => [...runs].filter(([v]) => Math.abs(v - x) <= far).map(([, run]) => run[k]).sort((a, b) => a - b)
  const usual = new Map([...runs].map(([x]) => { const all = beside(x, ear.thick * 2.5, 1); return [x, all[Math.floor(all.length * 0.4)]] }))
  const met = [...runs].filter(([x, [, tall]]) => tall > usual.get(x) * 1.35).map(([x]) => x)
  const stump = new Set([...runs.keys()].filter((x) => met.some((v) => Math.abs(v - x) <= ear.thick * 0.7)))
  for (const x of stump) {
    const feet = beside(x, ear.thick * 0.5, 0)
    rim.set(x, feet.reduce((sum, v) => sum + v, 0) / feet.length - usual.get(x) - ragged * 0.6 * wobble(x / every))
  }
  const his = (x, y) => {
    if ((x - (side.get(y) ?? 0)) * out < 0) return true
    return stump.has(x) ? y > runs.get(x)[0] || (y > rim.get(x) + 1 && isInk(x, y)) : y > (rim.get(x) ?? H)
  }
  const byCheek = (x, y) => (x - (side.get(y) ?? 0)) * out < 3
  const byMoustache = (x, y) => [[0, 1], [1, 0], [-1, 0], [0, 2], [2, 0], [-2, 0]].some(([a, b]) => y + b > (rim.get(x + a) ?? H))
  /** How much of a point at the edge of his lines is line. */
  const share = (x, y) => (byCheek(x, y) ? inkShare(x, y) : !byMoustache(x, y) ? 0 : stump.has(x) ? clamp(y - rim.get(x) + 0.5) : inkShare(x, y))

  const behind = typeof ground === 'function' ? ground : ground && pink(before, W, ground, [x0, x1], [top, ear.foot])
  for (let y = top; y < ear.foot; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (his(x, y)) continue
      const i = (y * W + x) * 4
      const { d, along } = nearest(lobe, x, y)
      const inside = within(whole, x, y)
      const skin = clamp((inside ? d : -d) / soft + 0.5)

      // from the back: what is behind him, then his own lines, the new outline, and the skin
      let colour = [0, 0, 0, 0]
      if (skin < 1) {
        const limit = across(ear.was, y)
        const gone = clamp((limit - x) * out / 2 + 0.5)
        const here = [at(x, y, 0), at(x, y, 1), at(x, y, 2), at(x, y, 3)]
        colour = behind ? mix(here, [...behind(x, y), 255], gone) : mix(here, [0, 0, 0, 0], gone)
        if (gone > 0) colour = over(colour, ink, share(x, y) * gone)
        const on = clamp(along / (every * 5))
        const wide = lerp(slim, thick, on) + on * ragged * (wobble(along / every) + 0.6 * wobble(along / every * 2.7 + 40))
        colour = over(colour, ink, clamp((wide - (inside ? 0 : d)) / soft + 0.5))
      }
      if (skin > 0) {
        let own = [at(x, y, 0), at(x, y, 1), at(x, y, 2)]
        if (ear.fold) {
          const { clear, skin: [dx, dy], line, wide } = ear.fold
          const cleared = clamp((within(clear, x, y) ? 1 : -1) * nearest([...clear, clear[0]], x, y).d + 0.5)
          own = own.map((v, c) => lerp(v, at(x + dx, y + dy, c), cleared))
          const near = nearest(curve(line), x, y)
          const half = lerp(wide[0], wide[1], clamp((near.along / near.length - 0.4) / 0.6)) / 2
          own = own.map((v, c) => lerp(v, ink[c], clamp((half - near.d) / soft + 0.5)))
        }
        colour = over(colour, own, skin)
      }
      for (let c = 0; c < 4; c += 1) px[i + c] = Math.round(colour[c])
    }
  }
}

/** The pink of a can: its shade, column by column, from the band, and its grain, from the pink near the ear. */
function pink(px, W, [from, to], [x0, x1], [top, foot]) {
  const at = (x, y) => [0, 1, 2].map((c) => px[(y * W + x) * 4 + c])
  const isPink = ([r, g, b]) => r > 90 && g < r * 0.42 && b > r * 0.47
  const shades = new Map()
  for (let x = Math.max(4, x0 - 60); x <= Math.min(W - 5, x1 + 60); x += 1) {
    const seen = []
    for (let y = from; y < to; y += 1) for (let k = -4; k <= 4; k += 1) if (isPink(at(x + k, y))) seen.push(at(x + k, y))
    // the leaves printed on it are darker, so the middle of the lighter part
    if (seen.length > 60) shades.set(x, [0, 1, 2].map((c) => seen.map((v) => v[c]).sort((a, b) => a - b)[Math.floor(seen.length * 0.58)]))
  }
  const shade = (x) => {
    for (let k = 0; k < 40; k += 1) for (const v of [x - k, x + k]) if (shades.has(v)) return shades.get(v)
    throw new Error(`no pink to read near ${x}`)
  }
  const grain = []
  for (let y = top; y < foot; y += 1) {
    for (let x = Math.max(4, x0 - 60); x <= Math.min(W - 5, x1 + 60); x += 1) {
      const v = at(x, y).map((k, c) => k / shade(x)[c])
      if (isPink(at(x, y)) && v.every((k) => Math.abs(k - 1) < 0.07)) grain.push(v)
    }
  }
  return (x, y) => shade(x).map((k, c) => Math.min(255, k * grain[(x * 131 + y * 7919) % grain.length][c]))
}

/** A gold hoop, hanging from its hole: over the lobe on the outer side, and behind it on the inner. */
export function hoop({ out, lobe, line, hoop: { hole: [x, y], half: [a, b], gold: [g, foot], line: k, bright, shine, shade, edge } }, i, W, H) {
  const n = (v) => v.toFixed(2)
  const cy = y - (g - foot) / 2 + b
  const oval = (rx, ry, dy = 0) => `M${n(x - rx)} ${n(cy + dy)}a${n(rx)} ${n(ry)} 0 1 0 ${n(2 * rx)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * rx)} 0Z`
  const ring = `${oval(a, b)}${oval(a - g, b - g, -foot)}`
  const arc = (rx, ry, from, to, dy = 0) => {
    const p = (deg) => `${n(x + Math.cos((deg * Math.PI) / 180) * rx)} ${n(cy + dy + Math.sin((deg * Math.PI) / 180) * ry)}`
    return `M${p(from)}A${n(rx)} ${n(ry)} 0 0 ${to > from ? 1 : 0} ${p(to)}`
  }
  const drawn = `<path d="${ring}" fill="none" stroke="${edge}" stroke-width="${n(2 * k)}"/><path d="${ring}" fill="${bright}" fill-rule="evenodd"/>
    <path d="${arc(a - g * 0.28, b - g * 0.3, 62, -8)}" fill="none" stroke="${shade}" stroke-width="${n(g * 0.5)}" stroke-linecap="round"/>
    <path d="${arc(a - g * 0.55, b - g * 0.62, 158, 104)}" fill="none" stroke="${shine}" stroke-width="${n(g * 0.42)}" stroke-linecap="round"/>`
  const ear = [...curve(lobe), [lobe.at(-1)[0], y - 200], [lobe[0][0], y - 200]].map(([px, py]) => `${n(px)} ${n(py)}`).join('L')
  return `<mask id="seen${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
      <rect width="${W}" height="${H}" fill="#fff"/>
      <path d="M${ear}Z" fill="#000" stroke="#000" stroke-width="${n(2 * line[1])}"/>
      <rect x="${n(out > 0 ? x : x - 4 * a)}" y="${n(y - b)}" width="${n(4 * a)}" height="${n(4 * b)}" fill="#fff"/>
    </mask>
    <ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(g * 0.62)}" ry="${n(g * 0.72)}" fill="${edge}"/>
    <g mask="url(#seen${i})">${drawn}</g>`
}

/** Points along joined curves: a start, then two handles and an end for each. */
export function curve(points) {
  const line = [points[0]]
  for (let i = 0; i + 3 < points.length; i += 3) {
    const [a, b, c, d] = points.slice(i, i + 4)
    for (let k = 1; k <= 24; k += 1) {
      const [t, u] = [k / 24, 1 - k / 24]
      line.push([0, 1].map((v) => u ** 3 * a[v] + 3 * u * u * t * b[v] + 3 * u * t * t * c[v] + t ** 3 * d[v]))
    }
  }
  return line
}

/** How far a point is from a line, and how far along the line that is. */
export function nearest(line, x, y) {
  let [d, along, length] = [Infinity, 0, 0]
  for (let i = 1; i < line.length; i += 1) {
    const [[ax, ay], [bx, by]] = [line[i - 1], line[i]]
    const long = Math.hypot(bx - ax, by - ay)
    const t = long ? clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / long ** 2) : 0
    const far = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))
    if (far < d) [d, along] = [far, length + t * long]
    length += long
  }
  return { d, along, length }
}

export function within(shape, x, y) {
  let inside = false
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i, i += 1) {
    const [[ax, ay], [bx, by]] = [shape[i], shape[j]]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside
  }
  return inside
}

/** Where a line going down the picture is at this height. */
function across(line, y) {
  const i = Math.min(line.length - 1, Math.max(1, line.findIndex(([, v]) => v >= y)))
  const [[ax, ay], [bx, by]] = [line[i - 1], line[i]]
  return lerp(ax, bx, clamp((y - ay) / (by - ay)))
}

/** A hand's unsteadiness, the same every time: between -1 and 1. */
function wobble(v) {
  const at = (k) => { const s = Math.sin(k * 127.1 + 11.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1 }
  const [k, t] = [Math.floor(v), v - Math.floor(v)]
  return lerp(at(k), at(k + 1), ease(t))
}

/** Colours with their own transparency: one laid over another, and one turning into another. */
function over([r, g, b, a], top, share) {
  const sum = share * 255 + a * (1 - share)
  return sum ? [...[r, g, b].map((v, c) => (top[c] * share * 255 + v * a * (1 - share)) / sum), sum] : [0, 0, 0, 0]
}

function mix(from, to, t) {
  const a = lerp(from[3], to[3], t)
  return a ? [...[0, 1, 2].map((c) => lerp(from[c] * from[3], to[c] * to[3], t) / a), a] : [0, 0, 0, 0]
}

function ease(v) {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}

export function clamp(v) {
  return Math.min(1, Math.max(0, v))
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}
