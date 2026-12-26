import { trail, relics, camp as t, vows, ui, arms, charms, heroes, lands, rules, trek, forge, badges, journey as j, library, escapeHTML as esc } from './copy.js'
import { armCap, weapons, weaponIds, charmIds, modifiers, evolvedIcon, dropIcon, cats, talents } from './data.js'
import { charmCap } from './arsenal.js'
import { hasOath, sealCap, spells, knows, gear, oaths, ready, supplies, oathIcons, shadowOaths, secrets, outfits, outfitOpen,
  untrained, trackIds, trainingCap, maxSlots, formOf, morphGate } from './collection.js'
import { chapters, routes, chapterOpen, kits, routeWeapons, remaining, points, completed, stock, stallPrice,
  junctions, routeOpen, postmarks, progressOf, markCount, marksOf, pointCaps, maxTier, couriers, kitUpgrades } from './voyage.js'
import { canRecruit, offers, knownDistrict, unlocked, mapProgress, invitations, partners, recruitMissions } from './recruitment.js'
import { squadFor, tacticFor } from './party.js'
import { maps, modeOptions, modeRelic, openMode } from './routes.js'
import { requirements, recipes } from './forge.js'
import { expansionProgress, expansions, gearPacks, mixesGear, sourceCat, nativeCat } from './expansions.js'
import { paginate, sourcePicker, sourcesFor, selector } from './browse.js'
import { pic, catFrame, tag, icon, heading, action, clock, quantity, primary, note } from './widgets.js'

const tabs = ['gear', 'supplies', 'oaths', 'training', 'secrets']
const title = text => `<h3 class="section-heading">${esc(text)}</h3>`
const option = (id, text, selected, disabled = false) => action('option', esc(text), selected ? 'active' : '',
  `data-id="${id}" aria-pressed="${selected}" ${disabled ? 'disabled' : ''}`)
export const itemName = id => (arms[id] || charms[id])[0]

export function starterInfo(hero) {
  const { weapon, evolved } = cats[hero]
  const [name, effect, result, upgraded] = arms[weapon]
  if (evolved) return { image: evolvedIcon(weapon), name: result, effect: upgraded, pairs: [] }
  return { image: weapon, name, effect, result, upgraded, pairs: requirements(weapon) }
}

export function requirement(save, rule) {
  const [stat, need] = rule
  if (!stat) return t.initial
  const pack = expansions.find(item => item.gateKey === stat)
  if (pack) return library.packs[pack.id].gate
  const count = Math.min(need, rule[2] !== undefined ? rule[2] : expansionProgress(save, stat))
  const progress = stat === 'best' ? quantity(clock(count), clock(need)) : quantity(count, need)
  return t.progress({ goal: t.requirements[stat], progress })
}

export function catCondition(hero) {
  const { stage, at, badge, pack, task, relic } = offers.get(hero)
  if (badge) return badges[badge][1]
  const map = lands[stage][0]
  if (task) {
    const text = library.packs[pack]
    return text.invite({ name: text.tasks[task] })
  }
  if (relic) return trail.relicGate({ name: relics[relic][0], place: map })
  if (invitations[hero]) return trail.invite({ map, clue: t.cluesList[invitations[hero]][0] })
  if (partners[hero]) return trail.partner({ map, name: heroes[partners[hero]][0] })
  const job = recruitMissions[hero]
  if (job) {
    if (job.weapon) return j.evolve({ map, weapon: arms[job.weapon][0] })
    const name = heroes[job.hero][0]
    const destination = lands[job.stage][0]
    return stage === job.stage ? j.win({ name, destination }) : j.traveler({ map, name, destination })
  }
  if (!at) return ui.catMap({ map })
  if (at === 'clear') return ui.catClear({ map })
  return ui.catTime({ map, minutes: at })
}

export function mapCats(save, stage) {
  const { count, total, next } = mapProgress(save, stage)
  if (!total) return ''
  const items = [ui.mapRecruits({ count, total })]
  if (next) {
    const n = next.ids.filter(id => !unlocked(save, id) && !canRecruit(save, id)).length
    items.push(next.at === 'task' ? j.invites({ n }) : !next.at ? ui.mapOnOpen({ n }) :
      next.at === 'clear' ? ui.mapOnClear({ n }) : ui.mapAtTime({ minutes: next.at, n }))
  }
  return `<small class="map-cats">${items.map(text => `<span>${esc(text)}</span>`).join('')}</small>`
}

export function tacticButton(m, inBattle = true) {
  const [stance, effect] = j.orders[m.tactic]
  const label = j.change({ hero: heroes[m.hero][0], stance, effect })
  return action(inBattle ? 'battleTactic' : 'tactic', icon('roll') + esc(stance), 'tiny order-button',
    `data-id="${m.hero}" title="${esc(label)}" aria-label="${esc(label)}"`)
}

export function crew(save, config, list) {
  const active = squadFor(save, config.hero)
  const group = [config.hero, ...active]
  const candidates = save.ownedCats.filter(id => !group.includes(id) && sourceCat(id, list.source))
  const { page, buttons } = paginate(candidates, list.page)
  const filters = sourcePicker(list.source, true) + buttons
  const cards = [...active, ...page].map(hero => {
    const team = active.includes(hero)
    const [name, , talent] = heroes[hero]
    const start = starterInfo(hero)
    const detail = cats[hero].evolved ? t.combined({ names: [talent, start.name] }) : talent
    const pick = action('mate', `${pic(hero)}<div><b>${esc(name)}</b><p>${esc(detail)}</p></div>${pic(start.image)}${team ? icon('check') : ''}`,
      team ? 'award chosen' : 'award', `data-id="${hero}" title="${esc(name)}" aria-pressed="${team}" ${!team && active.length === 3 ? 'disabled' : ''}`)
    if (!team) return pick
    const tactic = tacticFor(save, hero)
    return `<div class="on-duty">${pick}<div class="row">${tacticButton({ hero, tactic }, false)}<p>${esc(j.orders[tactic][1])}</p></div></div>`
  }).join('')
  return `${heading(trail.crew, 'back', tag(quantity(group.length, 4)))}
    <div class="sheet">
      <div class="row squad">${group.map(id => pic(id)).join('')}${note(j.crew)}</div>
      ${filters ? '<div class="list-tools">' + filters + '</div>' : ''}
      ${cards ? '<div class="award-list crew-list">' + cards + '</div>' : ''}
      ${candidates.length ? '' : note(save.ownedCats.length === 1 ? trail.recruitFirst : library.noCrew)}
    </div>
    <div class="foot">${action('solo', trail.solo, 'ghost')}${primary('back', ui.yes)}</div>`
}

export function bazaar(book, section) {
  const bought = book.ranks[book.line].purchases
  const stalls = stock.slice(section * 6, section * 6 + 6)
  const vendors = stalls.map((id, i) => {
    const x = 22 + i % 3 * 28, y = i < 3 ? 39 : 72
    return action('stand', pic(id) + `<b>${esc(arms[id][0])}${bought.includes(id) ? icon('check') : ''}</b>`, 'stand',
      `data-id="${id}" data-x="${x}" data-y="${y}" style="left:${x}%;top:${y}%"`)
  })
  const guide = book.ranks[book.line].envoy || chapters[routes[book.line][0]].hero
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

const mixingCount = save => expansions.filter(pack => mixesGear(save, pack.id)).length
function packLink(save) {
  if (expansions.length === 0) return ''
  const label = library.packCount({ n: mixingCount(save), total: expansions.length })
  return action('packs', pic(expansions[0].icon) + esc(label) + icon('next'), 'tiny pack-link')
}

function packDetails(save, pack, text) {
  const { progress, tasks = [], medal } = pack.details(save.expansions[pack.id])
  const tags = []
  if (pack.heroIds.length) tags.push(tag(library.cats({ n: pack.heroIds.filter(id => unlocked(save, id)).length, total: pack.heroIds.length })))
  if (progress) tags.push(tag(text.progress(progress), 'mint'))
  if (pack.gear.length) tags.push(action('packGear', esc(library.more) + icon('next'), 'tiny', `data-id="${pack.id}"`))
  const cards = tasks.map(task => {
    const hint = task.weapon ? matchText(task.weapon) : text.hints && text.hints[task.id]
    return `<div class="award">${pic(task.icon)}<div><b>${esc(text.tasks[task.id])}</b>${hint ? '<p>' + esc(hint) + '</p>' : ''}</div>
      ${task.weapon ? pic(evolvedIcon(task.weapon)) : ''}${icon(task.done ? 'check' : 'lock')}</div>`
  })
  if (medal) cards.push(`<div class="award">${pic(medal.icon)}<div><b>${esc(text.medal.name)}</b><p>${esc(text.medal.goal)}</p></div>
    ${icon(medal.done ? 'check' : 'lock')}</div>`)
  return (tags.length ? `<div class="camp-intro">${tags.join('')}</div>` : '') +
    (cards.length ? `<div class="award-list">${cards.join('')}</div>` : '')
}

export function packBook(save, selected) {
  const rows = expansions.map(pack => {
    const open = pack.gate(save), enabled = open && mixesGear(save, pack.id)
    const text = library.packs[pack.id]
    const { name } = text
    const status = open ? library.pieces({ n: pack.gear.filter(id => knows(save, id)).length, total: pack.gear.length }) : text.gate
    const detail = action('packDetail', `${pic(pack.cover || pack.icon)}<span><b>${esc(name)}</b><small>${esc(status)}</small></span>`,
      'pack-detail', `data-id="${pack.id}" aria-expanded="${selected === pack.id}"`)
    const toggle = action('togglePack', `${esc(library.mix)}<span class="switch">${open ? enabled ? ui.on : ui.off : icon('lock')}</span>`,
      'pack-switch', `data-id="${pack.id}" role="switch" aria-checked="${enabled}" aria-label="${esc(library.mixed({ name }))}" ${open ? '' : 'disabled'}`)
    return `<div class="pack-row">${detail}${toggle}</div>${selected === pack.id ? packDetails(save, pack, text) : ''}`
  })
  return `${heading(library.packTitle, 'back', tag(quantity(mixingCount(save), expansions.length), 'mint'))}
    <div class="sheet">${rows.join('')}${note(save.active ? library.nextRun : library.mixHint)}</div>`
}

export function gearListFor(id) {
  const type = weaponIds.includes(id) ? 'arms' : 'charms'
  const source = gearPacks.get(id) || 'base'
  const page = Math.floor(gearOptions(source, type).indexOf(id) / 8)
  return { type, source, page }
}

function gearOptions(source, type) {
  const ids = type === 'arms' ? weaponIds : charmIds
  return ids.filter(id => (gearPacks.get(id) || 'base') === source)
}

export function firstGearList(source) {
  const type = gearOptions(source, 'arms').length ? 'arms' : 'charms'
  return { source, type, page: 0 }
}

function pool(save, group, list) {
  const items = group === 'supplies'
  const choices = items ? supplies : gearOptions(list.source, list.type)
  const { page, buttons } = paginate(choices, list.page)
  const types = [['arms', ui.weapon], ['charms', ui.charm]].filter(([id]) => gearOptions(list.source, id).length)
  const filters = items ? '' : sourcePicker(list.source, false, '', sourcesFor('gear')) +
    (types.length > 1 ? selector('type', list.type, types, library.type) : tag(types[0][1]))
  const cards = `<div class="award-list supplies">${page.map(id => {
    const [name, desc] = items ? t.suppliesList[id] : arms[id] || charms[id]
    const open = items || knows(save, id)
    const removed = save.excluded[group].includes(id)
    const art = items ? dropIcon({ id }) : id
    const info = open ? desc : requirement(save, gear[id])
    const button = removed || open && sealCap(save) > save.excluded.gear.length + save.excluded.supplies.length ? action('exclude', removed ? t.excluded : t.exclude, 'tiny' + (removed ? ' off' : ''),
      `data-id="${id}" aria-pressed="${removed}" aria-label="${esc(name)} · ${removed ? t.excluded : t.exclude}"`) : icon('lock')
    return `<div class="award ${open ? '' : 'closed'}">${pic(art)}<div><b>${esc(name)}</b><p>${esc(info)}</p></div>${button}</div>`
  }).join('')}</div>`
  const heading = items ? t.supplies : t.all({ n: choices.filter(id => knows(save, id)).length, total: choices.length })
  return `<div class="camp-intro">${tag(heading, 'mint')}${action('restorePool', icon('roll') + (items ? library.resetItems : library.resetGear), 'tiny', save.excluded[group].length ? '' : 'disabled')}</div>
    ${note(items ? t.supplyHint : t.gearHint)}
    ${note(sealCap(save) ? trail.excluded({ n: save.excluded.gear.length + save.excluded.supplies.length, cap: sealCap(save) }) : trail.blocked({ name: relics.almanac[0] }))}
    <div class="list-tools">${filters}${buttons}</div>${cards}`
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

export const formName = (hero, form) => hero === 'reaper' ? t.reaperForm : t.forms[form][0]

function training(save, hero) {
  const outfit = save.outfits[hero] || 'plain'
  const ranks = save.training[hero] || untrained()
  const random = Object.entries(save.pearlsByCat[hero] || {})
  const canReset = trackIds.some(key => ranks[key])
  const form = formOf(hero)
  const name = formName(hero, form), power = t.forms[form][1]
  const gate = morphGate(hero)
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
    <div class="camp-intro">${note(t.pearlHint)}${action('untrain', t.reset, 'tiny', canReset ? '' : 'disabled')}</div>
    <div class="camp-intro">${title(trail.refine)}${action('refine', trail.refineCost, 'tiny', save.pearls ? '' : 'disabled')}
      ${action('removePearls', trail.removePearls, 'tiny', random.length ? '' : 'disabled')}</div>
    ${note(trail.refineInfo)}
    ${random.length ? `<div class="abilities">${random.map(([key, n]) => tag(trail.pearlInfo({ name: trail.pearl[key], n }), 'mint')).join('')}</div>` : ''}
    ${title(t.dressing)}
    <div class="costumes">${outfits.map(id => action('dress',
      `<span class="try-on">${pic(hero)}${id === 'plain' ? '' : pic(id, id)}</span>` + t.outfits[id] + (outfitOpen(save, id) ? '' : icon('lock')),
      outfit === id ? 'chosen' : '', `data-id="${id}" aria-pressed="${outfit === id}" ${outfitOpen(save, id) ? '' : 'disabled'}`)).join('')}</div>
    <p>${t.clothes}</p>
    <div class="award awakening">${pic(catFrame(hero, form, 3))}<div>${esc(j.awakening({ name, power, level: gate.level, relic: relics[gate.id][0] }))}</div>${icon(save.relics.includes(gate.id) ? 'check' : 'lock')}</div>`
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
      const open = knownDistrict(save, offers.get(hero).stage)
      const pick = solved && (unlocked(save, hero) || canRecruit(save, hero)) && !save.active
      const status = solved ? heroes[hero][0] : found ? t.code({ text: phrase }) : requirement(save, clue)
      return `<article class="award">${pic(solved ? hero : 'box')}<div><b>${esc(name)}</b>
        <p>${esc(hint)}</p><small>${esc(status)}</small>
        ${solved && !open ? `<p>${esc(t.early({ map: lands[offers.get(hero).stage][0] }))}</p>` : ''}
        ${pick ? action('albumSelect', ui.viewCat + icon('next'), 'tiny', `data-id="${hero}"`) : solved ? tag(t.solved, 'mint') : ''}</div></article>`
    }).join('')}</div>`
}

export function workshop(save, tab, hero, list) {
  let body
  if (tab === 'oaths') body = deck(save)
  else if (tab === 'training') body = training(save, hero)
  else if (tab === 'secrets') body = save.relics.includes('cipher') ? mysteries(save) : note(trail.blocked({ name: relics.cipher[0] }))
  else body = pool(save, tab, list)
  return `${heading(t.title, 'back', packLink(save))}
    <div class="tabs">${tabs.map(id => action('campTab', t[id], id === tab ? 'active' : '', `data-id="${id}"`)).join('')}</div>
    <div class="sheet">${body}</div>`
}

export function modeHint(stage, id) {
  if (maps[stage].hidden || maps[stage].special === 'finale') return trail.plain
  if (id === 'storm') return trail.stormGate
  const key = modeRelic[id]
  const where = maps.findIndex(m => m.relics.includes(key))
  return trail.relicGate({ name: relics[key][0], place: where === -1 ? trail.house : lands[where][0] })
}

export function openingCard(save) {
  const active = save.options.cards && save.relics.includes('deck')
  const unarmed = save.options.pacifist && save.relics.includes('mutePaw')
  if (!active) return { name: trail.disabled, desc: '', solitary: false }
  if (save.options.randomCard) return { name: trail.option.randomCard, desc: '', solitary: false }
  const blocked = unarmed && save.oath === 'solitary'
  if (!save.oath || blocked) return { name: j.opening, desc: blocked ? j.noSolo : '', solitary: false }
  const [name, desc] = vows[save.oath]
  return { name, desc, solitary: save.oath === 'solitary' }
}

export function settings(save, config) {
  const flags = config.flags
  const hasSlot = save.relics.includes('compass')
  const unarmed = save.options.pacifist && save.relics.includes('mutePaw')
  const card = openingCard(save)
  const limit = card.solitary ? 1 : save.limitSlots
  const slots = Array.from({ length: maxSlots(save.relics) + 1 }, (_, i) =>
    option(i, i || t.automatic, !unarmed && limit === i, unarmed || card.solitary || !hasSlot && i > 0))
  return `${heading(t.prepare, 'back', tag(lands[config.stage][0]))}
    <div class="sheet">
      <div class="camp-intro">${title(card.name)}${action('deck', t.pickOath + icon('next'), 'tiny')}</div>
      ${card.desc ? `<p>${esc(card.desc)}</p>` : ''}
      <div class="camp-intro">${title(t.modes)}${action('mode', rules.night[0], 'tiny', 'data-id="night"')}</div>
      ${note(t.modeHint)}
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
      ${expansions.length ? `<div class="camp-intro">${packLink(save)}${maps[config.stage].pack ? tag(library.onMap, 'mint') :
        !unarmed && !nativeCat(config.hero) && !expansions.some(pack => pack.heroIds.includes(config.hero) && mixesGear(save, pack.id)) ?
          tag(library.starter) : ''}</div>` : ''}
      ${title(t.slotTitle)}<div class="tabs slots">${slots.join('')}</div>${note(unarmed ? j.unarmed : t.slotHint)}
    </div><div class="foot">${primary('back', ui.yes)}</div>`
}

export function matchText(id) {
  const record = weapons[id]
  if (record.morph) {
    const gate = morphGate(record.morph)
    return j.morph({ hero: heroes[record.morph][0], level: gate.level, relic: relics[gate.id][0] })
  }
  if (!record.charm && !record.chain) return arms[id][1]
  const items = requirements(id).map(key => record.full ? trail.need({ name: charms[key][0], n: charmCap(key) }) : charms[key][0])
  return trail.gear({ name: arms[id][0], n: armCap(id), items })
}

export function recipeBook(save, source) {
  const entries = Object.entries(recipes).filter(([, recipe]) =>
    source === 'all' || (gearPacks.get(recipe.parent) || 'base') === source)
  if (!entries.length) return ''
  return `<h3 class="section-heading" id="forge-heading">${esc(forge.manual)}</h3>${note(forge.hint)}
    <div class="recipes">${entries.map(([id, rec]) => {
      const { parent, other, charm, kind } = rec
      const rule = kind === 'union' ? trail.blend({
        first: rec.twins ? trail.need({ name: arms[parent][0], n: armCap(parent) }) : arms[parent][2],
        second: rec.bothEvolved ? arms[other][2] : trail.need({ name: arms[other][0], n: armCap(other) }),
        extra: charm && trail.need({ name: charms[charm][0], n: charmCap(charm) })
      }) : forge.giftRule({ parent: arms[parent][2], other: arms[other][0], charm: charms[charm][0] })
      return `<div class="recipe"><div class="row combined">${pic(rec.twins ? parent : evolvedIcon(parent))}<b>+</b>${pic(rec.bothEvolved ? evolvedIcon(other) : kind === 'union' ? other : charm)}${kind === 'union' && charm ? pic(charm) : ''}
        ${icon('next')}${pic(kind === 'union' ? id : other)}${tag(forge[kind])}${save.recipes.includes(id) ? icon('check') : ''}</div>
        <b>${esc(rule)}</b><p>${esc(forge.pairs[id][1])}</p><strong>${esc(forge.pairs[id][0])}</strong></div>`
    }).join('')}</div>`
}

const postName = key => j.postName[key] || trek.target[key]

export function storyProgress(g) {
  if (!g.story) return ''
  return `<div class="postmarks">${postmarks[g.story].map(([key, need]) => {
    const have = progressOf(g, key)
    const kept = g.postmarks && g.postmarks.includes(key)
    const mark = kept ? j.earned({ task: postName(key) }) : j.progress({ task: postName(key), have, need })
    return tag(mark, kept || have >= need ? 'mint' : '')
  }).join('')}</div>`
}

export function storyNews(report) {
  const updates = []
  if (report.earned) updates.push(j.newMarks({ n: report.earned }))
  if (report.done) updates.push(report.tier >= maxTier ? j.final : j.complete)
  else if (report.next) updates.push(j.next({ name: trek.pages[report.next][0] }))
  return updates
}

function mailCrew(book, rank) {
  const name = rank.envoy ? heroes[rank.envoy][0] : j.defaultHero
  const weapon = rank.loadout ? itemName(rank.loadout) : j.defaultGear
  const count = markCount(book)
  const button = (kind, id, picture, text, status, open = true) => {
    const selected = rank[kind] === id
    const attrs = `data-id="${id}" aria-pressed="${selected}" ${book.active || !open ? 'disabled' : ''}`
    return action(kind, `${pic(picture)}<span>${esc(text)}${status ? `<small>${esc(status)}</small>` : ''}</span>${!open ? icon('lock') : selected ? icon('check') : ''}`,
      'crew-pick' + (selected ? ' chosen' : ''), attrs)
  }
  return `<details class="dispatch">
    <summary>${pic(rank.envoy || 'mail')}<b>${esc(name)}</b>${pic(rank.loadout || 'stall')}<b>${esc(weapon)}</b>${tag(j.prepare)}</summary>
    <div class="camp-intro">${title(j.courier)}${tag(j.markCount({ count }), 'mint')}</div>
    <div class="crew-picks">${button('envoy', '', 'mail', j.defaultHero)}
      ${couriers(book).map(({ hero, ready, need, page }) => {
        const gate = page ? j.pass({ name: trek.pages[page][0] }) : j.markCount({ count: need })
        return button('envoy', hero, hero, heroes[hero][0], ready ? itemName(cats[hero].weapon) : gate, ready)
      }).join('')}</div>
    ${title(j.loadout)}
    <div class="crew-picks">${button('loadout', '', 'stall', j.defaultGear)}
      ${rank.purchases.map(id => button('loadout', id, id, itemName(id))).join('')}</div>
    ${note(j.pack)}
  </details>`
}

function letter(save, id, i) {
  const book = save.story
  const rank = book.ranks[book.line]
  const { stage, hero, target, minutes, need } = chapters[id]
  const page = book.pages[id]
  const open = chapterOpen(book, id, save)
  const status = page ? trek.best({ time: clock(page.best), n: page.wins }) : ''
  const aim = trek.goal({ time: clock(minutes * 60), task: trek.target[target], n: need })
  const marks = marksOf(page)
  const extras = postmarks[id].map(([key, n]) => {
    const task = j.mark({ task: postName(key), n })
    return marks.includes(key) ? tag(j.earned({ task }), 'mint') : tag(task)
  }).join('')
  return `<article class="chapter ${open ? '' : 'closed'}"><div class="postcard">${pic(maps[stage].art)}${pic(rank.envoy || hero)}
    ${page && page.wins ? icon('check') : open ? '' : icon('lock')}</div>
    <div><b>${esc(trek.head({ n: i + 1, name: trek.pages[id][0] }))}</b>
    <p>${esc(trek.pages[id][1])}</p><strong>${esc(aim)}</strong>
    <div class="postmarks">${extras}</div>
    <small>${esc(trek.gear({ n: routeWeapons(id, rank).length, oath: vows[chapters[id].oath][0] }))}</small>
    ${status ? `<small>${esc(status)}</small>` : ''}
    ${!open ? `<small>${trek.locked}</small>` : book.active ? '' : action('chapter', trek.open + icon('next'), 'tiny', `data-id="${id}"`)}</div></article>`
}

function promotion(book, rank) {
  const free = remaining(rank)
  const legacy = (rank.points.power || 0) + (rank.points.health || 0)
  const capped = rank.tier >= maxTier
  return `<div class="camp-intro">${title(trek.tier({ n: rank.tier, free }))}${action('ascend', capped ? ui.capped : trek.ascend, 'tiny', capped || !completed(book) || book.active ? 'disabled' : '')}</div>
    ${note(j.tierInfo({ max: maxTier }))}${legacy ? note(j.retained({ n: legacy })) : ''}
    ${rank.tier > maxTier ? note(j.oldTier({ max: maxTier })) : ''}
    <div class="tabs rank-points">${points.map(key => {
      const n = rank.points[key], cap = pointCaps[key]
      return action('allocate', esc(j.stat({ name: j.pointName[key], n, cap })), '', `data-id="${key}" ${free && n < cap && !book.active ? '' : 'disabled'}`)
    }).join('')}
      ${action('allocate', trek.reset, '', `data-id="reset" ${Math.min(rank.tier, maxTier) > free && !book.active ? '' : 'disabled'}`)}</div>`
}

export function adventure(save) {
  const book = save.story, rank = book.ranks[book.line]
  const frame = `${heading(trek.title, 'back', `<div class="row chapter-mark">${pic('postage')}${tag(trek.stamps({ n: book.stamps }), 'mint')}</div>`)}
    <div class="tabs voyages">${trek.routes.map((name, n) => action('route', (routeOpen(book, save, n) ? '' : icon('lock')) + esc(name), n === book.line ? 'active' : '', `data-index="${n}"`)).join('')}</div>
    <div class="sheet">
      ${book.active ? `<div class="resume-story">${primary('resumeStory', trek.resume)}</div>` : ''}`
  if (!routeOpen(book, save)) {
    const gate = junctions[book.line], missing = !save.relics.includes('postbag')
    const picture = missing ? maps.findIndex(m => m.relics.includes('postbag')) : gate.stage
    const map = lands[picture][0]
    const hint = missing ? j.postbag({ relic: relics.postbag[0], map }) : j.junction({ chapter: trek.pages[gate.page][0], map })
    return `${frame}<div class="route-seal">${pic(maps[picture].art)}${title(trek.routes[book.line])}${note(hint)}</div></div>`
  }
  return `${frame}
    <div class="camp-intro">${note(j.instructions)}${action('bazaar', pic('stall') + trek.market, 'tiny stall-link')}</div>
    ${mailCrew(book, rank)}
    <div class="chapters">${routes[book.line].map((id, i) => letter(save, id, i)).join('')}</div>
    ${promotion(book, rank)}
    ${title(trek.kits)}${note(trek.kitsHelp)}
    <div class="award-list">${Object.entries(kits).map(([id, cost]) => {
      const have = book.kits.includes(id)
      const [stat] = kitUpgrades[id]
      const [name, effect] = trek[id] || j.kits[id]
      return `<div class="award">${pic(talents[stat].icon)}<div><b>${esc(name)}</b><p>${esc(effect)}</p></div>
        ${action('kit', have ? trek.pack : trek.stamps({ n: cost }), 'tiny', `data-id="${id}" ${have || book.stamps < cost ? 'disabled' : ''}`)}</div>`
    }).join('')}</div>
  </div>`
}
