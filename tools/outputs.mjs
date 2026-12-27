// @ts-check
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'
import { digest, mediaURL } from './media.mjs'

/** @param {string} file @param {Uint8Array|string} data */
async function publish(file, data) {
  const temp = file + '.tmp'
  await writeFile(temp, data)
  await rename(temp, file)
}

/** @param {number} size */
const sizeLabel = size => (size / 1048576).toFixed(2) + ' MiB'

/**
 * The complete HTML remains the local entry point. Pages consumes only
 * explicitly listed web assets, even after a rebuild removed old content.
 * @param {string} template
 * @param {string} script
 * @param {import('./media.mjs').Media} media
 * @param {boolean} dev
 * @param {string} launcher
 */
export async function writeBuild(template, script, media, dev, launcher) {
  const slot = '<script>/* SCRIPT */</script>'
  if (!template.includes(slot)) throw new Error('Missing game script slot')
  const shell = template.replace(slot, () => '<script>' + script + '</script>')
  const offline = Buffer.from(media.embed(shell))
  const entry = dev ? 'dev.html' : 'index.html'
  const sizes = { html: 0, javascript: Buffer.byteLength(script), images: 0, audio: 0, offline: offline.length }
  const references = new Set(shell.match(mediaURL))
  for (const url of references) {
    const resource = media.files.get(url)
    if (!resource) throw new Error('Unknown asset ' + url)
    const category = resource.type === 'flac' || resource.type === 'mp3' ? 'audio' : 'images'
    sizes[category] += resource.data.length
  }
  const scriptURL = media.add('js', Buffer.from(script))
  const web = Buffer.from(template.replace(slot, () => launcher.replace('GAME_BUNDLE', scriptURL)))
  sizes.html = web.length
  const report = dev ? '.dev-report.json' : '.web/build.json'
  /** @type {typeof sizes | undefined} */
  let previous
  try {
    previous = JSON.parse(await readFile(report, 'utf8')).sizes
  } catch (error) {
    if (!(error instanceof Error && 'code' in error && error.code === 'ENOENT')) throw error
  }
  if (!dev) {
    await mkdir('.web/media', { recursive: true })
    references.add(scriptURL)
    for (const url of references) {
      const resource = media.files.get(url)
      if (!resource) throw new Error('Unknown asset ' + url)
      await publish('.web/' + url, resource.data)
    }
    await publish('.web/index.html', web)
  }
  await publish(entry, offline)
  const manifest = dev ? { sizes } : {
    sizes, offline: digest(offline), web: digest(web), files: [...references].sort()
  }
  await publish(report, JSON.stringify(manifest, null, 2) + '\n')
  /** @param {keyof typeof sizes} key */
  function reportSize(key) {
    const size = sizeLabel(sizes[key])
    if (!previous) return size
    const delta = sizes[key] - previous[key]
    if (!delta) return size
    const amount = Math.abs(delta) < 1024 ? delta + ' B' : (delta / 1024).toFixed(1) + ' KiB'
    return size + ' (' + (delta > 0 ? '+' : '') + amount + ')'
  }
  console.log(basename(process.cwd()) + ' · ' + entry + ' ' + reportSize('offline'))
  console.log('  JS ' + reportSize('javascript') + ' · 图片 ' + reportSize('images') +
    ' · 音频 ' + reportSize('audio') + (dev ? '' : ' · 在线 HTML ' + reportSize('html')))
}
