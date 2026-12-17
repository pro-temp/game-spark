// One locale for both the standalone page and the game bundle.
export * from './locales/zh-CN.js'

export function escapeHTML(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
