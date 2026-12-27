import { nightbook as notes, gearText, trail, page, ui, heroes, lands, rules, arms, charms, upgrades, foes, badges, relics, expedition as trip, camp, trek, forge, library, escapeHTML as esc } from './copy.js'
import { cats, catIds, maps, modifiers, weapons, weaponIds, evolvedIcon, talents, price, stats, baseEvolutions } from './data.js'
import { gearPacks, sourceCat, expansions, packById } from './expansions.js'
import { sourceName, sourcePicker, sourcesFor, selector, paginate } from './browse.js'
import { maxSlots, gear, knows, untrained } from './collection.js'
import { clearedBy } from './nightbook.js'
import { baseFoeTypes } from './horde.js'
import { shelf, medals, hunt } from './ledger.js'
export { saveSlots } from './ledger.js'
import { category, categories, routesFor, stageGate, choices, relicsFor, sideTrip, musicStages } from './routes.js'
export const modeUnlock = id => trail.blocked({ name: relics[id][0] })
export { modeHint } from './camp.js'
import { squadFor } from './party.js'
import { branchIds, giftIds, specialCharms, masks } from './arsenal.js'
import { requirements } from './forge.js'
import { matchText, starterInfo, recipeBook, requirement, catCondition, mapCats, openingCard } from './camp.js'
import { goals, goalIds, complete, unclaimed, unlocked, openMap, openMode, invested, canBuyTalent } from './progress.js'
import { offers, canRecruit, listedCats } from './recruitment.js'
import { $, fill, pic, money, stamp, tag, key, action, icon, round, primary, heading, bookTabs, quantity, note, clock, titleMark, tip } from './widgets.js'

export function initHome() {
  $('mark').innerHTML = titleMark()
  $('quick').innerHTML = icon('roll') + esc(trail.quick)
  const start = $('launch').querySelector('.main-cta')
  start.insertAdjacentHTML('afterbegin', icon('paw'))
  start.insertAdjacentHTML('beforeend', icon('next'))
  $('sparks').innerHTML = Array.from({ length: 34 }, (_, i) =>
    `<i style="left:${(i * 37) % 100}%;animation-delay:-${i * .81}s;animation-duration:${6 + i % 9}s;--jitter:${(i % 5 - 2) * 5}vw"></i>`).join('')
}

export function home(save) {
  $('launch').querySelector('.main-cta span').textContent = save.active ? trip.continue : page.start
  const enabled = save.settings.music || save.settings.sounds || save.settings.voice
  const lobby = /\/meow-survivors\/(index\.html)?$/.test(location.pathname)
  $('tools').innerHTML =
    action('slots', pic('playbook') + esc(notes.slot({ n: save.slot + 1 })), 'slot-switch', `title="${esc(notes.slots)}"`) +
    (lobby ? `<a class="round" href="../index.html" title="${esc(page.lobby)}" aria-label="${esc(page.lobby)}">${icon('back')}</a>` : '') +
    `<span class="spacer"></span>${action('shop', money(save.bank), 'wallet', `aria-label="${esc(page.shop)}"`)}
    ${round('mute', page.sound, enabled ? 'sound' : 'mute')}${round('settings', page.settings, 'gear')}`
  const shortcuts = [
    ['shop', 'home', page.shop], ['camp', 'cards', camp.home], ['adventure', 'mail', trek.home], ['journal', 'journal', page.journal],
    ['goals', 'trophy', page.goals]
  ]
  $('quick').hidden = !save.relics.includes('shuffle') || Boolean(save.active)
  $('shortcuts').innerHTML = shortcuts.map(([id, img, text]) => {
    const notice = id === 'goals' && unclaimed(save).length > 0 || id === 'adventure' && save.story.active
    return action(id, `${pic(img)}<b>${esc(text)}</b>`, notice ? 'notify' : '')
  }).join('')
  fill($('home'))
}

const normalize = text => text.normalize('NFKD').toLowerCase().replace(/[\s'’·\p{M}-]/gu, '')
const searchTerms = catIds.map(id => {
  const [name, breed, talent, effect, aliases] = heroes[id]
  const details = [talent, effect, starterInfo(id).name].map(normalize)
  return { id, name: normalize(name), breed: normalize(breed), aliases: normalize(aliases), details }
})
export const catsPerPage = 12
export function matchingCats(save, query, includeDetails = false, source = 'all') {
  const term = normalize(query)
  if (!term) return listedCats(save).filter(id => sourceCat(id, source))
  const exact = [], partial = [], aliases = []
  for (const cat of searchTerms) {
    if (!sourceCat(cat.id, source)) continue
    if (cat.name === term || cat.breed === term) exact.push(cat.id)
    else if (cat.breed.includes(term) || cat.name.includes(term)) partial.push(cat.id)
    else if (cat.aliases.includes(term) || includeDetails && cat.details.some(detail => detail.includes(term))) aliases.push(cat.id)
  }
  return [...exact, ...partial, ...aliases]
}

export function roster(save, hero, query, source) {
  const matches = matchingCats(save, query, false, source)
  const count = ui.rosterCount({ n: save.ownedCats.length, total: catIds.length })
  return `${heading(ui.roster, 'back', '<div class="cat-wallet">' + money(save.bank) + tag(count) + '</div>')}
    <div class="cat-tools">
      ${sourcePicker(source, true)}
      <input id="cat-search" type="search" maxlength="50" aria-label="${esc(ui.searchCat)}"
        placeholder="${esc(ui.searchCat)}" value="${esc(query)}" autocomplete="off" spellcheck="false">
      <div id="cat-pages" class="row">${catPages(matches, hero)}</div>
    </div>
    <div class="select-body" id="cat-selection">${catSelection(save, matches, hero)}</div>`
}

export function catPages(matches, hero) {
  if (!matches.length) return ''
  const pages = Math.ceil(matches.length / catsPerPage)
  const current = Math.floor(matches.indexOf(hero) / catsPerPage)
  const button = (delta, label, img) => action('catPage', icon(img), 'round',
    `data-index="${delta}" aria-label="${esc(label)}" ${pages < 2 ? 'disabled' : ''}`)
  return `${button(-1, ui.previousCats, 'back')}<b aria-live="polite">${quantity(current + 1, pages)}</b>${button(1, ui.nextCats, 'next')}`
}

function catAction(save, hero) {
  if (unlocked(save, hero)) return `<div class="cat-ready">${action('mentor', camp.training, 'ghost')}${save.relics.includes('flock') ? action('crew', trail.crewCount({ n: squadFor(save, hero).length + 1 }), 'ghost') : ''}${primary('maps', ui.next)}</div>`
  const { cost } = offers.get(hero)
  if (!canRecruit(save, hero)) return `<div class="locked-note">${icon('lock')}${esc(catCondition(hero))}</div>`
  const short = cost - save.bank
  const status = short > 0 ? `<small>${esc(ui.catShort({ n: short }))}</small>` : icon('next')
  return action('offer', esc(ui.buyCat) + money(cost) + status, 'gold cat-buy', short > 0 ? 'disabled' : '')
}

export function purchase(save, hero) {
  const [name, breed] = heroes[hero]
  const { cost } = offers.get(hero)
  const prompt = save.temporary ? ui.catSessionCost : ui.catCost
  return `<div class="confirm purchase">
    ${pic(hero)}<h3>${esc(prompt({ name, cost }))}</h3>
    <p>${esc(breed)}</p><p>${esc(ui.catBalance({ bank: save.bank, left: save.bank - cost }))}</p>
    <div class="foot">${action('back', ui.cancel, 'ghost')}${action('recruit', ui.confirmCat, 'gold')}</div>
  </div>`
}

export function catSelection(save, matches, hero) {
  if (!matches.length) return `<div class="no-cat"><p role="status">${esc(ui.noCat)}</p>${action('clearSearch', esc(ui.clearSearch), 'ghost')}</div>`
  const start = Math.floor(matches.indexOf(hero) / catsPerPage) * catsPerPage
  const [name, breed, talent, effect] = heroes[hero], c = cats[hero]
  const visible = matches.slice(start, start + catsPerPage)
  const roster = visible.map(id => {
    const owned = unlocked(save, id), ready = canRecruit(save, id)
    const mark = owned ? (save.winners.includes(id) ? pic('trophy', 'winner') : icon('check')) :
      ready ? money(offers.get(id).cost) : icon('lock')
    const status = owned ? (save.winners.includes(id) ? ui.finished : ui.ownedCat) :
      ready ? ui.countAction({ label: ui.buyCat, n: offers.get(id).cost }) : catCondition(id)
    const [name, breed] = heroes[id]
    const first = starterInfo(id)
    const info = ui.catChoice({ name, breed, status })
    const label = esc(cats[id].evolved ? camp.combined({ names: [info, first.name] }) : info)
    return action('hero', `${pic(first.image, 'cat-weapon')}${mark}${pic(id, 'cat-face')}<b>${esc(name)}</b>`,
      `cat-card ${hero === id ? 'selected' : ''} ${owned ? 'owned' : ready ? 'for-sale' : 'locked'}`,
      `data-id="${id}" aria-pressed="${hero === id}" title="${label}" aria-label="${label}" style="--hue:${cats[id].color}"`)
  }).join('')
  // Base stats before selecting a map, a modifier or an opening card.
  const s = stats({
    hero, trait: c.trait, upgrades: save.upgrades, relics: save.relics,
    training: { ...untrained(), ...save.training[hero] }, dice: { ...save.pearlsByCat[hero] },
    charms: {}, members: [], perks: [], signs: [], flags: [], meals: 0, blood: 0, hard: false
  })
  const first = starterInfo(hero)
  const pairs = first.pairs.map(id =>
    `${icon('plus')}<span ${tip(charms[id][0])}>${pic(id)}</span>`).join('')
  return `<section class="profile" style="--hue:${c.color}">
      <div class="cat-art">${icon('paw')}${pic(hero)}</div>
      <div class="bio">
        <h3>${esc(name)}${save.winners.includes(hero) ? pic('trophy', 'winner') : ''}<small>${esc(breed)}</small></h3>
        <div class="starter" title="${esc(c.evolved ? first.effect : matchText(c.weapon))}">${stamp(first.image)}
          <small>${esc(ui.first)}</small><b>${esc(first.name)}</b>${pairs}</div>
      </div>
      <p class="trait"><strong>${esc(talent)}</strong>${esc(effect)}</p>
      <div class="stats">
        ${key(ui.hp, s.hp)}${key(ui.speed, Math.round(s.speed))}${key(ui.armor, s.armor)}
        ${key(ui.power, ui.percent({ n: Math.round(s.power * 100) }))}${key(ui.draw, Math.round(s.magnet))}${key(ui.growth, ui.percent({ n: Math.round(s.xp * 100) }))}
      </div>
      ${catAction(save, hero)}
    </section>
    <div class="cat-list">${roster}${visible.length <= 3 ? starterRecipe(first) : ''}</div>`
}

function starterRecipe({ image: id, name, effect, result, upgraded, pairs }) {
  const parts = pairs.map(key => icon('plus') + pic(key)).join('')
  return `<div class="recipe starter-recipe">
    <div class="row">${pic(id)}${parts}${result ? icon('next') + pic(evolvedIcon(id)) : ''}</div>
    <b>${esc(result ? matchText(id) : name)}</b>
    ${result ? `<strong>${esc(result)}</strong>` : ''}
    <p>${esc(result ? upgraded : effect)}</p>
  </div>`
}

export function stagePages(save) {
  const visible = routesFor(save)
  const pages = []
  function append(source, section, stages) {
    const count = Math.ceil(stages.length / 5)
    for (let i = 0; i < count; i++) {
      const indices = stages.slice(i * 5, i * 5 + 5)
      const title = section ? trail.category[section] : ''
      const label = library.mapPage({ name: sourceName(source), title, page: i + 1, count })
      pages.push({ source, section, title, label, indices, number: i + 1, count, total: stages.length })
    }
  }
  for (const key of categories) append('base', key, visible.filter(i => category(maps[i]) === key))
  for (const pack of expansions) append(pack.id, '', visible.filter(i => maps[i].pack === pack.id))
  return pages
}

export const stageOrder = save => stagePages(save).flatMap(p => p.indices)

export function flipStage(save, stage, step) {
  const pages = stagePages(save)
  const index = pages.findIndex(p => p.indices.includes(stage))
  return pages[(index + step + pages.length) % pages.length].indices[0]
}

// The theatre awards a choice of relics instead of placing them on the ground.
function relicLine(save, stage, focusable = false) {
  const ids = relicsFor(maps[stage])
  if (!ids.length) return ''
  return `<span class="relic-line">${ids.map(id =>
    `<span ${tip(relics[id][0], focusable)} class="stamp ${save.relics.includes(id) ? 'evo' : 'missing'}">${pic(id)}</span>`).join('')}</span>`
}

function destination(save, stage, info) {
  const m = maps[stage]
  if (info) {
    const text = library.packs[m.pack]
    return [info.icon, text.name, text.targets[info.goal](info)]
  }
  if (m.bonus) return [m.bonus === 'market' ? 'stall' : 'openChest', trip.bonus, lands[stage][1]]
  if (!m.goal) return ['foe' + m.boss, ui.boss, foes[m.boss][0]]
  if (m.hidden) return ['thread', trail.goal, relics.thread[0]]
  if (m.special === 'finale' && choices.some(id => !save.relics.includes(id))) return ['gift', trail.goal, trail.startFinale]
  const [id, progress] = m.goal
  const images = {
    beacons: 'beacon', wardens: 'iceTower', roundBosses: 'foe' + m.boss, roundLamps: 'lantern', roundKills: 'foe0',
    tokens: m.challenge === 'kiln' ? 'fire' : m.challenge === 'wheels' ? 'pinwheel' : 'spark'
  }
  return [images[id], trail.goal, camp.progress({ goal: trek.target[id], progress })]
}

export function mapPicker(save, config) {
  const { stage, flags, hero } = config
  const m = maps[stage]
  const unlocked = openMap(save, stage)
  const pages = stagePages(save)
  const active = pages.find(p => p.indices.includes(stage))
  const tabs = active.section && pages.filter(p => p.source === active.source && p.number === 1).map(p =>
    action('stage', esc(p.title), p.section === active.section ? 'active' : '',
      `data-index="${p.indices[0]}" aria-pressed="${p.section === active.section}" title="${esc(trail.group({ label: p.title, n: p.total }))}"`)).join('')
  const arrow = step => action('mapPage', icon(step < 0 ? 'back' : 'next'), 'tiny',
    `data-index="${step}" aria-label="${esc(step < 0 ? library.back : library.forward)}"`)
  const pageSelect = selector('mapPage', active.indices[0], pages.map(p => [p.indices[0], p.label]), library.choosePage)
  const pageButtons = active.count > 1 ? `<div class="page-step map-pages">${arrow(-1)}
    <b aria-live="polite">${esc(library.pageNumber({ title: active.title, page: active.number, count: active.count }))}</b>${arrow(1)}</div>` : ''
  const tiles = active.indices.map(i => {
    const playable = openMap(save, i)
    const badge = !playable ? icon('lock') : clearedBy(save, hero, i) ? icon('check') :
      save.stages[i].wins ? '<span class="other-clear">' + icon('check') + '</span>' : ''
    const status = clearedBy(save, hero, i) ? notes.cleared({ name: heroes[hero][0] }) :
      save.stages[i].wins ? ui.finished : playable ? ui.open : ui.locked
    return action('stage', `${pic(maps[i].art, 'thumbnail')}<b>${esc(lands[i][0])}</b>
      <time>${esc(ui.minutes({ n: maps[i].minutes }))}</time>${badge}${relicLine(save, i)}`,
      `map-card ${stage === i ? 'selected' : ''} ${playable ? '' : 'locked'}${maps[i].pack ? ' pack-card' : ''}`,
      `data-index="${i}" aria-pressed="${i === stage}" title="${esc(status)}"`)
  }).join('')
  const buttons = modifiers.map(id => {
    const open = openMode(save, id, stage)
    const on = flags.includes(id)
    const mark = !open ? icon('lock') : on ? icon('check') : ''
    return action('mode', `<span class="check-box">${mark}</span><b>${esc(rules[id][0])}</b><small>${esc(rules[id][1])}</small>`,
      on ? 'active' : open ? '' : 'locked', `data-id="${id}" aria-pressed="${on}"`)
  }).join('')
  const locked = unlocked ? '' : m.gate ? requirement(save, stageGate(save, stage)) :
    trail.levelGate({ name: lands[m.previous][0], level: m.level, best: save.stages[m.previous].level })
  const pack = packById.get(m.pack)
  const info = pack && pack.destination(save.expansions[pack.id], m)
  const [targetIcon, targetLabel, target] = destination(save, stage, info)
  const sealedItem = unlocked && info && info.required && info.required.find(id => save.excluded.gear.includes(id))
  const unarmed = save.options.pacifist && save.relics.includes('mutePaw')
  const card = openingCard(save)
  const n = unarmed ? 0 : card.solitary ? 1 : save.limitSlots || maxSlots(save.relics)
  const setup = camp.setup({ n, name: card.name })
  const team = squadFor(save, hero)
  return `${heading(ui.selectMap, 'back', sourcePicker(active.source, false, 'map-source', pages.map(p => p.source)) +
    action('switch', pic(hero) + esc(heroes[hero][0]) + icon('next'), 'mini-cat', `title="${esc(ui.switch)}"`))}
    <div class="select-body map-grid">
      <section class="route-book">
        <div class="page-step compact-pages">${arrow(-1)}${pageSelect}${arrow(1)}</div>
        ${tabs ? `<div class="tabs routes">${tabs}</div>` : ''}
        <div class="map-list">${tiles}</div>
        ${pageButtons}
      </section>
      <section class="map-info">
        <div class="map-main">
          ${pic(info ? info.art : m.art, 'scenic')}
          <h3>${esc(lands[stage][0])}<time>${esc(ui.minutes({ n: m.minutes }))}</time></h3>
          <div class="row guardian">${pic(targetIcon)}<small>${esc(targetLabel)}</small><b>${esc(target)}</b></div>
          ${relicLine(save, stage, true)}${hunt(save, stage)}
          ${sealedItem ? action('showExcluded', icon('lock') + esc(library.restore({ name: (arms[sealedItem] || charms[sealedItem])[0] })),
            'hunt-mark excluded-link', `data-id="${sealedItem}"`) : ''}
        </div>
        ${mapCats(save, stage)}
        <div class="mode">${buttons}</div>
        <div class="setup-row">
          ${action('prepare', icon('gear') + esc(camp.prepare) + `<small>${esc(setup)}</small>`, 'prepare')}
          ${save.relics.includes('flock') ? action('crew', esc(trail.crewCount({ n: team.length + 1 })), 'tiny') : ''}
        </div>
        ${unlocked ? primary('begin', ui.begin) : `<div class="locked-note">${icon('lock')}${esc(locked)}</div>`}
      </section>
    </div>`
}

export function shop(save, selected) {
  const spent = invested(save)
  const reset = action('refund', icon('roll') + esc(ui.refund) + (spent ? money(spent) : ''), 'ghost', spent ? '' : 'disabled')
  const tiles = Object.entries(talents).map(([id, t]) => {
    const n = save.upgrades[id]
    const dots = Array.from({ length: t.cap }, (_, i) => `<i class="${i < n ? 'lit' : ''}"></i>`).join('')
    const cost = !canBuyTalent(save, id) ? icon('lock') : n >= t.cap ? esc(ui.capped) : money(price(id, n))
    return action('talent', `<b>${esc(upgrades[id][0])}</b>${pic(t.icon)}<span class="pips">${dots}</span>${cost}`,
      'talent', `data-id="${id}" aria-pressed="${selected === id}"`)
  }).join('')
  return `${heading(page.shop, 'back', money(save.bank) + reset)}
    <div class="sheet"><div class="talents">${tiles}</div></div>
    <div class="talent-detail" aria-live="polite">${talentDetail(save, selected)}</div>`
}

export function talentDetail(save, id) {
  const t = talents[id], n = save.upgrades[id], max = n >= t.cap
  const cost = price(id, n), locked = !canBuyTalent(save, id)
  const buy = max ? esc(ui.capped) : esc(trip.buy) + money(cost)
  return `${stamp(t.icon)}
    <div><b>${esc(upgrades[id][0])} ${quantity(n, t.cap)}</b><p>${esc(upgrades[id][1])}</p>
      ${locked ? `<small class="gate-tip">${esc(modeUnlock(t.relic))}</small>` : ''}</div>
    ${action('buy', locked ? icon('lock') + esc(trip.buy) : buy, 'gold', `data-id="${id}" ${max || locked ? 'disabled' : ''}`)}`
}

export function achievements(save) {
  const n = goalIds.filter(id => complete(save, id)).length
  const ids = unclaimed(save)
  const list = [...ids, ...goalIds.filter(id => !complete(save, id)), ...save.claimed]
  return `${heading(page.goals, 'back', tag(quantity(n, goalIds.length)))}
    <div class="sheet">
      <div class="award-list">${list.map(id => {
        const goal = goals[id], done = complete(save, id)
        const count = Math.min(save.records[goal.stat], goal.need)
        return `<div class="award">
          ${pic(goal.icon)}<div><b>${badges[id][0]}</b>
            <p>${badges[id][1]}</p>
          </div>
          <div>${money(goal.fish)}${tag(done ? (ids.includes(id) ? ui.complete : ui.claimed) : quantity(count, goal.need), done ? 'mint' : '')}</div>
        </div>`
      }).join('')}</div>
    </div>
    <div class="foot">${action('collect', ids.length ? ui.collect + money(ids.reduce((v, id) => v + goals[id].fish, 0)) : ui.noReward, 'gold', ids.length ? '' : 'disabled')}</div>`
}

const journalSources = {
  arms: sourcesFor('gear'), cats: sourcesFor('heroIds'), relics: sourcesFor('relicIds'),
  foes: sourcesFor('foeTypes'), records: sourcesFor('mapIds')
}

export function journalSource(tab, source) {
  if (tab === 'cats' && (source === 'base' || !journalSources.cats.includes(source))) return 'all'
  if (journalSources[tab] && !journalSources[tab].includes(source)) return 'base'
  return source === 'all' ? 'base' : source
}

function collectionPage(tab, browse, items, earned, objective = items) {
  const { page, buttons } = paginate(items, browse.page)
  const count = tag(quantity(objective.filter(earned).length, objective.length), 'mint')
  const tools = `<div class="list-tools">${sourcePicker(browse.source, false, '', journalSources[tab])}${count}${buttons}</div>`
  return { page, tools }
}

export function manual(save, g, browse) {
  const equipped = id => g && g.arms.some(arm => arm.id === id)
  const ids = [...weaponIds, ...branchIds, ...giftIds]
  if (g) ids.sort((a, b) => Number(equipped(b)) - Number(equipped(a)))
  const list = choices => `<div class="recipes">${choices.map(id => {
    const parts = requirements(id)
    const evo = arms[id].length > 2
    const locks = [id, ...parts].filter(key => gear[key] && !knows(save, key) &&
      !(g && (g.loot.arms.includes(key) || g.loot.charms.includes(key))))
    return `<div class="recipe ${equipped(id) ? 'carried' : ''}">
      <div class="row">${pic(id)}${parts.map(key => `<b>+</b>${pic(key)}${g && g.charms[key] ? icon('check') : ''}`).join('')}
        ${evo ? icon('next') + pic(evolvedIcon(id)) : ''}
        ${weapons[id].chain ? icon('next') + pic(evolvedIcon('scroll')) : ''}
        ${save.evolutions.includes(id) ? icon('check') : ''}</div>
      <b>${esc(evo ? matchText(id) : arms[id][0])}</b>
      ${locks.map(key => `<small class="gear-lock">${icon('lock')}${esc((arms[key] || charms[key])[0])} · ${esc(requirement(save, gear[key]))}</small>`).join('')}
      <p>${arms[id][1]}</p>
      ${branchIds.includes(id) ? `<strong>${gearText.tide}</strong><p>${esc(gearText.shoal[id])}</p>` : ''}
      ${evo ? `<strong>${arms[id][2]}</strong><p>${arms[id][3]}</p>` : ''}
      ${weapons[id].chain ? `<strong>${arms.scroll[2]}</strong><p>${arms.scroll[3]}</p>` : ''}
    </div>`
  }).join('')}</div>`
  let recipes
  if (g) recipes = list(ids)
  else {
    const visible = ids.filter(id => (gearPacks.get(id) || 'base') === browse.source)
    const targets = browse.source === 'base' ? baseEvolutions : visible.filter(id => arms[id].length > 2)
    const { tools, page } = collectionPage('arms', browse, visible, id => save.evolutions.includes(id), targets)
    recipes = tools + list(page)
  }
  const combinations = recipeBook(save, g ? 'all' : browse.source)
  if (!g) {
    const jump = combinations ? action('recipes', forge.manual, 'tiny') : ''
    recipes = `<div class="camp-intro">${action('camp', camp.title + icon('next'), 'tiny')}${jump}</div>` + recipes
  }
  recipes += combinations
  if (!g && browse.source !== 'base') return recipes
  return `${recipes}
  <div class="award">${pic('tideCrown')}<div><b>${gearText.crown[0]}</b>
    <p>${gearText.evolution}</p><p>${gearText.extra}</p></div></div>
  <h3 class="section-heading">${trail.shelf}</h3><div class="award-list">${[...specialCharms, ...masks].map(id =>
    `<div class="award">${pic(id)}<div><b>${charms[id][0]}</b><p>${charms[id][1]}</p></div></div>`).join('')}
  ${Object.entries(gearText.ward).map(([id, [name, desc]]) =>
    `<div class="award">${pic(id)}<div><b>${esc(name)}</b><p>${esc(desc)}</p></div></div>`).join('')}</div>`
}

function book(save, tab, browse) {
  if (tab === 'notes' || tab === 'omens') return shelf(save, tab, browse.page)
  if ((tab === 'arms' || tab === 'foes') && !save.relics.includes('guide')) return note(trail.emptyGuide)
  const extra = packById.get(browse.source)
  if (tab === 'relics') {
    const sources = maps.flatMap((map, i) => (map.pack || 'base') === browse.source ?
      relicsFor(map).map(id => [id, lands[i][0]]) : [])
    if (!extra) sources.push([sideTrip.relic, trail.cove], ['printBlock', notes.firstDuel])
    const { page, tools } = collectionPage(tab, browse, sources, ([id]) => save.relics.includes(id))
    return tools + `<div class="award-list">${page.map(([id, source]) =>
      `<div class="award">${pic(id)}<div><b>${relics[id][0]}</b><p>${relics[id][1]}</p>
      <small>${esc(source)}</small></div>${save.relics.includes(id) ? icon('check') : icon('lock')}</div>`).join('')}</div>`
  }
  if (tab === 'arms') return manual(save, null, browse)
  if (tab === 'foes') {
    const ids = extra ? extra.foeTypes : baseFoeTypes
    const seen = id => save.bestiary.includes(id)
    const { page, tools } = collectionPage(tab, browse, ids, seen)
    return tools + `<div class="award-list foes">${page.map(i =>
        `<div class="award">${pic('foe' + i)}<div><b>${esc(foes[i][0])}</b><p>${esc(foes[i][1])}</p></div>
          ${seen(i) ? icon('check') : ''}</div>`).join('')}</div>`
  }
  const indices = maps.map((_, i) => i).filter(i => (maps[i].pack || 'base') === browse.source)
  const { page, tools } = collectionPage(tab, browse, indices, i => save.stages[i].wins > 0)
  const history = `<div class="award-list history">${page.map(i => {
        const stage = save.stages[i]
        return `<div class="award">${pic(maps[i].art)}<div><b>${lands[i][0]}</b><p>${ui.stageWins({ n: stage.wins })}</p>
          <p>${ui.bestMap({ time: clock(stage.best), kills: stage.kills })}</p></div></div>`
      }).join('')}</div>`
  if (!extra) return `${tools}<div class="stats">${Object.entries(ui.records).map(([id, name]) =>
    key(name, id === 'best' ? clock(save.records[id]) : save.records[id])).join('')}</div>${history}`
  const { medal, progress } = extra.details(save.expansions[extra.id])
  const text = library.packs[extra.id]
  const status = progress ? tag(text.progress(progress), 'mint') : ''
  if (!medal) return tools + history + status
  return `${tools}${history}
    <div class="award pack-medal">${pic(medal.icon)}<div><b>${esc(text.medal.name)}</b><p>${esc(text.medal.hint)}</p></div>
      ${status}${medal.done ? icon('check') : icon('lock')}</div>`
}

export function album(save, matches, index) {
  if (!matches.length) return `<p class="explain" role="status">${esc(ui.noCat)}</p>`
  const { page, buttons } = paginate(matches, index, catsPerPage)
  return `${buttons}<div class="award-list">${page.map(id => {
    const [name, breed, trait, text] = heroes[id]
    const { color } = cats[id]
    const first = starterInfo(id)
    const owned = unlocked(save, id), ready = canRecruit(save, id)
    const status = owned ? tag(save.winners.includes(id) ? ui.finished : ui.ownedCat, 'mint') :
      ready ? money(offers.get(id).cost) : `<small>${esc(catCondition(id))}</small>`
    const select = save.active || !(owned || ready) ? '' : action('albumSelect',
      (owned ? ui.pickCat : ui.viewCat) + icon('next'), 'album-select',
      `data-id="${id}" aria-label="${esc(owned ? ui.albumSelect({ name }) : ui.albumOffer({ name }))}"`)
    return `<article class="album-card" style="--hue:${color}">
        <div class="row">${pic(id, 'album-face', true)}
          <div><b>${esc(name)}</b><small>${esc(breed)}</small></div>${select}
        </div>
        <p class="trait"><strong>${esc(trait)}</strong>${esc(text)}</p>
        <div class="row album-arm">${pic(first.image)}${esc(first.name)}${status}</div>
        ${owned ? medals(save, id) : ''}
      </article>`
  }).join('')}</div>`
}

export function journal(save, tab, query, browse) {
  const tabs = bookTabs(['arms', 'cats', 'relics', 'foes', 'notes', 'omens', 'records'],
    [ui.recipe, ui.cat, trip.relic, ui.bestiary, notes.stamps, notes.omens, ui.history], tab)
  if (tab === 'cats') {
    const matches = matchingCats(save, query, true, browse.source)
    return `${heading(page.journal, 'back', sourcePicker(browse.source, true))}${tabs}
      <div class="cat-tools">
        <input type="search" id="album-search" maxlength="50" aria-label="${esc(ui.searchAlbum)}"
          value="${esc(query)}" placeholder="${esc(ui.searchAlbum)}" autocomplete="off" spellcheck="false">
        <b id="album-count" aria-live="polite">${ui.matchCount({ n: matches.length })}</b>
      </div>
      <div class="sheet" id="album">${album(save, matches, browse.page)}</div>`
  }
  return `${heading(page.journal)}
    ${tabs}
    <div class="sheet">${book(save, tab, browse)}</div>`
}

export function settings(save) {
  return `${heading(page.settings)}<div class="sheet">
    <label class="option">${ui.musicStage}<select id="musicStage">${[trail.musicAuto, ...musicStages.map(i => lands[i][0])].map((title, n) =>
      `<option value="${n - 1}" ${n - 1 === save.settings.musicStage ? 'selected' : ''}>${esc(title)}</option>`).join('')}</select></label>
    ${Object.entries(save.settings).filter(([id]) => id !== 'musicStage').map(([id, enabled]) => {
      const locked = id === 'voice' && !save.relics.includes('shout')
      return action('toggle', `${ui[id]}<span class="switch">${locked ? icon('lock') : enabled ? ui.on : ui.off}</span>`,
        'option', `data-id="${id}" role="switch" aria-checked="${enabled}"`) +
        (locked ? `<p class="gate-tip">${esc(notes.voiceGate)}</p>` : '')
    }).join('')}
    ${note(save.temporary ? ui.noSave : ui.local)}
    <div class="foot">${action('help', icon('help') + page.help, 'ghost')}</div></div>`
}

export function help() {
  return `${heading(page.help)}<div class="sheet help">${ui.helpSections.map(([id, title, desc]) =>
    `<div class="row">${stamp(id)}<div><b>${title}</b><p>${desc}</p></div></div>`).join('')}</div>`
}

export function confirmAction(text, id) {
  return `<div class="confirm">${pic('tabby')}<h3>${esc(text)}</h3>
    <div class="foot">${action('back', ui.cancel, 'ghost')}${action(id, ui.yes, 'gold')}</div></div>`
}
