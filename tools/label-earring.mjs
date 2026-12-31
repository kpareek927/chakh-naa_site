// The same ears and hoops on the Peri Peri labels for print, and on the pictures of the cans that wear them.
//
//   node tools/label-earring.mjs
//
// The labels are kept beside this repository, in ../labels. Koustubh, 30 December 2026, once the site had the hoops:
// "Do the labels".
//
// Reads  ../labels/round-6-before-the-hoops (as they were)
// Writes ../labels/round-6-current-print-labels
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { BRIGHT, coverRing, hoop, shorten } from './ears.mjs'

const labels = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../labels')
const was = (name) => path.join(labels, 'round-6-before-the-hoops', name)
const now = (name) => path.join(labels, 'round-6-current-print-labels', name)

/** What each measurement means is in ears.mjs. `plain`: a square of the label's pink with nothing printed on it.
 * `leaf`: the tip of a printed leaf that the first ring lay on, and a point in the rest of it to take its colour from. */
const LABELS = [
  {
    name: 'Peri-Peri-200g-label.jpg', axis: 2355, dy: -8, seam: 30, old: [1464, 1614, 50, 50], plain: [806, 1380, 56],
    leaf: { tip: 'M1513 1590C1506 1597 1501 1607 1499 1619C1505 1618 1511 1615 1516 1611Z', from: [1521, 1597] },
    ears: [
      {
        out: 1, line: [8.5, 10.5, 0.9, 11], ink: [112, 19, 32], skin: 237, soft: 1.4, face: [[1428, 1497], [1423.5, 1550], [1417, 1600], [1408, 1640], [1403, 1664]], foot: 1690, thick: 14,
        lobe: [[1508, 1497], [1505, 1512], [1497, 1530], [1489, 1545], [1483, 1560], [1474, 1572], [1460, 1572], [1447, 1572], [1440, 1562], [1434, 1553], [1430, 1547], [1426, 1543], [1418, 1540]],
        was: [[1520, 1497], [1514, 1514], [1512, 1530], [1510, 1550], [1510, 1600], [1511, 1630], [1511, 1672]],
        rim: [[1402, 1645], [1413, 1653], [1427, 1658], [1453, 1662], [1467, 1668], [1487, 1669], [1507, 1668], [1520, 1662], [1537, 1657]],
        hoop: { hole: [1462, 1559], half: [17.5, 22], gold: [5, 1.4], line: 2.8, ...BRIGHT },
      },
      {
        out: -1, line: [9.5, 10.5, 0.9, 11], ink: [109, 18, 29], skin: 237, soft: 1.4, face: [[927, 1512], [932, 1550], [938, 1600], [947, 1640], [952, 1660]], foot: 1684, thick: 14,
        lobe: [[852, 1530], [854, 1538], [858, 1549], [864, 1563], [869, 1579], [880, 1592], [894, 1592], [907, 1592], [914, 1582], [920, 1573], [924, 1567], [929, 1563], [937, 1560]],
        was: [[838, 1530], [844, 1558], [854, 1580], [861, 1592], [872, 1620], [879, 1640], [881, 1664]],
        rim: [[813, 1647], [833, 1655], [850, 1658], [867, 1658], [888, 1657], [907, 1657], [933, 1657], [947, 1655], [957, 1648], [973, 1643]],
        hoop: { hole: [892, 1579], half: [17.5, 22], gold: [5, 1.4], line: 2.8, ...BRIGHT },
      },
    ],
  },
  {
    name: 'Peri-Peri-100g-label.jpg', axis: 2391, dy: 0, seam: 14, old: [1504, 633, 39, 44], speck: [1471, 631, 9, 14], plain: [724, 430, 56],
    ears: [
      {
        out: 1, line: [7, 8, 1.4, 7], ink: [113, 21, 35], skin: 228, soft: 1.4, face: [[1460, 532], [1453, 595], [1453, 605], [1452, 618], [1450, 632], [1449, 672]], foot: 690, thick: 11,
        lobe: [[1538.5, 532], [1538, 555], [1530, 573], [1514, 582], [1503, 588], [1489, 586], [1481, 578], [1475, 572], [1470, 568], [1457, 563]],
        was: [[1552, 532], [1550, 560], [1546, 580], [1544, 605], [1544, 685]],
        rim: [[1427, 622], [1443, 628], [1456, 632], [1468, 638], [1481, 641], [1494, 647], [1504, 649], [1518, 653], [1533, 660], [1547, 668], [1567, 676]],
        fold: { clear: [[1471, 553], [1474, 549], [1501, 549], [1503, 572], [1502, 584], [1498, 594], [1492, 606], [1467, 606], [1467, 555]], skin: [24, -14], line: [[1466, 561], [1471, 551], [1479, 545], [1485, 548], [1493, 552], [1497, 561], [1490, 571]], wide: [8.5, 2.2] },
        hoop: { hole: [1505, 576], half: [18, 22], gold: [5, 1.4], line: 2.8, ...BRIGHT },
      },
      {
        out: -1, line: [7, 8, 1.4, 7], ink: [113, 21, 35], skin: 231, soft: 1.4, face: [[931, 532], [938, 595], [938, 605], [939, 618], [941, 632], [942, 672]], foot: 690, thick: 11,
        lobe: [[852.5, 532], [853, 555], [861, 573], [877, 582], [888, 588], [902, 586], [910, 578], [916, 572], [921, 568], [934, 563]],
        was: [[840, 532], [843, 565], [850, 595], [862, 618], [876, 640], [886, 655], [890, 668]],
        rim: [[800, 682], [823, 675], [840, 670], [857, 665], [873, 658], [887, 650], [897, 647], [910, 641], [923, 638], [935, 632], [947, 628], [957, 624]],
        fold: { clear: [[920, 553], [917, 549], [890, 549], [888, 572], [889, 584], [893, 594], [899, 606], [924, 606], [924, 555]], skin: [-24, -14], line: [[925, 561], [920, 551], [912, 545], [906, 548], [898, 552], [894, 561], [901, 571]], wide: [8.5, 2.2] },
        hoop: { hole: [886, 576], half: [18, 22], gold: [5, 1.4], line: 2.8, ...BRIGHT },
      },
    ],
  },
]

/**
 * The pictures of the cans that wear these labels. The script that rendered them is not kept here, so each can was
 * measured from its picture: the label is a cylinder seen a little from above, 365.5 of its pixels to a radian.
 * Each can: which label, the middle of the can, half its width, the label's x that faces front, the y the label
 * starts from, and how tall one of its pixels is.
 */
const [TALL, SHORT] = LABELS.map((job) => job.name)
const CANS = [
  { name: 'Peri-Peri-200g-turned.jpg', quality: 90, cans: [[TALL, 430, 270, 446.3, 281.6, 0.739], [TALL, 1180, 270, 1182.6, 281.6, 0.739], [TALL, 1930, 270, 1958, 281.6, 0.739]] },
  { name: 'Peri-Peri-100g-turned.jpg', quality: 90, cans: [[SHORT, 430, 270, 398.7, 197.6, 0.739], [SHORT, 1180, 270, 1203.7, 197.6, 0.739], [SHORT, 1930, 270, 2017.1, 197.6, 0.739]] },
  { name: 'Peri-Peri.jpg', quality: 90, cans: [[TALL, 470, 280, 1182.6, 224, 0.766], [SHORT, 1130, 280, 1203.7, 1008.2, 0.766]] },
  { name: 'Cans-200g.jpg', quality: 91, cans: [[TALL, 690, 330, 1182.6, 324.6, 0.902]] },
  { name: 'Cans-100g.jpg', quality: 91, cans: [[SHORT, 690, 330, 1203.7, 323.8, 0.903]] },
  { name: 'Cans-range.jpg', quality: 91, cans: [[TALL, 400, 295, 1182.6, 349.6, 0.806], [SHORT, 1030.5, 295, 1203.7, 1174.4, 0.807]] },
]

const redrawn = new Map()
for (const job of LABELS) {
  const { data, info } = await sharp(was(job.name)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const { mended } = coverRing(data, W, H, job)
  for (const ear of job.ears) shorten(mended, W, H, ear, plain(data, W, job.plain, ear))
  const leaf = job.leaf ? `<path d="${job.leaf.tip}" fill="rgb(${middle(around(data, W, job.leaf.from, 4))})"/>` : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${leaf}${job.ears.map((ear, i) => hoop(ear, i, W, H)).join('')}</svg>`
  const drawn = await sharp(mended, { raw: { width: W, height: H, channels: 4 } }).composite([{ input: Buffer.from(svg) }]).removeAlpha().raw().toBuffer()
  redrawn.set(job.name, { before: data, after: drawn, W, H })
  await sharp(drawn, { raw: { width: W, height: H, channels: 3 } }).withMetadata({ density: 72 }).jpeg({ quality: 91, chromaSubsampling: '4:4:4' }).toFile(now(job.name))
  console.log(job.name)
}

for (const { name, quality, cans } of CANS) {
  const { data, info } = await sharp(was(name)).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const off = cans.map((can) => wear(data, info.width, can, redrawn.get(can[0])).toFixed(1))
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } }).withMetadata({ density: 72 }).jpeg({ quality, chromaSubsampling: '4:2:0' }).toFile(now(name))
  console.log(`${name}: the first label, wrapped the same way, is ${off.join(', ')} from the picture`)
}

/**
 * Wrap what changed on a label round a can in a picture, in the light that falls on the can. The light is read
 * from how the plain parts of the first label look round there. Says how far off the first label is, wrapped the same way.
 */
function wear(px, across, [, cx, half, front, top, tall], { before, after, W, H }) {
  const px0 = Buffer.from(px)
  const changed = (i) => [0, 1, 2].some((c) => Math.abs(before[i * 4 + c] - after[i * 3 + c]) > 10)
  const spot = (x, y) => {
    const turn = Math.asin((x - cx) / half)
    return [front + 365.5 * turn, (y - top - 0.15 * half * Math.cos(turn)) / tall]
  }
  // each point of the picture covers a patch of the label, wide and thin toward the can's edges
  const seen = (label, step, x, y) => {
    const sum = [0, 0, 0]
    for (let a = 0; a < 6; a += 1) {
      for (let b = 0; b < 3; b += 1) {
        const [u, v] = spot(x + (a + 0.5) / 6 - 0.5, y + (b + 0.5) / 3 - 0.5)
        const [i, j] = [Math.floor(u), Math.floor(v)]
        for (const [k, l, share] of [[i, j, (1 - u + i) * (1 - v + j)], [i + 1, j, (u - i) * (1 - v + j)], [i, j + 1, (1 - u + i) * (v - j)], [i + 1, j + 1, (u - i) * (v - j)]]) {
          for (let c = 0; c < 3; c += 1) sum[c] += (label[(l * W + k) * step + c] * share) / 18
        }
      }
    }
    return sum
  }

  const rows = []
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) if (changed(y * W + x)) { rows.push(y); break }
  const [first, last] = [Math.floor(top + rows[0] * tall) - 4, Math.ceil(top + rows.at(-1) * tall + 0.15 * half) + 4]
  const [left, right] = [Math.ceil(cx - half + 2), Math.floor(cx + half - 2)]
  const wide = right - left + 1
  const old = new Map()
  const near = new Uint8Array(wide * (last - first + 1))
  for (let y = first; y <= last; y += 1) {
    for (let x = left; x <= right; x += 1) {
      const [u, v] = spot(x, y).map(Math.round)
      if (u < 4 || v < 4 || u > W - 5 || v > H - 5) continue
      old.set((y - first) * wide + x - left, seen(before, 4, x, y))
      if (changed(v * W + u)) for (let b = -3; b <= 3; b += 1) for (let a = -3; a <= 3; a += 1) if (x + a >= left && x + a <= right && y + b >= first && y + b <= last) near[(y + b - first) * wide + x + a - left] = 1
    }
  }

  // where the label is one plain colour: its edges fall a hair to one side or the other in the picture
  const calm = Array.from({ length: wide }, () => [])
  for (const [i, was] of old) {
    const [y, x] = [Math.floor(i / wide), i % wide]
    if ([[x - 3, y], [x + 3, y], [x, y - 3], [x, y + 3], [x - 2, y - 2], [x + 2, y + 2]].every(([u, v]) => u >= 0 && u < wide && old.has(v * wide + u) && old.get(v * wide + u).every((k, c) => Math.abs(k - was[c]) < 12))) calm[x].push([was, (y + first) * across + x + left])
  }
  /** The light on a column: what the label's colour is multiplied by, and what is added to it. It turns with the can. */
  const lightAt = (x, c) => {
    const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
    for (let u = Math.max(left, x - 14); u <= Math.min(right, x + 14); u += 1) {
      const weight = 1 - Math.abs(u - x) / 15
      for (const [was, i] of calm[u - left]) {
        const row = [was[c], (was[c] * (u - x)) / 14, 1, px0[i * 3 + c]]
        for (let p = 0; p < 3; p += 1) for (let q = 0; q < 4; q += 1) m[p][q] += weight * row[p] * row[q]
      }
    }
    for (let p = 0; p < 3; p += 1) {
      for (let r = 0; r < 3; r += 1) {
        if (r === p) continue
        const k = m[r][p] / m[p][p]
        for (let q = p; q < 4; q += 1) m[r][q] -= k * m[p][q]
      }
    }
    return [m[0][3] / m[0][0], m[2][3] / m[2][2]]
  }

  let [far, n] = [0, 0]
  for (let x = left; x <= right; x += 1) {
    const column = []
    for (let y = first; y <= last; y += 1) if (near[(y - first) * wide + x - left] && old.has((y - first) * wide + x - left)) column.push(y)
    if (!column.length) continue
    const light = [0, 1, 2].map((c) => lightAt(x, c))
    for (const y of column) {
      const at = (y - first) * wide + x - left
      const edge = [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [-1, 1], [1, -1]].filter(([a, b]) => near[(y + b - first) * wide + Math.min(right, Math.max(left, x + a)) - left]).length / 8
      const fresh = seen(after, 3, x, y)
      for (let c = 0; c < 3; c += 1) {
        const i = (y * across + x) * 3 + c
        far += Math.abs(px[i] - light[c][0] * old.get(at)[c] - light[c][1]); n += 1
        px[i] = Math.round(Math.min(255, Math.max(0, px[i] + (light[c][0] * fresh[c] + light[c][1] - px[i]) * edge)))
      }
    }
  }
  return far / n
}

/** The colours round a point, and the middle one of some colours. */
function around(px, W, [x, y], far) {
  const all = []
  for (let v = Math.round(y - far); v <= y + far; v += 1) for (let u = Math.round(x - far); u <= x + far; u += 1) all.push([0, 1, 2].map((c) => px[(v * W + u) * 4 + c]))
  return all
}

function middle(all) {
  return [0, 1, 2].map((c) => all.map((v) => v[c]).sort((a, b) => a - b)[all.length >> 1])
}

/** The label's pink with its own grain, from a plain square laid over and over, at the shade it has beside the ear. */
function plain(px, W, [left, top, size], { was: edge }) {
  const at = (x, y) => [0, 1, 2].map((c) => px[(y * W + x) * 4 + c])
  const square = Array.from({ length: size * size }, (_, i) => at(left + (i % size), top + Math.floor(i / size)))
  const own = middle(square)
  const near = edge.flatMap((point) => around(px, W, point, 20))
  const here = middle(near.filter((v) => v.every((k, c) => Math.abs(k - own[c]) < 14)))
  const fold = (v) => { const k = ((v % (2 * size)) + 2 * size) % (2 * size); return k < size ? k : 2 * size - 1 - k }
  return (x, y) => square[fold(y) * size + fold(x)].map((k, c) => Math.min(255, k + here[c] - own[c]))
}
