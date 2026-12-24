import { camp as t, vows, ui, arms, charms, heroes, lands, rules, trek, forge, escapeHTML as esc } from './copy.js'
import { weaponIds, charmIds, modifiers, evolvedIcon, dropIcon } from './data.js'
import { gear, oaths, ready, known, supplies, oathIcons, shadowOaths, secrets, outfits, outfitOpen,
  untrained, trackIds, trainingCap, maxSlots, formOf } from './collection.js'
import { chapters, chapterIds, chapterOpen, kits, routeWeapons } from './voyage.js'
import { canRecruit, offers, openMap, unlocked } from './recruitment.js'
import { recipes } from './forge.js'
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

function pool(save, group) {
  const items = group === 'supplies'
  const section = (text, choices) => title(text) + `<div class="award-list supplies">${choices.map(id => {
    const [name, desc] = items ? t.suppliesList[id] : arms[id] || charms[id]
    const open = items || ready(save, gear[id])
    const removed = save.excluded[group].includes(id)
    const art = items ? dropIcon({ id }) : id
    const info = open ? desc : requirement(save, gear[id])
    const button = open ? action('exclude', removed ? t.excluded : t.exclude, 'tiny' + (removed ? ' off' : ''),
      `data-id="${id}" aria-pressed="${removed}" aria-label="${esc(name)} · ${removed ? t.excluded : t.exclude}"`) : icon('lock')
    return `<div class="award ${open ? '' : 'closed'}">${pic(art)}<div><b>${esc(name)}</b><p>${esc(info)}</p></div>${button}</div>`
  }).join('')}</div>`
  const heading = items ? t.supplies : t.all({ n: known(save, gear).length, total: Object.keys(gear).length })
  return `<div class="camp-intro">${tag(heading, 'mint')}${action('restorePool', icon('roll') + t.restore, 'tiny', save.excluded[group].length ? '' : 'disabled')}</div>
    ${note(items ? t.supplyHint : t.gearHint)}
    ${items ? section(t.supplies, supplies) : section(ui.weapon, weaponIds) + section(ui.charm, charmIds)}`
}

function deck(save) {
  const groups = [false, true].map(shadow => {
    const cards = Object.keys(oaths).filter(id => shadowOaths.includes(id) === shadow)
    return `<div class="row chapter-mark">${pic(shadow ? 'darkCard' : 'sunCard')}${title(shadow ? t.dark : t.light)}</div>` +
      `<div class="award-list deck ${shadow ? 'shadow' : ''}">${cards.map(id => {
      const active = save.oath === id
      const [name, desc] = vows[id]
      const open = ready(save, oaths[id])
      const status = open ? tag(active ? t.selected : t.use, active ? 'mint' : '') : icon('lock') + esc(requirement(save, oaths[id]))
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
  else if (tab === 'secrets') body = mysteries(save)
  else body = pool(save, tab)
  return `${heading(t.title)}
    <div class="tabs">${tabs.map(id => action('campTab', t[id], id === tab ? 'active' : '', `data-id="${id}"`)).join('')}</div>
    <div class="sheet">${body}</div>`
}

export function settings(save, config) {
  const flags = config.flags
  const open = save.records.cleared > 0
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
        const active = flags.includes(id)
        return action('mode', `<div><b>${rules[id][0]}</b><p>${rules[id][1]}</p></div>
          ${open ? tag(active ? ui.on : ui.off, active ? 'mint' : '') : icon('lock')}`,
          'award' + (active ? ' chosen' : ''), `data-id="${id}" aria-pressed="${active}" ${open ? '' : 'disabled'}`)
      }).join('')}</div>
      ${title(t.slotTitle)}<div class="tabs slots">${slots.join('')}</div><p>${t.slotHint}</p>
    </div><div class="foot">${primary('back', ui.yes)}</div>`
}

export function recipeBook(save) {
  return `${title(forge.manual)}${note(forge.hint)}
    <div class="recipes">${Object.entries(recipes).map(([id, rec]) => {
      const { parent, other, charm, kind } = rec
      const rule = kind === 'union' ? forge.unionRule({ parent: arms[parent][2], other: arms[other][0] }) :
        forge.giftRule({ parent: arms[parent][2], other: arms[other][0], charm: charms[charm][0] })
      return `<div class="recipe"><div class="row combined">${pic(evolvedIcon(parent))}<b>+</b>${pic(charm || other)}
        ${icon('next')}${pic(kind === 'union' ? id : other)}${tag(forge[kind])}${save.recipes.includes(id) ? icon('check') : ''}</div>
        <b>${esc(rule)}</b><p>${esc(forge.pairs[id][1])}</p><strong>${esc(forge.pairs[id][0])}</strong></div>`
    }).join('')}</div>`
}

export function adventure(book) {
  return `${heading(trek.title, 'back', `<div class="row chapter-mark">${pic('postage')}${tag(trek.stamps({ n: book.stamps }), 'mint')}</div>`)}
    <div class="sheet">
      ${book.active ? `<div class="resume-story">${primary('resumeStory', trek.resume)}</div>` : ''}
      ${note(trek.instructions)}
      <div class="chapters">${chapterIds.map((id, i) => {
        const { stage, hero, target, minutes, need } = chapters[id]
        const page = book.pages[id]
        const open = chapterOpen(book, id)
        const status = page ? trek.best({ time: clock(page.best), n: page.wins }) : ''
        const aim = trek.goal({ time: clock(minutes * 60), task: trek.target[target], n: need })
        return `<article class="chapter ${open ? '' : 'closed'}"><div class="postcard">${pic('stage' + stage)}${pic(hero)}
          ${page && page.wins ? icon('check') : open ? '' : icon('lock')}</div>
          <div><b>${esc(trek.head({ n: i + 1, name: trek.pages[id][0] }))}</b>
          <p>${esc(trek.pages[id][1])}</p><strong>${esc(aim)}</strong>
          <small>${esc(trek.gear({ n: routeWeapons(id).length, oath: vows[chapters[id].oath][0] }))}</small>
          ${status ? `<small>${esc(status)}</small>` : ''}
          ${!open ? `<small>${trek.locked}</small>` : book.active ? '' : action('chapter', trek.open + icon('next'), 'tiny', `data-id="${id}"`)}</div></article>`
      }).join('')}</div>
      ${title(trek.kits)}<p>${trek.kitsHelp}</p>
      <div class="award-list">${Object.entries(kits).map(([id, cost], i) => {
        const have = book.kits.includes(id)
        return `<div class="award">${pic(['heart', 'magnet', 'guard', 'potion'][i])}<div><b>${trek[id][0]}</b><p>${trek[id][1]}</p></div>
          ${action('kit', have ? trek.pack : trek.stamps({ n: cost }), 'tiny', `data-id="${id}" ${have || book.stamps < cost ? 'disabled' : ''}`)}</div>`
      }).join('')}</div>
    </div>`
}
