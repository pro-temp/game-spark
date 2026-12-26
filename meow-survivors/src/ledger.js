import { nightbook as t, stampNotes, gearText, relics, lands, foes, library, escapeHTML as esc } from './copy.js'
import { expansions } from './expansions.js'
import { maps } from './routes.js'
import { stamps, stampIds } from './nightbook.js'
import { secrets } from './collection.js'
import { omenIcons } from './rewards.js'
import { readSave, slots } from './progress.js'
import { action, pic, icon, money, heading, tag, quantity, note } from './widgets.js'
import { paginate } from './browse.js'

export function saveSlots(current) {
  return `${heading(t.slots)}
    <div class="sheet">
      ${note(t.local)}
      <div class="save-slots">${slots.map(index => {
        const chosen = index === current.slot
        const s = chosen ? current : readSave(index)
        const summary = s.temporary ? t.unavailable : s.records.runs || s.active || s.story.active ?
          t.progress({ cats: s.ownedCats.length, wins: s.records.wins, relics: s.relics.length }) : t.newGame
        const flags = (s.active ? tag(t.suspended, 'tint') : '') + (s.story.active ? tag(t.mail, 'mint') : '')
        return action('useSlot', `${pic(s.hero)}
          <span class="slot-label"><b>${esc(t.slot({ n: index + 1 }))}</b>${money(s.bank)}
            <small>${esc(summary)}</small>${flags}</span>
          ${chosen ? tag(t.current, 'mint') : icon('next')}`, 'save-slot' + (chosen ? ' selected' : ''),
          `data-index="${index}" ${chosen || s.temporary || current.temporary ? 'disabled' : ''}`)
      }).join('')}</div>
    </div>`
}

export function hunt(save, stage) {
  const { duel } = maps[stage]
  if (!duel || !save.relics.includes('bait')) return ''
  const defeated = save.stages[stage].duel
  return `<div class="hunt-mark${defeated ? ' done' : ''}">${pic('foe' + duel)}
    ${esc(t.opponent({ name: foes[duel][0], defeated }))}${defeated ? icon('check') : ''}</div>`
}

export function medals(save, id) {
  const wins = save.clearBook[id] || []
  const total = maps.filter(m => !m.pack).length
  const n = wins.filter(i => !maps[i].pack).length
  const badges = expansions.map(pack => {
    const total = maps.filter(m => m.pack === pack.id).length
    const count = wins.filter(i => maps[i].pack === pack.id).length
    return total ? tag(library.tally({ name: library.packs[pack.id].name, n: count, total }), 'mint') : ''
  }).join('')
  const summary = pic('trophy') + esc(t.pins({ n, total })) + badges
  if (!wins.length) return `<div class="medal-count">${summary}</div>`
  return `<details class="medals"><summary>${summary}</summary>
    <div>${wins.slice().sort((a, b) => a - b).map(i => tag(lands[i][0], 'mint')).join('')}</div>
  </details>`
}

export function shelf(save, tab, index) {
  const ink = tab === 'omens'
  const entries = ink ? Object.keys(omenIcons) : stampIds
  const found = id => ink ? save.omenBook.includes(id) : save.records[id] > 0
  const done = entries.filter(found).length
  const secretsFound = Object.keys(secrets).filter(key => save.secrets.includes(key)).length
  const clue = ink ? (save.relics.includes('album') ? save.relics.includes('printBlock') ? gearText.omenHint : relics.printBlock[1] :
    relics.album[1]) : t.reason({ n: secretsFound, total: Object.keys(secrets).length })
  const { page, buttons } = paginate(entries, index)
  return `<div class="ledger-intro">${tag(quantity(done, entries.length), 'mint')}${note(clue)}${buttons}</div>
    <div class="award-list night-pages">${page.map(id => {
      const unlocked = found(id)
      const [name, detail] = ink ? gearText.omen[id] : stampNotes[id]
      const art = ink ? omenIcons[id] : stamps[id][0]
      const hint = ink && entries.indexOf(id) >= 4 && !save.relics.includes('printBlock') ? t.extraLeaf : detail
      return `<article class="award ${unlocked ? 'lit' : ''}">${pic(art)}<div><b>${esc(name)}</b>
        <p>${esc(hint)}</p></div>${icon(unlocked ? 'check' : 'lock')}</article>`
    }).join('')}</div>`
}
