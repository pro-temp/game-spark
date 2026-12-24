import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const file = new URL('index.html', import.meta.url)
createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  if (!['/', '/index.html'].includes(req.url.split('?')[0])) {
    res.writeHead(404).end()
    return
  }
  try {
    const html = await readFile(file)
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': html.length, 'Cache-Control': 'no-store',
    }).end(req.method === 'GET' ? html : undefined)
  } catch (error) {
    console.error(error.message)
    res.writeHead(500).end()
  }
}).listen(8793, '127.0.0.1', () => console.log('http://127.0.0.1:8793/'))
