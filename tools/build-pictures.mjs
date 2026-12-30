// Cut every original in art/ into the sizes and formats the site serves.
//
//   node tools/build-pictures.mjs
//
// Reads  art/drawings/*.png (with art/drawings/pieces.json) and art/cut-outs/*.png
// Writes public/pictures/<name>-<width>.<mark>.avif and .webp, and pictures/manifest.generated.json
// Originals are never changed. The mark comes from the original (tools/picture-mark.mts), so a picture that
// changes gets new addresses (pictures/files.mts says why). A file that is already there is left alone: its
// name says what it was cut from.
import { mkdir, readFile, readdir, stat, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { fileOf } from '../pictures/files.mts'
import { markOf } from './picture-mark.mts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'public', 'pictures')
const DENSITIES = [0.6, 1.2, 2.4] // px per scene unit: a phone, a laptop, a large 2x screen

// A 200 g can stands 470 units tall on the stall. The 100 g can has the same girth.
const CAN_WIDTH_UNITS = (470 * 733) / 2183

const REGISTER = JSON.parse(await readFile(path.join(root, 'pictures/register.json'), 'utf8'))
const pieces = JSON.parse(await readFile(path.join(root, 'art/drawings/pieces.json'), 'utf8'))

const sources = []
for (const [name, entry] of Object.entries(pieces)) {
  sources.push({ name, file: path.join(root, 'art/drawings', `${name}.png`), ...entry })
}
for (const file of (await readdir(path.join(root, 'art/cut-outs'))).filter((f) => f.endsWith('.png')).sort()) {
  const name = file.replace(/^chakh-naa-/, 'can-').replace(/\.png$/, '')
  const full = path.join(root, 'art/cut-outs', file)
  const meta = await sharp(full).metadata()
  const w = CAN_WIDTH_UNITS
  const h = (w * meta.height) / meta.width
  // a can's origin is the middle of its base, so it stands where it is put
  // a can is shown large on the first screen, so it is also cut at the full width of its original
  sources.push({ name, file: full, w: round(w), h: round(h), ox: round(w / 2), oy: round(h), large: true })
}

function round(n) {
  return Math.round(n * 100) / 100
}

const missing = Object.keys(REGISTER).filter((name) => !sources.some((s) => s.name === name))
const unregistered = sources.filter((s) => !(s.name in REGISTER)).map((s) => s.name)
if (missing.length || unregistered.length) {
  console.error('The register and art/ disagree.', { missing, unregistered })
  process.exit(1)
}

await mkdir(out, { recursive: true })
const manifest = {}
let made = 0
for (const src of sources) {
  const meta = await sharp(src.file).metadata()
  const master = meta.width
  let widths = DENSITIES.map((d) => Math.round(src.w * d)).filter((w) => w <= master)
  if (!widths.length || src.large || src.w * DENSITIES.at(-1) > master) widths.push(master)
  widths = [...new Set(widths)].sort((a, b) => a - b)
  const mark = markOf(await readFile(src.file))
  manifest[src.name] = { w: src.w, h: src.h, ox: src.ox, oy: src.oy, widths, mark }

  // label art and the cans carry paper texture; script-drawn pieces are flat colour
  const textured = REGISTER[src.name].kind === 'real' || REGISTER[src.name].standIn?.startsWith('Cut from')
  for (const width of widths) {
    const [avif, webp] = ['avif', 'webp'].map((format) => path.join(out, fileOf(src.name, width, mark, format)))
    const there = await Promise.all([avif, webp].map((file) => stat(file).then(() => true, () => false)))
    if (there.every(Boolean)) continue
    const resized = await sharp(src.file).resize({ width, withoutEnlargement: true }).png().toBuffer()
    await sharp(resized).avif({ quality: textured ? 50 : 64, effort: 3, chromaSubsampling: '4:4:4' }).toFile(avif)
    const lossy = await sharp(resized).webp({ quality: 84, alphaQuality: 100, effort: 4 }).toBuffer()
    // a flat drawing is often smaller, and always sharper, without loss: keep whichever weighs less
    const lossless = textured ? null : await sharp(resized).webp({ lossless: true, effort: 4 }).toBuffer()
    await writeFile(webp, lossless && lossless.length < lossy.length ? lossless : lossy)
    made += 2
  }
}

await writeFile(path.join(root, 'pictures', 'manifest.generated.json'), JSON.stringify(manifest, null, 2) + '\n')

// a picture that changed leaves its old files behind: clear out whatever the manifest no longer names
const wanted = new Set(Object.entries(manifest).flatMap(([name, m]) => m.widths.flatMap((w) => [fileOf(name, w, m.mark, 'avif'), fileOf(name, w, m.mark, 'webp')])))
for (const file of await readdir(out)) if (!wanted.has(file)) await unlink(path.join(out, file))

const standIns = Object.entries(REGISTER).filter(([, e]) => e.standIn)
console.log(`pictures: ${sources.length} originals, ${made} files written, ${standIns.length} stand-ins in use`)
if (process.argv.includes('--stand-ins')) for (const [name, e] of standIns) console.log(`  ${name}: ${e.standIn}`)
