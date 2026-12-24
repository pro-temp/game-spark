import { trail, relics, camp as t, vows, ui, arms, charms, heroes, lands, rules, trek, forge, escapeHTML as esc } from './copy.js'
import { armCap, weapons, weaponIds, charmIds, modifiers, evolvedIcon, dropIcon } from './data.js'
import { charmCap } from './arsenal.js'
import { hasOath, sealCap, spells, knows, gear, oaths, ready, known, supplies, oathIcons, shadowOaths, secrets, outfits, outfitOpen,
  untrained, trackIds, trainingCap, maxSlots, formOf } from './collection.js'
import { chapters, routes, chapterOpen, kits, routeWeapons, remaining, points, completed, stock, stallPrice } from './voyage.js'
import { canRecruit, offers, openMap, unlocked } from './recruitment.js'
import { maps, modeOptions, modeRelic, openMode } from './routes.js'
import { requirements, recipes } from './forge.js'
import { pic, tag, icon, heading, action, clock, quantity, primary } from './widgets.js'

const tabs = ['gear', 'supplies', 'oaths', 'training', 'secrets']
const title = text => `<h3 class="section-heading">${esc(text)}</h3>`
const note = text => `<p class="explain">${esc(text)}</p>`
const option = (id, text, selected, disabled = false) => action('option', esc(text), selected ? 'active' : '',
  `data-id="${id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}`)
export const itemName = id => (arms[id] || charms[id])[0]

export function requirement(save, rule) {
  const [stat, need] = rule
  if (!stat) return t.initial
  const count = Math.min(need, save.records[stat])
  const progress = stat === 'best' ? quantity(clock(count), clock(need)) : quantity(count, need)
  return t.progress({ goal: t.requirements[stat], progress })
}

export function bazaar(book, section) {
  const bought = book.ranks[book.line].purchases
  const stalls = stock.slice(section * 6, section * 6 + 6)
  const vendors = stalls.map((id, i) => {
    const x = 22 + i % 3 * 28, y = i < 3 ? 39 : 72
    return action('stand', pic(id) + `<b>${esc(arms[id][0])}${bought.includes(id) ? icon('check') : ''}</b>`, 'stand',
      `data-id="${id}" data-x="${x}" data-y="${y}" style="left:${x}%;top:${y}%"`)
  })
  const guide = chapters[routes[book.line][0]].hero
  return `${heading(trek.market, 'back', tag(trek.stamps({ n: book.stamps }), 'mint'))}
    <div class="sheet">
      <div class="tabs stalls">${trek.rows.map((title, i) => action('street', title, i === section ? 'active' : '', `data-index="${i}"`)).join('')}</div>
      <div class="plaza" id="plaza">${pic('bazaar', 'backdrop')}${vendors.join('')}${pic(guide, 'walker')}</div>
      <div id="wares" class="row">${note(trek.marketHelp)}</div>
    </div>`
}

export function sale(book, id) {
  if (!id) return note(trek.marketHelp)
  const have = book.ranks[book.line].purchases.includes(id)
  const cost = stallPrice(id)
  return `${pic(id)}<div><b>${arms[id][0]}</b><p>${arms[id][1]}</p></div>
    ${action('order', have ? trek.pack : trek.order({ n: cost }), 'tiny', `data-id="${id}" ${have || book.stamps < cost ? 'disabled' : ''}`)}`
}

function pool(save, group) {
  const items = group === 'supplies'
  const section = (text, choices) => title(text) + `<div class="award-list supplies">${choices.map(id => {
    const [name, desc] = items ? t.suppliesList[id] : arms[id] || charms[id]
    const open = items || knows(save, id)
    const removed = save.excluded[group].includes(id)
    const art = items ? dropIcon({ id }) : id
    const info = open ? desc : requirement(save, gear[id])
    const button = open && (removed || sealCap(save) > save.excluded.gear.length + save.excluded.supplies.length) ? action('exclude', removed ? t.excluded : t.exclude, 'tiny' + (removed ? ' off' : ''),
      `data-id="${id}" aria-pressed="${removed}" aria-label="${esc(name)} · ${removed ? t.excluded : t.exclude}"`) : icon('lock')
    return `<div class="award ${open ? '' : 'closed'}">${pic(art)}<div><b>${esc(name)}</b><p>${esc(info)}</p></div>${button}</div>`
  }).join('')}</div>`
  const heading = items ? t.supplies : t.all({ n: known(save, gear).length, total: Object.keys(gear).length })
  return `<div class="camp-intro">${tag(heading, 'mint')}${action('restorePool', icon('roll') + t.restore, 'tiny', save.excluded[group].length ? '' : 'disabled')}</div>
    ${note(items ? t.supplyHint : t.gearHint)}
    ${note(sealCap(save) ? trail.excluded({ n: save.excluded.gear.length + save.excluded.supplies.length, cap: sealCap(save) }) : trail.blocked({ name: relics.almanac[0] }))}
    ${items ? section(t.supplies, supplies) : section(ui.weapon, weaponIds) + section(ui.charm, charmIds)}`
}

function deck(save) {
  const groups = [false, true].map(shadow => {
    const cards = Object.keys(oaths).filter(id => shadowOaths.includes(id) === shadow)
    return `<div class="row chapter-mark">${pic(shadow ? 'darkCard' : 'sunCard')}${title(shadow ? t.dark : t.light)}</div>` +
      `<div class="award-list deck ${shadow ? 'shadow' : ''}">${cards.map(id => {
      const active = save.oath === id
      const [name, desc] = vows[id]
      const open = hasOath(save, id)
      const needs = !save.relics.includes('deck') ? 'deck' : shadow && !save.relics.includes('lanternKey') ? 'lanternKey' : ''
      const status = open ? tag(active ? t.selected : t.use, active ? 'mint' : '') : icon('lock') + esc(needs ? trail.blocked({ name: relics[needs][0] }) : requirement(save, oaths[id]))
      return action('oath', `${pic(oathIcons[id])}<div><b>${esc(name)}</b><p>${esc(desc)}</p><small>${status}</small></div>`,
        'award' + (active ? ' chosen' : '') + (open ? '' : ' closed'),
        `data-id="${id}" aria-pressed="${active}" ${open ? '' : 'disabled'}`)
    }).join('')}</div>`
  })
  return `<div class="camp-intro">${tag(save.oath ? vows[save.oath][0] : t.empty, 'mint')}
    ${action('oath', t.remove, 'tiny', `data-id="" ${save.oath ? '' : 'disabled'}`)}</div>
    ${note(t.oathHint)}${groups.join('')}`
}

function training(save, hero) {
  const outfit = save.outfits[hero] || 'plain'
  const ranks = save.training[hero] || untrained()
  const random = Object.entries(save.pearlsByCat[hero] || {})
  const canReset = trackIds.some(key => ranks[key])
  const form = formOf(hero)
  const [name, power] = t.forms[form]
  const options = save.ownedCats.map(id => `<option value="${id}" ${hero === id ? 'selected' : ''}>${esc(heroes[id][0])} · ${esc(heroes[id][1])}</option>`)
  const images = ['steak', 'heart', 'shoe']
  return `<div class="training-head">
    <div class="try-on">${pic(hero)}${outfit === 'plain' ? '' : pic(outfit, outfit)}</div>
    <div><select id="mentor" aria-label="${esc(t.pick)}">${options.join('')}</select>
      <p>${esc(heroes[hero][3])}</p><div class="row chapter-mark">${pic('pearl')}${tag(t.pearls({ n: save.pearls }), 'mint')}</div></div></div>
    ${title(t.train)}
    <div class="training-rows">${trackIds.map((id, i) => {
      const n = ranks[id], max = n >= trainingCap
      return `<div class="award">${pic(images[i])}<div><b>${t.tracks[id][0]} · ${quantity(n, trainingCap)}</b>
        <p>${t.tracks[id][1]}</p></div>${action('train', max ? ui.capped : t.add, 'tiny',
          `data-id="${id}" aria-label="${t.add}${t.tracks[id][0]}" ${max || !save.pearls ? 'disabled' : ''}`)}</div>`
    }).join('')}</div>
    <div class="camp-intro"><p>${t.pearlHint}</p>${action('untrain', t.reset, 'tiny', canReset ? '' : 'disabled')}</div>
    <div class="camp-intro">${title(trail.refine)}${action('refine', trail.refineCost, 'tiny', save.pearls ? '' : 'disabled')}
      ${action('removePearls', trail.removePearls, 'tiny', random.length ? '' : 'disabled')}</div>
    ${note(trail.refineInfo)}
    <div class="abilities">${random.map(([key, n]) => tag(trail.pearlInfo({ name: trail.pearl[key], n }), 'mint')).join('')}</div>
    ${title(t.dressing)}
    <div class="costumes">${outfits.map(id => action('dress',
      `<span class="try-on">${pic(hero)}${id === 'plain' ? '' : pic(id, id)}</span>` + t.outfits[id] + (outfitOpen(save, id) ? '' : icon('lock')),
      outfit === id ? 'chosen' : '', `data-id="${id}" aria-pressed="${outfit === id}" ${outfitOpen(save, id) ? '' : 'disabled'}`)).join('')}</div>
    <p>${t.clothes}</p>
    <div class="award awakening">${pic(form + 3)}<div>${esc(t.awakening({ name, power }))}</div>${icon(save.relics.includes('fox') ? 'check' : 'lock')}</div>`
}

function mysteries(save) {
  return `<div class="passcode"><input type="text" id="phrase" maxlength="32" placeholder="${t.enter}" aria-label="${t.enter}" autocomplete="off" spellcheck="false">
    ${action('password', esc(t.send), 'tiny')}</div>
    ${note(t.secretHint)}
    <div class="award-list mysteries">${Object.entries(spells).map(([id, code]) => {
      const found = save.secrets.includes(id)
      const tip = ready(save, code.clue) || found ? t.code({ text: code.phrase }) : requirement(save, code.clue)
      return `<article class="award">${pic(code.relic || code.gear || 'portal')}<div><b>${esc(trail.spell[id])}</b>
        <p>${esc(tip)}</p></div>${found ? icon('check') : icon('lock')}</article>`
    }).join('')}</div>
    <div class="award-list mysteries">${Object.entries(secrets).map(([id, secret]) => {
      const { hero, clue, phrase } = secret
      const [name, hint] = t.cluesList[id]
      const solved = save.secrets.includes(id)
      const found = solved || ready(save, clue)
      const open = openMap(save, offers.get(hero).stage)
      const pick = solved && (unlocked(save, hero) || canRecruit(save, hero)) && !save.active
      const status = solved ? heroes[hero][0] : found ? t.code({ text: phrase }) : requirement(save, clue)
      return `<article class="award">${pic(solved ? hero : 'box')}<div><b>${esc(name)}</b>
        <p>${esc(hint)}</p><small>${esc(status)}</small>
        ${solved && !open ? `<p>${esc(t.early({ map: lands[offers.get(hero).stage][0] }))}</p>` : ''}
        ${pick ? action('albumSelect', ui.viewCat + icon('next'), 'tiny', `data-id="${hero}"`) : solved ? tag(t.solved, 'mint') : ''}</div></article>`
    }).join('')}</div>`
}

export function workshop(save, tab, hero) {
  let body
  if (tab === 'oaths') body = deck(save)
  else if (tab === 'training') body = training(save, hero)
  else if (tab === 'secrets') body = save.relics.includes('cipher') ? mysteries(save) : note(trail.blocked({ name: relics.cipher[0] }))
  else body = pool(save, tab)
  return `${heading(t.title)}
    <div class="tabs">${tabs.map(id => action('campTab', t[id], id === tab ? 'active' : '', `data-id="${id}"`)).join('')}</div>
    <div class="sheet">${body}</div>`
}

export function modeHint(stage, id) {
  if (maps[stage].hidden || stage === 22) return trail.plain
  if (id === 'storm') return trail.stormGate
  const key = modeRelic[id]
  const where = maps.findIndex(m => m.relics.includes(key))
  return trail.relicGate({ name: relics[key][0], place: where === -1 ? trail.house : lands[where][0] })
}

export function settings(save, config) {
  const flags = config.flags
  const hasSlot = save.relics.includes('compass')
  const slots = Array.from({ length: maxSlots(save.relics) + 1 }, (_, i) =>
    option(i, i || t.automatic, save.limitSlots === i, !hasSlot && i > 0))
  return `${heading(t.prepare, 'back', tag(lands[config.stage][0]))}
    <div class="sheet">
      <div class="camp-intro">${title(save.oath ? vows[save.oath][0] : t.empty)}${action('deck', t.pickOath + icon('next'), 'tiny')}</div>
      ${save.oath ? `<p>${esc(vows[save.oath][1])}</p>` : ''}
      <div class="camp-intro">${title(t.modes)}${action('mode', rules.night[0], 'tiny', 'data-id="night"')}</div>
      <p>${t.modeHint}</p>
      <div class="rules-list">${modifiers.map(id => {
        const open = openMode(save, id, config.stage)
        const active = flags.includes(id)
        return action('mode', `<div><b>${rules[id][0]}</b><p>${open ? rules[id][1] : modeHint(config.stage, id)}</p></div>
          ${open ? tag(active ? ui.on : ui.off, active ? 'mint' : '') : icon('lock')}`,
          'award' + (active ? ' chosen' : ''), `data-id="${id}" aria-pressed="${active}" ${open ? '' : 'disabled'}`)
      }).join('')}</div>
      <div class="tabs load-switches">${Object.entries(modeOptions).map(([id, relic]) => {
        const enabled = save.relics.includes(relic) && (id !== 'randomCard' || save.options.cards)
        const active = enabled && save.options[id]
        return action('preference', trail.option[id] + (enabled ? tag(active ? ui.on : ui.off) : icon('lock')),
          active ? 'active' : '', `data-id="${id}" aria-pressed="${active}" title="${esc(relics[relic][1])}"`)
      }).join('')}</div>
      ${title(t.slotTitle)}<div class="tabs slots">${slots.join('')}</div><p>${t.slotHint}</p>
    </div><div class="foot">${primary('back', ui.yes)}</div>`
}

export function matchText(id) {
  const record = weapons[id]
  if (record.morph) return trail.morph({ name: heroes[record.morph][0] })
  if (!record.charm && !record.chain) return arms[id][1]
  const items = requirements(id).map(key => record.full ? trail.need({ name: charms[key][0], n: charmCap(key) }) : charms[key][0])
  return trail.gear({ name: arms[id][0], n: armCap(id), items })
}

export function recipeBook(save) {
  return `${title(forge.manual)}${note(forge.hint)}
    <div class="recipes">${Object.entries(recipes).map(([id, rec]) => {
      const { parent, other, charm, kind } = rec
      const rule = kind === 'union' ? trail.blend({
        first: rec.twins ? trail.need({ name: arms[parent][0], n: armCap(parent) }) : arms[parent][2],
        second: trail.need({ name: arms[other][0], n: armCap(other) }),
        extra: charm && trail.need({ name: charms[charm][0], n: charmCap(charm) })
      }) : forge.giftRule({ parent: arms[parent][2], other: arms[other][0], charm: charms[charm][0] })
      return `<div class="recipe"><div class="row combined">${pic(rec.twins ? parent : evolvedIcon(parent))}<b>+</b>${pic(kind === 'union' ? other : charm)}${kind === 'union' && charm ? pic(charm) : ''}
        ${icon('next')}${pic(kind === 'union' ? id : other)}${tag(forge[kind])}${save.recipes.includes(id) ? icon('check') : ''}</div>
        <b>${esc(rule)}</b><p>${esc(forge.pairs[id][1])}</p><strong>${esc(forge.pairs[id][0])}</strong></div>`
    }).join('')}</div>`
}

export function adventure(book) {
  const rank = book.ranks[book.line]
  const free = remaining(rank)
  return `${heading(trek.title, 'back', `<div class="row chapter-mark">${pic('postage')}${tag(trek.stamps({ n: book.stamps }), 'mint')}</div>`)}
    <div class="tabs voyages">${trek.routes.map((name, n) => action('route', name, n === book.line ? 'active' : '', `data-index="${n}"`)).join('')}</div>
    <div class="sheet">
      ${book.active ? `<div class="resume-story">${primary('resumeStory', trek.resume)}</div>` : ''}
      <div class="camp-intro">${note(trek.instructions)}${action('bazaar', pic('stall') + trek.market, 'tiny stall-link')}</div>
      <div class="chapters">${routes[book.line].map((id, i) => {
        const { stage, hero, target, minutes, need } = chapters[id]
        const page = book.pages[id]
        const open = chapterOpen(book, id)
        const status = page ? trek.best({ time: clock(page.best), n: page.wins }) : ''
        const aim = trek.goal({ time: clock(minutes * 60), task: trek.target[target], n: need })
        return `<article class="chapter ${open ? '' : 'closed'}"><div class="postcard">${pic('stage' + stage)}${pic(hero)}
          ${page && page.wins ? icon('check') : open ? '' : icon('lock')}</div>
          <div><b>${esc(trek.head({ n: i + 1, name: trek.pages[id][0] }))}</b>
          <p>${esc(trek.pages[id][1])}</p><strong>${esc(aim)}</strong>
          <small>${esc(trek.gear({ n: routeWeapons(id, rank).length, oath: vows[chapters[id].oath][0] }))}</small>
          ${status ? `<small>${esc(status)}</small>` : ''}
          ${!open ? `<small>${trek.locked}</small>` : book.active ? '' : action('chapter', trek.open + icon('next'), 'tiny', `data-id="${id}"`)}</div></article>`
      }).join('')}</div>
      <div class="camp-intro">${title(trek.tier({ n: rank.tier, free }))}${action('ascend', trek.ascend, 'tiny', !completed(book) || book.active ? 'disabled' : '')}</div>
      ${note(trek.tierInfo)}
      <div class="tabs rank-points">${points.map(key => action('allocate', trek.stats({ name: trek.pointName[key], n: rank.points[key] }), '', `data-id="${key}" ${free ? '' : 'disabled'}`)).join('')}
        ${action('allocate', trek.reset, '', 'data-id="reset"')}</div>
      ${title(trek.kits)}<p>${trek.kitsHelp}</p>
      <div class="award-list">${Object.entries(kits).map(([id, cost], i) => {
        const have = book.kits.includes(id)
        return `<div class="award">${pic(['heart', 'magnet', 'guard', 'potion'][i])}<div><b>${trek[id][0]}</b><p>${trek[id][1]}</p></div>
          ${action('kit', have ? trek.pack : trek.stamps({ n: cost }), 'tiny', `data-id="${id}" ${have || book.stamps < cost ? 'disabled' : ''}`)}</div>`
      }).join('')}</div>
    </div>`
}
