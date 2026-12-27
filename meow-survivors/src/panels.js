import { expansionSites, packById } from './expansions.js'
import { trail, page, ui, heroes, lands, arms, charms, pacts, badges, expedition as trip, relics, mastery, wares,
  upgrades, gearText, nightbook as book, stampNotes, camp, trek, vows, forge, patrol, rules, library, escapeHTML as esc } from './copy.js'
import { weapons, weaponsFor, blessings, blessingIcons, evolvedIcon, MAX_WEAPONS, MAX_CHARMS } from './data.js'
import { stockFor, tradePrice, canTrade, visibleSite } from './exploration.js'
import { armor, cooldown, moveSpeed } from './traits.js'
import { canEvolve, omenIcons } from './rewards.js'
import { weaponIcon, placeName, placeIcon, stepsAway } from './hud.js'
import { rewardTypes, recipes, requirements } from './forge.js'
import { objective, progressOf } from './voyage.js'
import { oathIcons, armSlots, shadowOaths } from './collection.js'
import { recipient } from './party.js'
import { matchText, itemName, storyProgress, tacticButton, storyNews, formName } from './camp.js'
import { pic, portrait, money, stamp, tag, key, action, icon, primary, heading, round, clock, quantity, note, tip } from './widgets.js'

const perkIcon = id => blessingIcons[blessings.indexOf(id)]
const signIcon = id => oathIcons[id]
const weaponName = w => w.crowned ? gearText.crown[0] : w.shadow ? trail.duo({ name: arms[w.id][0] }) : w.scroll ? arms.scroll[2] : w.union ? forge.pairs[w.union][0] : arms[w.id][w.evolved ? 2 : 0]

function reward(g, card) {
  g = recipient(g)
  const { kind, id, rank } = card
  const item = g.arms.find(w => w.id === id)
  const level = rank === 1 ? ui.new : ui.lv({ n: rank })
  switch (kind) {
    case 'arm': {
      const w = weapons[id], name = w.charm
      const details = rank > 1 ? ui.damageUp({ amount: Math.round(w.power * (1 + (rank - 1) * .23)) }) : arms[id][1]
      if (!name) return [id, arms[id][0], details, level]
      return [id, arms[id][0], details, level, name, w.pair || w.full ? matchText(id) : charms[name][0], item && canEvolve(g, item) || (!w.full && Boolean(g.charms[name]))]
    }
    case 'charm': {
      const matches = weaponsFor(id)
      const carried = matches.find(key => g.arms.some(w => w.id === key))
      const weapon = carried || matches[0]
      if (!weapon) return [id, charms[id][0], charms[id][1], level]
      return [id, charms[id][0], charms[id][1], level, weapon, arms[weapon][0], Boolean(carried)]
    }
    case 'ward': return [id, ...gearText.ward[id], book.ward]
    case 'omen': return [omenIcons[id], ...gearText.omen[id], book.omens]
    case 'shoal': return id === 'tideCrown' ? [id, ...gearText.crown, ui.evolve] :
      [id, arms[id][0], gearText.shoal[id], gearText.form({ n: card.step + 1 })]
    case 'mask': return [id, ...charms[id], ui.charm]
    case 'complete': case 'evolve': {
      const form = card.scroll ? 'scroll' : id
      return [evolvedIcon(form), arms[form][2], arms[form][3], ui.evolve]
    }
    case 'limit': return [weaponIcon(item), weaponName(item), forge.boost[card.stat], ui.limitRank({ n: rank })]
    case 'union': case 'gift':
      if (card.promised) return [card.promised, forge.pairs[id][0], trail.promised({ name: arms[card.promised][0] }), forge.gift]
      return [kind === 'union' ? id : recipes[id].other, ...forge.pairs[id], forge[kind]]
    case 'ordinary': return ['gold', forge.ordinary, forge.keep, forge.gold]
    case 'perk': return [perkIcon(id), ...pacts[id], ui.skill]
    case 'sign': return [signIcon(id), ...vows[id], shadowOaths.includes(id) ? trail.dark : trail.sign]
    case 'mastery': return [weaponIcon(item), ...(mastery[id] || trail.lesson), weaponName(item)]
    case 'heal': return ['can', ui.medic, ui.heal, ui.hp]
    case 'fish': return ['purse', ui.cash, ui.fish, page.fish]
    case 'relic': return [id, ...relics[id], trip.relic]
    case 'tower': {
      if (g.challenge === 'watch') return [id, patrol.warden({ n: g.wardens }), lands[g.stage][1], patrol.signal]
      const tower = g.story ? trek.pages[g.story][1] : g.mode === 'endless' ? patrol.tower : g.seals === 3 ? trip.sealed : trip.towerInfo
      return [id, trip.toll({ n: g.seals }), g.seals === 1 && !g.story ? patrol.opened : tower, trip.tower]
    }
  }
}

const sealable = item => item.kind === 'arm' || item.kind === 'charm'

function cardMarkup(g, item, i, choose, sealing) {
  const [image, title, text, badge, pair, name, have] = reward(g, item)
  const { id, kind, rank } = item
  const ban = sealing && sealable(item)
  const attrs = `data-index="${i}"` + (ban ? ` aria-label="${esc(ui.banName({ name: title }))}"` : '')
  const recipe = choose && pair ? `<span class="pair ${have ? 'has' : ''}" ${tip(name, false)}>
    ${icon('plus')}${(kind === 'arm' ? requirements(id) : [pair]).map(key => pic(key)).join('')}${have ? icon('check') : ''}</span>` : ''
  const content = `${choose && i < 9 ? `<span class="slot-index">${i + 1}</span>` : ''}
    <span class="card-art">${pic(image)}${ban ? icon('ban') : ''}</span>
    <span class="card-copy">
      <span class="card-name"><b>${esc(title)}</b>${kind === 'evolve' ? '' : tag(badge, rank === 1 ? 'mint' : 'tint')}</span>
      <span class="card-effect"><span class="desc">${esc(text)}</span>${recipe}</span>
    </span>`
  const row = choose ? action(ban ? 'ban' : 'choose', content, 'card ' + kind, attrs) : `<div class="card ${kind}">${content}</div>`
  return `<div class="card-wrap" data-item="${id}">${row}</div>`
}

export function decision(g, sealing = false) {
  const { type, cards, cat, limit } = g.menu
  const choose = rewardTypes.includes(type)
  const owner = recipient(g)
  let title, art = '', badge = '', manual = ''
  if (type === 'level') {
    title = ui.upgraded
    badge = tag(ui.levelInfo({ n: owner.level }), 'tint')
    if (g.relics.includes('guide')) manual = action('manual', pic('guide') + esc(trail.guide), 'tiny')
  } else if (type === 'ward') {
    title = gearText.wardTitle
    art = 'tideMask'
  } else if (type === 'omen') {
    title = gearText.omenTitle
    art = 'album'
  } else if (type === 'mask') {
    title = trail.masks
    art = 'mimic'
  } else if (type === 'curtain') {
    title = lands[g.stage][0]
  } else if (type === 'chest') {
    const special = cards.find(i => i.kind === 'union' || i.kind === 'gift')
    title = special ? forge[special.kind] : cards.some(i => i.kind === 'evolve') ? ui.evolve : ui.loot
    badge = money(ui.plus({ n: cards.length * 15 }))
    art = g.menu.source === 'elite' ? 'bronze' : g.relics.includes('visor') ? 'silver' : 'gold'
  } else if (type === 'choice' || type === 'forge') {
    title = type === 'choice' ? forge.choose : forge.title
    art = type === 'choice' ? g.menu.box || 'choice' : 'gold'
    if (type === 'choice' && art !== 'choice') title = camp.suppliesList[art][0]
  } else if (type === 'tower') {
    title = g.challenge === 'watch' ? patrol.ended : g.seals === 3 ? trip.seal : trip.towerLit
  } else if (type === 'rescue') {
    title = ui.rescued({ name: heroes[cat][0] })
    art = cat
  } else if (type === 'sign') {
    title = g.menu.opening ? camp.pickOath : trip.sign
    art = 'cards'
  } else if (type === 'mastery') title = trip.mastery
  else title = trip.relicTitle
  if (cards.some(card => card.kind === 'shoal')) title = gearText.tide
  const buttons = []
  if (type === 'sign' && g.menu.freeRoll > 0) {
    buttons.push(action('roll', icon('roll') + esc(gearText.free({ n: g.menu.freeRoll })), 'ghost'))
  }
  if (g.menu.opening) {
    buttons.push(action('decline', camp.empty, 'ghost'), action('randomSign', trail.option.randomCard, 'gold'))
  }
  if (type === 'level') {
    if (g.rolls) buttons.push(action('roll', icon('roll') + esc(ui.countAction({ label: ui.roll, n: g.rolls })), 'ghost'))
    if (g.skips) buttons.push(action('skip', icon('next') + esc(ui.countAction({ label: ui.skip, n: g.skips })), 'ghost', `title="${esc(ui.skipHint)}"`))
    if (g.banish && cards.some(sealable)) {
      buttons.push(action('banMode', icon('ban') + esc(ui.countAction({ label: ui.ban, n: g.banish })), 'ghost', `aria-pressed="${sealing}"`))
    }
    if (cards.every(item => ['heal', 'fish'].includes(item.kind))) buttons.push(action('cash', trail.autoFish, 'ghost'))
    if (limit) buttons.push(action('auto', trip.auto, 'gold'))
  }
  if (!choose) buttons.push(primary('accept', type === 'tower' ? trip.close : ui.take))
  return `<header class="choice-head">
      <h2>${art ? pic(art) : ''}${esc(title)}</h2>${badge}
      ${g.members.length ? `<span class="row choosing">${pic(portrait(owner.hero, owner.form))}${esc(heroes[owner.hero][0])}</span>` : ''}
      ${manual}
    </header>
    <div class="sheet choice-sheet ${type}">
      <div class="cards ${cards.length >= 6 ? 'many' : ''}" data-size="${cards.length}">${cards.map((item, i) => cardMarkup(g, item, i, choose, sealing)).join('')}</div>
    </div>
    ${buttons.length ? `<div class="foot">${buttons.join('')}</div>` : ''}`
}

const shopArt = {
  nine: 'seal', again: 'seal', pardon: 'broken', charter: 'evoBox', skip: 'playbook',
  roll: 'clover', ban: 'shadowBox', coach: 'album'
}

export function market(g) {
  return `${heading(trip.shop, 'accept', pic('merchant', 'merchant') + money(g.fish))}
    <div class="sheet market">
      ${note(trip.shopInfo)}
      ${stockFor(g).map(id => {
        const cost = tradePrice(g, id)
        const offer = wares[id] || arms[id] || relics[id]
        const art = shopArt[id] || id
        const canBuy = canTrade(g, id)
        return `<div class="award">${pic(art)}
          <div><b>${offer[0]}</b><p>${offer[1]}</p></div>
          ${action('trade', canBuy ? money(cost) : trip.sold, 'price' + (cost + Number(g.pledged) > g.fish || !canBuy ? ' dim' : ''),
            `data-id="${id}" ${canBuy ? '' : 'disabled'}`)}
        </div>`
      }).join('')}
    </div>
    <div class="foot">${primary('accept', trip.leave)}</div>`
}

export function locations(g) {
  const loot = g.drops.filter(d => ['chest', 'choice', 'creel', 'charmBox', 'evoBox'].includes(d.id))
  if (g.dive) return loot
  if (g.room) return [...g.sites.filter(s => visibleSite(g, s)), ...loot.filter(d => Math.hypot(d.x - g.room.x, d.y - g.room.y) < 435)]
  const sites = g.sites.filter(s => visibleSite(g, s))
  if (g.map.pack) {
    const important = s => expansionSites[s.kind] && expansionSites[s.kind].priority
    return [...sites.filter(important), ...g.boxes, ...sites.filter(s => !important(s)), ...loot]
  }
  return [...g.boxes, ...sites, ...loot]
}

export function atlas(g) {
  const sites = locations(g)
  const points = [g.p, ...sites]
  const xs = points.map(s => s.x), ys = points.map(s => s.y)
  const left = Math.min(...xs), top = Math.min(...ys)
  const dx = Math.max(...xs) - left, dy = Math.max(...ys) - top
  const span = Math.max(1, dx, dy)
  function at(p) {
    const x = 50 + (p.x - left - dx / 2) * 85 / span
    const y = 50 + (p.y - top - dy / 2) * 85 / span
    return `left:${x}%;top:${y}%`
  }
  const buttons = sites.map((s, i) => action('pin', pic(placeIcon(s)),
    'point' + (s === g.pin ? ' tracking' : ''), `data-index="${i}" style="${at(s)}" ${tip(placeName(s), false)} aria-label="${esc(placeName(s))}" ${s.done ? 'disabled' : ''}`))
  const list = sites.map((s, i) => action('pin', pic(placeIcon(s)) + esc(placeName(s)) + `<small>${s.done ? icon('check') : g.bans.includes(s.id) ? trail.unseal : s === g.pin ?
    trip.tracking : stepsAway(s, g.p)}</small>`,
  'place' + (s === g.pin ? ' tracking' : ''), `data-index="${i}" ${s.done ? 'disabled' : ''}`))
  const help = g.dive ? trail.vaultHelp : g.room ? patrol.explore : g.story ? trek.pages[g.story][1] : g.challenge ? lands[g.stage][1] :
    g.map.pack || g.bonus || g.map.special || g.map.hidden ? lands[g.stage][1] : g.mode === 'endless' ? patrol.ready : trip.towerInfo
  return `${heading(trip.map, 'back', tag(g.dive ? trail.cove : g.room ? patrol.room : lands[g.stage][0]))}
    <div class="sheet">
      <div class="atlas">
        <div class="chart">${buttons.join('')}<span class="point me" style="${at(g.p)}" title="${esc(trip.me)}">${pic(g.hero)}</span></div>
        <div class="sites">${list.join('')}</div>
      </div>
      <div class="row map-tips">${pic(g.map.pack ? packById.get(g.map.pack).icon : g.bonus ? 'atlas' : 'lit')}${note(help)}</div>
    </div>
    <div class="foot">${primary('resume', ui.resume)}</div>`
}

// Close destinations can be less than a fingertip apart on a small chart.
// Keep the player fixed and put each icon in the closest free spot.
export function spacePins(board) {
  const size = board.clientWidth
  const taken = []
  const pins = [board.querySelector('.me'), ...board.querySelectorAll('button.point')]
  const step = pins[0].offsetWidth + 2
  for (const pin of pins) {
    const x = pin.offsetLeft, y = pin.offsetTop
    let best = Infinity, choice = null
    function test(cx, cy) {
      const score = (cx - x) ** 2 + (cy - y) ** 2
      if (score >= best || taken.some(p => (cx - p.x) ** 2 + (cy - p.y) ** 2 < step ** 2)) return
      best = score
      choice = { x: cx, y: cy }
    }
    test(x, y)
    if (!choice) {
      for (let cx = step / 2; cx < size - step / 2; cx += step / 4) {
        for (let cy = step / 2; cy < size - step / 2; cy += step / 4) test(cx, cy)
      }
    }
    if (choice) {
      taken.push(choice)
      pin.style.left = 100 * choice.x / size + '%'
      pin.style.top = 100 * choice.y / size + '%'
    }
  }
}

function details(g) {
  const s = g.s
  const percentage = n => ui.percent({ n: Math.round(n * 100) })
  const stats = [
    g.pledged ? [book.balance, g.fish] : [ui.hp, quantity(Math.ceil(g.p.hp), s.hp)], [ui.power, percentage(s.power)], [ui.armor, armor(g)],
    [ui.speed, Math.round(moveSpeed(g))], [ui.crit, percentage(s.crit)], [ui.cooldown, percentage(cooldown(g) - 1)],
    [upgrades.greed[0], percentage(s.greed)], [upgrades.curse[0], percentage(s.curse)], [upgrades.charm[0], s.extra],
    [ui.growth, percentage(g.pledged ? 0 : s.xp)], [ui.area, percentage(s.area)], [ui.draw, Math.round(s.magnet)],
    [upgrades.preserve[0], percentage(s.preserve)], [upgrades.fever[0], percentage(s.fever)], [upgrades.mercy[0], percentage(s.defang)],
    [ui.luck, percentage(s.luck)], [trail.shotSpeed, percentage(s.velocity)], [ui.regen, Number(s.regen.toFixed(2))]
  ]
  const talents = [tag(patrol.limit({ n: armSlots(g) })), ...g.flags.map(id => tag(rules[id][0])),
    g.trait.feast ? tag(ui.canCount({ n: g.meals }), 'mint') : '',
    g.form ? tag(formName(g.hero, g.form), 'tint') : '',
    g.ward ? tag(gearText.ward[g.ward][0], 'mint') : '',
    g.pacifist ? tag(book.emptyPaws, 'tint') : '',
    g.signs.includes('coinBurst') ? tag(book.firework({ n: g.sparkBonus }), 'mint') : '',
    ...g.perks.map(id => tag(pacts[id][0], 'mint')), ...g.signs.map(id => tag(vows[id][0], 'tint')),
    ...g.augments.map(a => tag(trail.boon({ name: gearText.omen[a.card][0], n: Math.ceil((a.end - g.tick) / 60) }), 'mint')),
    ...g.arms.filter(w => w.mastery).map(w => tag((mastery[w.id] || trail.lesson)[0], 'tint'))]
  const badges = g.relics.map(id => `<span class="stamp evo" ${tip(relics[id][0])}>${pic(id)}</span>`)
  return `<div class="stats">${stats.map(row => key(...row)).join('')}</div>
    <div class="abilities">${talents.join('')}</div>
    ${badges.length ? `<div class="abilities relics">${badges.join('')}</div>` : ''}`
}

function gearSlot(id, name, rank, style, status) {
  return `<div class="gear-slot ${style}">${stamp(id, rank, style)}<span>${esc(name)}${status}</span></div>`
}

function equipment(g) {
  const weapons = [...g.arms, ...g.shades].map(w => {
    const ready = canEvolve(g, w)
    const style = ready ? 'ready' : w.evolved || w.union || w.crowned ? 'evo' : ''
    const status = ready ? `<small>${esc(ui.ready)}</small>` : w.limit ? `<small>${esc(ui.plus({ n: w.limit }))}</small>` : ''
    return gearSlot(weaponIcon(w), weaponName(w), w.rank, style, status)
  })
  if (g.pacifist) weapons.push(gearSlot('mutePaw', book.emptyPaws, '', '', ''))
  const trinkets = Object.entries(g.charms).map(([id, n]) => gearSlot(id, charms[id][0], n, '', ''))
  const column = (title, slots, count) => `<div class="gear-column"><b>${esc(title)}</b>
    ${slots.join('')}${'<div class="gear-slot empty-slot"></div>'.repeat(Math.max(0, count - slots.length))}</div>`
  return `<div class="equipment">${column(ui.weapon, weapons, MAX_WEAPONS)}${column(ui.charm, trinkets, MAX_CHARMS)}</div>`
}

function damageBoard(g) {
  const list = [g, ...g.members].flatMap(cat =>
    [...cat.arms, ...cat.shades].map(w => ({ hero: cat.hero, w })))
  list.sort((a, b) => b.w.damage - a.w.damage)
  const total = list.reduce((sum, item) => sum + item.w.damage, 0)
  return `<b>${esc(ui.damage)}</b>${g.pacifist ? tag(trail.option.pacifist, 'tint') : ''}${list.map(({ hero, w }) => {
    const pct = total ? 100 * w.damage / total : 0
    const value = w.limit ? ui.plus({ n: w.limit }) : w.evolved || w.crowned ? ui.evolved : ui.lv({ n: w.rank })
    return `<div class="gear-line">
        ${g.members.length ? `<span ${tip(heroes[hero][0])}>${pic(hero)}</span>` : ''}
        ${stamp(weaponIcon(w), '', w.evolved || w.union || w.crowned ? 'evo' : '')}
        <div><b>${esc(weaponName(w))}</b> <small>${esc(value)}</small>
          <div class="damage"><i style="width:${pct}%;background:${weapons[w.id].color}"></i></div></div>
        <strong>${Math.round(w.damage)}</strong>
      </div>`
  }).join('')}`
}

function task(g) {
  if (g.map.objective) {
    return tag(g.map.objective.area(g)) + tag(g.map.objective.progress(g), 'mint')
  }
  const goal = objective(g)
  if (!goal) return ''
  return tag(trek.aim({ task: trek.target[goal.target], count: quantity(progressOf(g, goal.target), goal.need) }), 'mint') +
    tag(trip.goal({ time: clock(g.duration) }))
}

function squadDetails(g) {
  return g.members.map(m => `<section class="squad-report">
    <div class="row">${pic(portrait(m.hero, m.form))}<b>${esc(heroes[m.hero][0])}</b>${tag(ui.lv({ n: m.level }))}
      ${tag(m.outcome ? trail.rest : quantity(Math.ceil(m.p.hp), m.s.hp), 'mint')}${tacticButton(m)}</div>
    <details><summary>${esc(ui.pack)}</summary>${equipment(m)}</details>
  </section>`).join('')
}

export function pause(g, demo) {
  const [name, , talent, effect] = heroes[g.hero]
  return `${heading(ui.paused, 'resume', round('settings', page.settings, 'gear'))}
    <div class="sheet">
      <div class="split">
        <section>
          <details class="leader-info">
            <summary class="row leader" title="${esc(ui.talent)}">
              ${pic(portrait(g.hero, g.form))}<div><h3>${esc(name)} <small>${esc(ui.lv({ n: g.level }))}</small></h3>
              <p>${esc(g.story ? trek.pages[g.story][0] : lands[g.stage][0])} · ${clock(g.time)}</p></div>
              <span class="spacer"></span>${money(g.fish)}
            </summary>
            <p class="trait"><strong>${esc(talent)}</strong>${esc(effect)}</p>
          </details>
          ${task(g)}${storyProgress(g)}
          ${details(g)}
          ${g.signs.length ? `<details class="sign-list"><summary>${esc(book.effects)}</summary>
            ${g.signs.map(id => `<p><b>${esc(vows[id][0])}</b> ${esc(vows[id][1])}</p>`).join('')}</details>` : ''}
        </section>
        <section>
          ${equipment(g)}
          <div class="battle-actions">
            ${action('pace', esc(ui.paceLabel({ n: g.pace })), 'ghost')}
            ${g.relics.includes('shuffle') ? action('shuffle', esc(trail.switch({ label: trail.random, state: g.shuffle ? ui.on : ui.off })), 'ghost') : ''}
            ${g.relics.includes('guide') ? action('manual', pic('guide') + esc(trail.guide), 'ghost') : ''}
            ${!g.dawn ? action('atlas', pic('atlas') + esc(page.map), 'ghost') : ''}
            ${g.autoCash || g.members.some(m => m.autoCash) ? action('stopCash', trail.stopCash, 'ghost') : ''}
            ${g.autoLimit || g.members.some(m => m.autoLimit) ? action('stopAuto', trip.stopAuto, 'ghost') : ''}
          </div>
          ${squadDetails(g)}
        </section>
      </div>
      ${demo ? note(ui.demoHint) : ''}
    </div>
    <div class="foot">
      ${action('quit', ui.quit, 'ghost')}${!demo ? action('suspend', trip.save, 'ghost') : ''}
      ${primary('resume', ui.resume)}
    </div>`
}

export function result(g, report) {
  let title = ui.lost
  if (g.outcome === 'curtain') title = trail.withdraw
  else if (g.reapers > 0) title = g.outcome === 'won' ? trail.dusk : trip.slain
  else if (g.dawn) title = trip.hunted
  else if (g.story) title = report.win ? trek.delivered : trek.failed
  else if (g.outcome === 'missed') title = trek.missed
  else if (g.round) title = patrol.again({ n: g.round })
  else if (g.challenge && g.outcome === 'won') title = trek.arrived
  else if (g.outcome === 'won') title = g.bonus ? trip.reached : ui.win
  else if (g.outcome === 'leave') title = ui.leave
  const news = []
  let recruits = ''
  if (g.story) {
    news.push(...storyNews(report))
  } else if (report) {
    if (g.map.objective) news.push(g.map.objective.progress(g))
    if (report.medal) news.push(library.packs[g.map.pack].medal.name)
    const newMaps = report.bonusMaps.slice()
    if (report.nextMap) newMaps.push(report.nextMap)
    for (const index of newMaps) news.push(ui.newMap({ name: lands[index][0] }))
    if (report.modes) news.push(ui.moreModes)
    if (g.round && g.outcome === 'missed') news.push(patrol.again({ n: g.round }))
    for (const id of report.stamps) news.push(book.stamped({ name: stampNotes[id][0] }))
    if (g.sparkBonus) news.push(book.firework({ n: g.sparkBonus }))
    for (const id of report.gear) news.push(camp.gearNews({ name: itemName(id) }))
    for (const id of report.oaths) news.push(camp.oathNews({ name: vows[id][0] }))
    for (const id of g.found) news.push(relics[id][0])
    for (const id of report.goals) news.push(ui.newGoal({ name: badges[id][0] }))
    if (report.recruits.length) {
      const faces = report.recruits.slice(0, 3).map(id => pic(id)).join('')
      recruits = action('recruits', `<span>${faces}</span>${esc(ui.newRecruits({ n: report.recruits.length }))}${icon('next')}`, 'recruits')
    }
  }
  const earned = !report ? tag(ui.demoHint) : g.story ?
    tag(trek.gained({ n: report.reward }), 'mint') + (report.fish ? money(report.fish) : '') : money(report.reward)
  const sunrise = g.reapers > 0 && g.outcome === 'won'
  return `<header class="settlement">
    ${pic(sunrise ? 'crown' : report && report.medal || g.hero)}
    <div><h2 class="ending">${esc(title)}</h2><b>${esc(g.story ? trek.pages[g.story][0] : lands[g.stage][0])}</b></div>
    <div class="earnings">${earned}${report && report.pearls ? tag(camp.gained({ n: report.pearls }), 'mint') : ''}</div>
  </header>
  <div class="sheet">
    <div class="split result">
      <section>
        <b>${esc(ui.results)}</b>
        <div class="stats">
          ${key(ui.time, clock(g.time))}${key(page.level, g.level)}${key(page.kills, g.kills)}
          ${key(ui.boss, g.bossKills)}${key(ui.rescue, g.allies.length)}
          ${key(ui.best, g.bestStreak)}${key(patrol.gained, g.goldBonus)}
        </div>
        ${task(g)}
      </section>
      <section>${damageBoard(g)}</section>
    </div>
    ${recruits}
    ${sunrise ? tag(patrol.dawn, 'tint') : ''}
    ${news.length ? `<div class="abilities">${news.map(text => tag(text, 'tint')).join('')}</div>` : ''}
  </div>
  <div class="foot">
    ${action('home', ui.return, 'ghost')}
    ${g.story ? action('adventure', trek.back, 'ghost') : ''}
    ${report && report.nextMap ? action('nextStage', ui.nextStage, 'ghost') : ''}
    ${g.story && report.next ? primary('chapter', trek.next, `data-id="${report.next}"`) : primary('retry', report ? ui.retry : ui.startNow)}
  </div>`
}
