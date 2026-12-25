export * from './locales/zh-CN.js'
export { announcer } from './locales/en-US.js'

export function escapeHTML(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
