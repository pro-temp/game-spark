const failedURLs = new Set<string>()

// Both builds hand the game a URL. The offline file never needs fetch,
// including when a browser blocks network APIs on file:// pages.
async function readBytes(source: string): Promise<ArrayBuffer> {
  if (source.startsWith('data:')) {
    const raw = atob(source.slice(source.indexOf(',') + 1))
    const bytes = new Uint8Array(raw.length)
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
    return bytes.buffer
  }
  // A static host may cache a 404. Bypass it only when the game requests
  // that asset again, without scheduling retries or losing successful hits.
  const response = await fetch(source, { cache: failedURLs.has(source) ? 'reload' : 'default' })
  if (!response.ok) {
    failedURLs.add(source)
    throw new Error(`${source} (HTTP ${response.status})`)
  }
  failedURLs.delete(source)
  return response.arrayBuffer()
}

export async function decodeSound(context: BaseAudioContext, source: string): Promise<AudioBuffer> {
  return context.decodeAudioData(await readBytes(source))
}

// Loading a bank again (for example after unmuting) only requests
// missing clips. A failed request releases its slot for the next action.
export class SampleBank {
  readonly buffers: Partial<Record<string, AudioBuffer>> = {}
  private readonly loading = new Set<string>()

  constructor(private readonly sources: Record<string, string>, private readonly warning: string) {}

  prepare(context: BaseAudioContext, ids = Object.keys(this.sources)) {
    for (const id of ids) {
      if (this.buffers[id] || this.loading.has(id)) continue
      this.loading.add(id)
      decodeSound(context, this.sources[id])
        .then(buffer => { this.buffers[id] = buffer })
        .catch(error => console.warn(this.warning, id, error))
        .finally(() => this.loading.delete(id))
    }
  }
}

// The web launcher can refresh the actual failed resource, even when
// an intermediary cached the negative response. Embedded builds retain
// their game-specific decode error message.
export function offerReload(source: string) {
  const dialog = document.getElementById('bundleError')
  if (!(dialog instanceof HTMLDialogElement)) return false
  if (!dialog.open) {
    dialog.dataset.asset = source
    dialog.showModal()
  }
  return true
}

export interface Atlas {
  // Menu thumbnails and individual stages keep their own cacheable URLs.
  urls: Record<string, string>
  sheet: string
  frames: [key: string, bytes: number][]
}

// The sprites always decoded together arrive in one response. Slice the
// original WebP files without rasterizing or re-encoding them. These URLs
// belong to the document's permanent sprite cache, never to a single run.
export async function openAtlas({ urls, sheet, frames }: Atlas): Promise<Record<string, string>> {
  const data = await readBytes(sheet).catch(error => {
    offerReload(sheet)
    throw error
  })
  const blob = new Blob([data])
  let start = 0
  for (const [key, length] of frames) {
    urls[key] = URL.createObjectURL(blob.slice(start, start + length, 'image/webp'))
    start += length
  }
  return urls
}
