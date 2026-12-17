import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'

const entry = new URL('index.html', import.meta.url)
const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?')[0]
  if (path !== '/' && path !== '/index.html') {
    res.writeHead(404).end()
    return
  }
  try {
    const data = await readFile(entry)
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': data.length,
      'Cache-Control': 'no-store'
    }).end(req.method === 'GET' ? data : undefined)
  } catch (error) {
    console.error('请先构建游戏', error.message)
    res.writeHead(500).end()
  }
})
server.listen(8790, '127.0.0.1', () => console.log('锈湾防线  http://127.0.0.1:8790/'))
