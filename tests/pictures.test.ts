import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import manifest from '../pictures/manifest.generated.json' with { type: 'json' }
import { fileOf } from '../pictures/files.mts'
import { markOf } from '../tools/picture-mark.mts'

const art = (path: string) => new URL(`../art/${path}`, import.meta.url)
/** Where a picture's original is kept: the cans are cut-outs, everything else is a drawing. */
const originalOf = (name: string) => art(name.startsWith('can-') ? `cut-outs/${name.replace(/^can-/, 'chakh-naa-')}.png` : `drawings/${name}.png`)

test('a picture file is named for the picture, how wide it is, and a mark of what is in it', () => {
  assert.equal(fileOf('can-peri-peri-200g', 733, '0a1b2c3d', 'webp'), 'can-peri-peri-200g-733.0a1b2c3d.webp')
  assert.equal(fileOf('tiger', 1632, 'ffffffff', 'avif'), 'tiger-1632.ffffffff.avif')
})

test('the mark follows the picture: the same picture gets the same mark, a changed picture a new one', () => {
  const one = new Uint8Array([1, 2, 3, 4])
  const other = new Uint8Array([1, 2, 3, 5])
  assert.match(markOf(one), /^[0-9a-f]{8}$/)
  assert.equal(markOf(one), markOf(new Uint8Array([1, 2, 3, 4])))
  assert.notEqual(markOf(one), markOf(other))
})

// On 30 December 2026 the painting of the moustache was redrawn and kept its old address. GitHub lets a browser
// keep a file for ten minutes, so a browser that had the old painting went on showing it under the new page.
test('every picture on the register carries the mark of its original as it is now', async () => {
  const stale: string[] = []
  for (const [name, entry] of Object.entries(manifest as Record<string, { mark?: string }>)) {
    const mark = markOf(await readFile(originalOf(name)))
    if (entry.mark !== mark) stale.push(`${name}: the register says ${entry.mark ?? 'nothing'}, the original is ${mark}`)
  }
  assert.deepEqual(stale, [], 'run `npm run pictures`')
})

/**
 * How often a texture flips between light and dark along a line, in flips to 100 px, measured in the widest
 * band of gold on a can: its moustache. The label's fat weave flips 9 to 16 times; fine strands 25 to 30.
 */
async function flips(file: URL) {
  const { data, info } = await sharp(fileURLToPath(file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const gold = new Uint8Array(W * H)
  const light = new Uint8Array(W * H)
  const share: number[] = []
  for (let y = 0; y < H; y++) {
    let opaque = 0
    let golden = 0
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4
      const r = data[i] ?? 0
      const g = data[i + 1] ?? 0
      const b = data[i + 2] ?? 0
      light[y * W + x] = Math.round(0.299 * r + 0.587 * g + 0.114 * b)
      if ((data[i + 3] ?? 0) <= 250) continue
      opaque++
      if (r >= 150 && g >= 0.55 * r && g <= 0.96 * r && b <= 0.55 * g) {
        gold[y * W + x] = 1
        golden++
      }
    }
    share.push(opaque ? golden / opaque : 0)
  }
  // the moustache: the longest run of rows in which most of the can is gold
  let from = 0
  let to = 0
  let start = -1
  for (let y = 0; y <= H; y++) {
    const on = y < H && (share[y] ?? 0) >= 0.6
    if (on && start < 0) start = y
    if (!on && start >= 0) {
      if (y - start > to - from) [from, to] = [start, y]
      start = -1
    }
  }
  const soft = await sharp(light, { raw: { width: W, height: H, channels: 1 } }).blur(4).raw().toBuffer({ resolveWithObject: true })
  const step = soft.info.channels
  const up = (i: number) => (light[i] ?? 0) > (soft.data[i * step] ?? 0)
  const count = (dx: number, dy: number) => {
    let pairs = 0
    let turned = 0
    for (let y = from; y < to - dy; y++) {
      for (let x = 0; x < W - dx; x++) {
        const a = y * W + x
        const b = (y + dy) * W + x + dx
        if (!gold[a] || !gold[b]) continue
        pairs++
        if (up(a) !== up(b)) turned++
      }
    }
    return pairs ? (turned / pairs) * 100 : 0
  }
  return { rows: to - from, across: count(1, 0), down: count(0, 1) }
}

// Diksha, 30 December 2026, of the weave the label's moustache was painted in: "it's much thinner like noodles",
// and then "Change the moustache to the fine texture." The painting was redrawn and the cans were not.
for (const grams of ['200g', '100g']) {
  test(`the moustache on the ${grams} Peri Peri can is drawn in fine strands, not the label's fat weave`, async () => {
    const fine = await flips(art(`cut-outs/chakh-naa-peri-peri-${grams}.png`))
    assert.ok(fine.rows > 40, `found a moustache only ${fine.rows} rows deep`)
    assert.ok(fine.across >= 20 && fine.down >= 20, `its texture turns ${fine.across.toFixed(1)} times to 100 px across and ${fine.down.toFixed(1)} down: that is the weave`)
  })
}
