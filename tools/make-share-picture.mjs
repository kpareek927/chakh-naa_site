// Draw the picture that comes up when the site's address is sent to someone: public/share/three-cans.jpg.
//
//   node tools/make-share-picture.mjs
//
// The three small cans on the ground of "Get it", as they stand at the foot of every page. Some places crop the
// picture to a square, so the middle can is whole there too. Run it again when the cans in art/cut-outs/ change,
// and give the file a new name in `share` (content/site.ts): WhatsApp keeps the picture it has for an address.
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { share } from '../content/site.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const TALL = 500 // px, how high a can stands
const GAP = 44

const cans = await Promise.all(
  ['peri-peri', 'pudina', 'classic'].map((name) =>
    sharp(path.join(root, 'art/cut-outs', `chakh-naa-${name}-100g.png`)).resize({ height: TALL }).png().toBuffer({ resolveWithObject: true }),
  ),
)
const wide = cans[0].info.width
const left = Math.round((share.width - cans.length * wide - (cans.length - 1) * GAP) / 2)
const top = Math.round((share.height - TALL) / 2)

const file = path.join(root, 'public', share.file)
await mkdir(path.dirname(file), { recursive: true })
const made = await sharp({ create: { width: share.width, height: share.height, channels: 3, background: '#eba41e' } })
  .composite([
    { input: path.join(root, 'public/textures/grain.png'), tile: true },
    ...cans.map((can, i) => ({ input: can.data, left: left + i * (wide + GAP), top })),
  ])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(file)
console.log(`${path.relative(root, file)}: ${made.width} by ${made.height}, ${Math.round(made.size / 1000)} kB`)
