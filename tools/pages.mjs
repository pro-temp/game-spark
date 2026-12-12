// Print a local release manifest, or copy those same bytes to a new directory.
// Deployment is a separate manual action in GitHub.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lobbyFiles } from './lobby.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))

function pack(args) {
  if (args.length && (args.length !== 2 || args[0] !== '--out' || !args[1])) {
    throw new Error('用法：node tools/pages.mjs [--out 新目录]')
  }
  const files = [...lobbyFiles()].sort()
  for (const file of files) {
    if (!existsSync(join(root, file))) {
      throw new Error('缺少发布文件 ' + file + '。请先构建游戏，并检查大厅引用。')
    }
  }
  const out = args.length ? resolve(args[1]) : null
  if (out) mkdirSync(out)
  let total = 0
  for (const file of files) {
    const data = readFileSync(join(root, file))
    if (!data.length) throw new Error('空文件 ' + file)
    if (out) {
      const destination = join(out, file)
      mkdirSync(dirname(destination), { recursive: true })
      writeFileSync(destination, data, { flag: 'wx' })
    }
    console.log(createHash('sha256').update(data).digest('hex'), data.length, file)
    total += data.length
  }
  console.log('共 %d 个文件，%d 字节。', files.length, total)
}

try {
  pack(process.argv.slice(2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
