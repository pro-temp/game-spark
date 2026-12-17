// Local dependencies of the static lobby. Ignore external previews, fragment
// references inside inline SVGs, and optional data-local video sources.
import { readFileSync } from 'node:fs'

export function lobbyFiles() {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8')
  const files = new Set(['index.html'])
  for (const [, link] of read('index.html').matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (link.startsWith('#') || link.startsWith('https://')) continue
    // A playable demo can start on the same page via a fragment.
    files.add(link.split('#')[0])
  }
  for (const [, image] of read('lobby/style.css').matchAll(/url\(([^)]+)\)/g)) {
    files.add('lobby/' + image)
  }
  for (const file of files) {
    if (/\.(mp4|webm)$/i.test(file)) throw new Error('游戏大厅的视频链接应指向 Releases，当前为 ' + file)
    if (!/^(?:index\.html|[\w-]+\/index\.html|lobby\/[\w.-]+\.(?:css|js|webp|svg|jpg|png))$/.test(file)) {
      throw new Error('无法识别的大厅资源路径 ' + file)
    }
  }
  return files
}
