import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const game = new URL('./index.html', import.meta.url)
const host = '127.0.0.1'
const port = Number(process.env.PORT || 8791)
createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) return res.writeHead(404).end()
  try {
    const bytes = await readFile(game)
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8', 'Content-Length': bytes.length, 'Cache-Control': 'no-store'
    }).end(bytes)
  } catch (error) {
    console.error('Run npm run build first.', error.message)
    res.writeHead(500).end()
  }
}).listen(port, host, () => console.log(`Meow Survivors  http://${host}:${port}/`))
