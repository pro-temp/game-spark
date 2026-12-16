import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

// Only the built game is exposed. Each request sees the most recent build.
const dev = process.argv.includes('--dev')
const entry = dev ? 'dev.html' : 'index.html'
const file = new URL(entry, import.meta.url)
const port = dev ? 8789 : 8788
const host = '127.0.0.1'
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  if (path !== '/' && path !== '/' + entry) {
    res.writeHead(404).end()
    return
  }
  try {
    const body = await readFile(file)
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': body.length,
      'Cache-Control': 'no-store'
    })
    res.end(req.method === 'GET' ? body : undefined)
  } catch (error) {
    console.error(dev ? '请先执行 npm run build:dev' : '请先执行 npm run build', error.message)
    res.writeHead(500).end()
  }
})
server.listen(port, host, () => console.log('喵堡齐射  http://' + host + ':' + port + '/'))
