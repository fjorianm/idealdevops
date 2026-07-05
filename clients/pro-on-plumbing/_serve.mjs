import { createServer } from 'http'
import { readFile } from 'fs/promises'
import { extname, join, normalize } from 'path'

const ROOT = process.cwd()
const PORT = 8090
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json',
}

createServer(async (req, res) => {
  try {
    // form posts to contact.php — no PHP here, just acknowledge so the JS shows its thank-you
    if (req.method === 'POST') { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}'); return }
    let urlPath = decodeURIComponent((req.url || '/').split('?')[0])
    if (urlPath === '/' || urlPath.endsWith('/')) urlPath += 'index.html'
    const filePath = normalize(join(ROOT, urlPath))
    if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end('forbidden'); return }
    const data = await readFile(filePath)
    res.writeHead(200, { 'Content-Type': TYPES[extname(filePath).toLowerCase()] || 'application/octet-stream' })
    res.end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found')
  }
}).listen(PORT, '0.0.0.0', () => console.log(`Serving ${ROOT} on http://0.0.0.0:${PORT}`))
