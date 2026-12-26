// Serve a built site on localhost, to look at it or test it as it will ship.
//
//   npm run build  && node tools/serve-out.mjs                         out/ at http://localhost:4173
//   npm run review && node tools/serve-out.mjs 4174 review             review/ at http://localhost:4174
//   npm run review && node tools/serve-out.mjs 4174 review /a/shelf/   review/ at http://localhost:4174/a/shelf/
//
// The third argument puts the folder below the root of the address, which is where a review copy usually ends up.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const [portGiven, folder = 'out', underGiven = '/'] = process.argv.slice(2)
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', folder)
const port = Number(portGiven ?? 4173)
const under = `/${underGiven}/`.replace(/\/+/g, '/') // always starts and ends with a slash
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.avif': 'image/avif', '.webp': 'image/webp', '.woff2': 'font/woff2',
}

if (!existsSync(path.join(root, 'index.html'))) {
  console.error(`There is no built site in ${folder}/. Run \`npm run ${folder === 'review' ? 'review' : 'build'}\` first.`)
  process.exit(1)
}

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
  let file = pathname.startsWith(under) ? path.join(root, pathname.slice(under.length)) : null
  // never outside the folder
  if (file && !file.startsWith(root)) return response.writeHead(403).end()
  // a folder is served by its index.html; a page kept as a file beside a folder of the same name is found too
  if (file && existsSync(file) && statSync(file).isDirectory()) {
    const index = path.join(file, 'index.html')
    file = existsSync(index) ? index : file.replace(/[\\/]+$/, '')
  }
  if (file && (!existsSync(file) || statSync(file).isDirectory()) && existsSync(`${file}.html`)) file = `${file}.html`
  if (file && existsSync(file) && statSync(file).isDirectory()) file = null
  if (!file || !existsSync(file)) {
    response.writeHead(404, { 'content-type': TYPES['.html'] })
    return createReadStream(path.join(root, '404.html')).on('error', () => response.end('Not found')).pipe(response)
  }
  response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(response)
}).listen(port, () => console.log(`${folder}/ is served at http://localhost:${port}${under}`))
