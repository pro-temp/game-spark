// Fast, dependency-free checks. Always read staged blobs, including partial commits.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const manifest = 'tools/artwork.json'
const KiB = 1024
const MiB = 1024 * KiB
const fileLimit = 5 * MiB
export const raster = /\.(avif|bmp|gif|jpe?g|png|tiff?|webp)$/i
const isImage = path => raster.test(path) || /\.svg$/i.test(path)
const isMedia = path => isImage(path) || /\.(flac|mp3|ogg|opus|wav|glb|gltf|woff2?|ttf)$/i.test(path)
export const isArtwork = path => /(^|\/)assets\//.test(path) && raster.test(path)

export function sizeError(path, size) {
  let limit = fileLimit
  if (isArtwork(path)) limit = 3 * MiB
  else if (isImage(path)) limit = path.startsWith('lobby/') ? 384 * KiB : MiB
  if (size <= limit) return ''
  const label = limit < MiB ? limit / KiB + ' KiB' : limit / MiB + ' MiB'
  return path + ' 占 ' + size + ' 字节，超过 ' + label + ' 上限。请优化文件或将大文件放入 Releases。'
}

function git(args, input) {
  return execFileSync('git', args, { cwd: root, input, maxBuffer: 32 * MiB, windowsHide: true })
}

function sizes(ids) {
  if (!ids.length) return []
  return git(['cat-file', '--batch-check=%(objectsize)'], ids.join('\n') + '\n')
    .toString().trimEnd().split('\n').map(line => {
      if (!/^\d+$/.test(line)) throw new Error('Git 无法读取对象大小 ' + line)
      return Number(line)
    })
}

export function inspectIndex() {
  const errors = []
  const files = new Map()
  for (const line of git(['ls-files', '--stage', '-z']).toString().split('\0')) {
    if (!line) continue
    const tab = line.indexOf('\t')
    const [mode, id, stage] = line.slice(0, tab).split(' ')
    const path = line.slice(tab + 1)
    if (stage !== '0') errors.push('请先解决冲突 ' + path)
    else if (mode !== '160000') files.set(path, { path, id, mode })
  }
  const lengths = sizes([...files.values()].map(file => file.id))
  const seen = new Map()
  let count = 0
  for (const file of files.values()) {
    const { path, id, mode } = file
    file.size = lengths[count++]
    const error = sizeError(path, file.size)
    if (error) errors.push(error)
    if (/\.(mp4|webm)$/i.test(path)) errors.push(path + ' 为本地成片，请改用 GitHub Releases。')
    if (/\.wav$/i.test(path)) errors.push(path + ' 为未压缩音频，请保留原件并以 FLAC 提交母带。')
    if (isArtwork(path) && !/\.webp$/i.test(path)) {
      errors.push(path + ' 属于原画，请用 node tools/assets.mjs import 导入无损 WebP。')
    }
    const generated = path.match(/^([^/]+)\/(?:index\.html|dev\.html|\.dev-report\.json|\.web\/.+)$/)
    if (generated && files.has(generated[1] + '/src/game.html')) {
      errors.push(path + ' 是生成入口，请保留在本地，由 Actions 构建发布。')
    }
    if (!isMedia(path)) continue
    if (mode === '120000' || !file.size) errors.push(path + ' 应为非空的素材文件。')
    if (seen.has(id)) errors.push('文件内容重复，请复用同一份素材。' + seen.get(id) + ' 和 ' + path)
    else seen.set(id, path)
  }
  return { files, errors }
}

// Catch large blobs added and then removed in a later commit of the same push.
// Only inspect the checked-out history, never unrelated tags or local snapshots.
export function checkHistory() {
  if (git(['rev-parse', '--is-shallow-repository']).toString().trim() === 'true') {
    throw new Error('检查历史需要完整克隆。请先运行 git fetch --unshallow。')
  }
  const records = git(['-c', 'core.quotePath=false', 'rev-list', '--objects', 'HEAD'])
    .toString().trimEnd().split('\n')
  const ids = records.map(line => line.split(' ', 1)[0])
  const input = ids.join('\n') + '\n'
  const rows = git(['cat-file', '--batch-check=%(objecttype) %(objectsize)'], input).toString().trimEnd().split('\n')
  const errors = []
  for (const [i, row] of rows.entries()) {
    const [type, length] = row.split(' ')
    if (type === 'blob' && Number(length) > fileLimit) {
      errors.push('提交历史含超过 5 MiB 的文件 ' + records[i] + '。删除工作区文件不会缩小旧提交。')
    }
  }
  return errors
}

export function imagesChanged() {
  const paths = git(['diff', '--cached', '--name-only', '--no-renames', '-z']).toString().split('\0')
  return paths.some(path => path === manifest || raster.test(path))
}

// Bound the memory cost of Git reads; each accepted image is at most 3 MiB.
export function* readBlobs(files) {
  for (let start = 0; start < files.length; start += 8) {
    const batch = files.slice(start, start + 8)
    const payload = git(['cat-file', '--batch'], batch.map(f => f.id).join('\n') + '\n')
    let offset = 0
    for (const file of batch) {
      const end = payload.indexOf(10, offset)
      const header = payload.toString('ascii', offset, end)
      if (header !== file.id + ' blob ' + file.size) throw new Error('读取暂存文件失败 ' + file.path)
      offset = end + 1
      yield [file.path, payload.subarray(offset, offset + file.size)]
      offset += file.size + 1
    }
  }
}
