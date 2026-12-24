import { trail, page, ui, heroes, lands, rules, arms, charms, upgrades, foes, badges, relics, expedition as trip, camp, vows, trek, forge, escapeHTML as esc } from './copy.js'
import { cats, catIds, maps, modifiers, weapons, weaponIds, evolvedIcon, talents, price, duration } from './data.js'
import { maxSlots, gear, knows } from './collection.js'
import { category, categories, routesFor } from './routes.js'
export const modeUnlock = id => trail.blocked({ name: relics[id][0] })
export { modeHint } from './camp.js'
import { squadFor } from './party.js'
import { branchIds, giftIds, specialCharms, masks } from './arsenal.js'
import { requirements } from './forge.js'
import { matchText, recipeBook, requirement } from './camp.js'
import { goals, goalIds, complete, unclaimed, unlocked, openMap, openMode, invested } from './progress.js'
import { offers, invitations, partners, canRecruit, listedCats, mapProgress } from './recruitment.js'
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
  const enabled = save.settings.music || save.settings.sounds || save.settings.voice
  const lobby = /\/meow-survivors\/(index\.html)?$/.test(location.pathname)
  $('tools').innerHTML =
    (lobby ? `<a class="round" href="../index.html" title="${esc(page.lobby)}" aria-label="${esc(page.lobby)}">${icon('back')}</a>` : '') +
    `<span class="spacer"></span>${action('shop', money(save.bank), 'wallet', `aria-label="${esc(page.shop)}"`)}
    ${round('mute', page.sound, enabled ? 'sound' : 'mute')}${round('settings', page.settings, 'gear')}`
  const shortcuts = [
    ['shop', 'home', page.shop], ['camp', 'cards', camp.home], ['adventure', 'mail', trek.home], ['journal', 'journal', page.journal],
    ['goals', 'trophy', page.goals], ['help', '', page.help]
  ]
  const quick = $('quick')
  if (quick) quick.remove()
  if (save.relics.includes('shuffle') && !save.active) {
    $('launch').insertAdjacentHTML('beforeend', `<button id="quick" data-act="quick">${icon('roll')}${trail.quick}</button>`)
  }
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
  if (invitations[hero]) return trail.invite({ map, clue: camp.cluesList[invitations[hero]][0] })
  if (partners[hero]) return trail.partner({ map, name: heroes[partners[hero]][0] })
  if (!at) return ui.catMap({ map })
  if (at === 'clear') return ui.catClear({ map })
  return ui.catTime({ map, minutes: at })
}

function catAction(save, hero) {
  if (unlocked(save, hero)) return `<div class="cat-ready">${action('mentor', camp.training, 'ghost')}${save.relics.includes('flock') ? action('crew', trail.crewCount({ n: squadFor(save, hero).length + 1 }), 'ghost') : ''}${primary('maps', ui.next)}</div>`
  const { stage, at, cost } = offers.get(hero)
  if (!canRecruit(save, hero)) {
    const note = !invitations[hero] && !partners[hero] && typeof at === 'number' && at > 0 && openMap(save, stage)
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
  const [name, text, result] = arms[id]
  const parts = requirements(id)
  return `<div class="recipe starter-recipe">
    <div class="row">${pic(id)}${parts.map(key => `<b>+</b>${pic(key)}`).join('')}${result ? icon('next') + pic(evolvedIcon(id)) : ''}</div>
    <p>${esc(text)}</p>
    <small>${esc(result ? matchText(id) : name)}</small>
    ${result ? `<strong>${esc(ui.target({ name: result }))}</strong>` : ''}
  </div>`
}

export function crew(save, config) {
  const active = squadFor(save, config.hero)
  const group = [config.hero, ...active]
  const ids = save.ownedCats.filter(id => id !== config.hero)
  const choices = [...active, ...ids.filter(id => !active.includes(id))]
  return `${heading(trail.crew, 'back', tag(quantity(group.length, 4)))}
    <div class="row squad">${group.map(id => pic(id)).join('')}<p>${trail.crewInfo}</p></div>
    <div class="sheet"><div class="award-list crew-list">${choices.map(id => {
      const team = active.includes(id)
      const [name, breed, talent] = heroes[id]
      return action('mate', `${pic(id)}<div><b>${esc(breed)}</b><p>${esc(talent)}</p></div>${pic(cats[id].weapon)}${team ? icon('check') : ''}`,
        team ? 'award chosen' : 'award', `data-id="${id}" title="${esc(name)}" aria-pressed="${team}" ${!team && active.length === 3 ? 'disabled' : ''}`)
    }).join('')}</div>${ids.length ? '' : `<p class="explain">${trail.recruitFirst}</p>`}</div>
    <div class="foot">${action('solo', trail.solo, 'ghost')}${primary('back', ui.yes)}</div>`
}

function mapCats(save, stage) {
  if (stage >= 6) return ''
  const { count, total, next } = mapProgress(save, stage)
  if (!count) return `<small class="map-cats">${esc(ui.mapOnOpen({ n: next.ids.length }))}</small>`
  const items = [ui.mapRecruits({ count, total })]
  if (next) {
    const n = next.ids.filter(id => !unlocked(save, id) && !canRecruit(save, id)).length
    items.push(next.at === 'clear' ? ui.mapOnClear({ n }) : ui.mapAtTime({ minutes: next.at, n }))
  }
  return `<small class="map-cats">${items.map(text => `<span>${esc(text)}</span>`).join('')}</small>`
}

function stageGroups(save) {
  const ids = routesFor(save)
  return categories.map(key => ids.filter(i => category(maps[i]) === key)).filter(list => list.length)
}

export const stageOrder = save => stageGroups(save).flat()

export function mapPicker(save, config) {
  const { stage, flags, hero } = config
  const m = maps[stage]
  const unlocked = openMap(save, stage)
  const groups = stageGroups(save)
  const active = groups.find(list => list.includes(stage))
  const tabs = groups.map(list => {
    const label = trail.category[category(maps[list[0]])]
    return action('stage', trail.group({ label, n: list.length }), list === active ? 'active' : '', `data-index="${list[0]}"`)
  }).join('')
  const tiles = active.map(i => {
    const item = maps[i]
    const playable = openMap(save, i)
    const badge = !playable ? icon('lock') : save.stages[i].wins ? icon('check') : ''
    return action('stage', `${pic('stage' + i)}${tag(ui.minutes({ n: item.minutes }))}<b>${lands[i][0]}</b>${badge}`,
      `map-card ${stage === i ? 'selected' : ''} ${playable ? '' : 'locked'}`,
      `data-index="${i}" aria-pressed="${i === stage}"`)
  }).join('')
  const buttons = modifiers.map(id =>
    action('mode', (openMode(save, id, stage) ? '' : icon('lock')) + rules[id][0],
      flags.includes(id) ? 'active' : '', `data-id="${id}" aria-pressed="${flags.includes(id)}" title="${esc(rules[id][1])}"`)).join('')
  const locked = unlocked ? '' : m.gate ? requirement(save, m.gate) :
    trail.levelGate({ name: lands[m.previous][0], level: m.level, best: save.stages[m.previous].level })
  const info = tag(trail.category[category(m)], 'tint')
  const title = m.goal ? trail.goal : m.bonus ? trip.bonus : ui.boss
  const target = m.goal ? camp.progress({ goal: trek.target[m.goal[0]], progress: m.goal[1] }) :
    m.bonus ? lands[stage][0] : foes[m.boss][0]
  const n = save.options.cards && !save.options.randomCard && save.oath === 'solitary' ? 1 : save.limitSlots || maxSlots(save.relics)
  const setup = camp.setup({ n, name: save.relics.includes('deck') && save.options.cards ?
    save.options.randomCard ? trail.option.randomCard : save.oath ? vows[save.oath][0] : camp.empty : trail.disabled })
  const team = squadFor(save, hero)
  const rule = flags.length > 1 ? camp.combined({ names: flags.map(id => rules[id][0]) }) :
    flags.length ? rules[flags[0]][1] : m.goal ? trail.tip : m.chase ? trail.death : m.bonus ? trail.reward : rules.night[1]
  const remaining = m.relics.find(id => !save.relics.includes(id))
  const hint = !save.settings.tips ? '' : stage === 0 && (!save.relics.includes('windup') || !save.relics.includes('chart')) ?
    trail.welcome : m.hidden ? trail.hiddenTip : remaining ? trail.next({ name: relics[remaining][0] }) : ''
  return `${heading(ui.selectMap, 'back', action('switch', pic(hero) + (team.length ? trail.crewCount({ n: team.length + 1 }) : heroes[hero][0]) + icon('next'), 'mini-cat'))}
    <div class="select-body map-grid">
      <section class="route-book"><div class="tabs routes">${tabs}</div>
        <div class="map-list" style="--rows:${Math.ceil(active.length / 2)}">${tiles}</div>
      </section>
      <section class="map-info" style="--hue:${m.color}">
        <div class="map-main">
          <div class="row">${info}${tag(ui.difficulty[stage])}</div>
          <h3>${lands[stage][0]}</h3>
          <p>${stage === 0 && hint ? hint : lands[stage][1]}</p>
          <div class="row guardian">${pic(m.bonus ? stage === 4 ? 'stall' : 'openChest' : 'foe' + m.boss)}<div><small>${title}</small><b>${target}</b></div>
            <span class="spacer"></span>${tag(ui.minutes({ n: duration(config) / 60 }))}</div>
          ${!m.relics.length ? '' : `<div class="relic-line">${trip.relic}${m.relics.map(id => stamp(id, '', save.relics.includes(id) ? 'evo' : '')).join('')}</div>`}
        </div>
        <div class="tabs mode">${buttons}</div>
        <p class="rule">${esc(!flags.length && stage !== 0 && hint ? hint : rule)}</p>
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

export function manual(save, g) {
  const equipped = id => g && g.arms.some(arm => arm.id === id)
  const ids = [...weaponIds, ...branchIds, ...giftIds]
  if (g) ids.sort((a, b) => Number(equipped(b)) - Number(equipped(a)))
  return `<p class="explain">${trail.guides}</p><div class="recipes">${ids.map(id => {
    const parts = requirements(id)
    const evo = arms[id].length > 2
    const locks = [id, ...parts].filter(key => gear[key] && !knows(save, key))
    return `<div class="recipe ${equipped(id) ? 'carried' : ''}">
      <div class="row">${pic(id)}${parts.map(key => `<b>+</b>${pic(key)}${g && g.charms[key] ? icon('check') : ''}`).join('')}
        ${evo ? icon('next') + pic(evolvedIcon(id)) : ''}
        ${weapons[id].chain ? icon('next') + pic(evolvedIcon('scroll')) : ''}
        ${save.evolutions.includes(id) ? icon('check') : ''}</div>
      <b>${esc(evo ? matchText(id) : arms[id][0])}</b>
      ${locks.map(key => `<small class="gear-lock">${icon('lock')}${esc((arms[key] || charms[key])[0])} · ${esc(requirement(save, gear[key]))}</small>`).join('')}
      <p>${arms[id][1]}</p>
      ${evo ? `<strong>${arms[id][2]}</strong><p>${arms[id][3]}</p>` : ''}
      ${weapons[id].chain ? `<strong>${arms.scroll[2]}</strong><p>${arms.scroll[3]}</p>` : ''}
    </div>`
  }).join('')}</div>${recipeBook(save)}
  <h3 class="section-heading">${trail.shelf}</h3><div class="award-list">${[...specialCharms, ...masks].map(id =>
    `<div class="award">${pic(id)}<div><b>${charms[id][0]}</b><p>${charms[id][1]}</p></div></div>`).join('')}</div>`
}

function book(save, tab) {
  if ((tab === 'arms' || tab === 'foes') && !save.relics.includes('guide')) return `<p class="explain">${trail.emptyGuide}</p>`
  if (tab === 'relics') return `<p class="explain">${trip.relicHelp}</p>
    <div class="award-list">${[...maps, { relics: ['shard'] }].flatMap((map, i) => (i === 22 ? ['reverse', 'loop'] : map.relics).map(id =>
      `<div class="award">${pic(id)}<div><b>${relics[id][0]}</b><p>${relics[id][1]}</p>
      <small>${i === 25 ? trail.cove : lands[i][0]}</small></div>${save.relics.includes(id) ? icon('check') : icon('lock')}</div>`)).join('')}</div>`
  if (tab === 'arms') return `<div class="camp-intro">${action('camp', camp.title + icon('next'), 'tiny')}${action('recipes', forge.manual, 'tiny')}</div><p class="explain">${ui.hint}</p>
    ${manual(save)}`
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
    <label class="option">${ui.musicStage}<select id="musicStage">${[trail.musicAuto, ...lands.slice(0, 4).map(row => row[0])].map((title, n) =>
      `<option value="${n - 1}" ${n - 1 === save.settings.musicStage ? 'selected' : ''}>${title}</option>`).join('')}</select></label>
    ${Object.entries(save.settings).filter(([id]) => id !== 'musicStage').map(([id, enabled]) =>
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
