// @ts-check
import { createHash } from 'node:crypto'

/** @param {Uint8Array} bytes */
export function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex')
}
export const mime = {
  webp: 'image/webp', bin: 'application/octet-stream',
  flac: 'audio/flac', mp3: 'audio/mpeg', js: 'text/javascript'
}

/** @typedef {keyof typeof mime} Extension */
/** @typedef {{ data: Buffer, type: Extension }} Resource */

// Only complete, content-addressed references emitted by Media.add are
// substituted. Keep URLs relative to the HTML, including on project Pages.
export const mediaURL = /media\/[a-f0-9]{32}\.(?:webp|flac|mp3|bin|js)\b/g

export class Media {
  /** @type {Map<string, Resource>} */
  files = new Map()

  /** @param {Extension} type @param {Buffer} data */
  add(type, data) {
    const url = 'media/' + digest(data).slice(0, 32) + '.' + type
    this.files.set(url, { data, type })
    return url
  }

  /**
   * Bundle the small, always-used sprites, keeping optional images separate.
   * @param {Record<string, Buffer>} images
   * @param {Set<string>} deferred
   * @returns {import('../shared/media.js').Atlas}
   */
  atlas(images, deferred) {
    /** @type {Record<string, string>} */
    const urls = {}
    /** @type {[string, number][]} */
    const frames = []
    const parts = []
    for (const key of Object.keys(images).sort()) {
      const data = images[key]
      if (deferred.has(key)) urls[key] = this.add('webp', data)
      else {
        frames.push([key, data.length])
        parts.push(data)
      }
    }
    return { urls, sheet: this.add('bin', Buffer.concat(parts)), frames }
  }

  /** @param {string} html */
  embed(html) {
    return html.replace(mediaURL, url => {
      const file = this.files.get(url)
      if (!file) throw new Error('Unknown asset ' + url)
      return 'data:' + mime[file.type] + ';base64,' + file.data.toString('base64')
    })
  }
}
