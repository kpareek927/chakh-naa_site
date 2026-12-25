// Serve the built site in out/ on http://localhost:4173, to look at it or test it as it will ship.
//
//   npm run build && node tools/serve-out.mjs [port]
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'out')
const port = Number(process.argv[2] ?? 4173)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.avif': 'image/avif', '.webp': 'image/webp', '.woff2': 'font/woff2',
}

if (!existsSync(path.join(root, 'index.html'))) {
  console.error('There is no built site in out/. Run `npm run build` first.')
  process.exit(1)
}

createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
  let file = path.join(root, pathname)
  // never outside out/
  if (!file.startsWith(root)) return response.writeHead(403).end()
  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html')
  if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`
  if (!existsSync(file)) {
    response.writeHead(404, { 'content-type': TYPES['.html'] })
    return createReadStream(path.join(root, '404.html')).on('error', () => response.end('Not found')).pipe(response)
  }
  response.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' })
  createReadStream(file).pipe(response)
}).listen(port, () => console.log(`out/ is served at http://localhost:${port}`))
