import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { isArtwork, manifest, raster, readBlobs, root, sizeError } from './asset-policy.mjs'

// The games pin the same sharp version in their lockfiles.
const game = ['dead-rush', 'sky-salvo', 'rust-bay', 'meow-survivors'].find(id => existsSync(join(root, id, 'node_modules/sharp')))
if (!game) throw new Error('图片校验需要 sharp。请先运行 npm --prefix dead-rush ci。')
const sharp = createRequire(join(root, game, 'package.json'))('sharp')
const lock = join(root, manifest)

// Inspect actual RIFF chunks, not the suffix or an incidental byte sequence in metadata.
function losslessWebp(bytes) {
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') return false
  if (bytes.readUInt32LE(4) + 8 !== bytes.length) return false
  let images = 0
  let offset = 12
  while (offset + 8 <= bytes.length) {
    const tag = bytes.toString('ascii', offset, offset + 4)
    const size = bytes.readUInt32LE(offset + 4)
    if (tag === 'VP8 ' || tag === 'ANIM' || tag === 'ANMF') return false
    if (tag === 'VP8L') images++
    offset += 8 + size + size % 2
  }
  return images === 1 && offset === bytes.length
}

export async function fingerprint(bytes, source = false) {
  const image = sharp(bytes, { failOn: 'warning' })
  const meta = await image.metadata()
  if (meta.pages > 1) throw new Error('只支持静态图片，不能只校验动画的首帧。')
  if (source && (meta.format !== 'png' || meta.depth !== 'uchar')) {
    throw new Error('原图需要是 8 位 PNG，避免导入时损失色深。')
  }
  const { data, info } = await image.toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return {
    width: info.width,
    height: info.height,
    alpha: meta.hasAlpha,
    rgbaSha256: createHash('sha256').update(data).digest('hex'),
  }
}

function compare(expected, actual) {
  const differences = Object.keys(actual).filter(field => expected[field] !== actual[field])
  if (differences.length) throw new Error('与原图不符，差异字段 ' + differences.join(', '))
}

export async function verifyImages(files) {
  if (!files.has(manifest)) throw new Error('Git 索引缺少原画校验表 ' + manifest)
  const [[, bytes]] = readBlobs([files.get(manifest)])
  const originals = JSON.parse(bytes.toString('utf8'))
  const images = [...files.values()].filter(file => raster.test(file.path))
  const pixels = new Map()
  const errors = []
  for (const [path, data] of readBlobs(images)) {
    try {
      if (isArtwork(path) && !losslessWebp(data)) throw new Error('原画必须是静态无损 WebP（VP8L）。')
      const actual = await fingerprint(data)
      const key = actual.width + 'x' + actual.height + '/' + actual.rgbaSha256
      if (pixels.has(key)) errors.push('图片像素重复，请复用同一份素材。' + pixels.get(key) + ' 和 ' + path)
      else pixels.set(key, path)
      if (isArtwork(path)) {
        if (!Object.hasOwn(originals, path)) throw new Error('缺少原图校验记录，请从 PNG 导入并暂存 ' + manifest)
        compare(originals[path], actual)
      }
    } catch (error) {
      errors.push(path + ' ' + error.message)
    }
  }
  for (const path of Object.keys(originals)) {
    if (!isArtwork(path) || !files.has(path)) errors.push(manifest + ' 存在无对应原画的记录 ' + path)
  }
  if (errors.length) throw new Error(errors.join('\n'))
  console.log('已解码查重 %d 张图片，逐像素校验 %d 张原画。', images.length, Object.keys(originals).length)
}

// Only the source PNG can supply the baseline. Verification never regenerates it.
export async function importArtwork(input, output, replace) {
  const target = resolve(output)
  const path = relative(root, target).split(sep).join('/')
  if (isAbsolute(path) || path.startsWith('../') || !isArtwork(path) || !path.endsWith('.webp')) {
    throw new Error('目标必须是仓库内 assets 目录下的 .webp 文件。')
  }
  const records = JSON.parse(readFileSync(lock, 'utf8'))
  if (!replace && (existsSync(target) || Object.hasOwn(records, path))) {
    throw new Error('已有同名原画，确认替换时在命令最后加 --replace。')
  }
  const original = readFileSync(input)
  const record = await fingerprint(original, true)
  for (const [name, other] of Object.entries(records)) {
    if (name !== path && other.width === record.width && other.height === record.height &&
        other.rgbaSha256 === record.rgbaSha256) throw new Error('像素已存在，请复用 ' + name)
  }
  const webp = await sharp(original).webp({ lossless: true, exact: true, effort: 6 }).toBuffer()
  const error = sizeError(path, webp.length)
  if (error) throw new Error(error)
  if (!losslessWebp(webp)) throw new Error('编码结果不是无损 WebP。')
  compare(record, await fingerprint(webp))
  if (!existsSync(dirname(target))) throw new Error('请先创建目标素材目录 ' + dirname(target))
  writeFileSync(target, webp, { flag: replace ? 'w' : 'wx' })
  records[path] = record
  const ordered = Object.fromEntries(Object.keys(records).sort().map(key => [key, records[key]]))
  writeFileSync(lock, JSON.stringify(ordered, null, 2) + '\n')
  console.log('原图与输出 RGBA 一致，已写入 %s 和 %s。请一起暂存。', path, manifest)
}
