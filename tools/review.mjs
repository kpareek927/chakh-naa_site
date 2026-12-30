// Make a review build: a copy of the site to look at before launch, written to review/.
//
//   npm run review
//
// A review build is the site as built, with these differences. Some are made by the site's own code, which reads
// NEXT_PUBLIC_REVIEW=1 (see REVIEW in content/site.ts and next.config.ts). The rest are made below.
//   - It reaches its own files by paths that start at the page, so the folder works at any address and in any
//     folder. The real build starts every path at the root of the site's address.
//   - It carries the WebP pictures only.
//   - Its tab title ends in "(review build)".
//   - Its scripts and stylesheets are in next/, not _next/. Some places that serve files leave out or refuse
//     names that start with an underscore.
// Never put a review build where the real site goes. `npm run build` makes that one, in out/.
//
//   - Its pages are files side by side at the top of the folder (index.html, cans.html, founders.html and the
//     rest), and they name each other that way. So on every page "./" is the same folder, and one set of paths
//     serves them all. The real build keeps each page in a folder of its own.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const review = path.join(root, 'review')

/** Every file in the review folder, as paths from it with forward slashes. */
function files(folder = review) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(folder, entry.name)
    return entry.isDirectory() ? files(full) : [path.relative(review, full).split(path.sep).join('/')]
  })
}

/** Rewrites every file of the given kinds through `change`, which gets the text and the file's path. */
function rewrite(kinds, change) {
  for (const file of files().filter((name) => kinds.test(name))) {
    const full = path.join(review, file)
    const before = readFileSync(full, 'utf8')
    const after = change(before, file)
    if (after !== before) writeFileSync(full, after)
  }
}

function stop(why, lines) {
  console.error(`\n${why}\n  ${lines.slice(0, 20).join('\n  ')}`)
  process.exit(1)
}

// 1. Build, with the switch on. next.config.ts sends the result to review/.
const next = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next')
const built = spawnSync(process.execPath, [next, 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, NEXT_PUBLIC_REVIEW: '1' },
})
if (built.status !== 0) process.exit(built.status ?? 1)

// 2. Leave out what a review copy never asks for: the AVIF pictures (its pages name the WebP ones), the
//    files Next.js writes for moving from page to page and for its older router (their names start with an
//    underscore or end in .txt), the page for an address that is not there, and what only the real address needs:
//    the list of pages for search engines and the picture that is sent with a link.
const unused = (file) => /\.(avif|txt)$/.test(file) || /^(404\.html|sitemap\.xml|share\/.*)$/.test(file) || file.split('/').some((part) => part !== '_next' && part.startsWith('_'))
const removed = files().filter(unused)
for (const file of removed) rmSync(path.join(review, file))
const scriptsGone = removed.filter((file) => file.endsWith('.js')).map((file) => path.posix.basename(file))
const named = files()
  .filter((name) => /\.(html|js)$/.test(name))
  .flatMap((name) => scriptsGone.filter((gone) => readFileSync(path.join(review, name), 'utf8').includes(gone)).map((gone) => `${name} names ${gone}`))
if (named.length > 0) stop('The review build names a script that was left out of it:', named)

// 3. Keep the scripts and stylesheets in next/, and ask for them there.
renameSync(path.join(review, '_next'), path.join(review, 'next'))
rewrite(/\.(html|js)$/, (text) => text.replaceAll('./_next/', './next/'))

// 4. Two kinds of path are still written from the root of the address. The stylesheets name the typefaces, the
//    patterns and the grain that way: count those from each stylesheet's own folder instead. And Next.js writes
//    the links to the tab icons itself, twice in the page (once as HTML, once in the data React reads): start
//    both at the page.
const FOLDERS = '(?:_?next|pictures|fonts|patterns|textures)/'
const ICONS = '(?:favicon\\.ico|icon\\.png|apple-icon\\.png)'
rewrite(/\.css$/, (css, file) => {
  const up = file.split('/').slice(1).map(() => '..').join('/') || '.'
  return css.replace(new RegExp(`url\\((["']?)/(?=${FOLDERS})`, 'g'), `url($1${up}/`)
})
rewrite(/^[^/]+\.html$/, (page) => page.replace(new RegExp(`"/(?=${ICONS})`, 'g'), '"./'))

// 5. Check the result: nothing the page loads may still start at the root or sit in _next/, no name may start
//    with an underscore or a full stop, and no empty folder is left behind.
const atRoot = new RegExp(`["'\`(=,\\s]/(?:${FOLDERS}[\\w./-]+|${ICONS})|\\./_next/`, 'g')
const left = files()
  .filter((name) => /\.(html|css|js)$/.test(name))
  .flatMap((name) => (readFileSync(path.join(review, name), 'utf8').match(atRoot) ?? []).map((found) => `${name}: ${found}`))
if (left.length > 0) stop('The review build still asks for files from the root of the address, or from _next/:', left)
// Every page has to be at the top of the folder, or "./" would mean a different folder on it. And no link from
// one page to another may start at the root of the address: the folder may not be at the root.
const pagesBelow = files().filter((name) => name.endsWith('.html') && name.includes('/'))
if (pagesBelow.length > 0) stop('These pages are not at the top of the review folder, so their paths would not hold:', pagesBelow)
const rootLinks = files()
  .filter((name) => name.endsWith('.html'))
  .flatMap((name) => (readFileSync(path.join(review, name), 'utf8').match(/href="\/(?!\/)[^"]*"/g) ?? []).map((found) => `${name}: ${found}`))
if (rootLinks.length > 0) stop('The review build has links that start at the root of the address:', rootLinks)
const awkward = files().filter((file) => file.split('/').some((part) => /^[_.]/.test(part)))
if (awkward.length > 0) stop('These names start with an underscore or a full stop, which some places refuse:', awkward)
function prune(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) if (entry.isDirectory()) prune(path.join(folder, entry.name))
  if (folder !== review && readdirSync(folder).length === 0) rmSync(folder, { recursive: true })
}
prune(review)

const megabytes = files().reduce((sum, file) => sum + statSync(path.join(review, file)).size, 0) / 1e6
console.log(`\nreview/ is ready: ${files().length} files, ${megabytes.toFixed(1)} MB.`)
console.log('Look at it with `node tools/serve-out.mjs 4174 review`, or put the folder anywhere that serves files.')
