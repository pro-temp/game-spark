import { page, ui, heroes, lands, rules, arms, charms, upgrades, foes, badges, relics, expedition as trip, camp, vows, trek, forge, escapeHTML as esc } from './copy.js'
import { cats, catIds, maps, modifiers, weapons, weaponIds, evolvedIcon, talents, price, duration } from './data.js'
import { maxSlots, gear, ready } from './collection.js'
import { recipeBook, requirement } from './camp.js'
import { goals, goalIds, complete, unclaimed, unlocked, openMap, openMode, invested } from './progress.js'
import { offers, canRecruit, listedCats, mapProgress } from './recruitment.js'
import { $, fill, pic, money, stamp, tag, key, action, icon, round, primary, heading, bookTabs, quantity, clock, titleMark } from './widgets.js'

export function initHome() {
  $('mark').innerHTML = titleMark()
  const start = $('launch').querySelector('button')
  start.insertAdjacentHTML('afterbegin', icon('paw'))
  start.insertAdjacentHTML('beforeend', icon('next'))
  $('sparks').innerHTML = Array.from({ length: 34 }, (_, i) =>
    `<i style="left:${(i * 37) % 100}%;animation-delay:-${i * .81}s;animation-duration:${6 + i % 9}s;--jitter:${(i % 5 - 2) * 5}vw"></i>`).join('')
}

export function home(save) {
  $('launch').querySelector('.main-cta span').textContent = save.active ? trip.continue : page.start
  const enabled = save.settings.music || save.settings.sounds
  const lobby = /\/meow-survivors\/(index\.html)?$/.test(location.pathname)
  $('tools').innerHTML =
    (lobby ? `<a class="round" href="../index.html" title="${esc(page.lobby)}" aria-label="${esc(page.lobby)}">${icon('back')}</a>` : '') +
    `<span class="spacer"></span>${action('shop', money(save.bank), 'wallet', `aria-label="${esc(page.shop)}"`)}
    ${round('mute', page.sound, enabled ? 'sound' : 'mute')}${round('settings', page.settings, 'gear')}`
  const shortcuts = [
    ['shop', 'home', page.shop], ['camp', 'cards', camp.home], ['adventure', 'mail', trek.home], ['journal', 'journal', page.journal],
    ['goals', 'trophy', page.goals], ['help', '', page.help]
  ]
  $('shortcuts').innerHTML = shortcuts.map(([id, img, text]) => {
    const notice = id === 'goals' && unclaimed(save).length > 0 || id === 'adventure' && save.story.active
    const art = img ? pic(img) : icon('help')
    return action(id, `<span class="shortcut-icon">${art}</span><b>${esc(text)}</b>`, notice ? 'notify' : '')
  }).join('')
  fill($('home'))
}

const normalize = text => text.normalize('NFKD').toLowerCase().replace(/[\s'’·\p{M}-]/gu, '')
const searchTerms = catIds.map(id => {
  const [name, breed, talent, effect, aliases] = heroes[id]
  const details = [talent, effect, arms[cats[id].weapon][0]].map(normalize)
  return { id, name: normalize(name), breed: normalize(breed), aliases: normalize(aliases), details }
})
export const catsPerPage = 9
export function matchingCats(save, query, includeDetails = false) {
  const term = normalize(query)
  if (!term) return listedCats(save)
  const exact = [], partial = [], aliases = []
  for (const cat of searchTerms) {
    if (cat.name === term || cat.breed === term) exact.push(cat.id)
    else if (cat.breed.includes(term) || cat.name.includes(term)) partial.push(cat.id)
    else if (cat.aliases.includes(term) || includeDetails && cat.details.some(detail => detail.includes(term))) aliases.push(cat.id)
  }
  return [...exact, ...partial, ...aliases]
}

export function roster(save, hero, query) {
  const matches = matchingCats(save, query)
  const count = ui.rosterCount({ n: save.ownedCats.length, total: catIds.length })
  return `${heading(ui.roster, 'back', '<div class="cat-wallet">' + money(save.bank) + tag(count) + '</div>')}
    <div class="cat-tools">
      <input id="cat-search" type="search" maxlength="50" aria-label="${esc(ui.searchCat)}"
        placeholder="${esc(ui.searchCat)}" value="${esc(query)}" autocomplete="off" spellcheck="false">
      <div id="cat-pages" class="row">${catPages(matches, hero)}</div>
    </div>
    <div class="select-body" id="cat-selection">${catSelection(save, matches, hero)}</div>`
}

export function catPages(matches, hero) {
  const pages = Math.ceil(matches.length / catsPerPage)
  const current = Math.floor(matches.indexOf(hero) / catsPerPage)
  const button = (delta, label, img) => action('catPage', icon(img), 'round',
    `data-index="${delta}" aria-label="${esc(label)}" ${pages < 2 ? 'disabled' : ''}`)
  return `${button(-1, ui.previousCats, 'back')}<b aria-live="polite">${quantity(current + 1, pages)}</b>${button(1, ui.nextCats, 'next')}`
}

function catCondition(hero) {
  const { stage, at } = offers.get(hero)
  const map = lands[stage][0]
  if (!at) return ui.catMap({ map })
  if (at === 'clear') return ui.catClear({ map })
  return ui.catTime({ map, minutes: at })
}

function catAction(save, hero) {
  if (unlocked(save, hero)) return `<div class="cat-ready">${action('mentor', camp.training, 'ghost')}${primary('maps', ui.next)}</div>`
  const { stage, at, cost } = offers.get(hero)
  if (!canRecruit(save, hero)) {
    const note = typeof at === 'number' && at > 0 && openMap(save, stage)
      ? ui.catTimeProgress({ best: clock(save.stages[stage].best), cost }) : ui.catPrice({ cost })
    return `<div class="locked-note">${icon('lock')}<span>${esc(catCondition(hero))}<small>${esc(note)}</small></span></div>`
  }
  const short = cost - save.bank
  const status = short > 0 ? `<small>${esc(ui.catShort({ n: short }))}</small>` : icon('next')
  return action('offer', esc(ui.buyCat) + money(cost) + status, 'gold cat-buy',
    `aria-label="${esc(ui.catPrice({ cost }))}" ${short > 0 ? 'disabled' : ''}`)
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
  const h = heroes[hero], c = cats[hero]
  const visible = matches.slice(start, start + catsPerPage)
  const roster = visible.map(id => {
    const owned = unlocked(save, id), ready = canRecruit(save, id)
    const mark = owned ? (save.winners.includes(id) ? pic('trophy', 'winner') : icon('check')) :
      ready ? money(offers.get(id).cost) : icon('lock')
    const status = owned ? ui.ownedCat : ready ? ui.catPrice(offers.get(id)) : catCondition(id)
    const [name, breed] = heroes[id]
    const label = esc(ui.catChoice({ name, breed, status }))
    return action('hero', `${pic(id)}<b>${esc(breed)}</b>${mark}`,
      `cat-card ${hero === id ? 'selected' : ''} ${owned ? 'owned' : ready ? 'for-sale' : 'locked'}`,
      `data-id="${id}" aria-pressed="${hero === id}" title="${label}" aria-label="${label}" style="--hue:${cats[id].color}"`)
  }).join('')
  return `
      <section class="profile" style="--hue:${c.color}">
        <div class="cat-art">${icon('paw')}${pic(hero)}</div>
        <div class="bio">
          <h3>${esc(h[0])}<small>${esc(h[1])}</small></h3>
          <div class="row numbers">${key(ui.hp, c.hp)}${key(ui.speed, c.speed)}
            <div class="starter">${pic(c.weapon)}<span>${ui.first}<b>${arms[c.weapon][0]}</b></span></div>
          </div>
          <p class="trait"><strong>${esc(h[2])}</strong>${esc(h[3])}</p>
        </div>
      </section>
      <div class="picks${visible.length <= 3 ? ' short-list' : ''}">
        <div class="cat-list" style="--columns:${visible.length}">${roster}</div>
        ${visible.length <= 3 ? starterRecipe(c.weapon) : ''}
        ${catAction(save, hero)}
      </div>`
}

function starterRecipe(id) {
  const pair = weapons[id].charm
  const [name, text, result] = arms[id]
  return `<div class="recipe starter-recipe">
    <div class="row">${pic(id)}<b>+</b>${pic(pair)}${icon('next')}${pic(evolvedIcon(id))}</div>
    <p>${esc(text)}</p>
    <small>${esc(ui.recipePair({ name, item: charms[pair][0] }))}</small>
    <strong>${esc(ui.target({ name: result }))}</strong>
  </div>`
}

function mapCats(save, stage) {
  if (maps[stage].challenge) return ''
  const { count, total, next } = mapProgress(save, stage)
  if (!count) return `<small class="map-cats">${esc(ui.mapOnOpen({ n: next.ids.length }))}</small>`
  const items = [ui.mapRecruits({ count, total })]
  if (next) {
    const n = next.ids.filter(id => !unlocked(save, id) && !canRecruit(save, id)).length
    items.push(next.at === 'clear' ? ui.mapOnClear({ n }) : ui.mapAtTime({ minutes: next.at, n }))
  }
  return `<small class="map-cats">${items.map(text => `<span>${esc(text)}</span>`).join('')}</small>`
}

export function mapPicker(save, config) {
  const { stage, flags, hero } = config
  const m = maps[stage]
  const unlocked = openMap(save, stage)
  const tiles = maps.map((item, i) => {
    const playable = openMap(save, i)
    const badge = !playable ? icon('lock') : save.stages[i].wins ? icon('check') : ''
    return action('stage', `${pic('stage' + i)}${item.bonus ? tag(trip.bonus) : item.challenge ? tag(camp.challenge) : ''}<b>${lands[i][0]}</b>${badge}`,
      `map-card ${stage === i ? 'selected' : ''} ${playable ? '' : 'locked'}`,
      `data-index="${i}" aria-pressed="${i === stage}"`)
  }).join('')
  const buttons = modifiers.map(id =>
    action('mode', (openMode(save, id) ? '' : icon('lock')) + rules[id][0],
      flags.includes(id) ? 'active' : '', `data-id="${id}" aria-pressed="${flags.includes(id)}" title="${esc(rules[id][1])}"`)).join('')
  const locked = m.challenge ? camp.condition[m.challenge] : m.bonus ? (stage === 4 ? trip.unlockMarket : trip.unlockVault) :
    stage ? ui.after({ map: lands[stage - 1][0] }) : ''
  const info = tag(m.challenge ? camp.challenge : m.bonus ? trip.bonus : ui.mapNumber({ n: stage + 1 }), 'tint')
  const title = m.challenge ? camp.challenge : m.bonus ? trip.bonus : ui.boss
  const target = m.challenge ? trek.target[stage === 6 ? 'beacons' : 'wardens'] : m.bonus ? lands[stage][0] : foes[m.boss][0]
  const n = save.oath === 'solitary' ? 1 : save.limitSlots || maxSlots(save.relics)
  const setup = camp.setup({ n, name: save.oath ? vows[save.oath][0] : camp.empty })
  const rule = flags.length > 1 ? camp.combined({ names: flags.map(id => rules[id][0]) }) :
    flags.length ? rules[flags[0]][1] : m.bonus ? trip[m.bonus] : m.challenge ? camp.task[m.challenge] : rules.night[1]
  return `${heading(ui.selectMap, 'back', action('switch', pic(hero) + heroes[hero][0] + icon('next'), 'mini-cat'))}
    <div class="select-body map-grid">
      <div class="map-list">${tiles}</div>
      <section class="map-info" style="--hue:${m.color}">
        <div class="map-main">
          <div class="row">${info}${tag(ui.difficulty[stage])}</div>
          <h3>${lands[stage][0]}</h3>
          <p>${lands[stage][1]}</p>
          <div class="row guardian">${pic(m.bonus ? stage === 4 ? 'stall' : 'openChest' : 'foe' + m.boss)}<div><small>${title}</small><b>${target}</b></div>
            <span class="spacer"></span>${tag(ui.minutes({ n: duration(config) / 60 }))}</div>
          ${!m.relics.length ? '' : `<div class="relic-line">${trip.relic}${m.relics.map(id => stamp(id, '', save.relics.includes(id) ? 'evo' : '')).join('')}</div>`}
        </div>
        <div class="tabs mode">${buttons}</div>
        <p class="rule">${esc(rule)}</p>
        ${mapCats(save, stage)}
        ${action('prepare', icon('gear') + camp.prepare + `<small>${esc(setup)}</small>` + icon('next'), 'prepare')}
        ${unlocked ? primary('begin', ui.begin) : `<div class="locked-note">${icon('lock')}${locked}</div>`}
      </section>
    </div>`
}

export function shop(save) {
  return `${heading(page.shop, 'back', money(save.bank))}
    <div class="sheet">
      <p class="explain">${ui.shopIntro}</p>
      <div class="talents">${Object.entries(talents).map(([id, t]) => {
        const n = save.upgrades[id], cost = price(id, n), max = n >= t.cap
        const dots = Array.from({ length: t.cap }, (_, i) => `<i class="${i < n ? 'lit' : ''}"></i>`).join('')
        return `<div class="talent">
          ${pic(t.icon)}
          <div><b>${upgrades[id][0]}</b><p>${upgrades[id][1]}</p><div class="pips">${dots}</div></div>
          ${action('buy', max ? ui.capped : money(cost), max || cost > save.bank ? 'price dim' : 'price',
            `data-id="${id}" aria-label="${esc(upgrades[id][0])}" ${max ? 'disabled' : ''}`)}
        </div>`
      }).join('')}</div>
      <div class="foot">${action('refund', icon('roll') + ui.refund, 'ghost', invested(save) ? '' : 'disabled')}</div>
    </div>`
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

function book(save, tab) {
  if (tab === 'relics') return `<p class="explain">${trip.relicHelp}</p>
    <div class="award-list">${maps.flatMap((map, i) => map.relics.map(id =>
      `<div class="award">${pic(id)}<div><b>${relics[id][0]}</b><p>${relics[id][1]}</p>
      <small>${lands[i][0]}</small></div>${save.relics.includes(id) ? icon('check') : icon('lock')}</div>`)).join('')}</div>`
  if (tab === 'arms') return `<div class="camp-intro">${action('camp', camp.title + icon('next'), 'tiny')}${action('recipes', forge.manual, 'tiny')}</div><p class="explain">${ui.hint}</p>
    <div class="recipes">${weaponIds.map(id => {
      const w = weapons[id], c = w.charm
      return `<div class="recipe">
        <div class="row">${pic(id)}<b>+</b>${pic(c)}${icon('next')}${pic(evolvedIcon(id))}
          ${save.evolutions.includes(id) ? tag(ui.discovered, 'mint') : ''}</div>
        <b>${ui.recipePair({ name: arms[id][0], item: charms[c][0] })}</b>
        ${[id, c].filter(item => !ready(save, gear[item])).map(item =>
          `<small class="gear-lock">${icon('lock')}${esc((arms[item] || charms[item])[0])} · ${esc(requirement(save, gear[item]))}</small>`).join('')}
        <p>${arms[id][1]}${charms[c][1]}</p>
        <strong>${arms[id][2]}</strong><p>${arms[id][3]}</p>
      </div>`
    }).join('')}</div>${recipeBook(save)}`
  if (tab === 'foes') return `<div class="award-list foes">${foes.map(([name, text], i) =>
    `<div class="award">${pic('foe' + i)}<div><b>${name}</b><p>${text}</p></div>
      ${save.bestiary.includes(i) ? icon('check') : ''}</div>`).join('')}</div>`
  return `<div class="stats">${Object.entries(ui.records).map(([id, name]) =>
    key(name, id === 'best' ? clock(save.records[id]) : save.records[id])).join('')}</div>
    <div class="award-list history">${save.stages.map((stage, i) =>
      `<div class="award">${pic('stage' + i)}<div><b>${lands[i][0]}</b><p>${ui.stageWins({ n: stage.wins })}</p>
        <p>${ui.bestMap({ time: clock(stage.best), kills: stage.kills })}</p></div></div>`).join('')}</div>`
}

export function album(save, matches) {
  if (!matches.length) return `<p class="explain" role="status">${esc(ui.noCat)}</p>`
  return `<div class="award-list">${matches.map(id => {
    const [name, breed, trait, text] = heroes[id]
    const { weapon, color } = cats[id]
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
        <div class="row album-arm">${pic(weapon)}${esc(arms[weapon][0])}${status}</div>
      </article>`
  }).join('')}</div>`
}

export function journal(save, tab, query) {
  const tabs = bookTabs(['arms', 'cats', 'relics', 'foes', 'records'], [ui.recipe, ui.cat, trip.relic, ui.bestiary, ui.history], tab)
  if (tab === 'cats') {
    const matches = matchingCats(save, query, true)
    return `${heading(page.journal)}${tabs}
      <div class="cat-tools">
        <input type="search" id="album-search" maxlength="50" aria-label="${esc(ui.searchAlbum)}"
          value="${esc(query)}" placeholder="${esc(ui.searchAlbum)}" autocomplete="off" spellcheck="false">
        <b id="album-count" aria-live="polite">${ui.matchCount({ n: matches.length })}</b>
      </div>
      <div class="sheet" id="album">${album(save, matches)}</div>`
  }
  return `${heading(page.journal)}
    ${tabs}
    <div class="sheet">${book(save, tab)}</div>`
}

export function settings(save) {
  return `${heading(page.settings)}<div class="sheet">
    ${Object.entries(save.settings).map(([id, enabled]) =>
      action('toggle', `${ui[id]}<span class="switch">${enabled ? ui.on : ui.off}</span>`,
        'option', `data-id="${id}" role="switch" aria-checked="${enabled}"`)).join('')}
    <p class="explain">${save.temporary ? ui.noSave : ui.local}</p>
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
