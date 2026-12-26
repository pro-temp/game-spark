import { library, escapeHTML as esc } from './copy.js'
import { expansions } from './expansions.js'
import { action, icon, quantity } from './widgets.js'

// Browsing state never belongs to a save or to a battle checkpoint.
export function newLists() {
  return {
    roster: { source: 'all' }, crew: { source: 'all', page: 0 },
    camp: { source: 'base', type: 'arms', page: 0 }, journal: { source: 'base', page: 0 }
  }
}

export function selector(key, value, entries, label, cls = '') {
  return `<select data-list="${key}" class="source-select ${cls}" aria-label="${esc(label)}">${entries.map(([id, name]) =>
    `<option value="${id}"${id === value ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select>`
}

export const sourceName = id => Object.hasOwn(library.names, id) ? library.names[id] : library.packs[id].name

export const sourcesFor = field => ['base', ...expansions.filter(pack => pack[field].length).map(pack => pack.id)]

export function sourcePicker(source, all = false, cls = '', sources = sourcesFor('heroIds')) {
  const ids = [...new Set(sources)]
  if (ids.length < 2) return ''
  if (all) ids.unshift('all')
  return selector('source', source, ids.map(id => [id, sourceName(id)]), library.source, cls)
}

export function paginate(items, requested, size = 8) {
  const count = Math.ceil(items.length / size)
  const current = Math.max(0, Math.min(requested, count - 1))
  const page = items.slice(current * size, (current + 1) * size)
  if (count <= 1) return { page, buttons: '' }
  const arrow = (step, title, symbol) => action('listPage', icon(symbol), 'tiny',
    `data-index="${(current + step + count) % count}" data-step="${step}" aria-label="${esc(title)}"`)
  const buttons = `<div class="page-step">${arrow(-1, library.back, 'back')}
    <b aria-live="polite">${quantity(current + 1, count)}</b>${arrow(1, library.forward, 'next')}</div>`
  return { page, buttons }
}
