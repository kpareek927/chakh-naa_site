// Give the moustache man ears that end above his moustache, and a gold hoop in each.
//
//   node tools/mend-earring.mjs
//
// As delivered, one ring sat where his right earlobe should be: the ear stopped short and the ring hung from nothing.
// Koustubh, 30 December 2026: "Look at a real earring and then redesign it". Then, shown a pair of gold discs on the
// upper ear and a sketch of hoops: "Use the hoops".
//
// They are drawn from life: a man in Jaisalmer with a turban and a moustache like his, and a thin gold hoop hanging
// loose from the tip of each lobe (photograph by Joseph Morris, commons.wikimedia.org/wiki/File:Man_jaisalmer_turban.jpg).
// The gold is heavier at the foot. It goes in at a hole near the edge of the lobe, over the lobe on the outer side and
// behind it on the inner.
//
// His ears ran down behind the moustache, so there was no lobe to hang one from. This works in three steps, in the
// three pictures he is in (the painting and the two Peri Peri cans):
//   1. lay the foot of his other ear, turned over, where the first ring was, matched to the light on that side;
//   2. close each ear in a rounded lobe, higher up, and put back what is behind him below it;
//   3. hang a hoop from each lobe, clear of the moustache.
//
// Reads  art/sources/*-no-lobe.png (as they were)
// Writes art/drawings/moustache-man.png and art/cut-outs/chakh-naa-peri-peri-{100g,200g}.png
//
// The pour settles into the outline of his moustache, and that was traced with the first ring as part of it. So this
// also takes the ring out of the outline, in film/shapes.generated.json. Run it again after tools/make-film-art.py or
// tools/make-bhujia-art.py, which write the outline and the painting as they were.
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { BRIGHT, coverRing, DIM, hoop, shorten } from './ears.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** What each measurement means is in ears.mjs. */
const PICTURES = [
  {
    from: 'moustache-man-no-lobe.png', to: 'art/drawings/moustache-man.png', axis: 3523, dy: -2, seam: 30, old: [2261, 1277, 72, 72], speck: [2207, 1274, 9, 18],
    ears: [1, -1].map((out) => {
      const x = (v) => (out > 0 ? v : 3523 - v)
      const y = (v) => (out > 0 ? v : v - 2)
      const p = (...at) => at.map(([a, b]) => [x(a), y(b)])
      return {
        out, line: [out > 0 ? 9 : 6.5, 11.5, 2.4, 9], ink: [109, 23, 32], skin: 231, soft: 1, face: p([2180, 1122], [2180, 1215], [2178, 1240], [2173, 1262], [2172, 1350]), foot: 1350, thick: 15,
        lobe: p([2316, 1122], [2314, 1160], [2302, 1190], [2276, 1206], [2260, 1216], [2238, 1213], [2224, 1200], [2214, 1191], [2206, 1182], [2188, 1172]),
        was: p([2345, 1122], [2345, 1180], [2318, 1240], [2300, 1290], [2300, 1330]),
        fold: { clear: p([2207, 1158], [2212, 1148], [2258, 1148], [2258, 1190], [2250, 1220], [2204, 1220], [2204, 1160]), skin: [out * 38, -24], line: p([2203, 1156], [2209, 1144], [2221, 1139], [2233, 1147], [2245, 1155], [2251, 1170], [2239, 1186]), wide: [13.5, 3] },
        hoop: { hole: p([2262, 1198])[0], half: [32, 36], gold: [8, 2.4], line: 4.4, ...BRIGHT },
      }
    }),
  },
  {
    from: 'chakh-naa-peri-peri-200g-no-lobe.png', to: 'art/cut-outs/chakh-naa-peri-peri-200g.png', axis: 717, dy: -9, old: [615, 1716, 35, 57], ground: [1900, 1980],
    ears: [
      {
        out: 1, line: [6.2, 8.2, 0.8, 11], ink: [82, 15, 24], skin: 174, soft: 1.5, face: [[588, 1590], [587, 1640], [581, 1690], [577.5, 1720], [575, 1750], [574, 1785]], foot: 1785, thick: 11,
        lobe: [[645, 1590], [643, 1620], [636, 1648], [624, 1660], [616, 1668], [606, 1667], [600, 1657], [596, 1650], [592, 1645], [584, 1640]],
        was: [[656, 1590], [654, 1620], [649, 1640], [641, 1662], [634, 1690], [640, 1712], [644, 1735], [642, 1770]],
        hoop: { hole: [614, 1656], half: [16.5, 21], gold: [4.7, 1.3], line: 2.6, ...DIM },
      },
      {
        out: -1, line: [5.4, 8.2, 0.8, 11], ink: [116, 28, 38], skin: 245, soft: 1.5, face: [[134, 1605], [136, 1640], [139, 1660], [142, 1700], [146.5, 1740], [148, 1785]], foot: 1785, thick: 11,
        lobe: [[79.5, 1605], [81, 1635], [88, 1660], [101, 1673], [109, 1680], [118, 1679], [124, 1670], [128, 1663], [131, 1658], [140, 1652]],
        was: [[69, 1605], [72, 1635], [80, 1662], [86, 1690], [94, 1715], [99, 1740], [103, 1765]],
        hoop: { hole: [110, 1669], half: [16.5, 21], gold: [4.7, 1.3], line: 2.6, ...BRIGHT },
      },
    ],
  },
  {
    from: 'chakh-naa-peri-peri-100g-no-lobe.png', to: 'art/cut-outs/chakh-naa-peri-peri-100g.png', axis: 720, dy: -3, old: [626, 753, 34, 52], speck: [607, 750, 6, 9], ground: [940, 1000],
    ears: [
      {
        out: 1, line: [3.4, 6, 1.2, 6], ink: [80, 17, 25], skin: 164, soft: 1.3, face: [[594, 652], [593, 715], [594, 722], [591.5, 738], [590, 750], [590, 790]], foot: 790, thick: 9,
        lobe: [[651.2, 652], [650.5, 675], [645, 693], [634, 702], [627, 708], [618, 706], [613, 698], [609, 692], [606, 688], [597, 683]],
        was: [[660, 652], [659, 685], [666, 705], [668, 730], [668, 770]],
        fold: { clear: [[607, 676], [609, 671], [629, 671], [629, 688], [624, 706], [604, 706], [604, 678]], skin: [14, -12], line: [[604, 675], [608, 668], [613, 666], [617, 669], [623, 673], [625.5, 681], [620, 690]], wide: [6.4, 1.6] },
        hoop: { hole: [629, 697], half: [14.5, 18.5], gold: [4.2, 1.2], line: 2.3, ...DIM },
      },
      {
        out: -1, line: [3.8, 6.2, 1.2, 6], ink: [106, 22, 32], skin: 218, soft: 1.3, face: [[124, 652], [126, 712], [127, 724], [129.5, 742], [131, 750], [131, 790]], foot: 790, thick: 9,
        lobe: [[71.5, 652], [72.5, 675], [78, 693], [88, 702], [95, 708], [104, 706], [109, 698], [112, 692], [115, 688], [124, 683]],
        was: [[60, 652], [63, 680], [68, 705], [76, 735], [84, 765]],
        fold: { clear: [[114.5, 676], [112.5, 671], [92.5, 671], [92.5, 688], [97.5, 706], [117.5, 706], [117.5, 678]], skin: [-14, -12], line: [[117.5, 675], [113.5, 668], [108.5, 666], [104.5, 669], [98.5, 673], [96, 681], [101.5, 690]], wide: [6.4, 1.6] },
        hoop: { hole: [93.5, 697], half: [14.5, 18.5], gold: [4.2, 1.2], line: 2.3, ...BRIGHT },
      },
    ],
  },
]

for (const job of PICTURES) {
  const { data, info } = await sharp(path.join(root, 'art/sources', job.from)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const { mended, light } = coverRing(data, W, H, job)
  for (const ear of job.ears) shorten(mended, W, H, ear, job.ground)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${job.ears.map((ear, i) => hoop(ear, i, W, H)).join('')}</svg>`
  await sharp(mended, { raw: { width: W, height: H, channels: 4 } }).composite([{ input: Buffer.from(svg) }]).png({ compressionLevel: 9 }).toFile(path.join(root, job.to))
  console.log(`${job.to}: light ${light.toFixed(2)}`)
}

// the outline: what went round the first ring goes along the top of the moustache instead
const file = path.join(root, 'film/shapes.generated.json')
const traced = JSON.parse(await readFile(file, 'utf8'))
const his = traced.shapes['moustache-man']
const [W, H] = his.size
const [cx, cy, rx, ry] = PICTURES[0].old
const along = [[2293, 1322], [2263, 1308], [2228, 1296]].flatMap(([x, y]) => [Number((x / W).toFixed(5)), Number((y / H).toFixed(5))])
for (const kind of ['fine', 'coarse']) {
  his[kind] = his[kind].map((line) => {
    const round = []
    for (let i = 0; i < line.length; i += 2) if (Math.hypot((line[i] * W - cx) / rx, (line[i + 1] * H - cy) / ry) < 1) round.push(i)
    return round.length ? [...line.slice(0, round[0]), ...along, ...line.slice(round.at(-1) + 2)] : line
  })
}
await writeFile(file, `${JSON.stringify(traced)}\n`)
console.log('film/shapes.generated.json: the ring is out of the outline')
