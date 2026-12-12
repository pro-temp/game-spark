// Repository inventory and static checks. Never import a game or run its npm scripts.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lobbyFiles } from './lobby.mjs'

const run = promisify(execFile)
const root = fileURLToPath(new URL('../', import.meta.url))
const usage = 'node tools/games.mjs list [--json]\nnode tools/games.mjs check [游戏目录]'
const read = path => readFileSync(join(root, path), 'utf8')
const exists = path => existsSync(join(root, path))
const entries = path => readdirSync(join(root, path), { withFileTypes: true })
  .filter(item => !item.name.startsWith('.') && item.name !== 'node_modules')

function discover() {
  return entries('.').filter(item => item.isDirectory()).map(item => item.name)
    .filter(id => exists(id + '/index.html') || exists(id + '/src/game.html') ||
      (exists(id + '/src') && exists(id + '/package.json'))).sort()
}

function inspect(id) {
  const manifest = id + '/package.json'
  const { scripts = {} } = exists(manifest) ? JSON.parse(read(manifest)) : {}
  const entry = id + '/index.html'
  const readme = id + '/README.md'
  return {
    id,
    entry: exists(entry) ? entry : null,
    readme: exists(readme) ? readme : null,
    scripts: Object.keys(scripts),
  }
}

function* files(dir, recursive) {
  for (const item of entries(dir)) {
    const path = dir + '/' + item.name
    if (item.isFile()) yield path
    if (recursive && item.isDirectory()) yield* files(path, true)
  }
}

async function check(ids) {
  const docs = ['README.md', 'AGENTS.md', '.agents/skills/game-spark-iterate/SKILL.md']
  const scripts = ['tools/games.mjs', 'tools/lobby.mjs', 'tools/pages.mjs', 'lobby/lobby.js']
  const generated = new Set(discover().filter(id => exists(id + '/src/game.html') &&
    inspect(id).scripts.includes('build')).map(id => id + '/index.html'))
  // PV is a companion project. Keep generated frame trees and local
  // dependencies out of the inventory even after an offline render.
  if (exists('pv/README.md')) {
    docs.push('pv/README.md')
    for (const project of entries('pv').filter(item => item.isDirectory())) {
      const dir = 'pv/' + project.name
      if (!exists(dir + '/README.md')) continue
      docs.push(dir + '/README.md')
      if (exists(dir + '/assets/ART.md')) docs.push(dir + '/assets/ART.md')
      scripts.push(...[...files(dir, false)].filter(path => /\.[cm]?js$/i.test(path) && !path.endsWith('.pack.js')))
    }
  }
  const errors = []
  if (exists('.git')) {
    const { stdout } = await run('git', ['ls-files', '-z', '--', ':(icase)*.mp4', ':(icase)*.webm', ...generated], { cwd: root })
    for (const path of stdout.split('\0').filter(Boolean)) {
      errors.push(path + ' 已进入 Git 索引。' + (generated.has(path)
        ? '请保留本地构建产物，发布时由 Actions 重新构建。'
        : '请保留本地视频并改用 GitHub Releases。'))
    }
  }
  let links = 0
  for (const link of lobbyFiles()) {
    links++
    if (!generated.has(link) && !exists(link)) errors.push('游戏大厅找不到 ' + link)
  }
  for (const id of ids) {
    const game = inspect(id)
    const html = game.entry && statSync(join(root, game.entry))
    if (html ? !html.isFile() || !html.size : !generated.has(id + '/index.html')) {
      errors.push(id + '/index.html 缺失或为空')
    }
    if (!game.readme) errors.push(id + '/README.md 缺失')
    const paths = [...files(id, false)]
    if (exists(id + '/src')) paths.push(...files(id + '/src', true))
    scripts.push(...paths.filter(path => /\.[cm]?js$/i.test(path)))
    if (exists(id + '/assets')) paths.push(...files(id + '/assets', true))
    docs.push(...paths.filter(path => /\.md$/i.test(path)))
  }

  // Only resolve relative inline links, never visit external URLs.
  for (const doc of docs) {
    const markdown = read(doc).replace(/^\x60{3}.*?^\x60{3}\s*$/gms, '')
    for (const [, address] of markdown.matchAll(/\]\(([^\s)]+)\)/g)) {
      const target = address.split(/[?#]/)[0]
      if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue
      const path = relative(root, resolve(root, dirname(doc), decodeURIComponent(target)))
      links++
      if (/\.(mp4|webm)$/i.test(path)) errors.push(doc + ' 请用 Releases 附件链接替代 ' + address)
      else if (!exists(path)) errors.push(doc + ' 找不到链接目标 ' + address)
    }
  }
  // Use Node's own module parser without evaluating game code. Bound process
  // count when a workspace contains several independent games.
  for (let i = 0; i < scripts.length; i += 4) {
    const tasks = scripts.slice(i, i + 4).map(path =>
      run(process.execPath, ['--check', join(root, path)], { windowsHide: true }))
    for (const result of await Promise.allSettled(tasks)) {
      if (result.status === 'rejected') errors.push(result.reason.message)
    }
  }
  console.log('已检查 %d 个游戏、%d 个脚本、%d 份文档的 %d 个本地链接。', ids.length, scripts.length, docs.length, links)
  if (errors.length) throw new Error(errors.join('\n'))
  console.log('静态检查通过。未构建或启动游戏。')
}

async function main(args) {
  const [command = 'list', option] = args
  if (command === '--help') return console.log(usage)
  if (args.length > 2) throw new Error(usage)
  const ids = discover()
  if (command === 'list' && (option === undefined || option === '--json')) {
    const games = ids.map(inspect)
    if (option === '--json') return console.log(JSON.stringify(games, null, 2))
    for (const game of games) {
      const missing = game.scripts.includes('build') ? '待构建 ' + game.id + '/index.html' : '缺少入口'
      console.log([game.id, game.entry || missing, game.readme || '缺少说明',
        game.scripts.join(', ') || '无 npm 脚本'].join('  |  '))
    }
  } else if (command === 'check') {
    if (option !== undefined && !ids.includes(option)) throw new Error('未知游戏目录 ' + option + '\n可用目录 ' + ids.join(', '))
    await check(option === undefined ? ids : [option])
  } else {
    throw new Error(usage)
  }
}

try {
  await main(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
