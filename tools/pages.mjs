// Build a release from the lobby and each game's last complete build. Local
// work files, development bundles and leftover hashed media never enter Pages.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lobbyFiles, onlineLobby } from './lobby.mjs'
import { digest, mediaURL, mime } from './media.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const types = { ...mime, css: 'text/css', svg: 'image/svg+xml', html: 'text/html; charset=utf-8' }

function read(file) {
  const path = join(root, file)
  if (!existsSync(path)) throw new Error('缺少发布文件 ' + file + '。请先构建对应游戏。')
  return readFileSync(path)
}

function* site() {
  const lobby = lobbyFiles()
  yield ['index.html', onlineLobby(lobby)]
  for (const path of [...lobby].sort()) {
    if (path === 'index.html') continue
    if (path.startsWith('lobby/')) {
      yield [path, path]
      continue
    }
    const game = dirname(path)
    const web = game + '/.web/'
    const build = JSON.parse(read(web + 'build.json').toString())
    const html = read(web + 'index.html')
    const files = new Set(html.toString().match(mediaURL))
    for (const script of [...files].filter(file => file.endsWith('.js'))) {
      for (const asset of read(web + script).toString().matchAll(mediaURL)) files.add(asset[0])
    }
    const names = [...files].sort()
    if (digest(html) !== build.web || names.length !== build.files.length ||
        names.some((name, i) => name !== build.files[i]) || !/^[a-f0-9]{64}$/.test(build.offline)) {
      throw new Error('入口与清单不符，请重新构建 ' + game)
    }
    yield [path, html]
    yield [game + '/offline.html', path, build.offline]
    for (const url of names) yield [game + '/' + url, web + url, url.slice(6, 38)]
  }
}

function preview(files, port) {
  // Each page navigation sees the current release, including any freshly
  // hashed assets. Preview serves only paths present in that release.
  createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    const path = req.url.split('?')[0].slice(1).replace(/(^|\/)$/, '$1index.html')
    try {
      if (path.endsWith('.html')) files = new Map(site())
      const entry = files.get(path)
      if (!entry) return res.writeHead(404).end()
      const data = Buffer.isBuffer(entry) ? entry : read(entry)
      res.writeHead(200, {
        'Content-Type': types[extname(path).slice(1)],
        'Content-Length': data.length,
        'Cache-Control': path.includes('/media/') ? 'public, max-age=31536000, immutable' : 'no-store'
      }).end(req.method === 'HEAD' ? undefined : data)
    } catch (error) {
      console.error(error.message)
      res.writeHead(503).end()
    }
  }).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port + '/'))
}

function pack(args) {
  const [mode, option] = args
  if (args.length && !(mode === '--out' && args.length === 2 || mode === '--serve' && args.length <= 2)) {
    throw new Error('用法：node tools/pages.mjs [--out 新目录 | --serve [端口]]')
  }
  const out = mode === '--out' ? resolve(option) : null
  if (out) mkdirSync(out)
  let total = 0
  const files = new Map()
  for (const [path, entry, expected] of site()) {
    const data = Buffer.isBuffer(entry) ? entry : read(entry)
    const sha = digest(data)
    if (!data.length || files.has(path) || expected && !sha.startsWith(expected)) {
      throw new Error('发布文件为空、重复或与构建清单不符，请重新构建：' + path)
    }
    if (out) {
      const destination = join(out, path)
      mkdirSync(dirname(destination), { recursive: true })
      writeFileSync(destination, data, { flag: 'wx' })
    }
    if (!path.includes('/media/')) console.log(sha, data.length, path)
    files.set(path, entry)
    total += data.length
  }
  console.log('共 %d 个文件，%d 字节。', files.size, total)
  if (mode === '--serve') preview(files, Number(option || 8786))
}

try {
  pack(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
