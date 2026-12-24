import { trail, page, ui, heroes, lands, arms, charms, pacts, badges, expedition as trip, relics, signs, mastery, wares,
  upgrades, gearText, nightbook as book, stampNotes, camp, trek, vows, forge, patrol, rules, escapeHTML as esc } from './copy.js'
import { weapons, weaponFor, blessings, blessingIcons, evolvedIcon } from './data.js'
import { stockFor, tradePrice, canTrade, visibleSite } from './exploration.js'
import { armor, cooldown, moveSpeed } from './traits.js'
import { canEvolve, omenIcons } from './rewards.js'
import { weaponIcon, placeName, placeIcon, stepsAway } from './hud.js'
import { rewardTypes, recipes } from './forge.js'
import { objective, progressOf } from './voyage.js'
import { oathIcons, armSlots, shadowOaths } from './collection.js'
import { recipient } from './party.js'
import { matchText, itemName, storyProgress, tacticButton, storyNews } from './camp.js'
import { pic, money, stamp, tag, key, action, icon, primary, heading, round, clock, quantity } from './widgets.js'

const perkIcon = id => blessingIcons[blessings.indexOf(id)]
const signIcon = id => oathIcons[id]
const weaponName = w => w.crowned ? gearText.crown[0] : w.shadow ? trail.duo({ name: arms[w.id][0] }) : w.scroll ? arms.scroll[2] : w.union ? forge.pairs[w.union][0] : arms[w.id][w.evolved ? 2 : 0]
const marks = [
  ['rescue', ui.rescueHint], ['sign', trip.chooseSign], ['relic', trip.relicHelp], ['mastery', trip.chooseMastery]
]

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
      const weapon = weaponFor(id)
      if (!weapon) return [id, charms[id][0], charms[id][1], level]
      return [id, charms[id][0], charms[id][1], level, weapon, arms[weapon][0], g.arms.some(w => w.id === weapon)]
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

function cardMarkup(g, item, i, choose) {
  const [image, title, text, badge, pair, name, have] = reward(g, item)
  const { id, kind, rank } = item
  const ban = g.menu.type === 'level' && g.banish && (kind === 'arm' || kind === 'charm')
  const kindName = kind === 'arm' ? ui.weapon : kind === 'charm' ? ui.charm : ''
  const attrs = `data-index="${i}"`
  const recipe = pair ? `<span class="pair ${have ? 'has' : ''}">${icon('next')}${pic(pair)}${esc(name)}${have ? icon('check') : ''}</span>` : ''
  const content = `<span class="card-art">${pic(image)}</span>
    <span class="card-copy"><span class="card-name">${esc(title)} ${tag(badge, rank === 1 ? 'mint' : 'tint')}</span>
    <span class="desc">${esc(text)}</span>${recipe}</span>
    ${choose ? `<span class="slot-index">${i + 1}</span>` : ''}
    ${kindName ? `<span class="kind">${esc(kindName)}</span>` : ''}`
  const button = choose ? action('choose', content, 'card ' + kind, attrs) : `<div class="card ${kind}">${content}</div>`
  const seal = ban ? action('ban', icon('ban'), 'ban',
    `${attrs} title="${esc(ui.banName({ name: title }))}" aria-label="${esc(ui.banName({ name: title }))}"`) : ''
  return `<div class="card-wrap" data-item="${id}">${button}${seal}</div>`
}

export function decision(g) {
  const { type, cards, cat, limit } = g.menu
  const evolves = cards.some(i => i.kind === 'evolve')
  const choose = rewardTypes.includes(type)
  let title, subtitle = '', art = ''
  if (type === 'level') {
    title = ui.upgraded
    subtitle = ui.levelInfo({ n: recipient(g).level })
  } else if (type === 'ward') {
    title = gearText.wardTitle
    subtitle = gearText.wardHint
    art = 'tideMask'
  } else if (type === 'omen') {
    title = gearText.omenTitle
    subtitle = gearText.omenHint
    art = 'album'
  } else if (type === 'mask') {
    title = trail.masks
    subtitle = trail.pickMask
    art = 'mimic'
  } else if (type === 'curtain') {
    title = lands[22][0]
    subtitle = trail.startFinale
  } else if (type === 'chest') {
    const special = cards.find(i => i.kind === 'union' || i.kind === 'gift')
    title = special ? forge[special.kind] : evolves ? ui.evolve : ui.loot
    subtitle = forge.extra({ source: forge.source[g.menu.source], n: cards.length * 15 })
    art = g.menu.source === 'elite' ? 'bronze' : g.relics.includes('visor') ? 'silver' : 'gold'
  } else if (type === 'choice' || type === 'forge') {
    title = type === 'choice' ? forge.choose : forge.title
    subtitle = type === 'choice' ? forge.chooseHint : forge.hint
    art = type === 'choice' ? g.menu.box || 'choice' : 'gold'
    if (type === 'choice' && art !== 'choice') [title, subtitle] = camp.suppliesList[art]
  } else if (type === 'tower') {
    title = g.challenge === 'watch' ? patrol.ended : g.seals === 3 ? trip.seal : trip.towerLit
  } else {
    subtitle = marks.find(([id]) => id === type)[1]
    if (type === 'rescue') {
      title = ui.rescued({ name: heroes[cat][0] })
      art = cat
    } else if (type === 'sign') {
      title = g.menu.opening ? camp.pickOath : trip.sign
      art = 'cards'
    } else if (type === 'mastery') title = trip.mastery
    else title = trip.relicTitle
  }
  if (cards.some(card => card.kind === 'shoal')) {
    title = gearText.tide
    subtitle = gearText.evolution
  }
  const buttons = []
  if (type === 'sign' && g.menu.freeRoll > 0) {
    buttons.push(action('roll', icon('roll') + esc(gearText.free({ n: g.menu.freeRoll })), 'ghost'))
  }
  if (g.menu.opening) {
    buttons.push(action('decline', camp.empty, 'ghost'), action('randomSign', trail.option.randomCard, 'gold'))
  }
  if (type === 'level') {
    if (g.relics.includes('guide')) buttons.push(action('manual', trail.guide, 'ghost'))
    if (g.rolls) buttons.push(action('roll', icon('roll') + ui.countAction({ label: ui.roll, n: g.rolls }), 'ghost'))
    if (g.skips) buttons.push(action('skip', ui.countAction({ label: ui.skip, n: g.skips }), 'ghost', `title="${esc(ui.skipHint)}"`))
    if (cards.every(item => ['heal', 'fish'].includes(item.kind))) {
      subtitle = trail.full
      buttons.push(action('cash', trail.autoFish, 'ghost'))
    }
    if (limit) buttons.push(action('auto', trip.auto, 'gold'))
  }
  if (!choose) buttons.push(primary('accept', type === 'tower' ? trip.close : ui.take))
  return `<div class="sheet choice-sheet">
    ${g.members.length ? `<div class="row choosing">${pic(recipient(g).hero)}${esc(heroes[recipient(g).hero][0])}</div>` : ''}
    <h2>${art ? pic(art) : ''}${esc(title)}</h2><p class="explain">${esc(subtitle)}</p>
    ${g.menu.opening ? `<div class="foot open-sign">${buttons.join('')}</div>` : ''}
    <div class="cards ${cards.length > 4 ? 'many' : ''}" data-size="${cards.length}">${cards.map((item, i) => cardMarkup(g, item, i, choose)).join('')}</div>
    ${type === 'level' && !limit && g.banish && cards.some(i => i.kind === 'arm' || i.kind === 'charm') ?
      `<p class="ban-hint">${icon('ban')}${ui.countAction({ label: ui.banHint, n: g.banish })}</p>` : ''}
    ${buttons.length && !g.menu.opening ? `<div class="foot">${buttons.join('')}</div>` : ''}
  </div>`
}

const shopArt = {
  nine: 'seal', again: 'seal', pardon: 'broken', charter: 'evoBox', skip: 'playbook',
  roll: 'clover', ban: 'shadowBox', coach: 'album'
}

export function market(g) {
  return `${heading(trip.shop, 'accept', money(g.fish))}
    <div class="sheet">
      <div class="row merchant">${pic('merchant')}<p>${trip.shopInfo}</p></div>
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
      <div class="foot">${primary('accept', trip.leave)}</div>
    </div>`
}

export function locations(g) {
  const loot = g.drops.filter(d => ['chest', 'choice', 'creel', 'charmBox', 'evoBox'].includes(d.id))
  if (g.dive) return loot
  if (g.room) return [...g.sites.filter(s => visibleSite(g, s)), ...loot.filter(d => Math.hypot(d.x - g.room.x, d.y - g.room.y) < 435)]
  return [...g.boxes, ...g.sites, ...loot]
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
    'point' + (s === g.pin ? ' tracking' : ''), `data-index="${i}" style="${at(s)}" aria-label="${esc(placeName(s))}" ${s.done ? 'disabled' : ''}`))
  const list = sites.map((s, i) => action('pin', pic(placeIcon(s)) + esc(placeName(s)) + `<small>${s.done ? icon('check') : g.bans.includes(s.id) ? trail.unseal : s === g.pin ?
    trip.tracking : stepsAway(s, g.p)}</small>`,
  'place' + (s === g.pin ? ' tracking' : ''), `data-index="${i}" ${s.done ? 'disabled' : ''}`))
  const help = g.dive ? trail.vaultHelp : g.room ? patrol.explore : g.story ? trek.pages[g.story][1] : g.challenge ? lands[g.stage][1] :
    g.bonus || g.map.special || g.map.hidden ? lands[g.stage][1] : g.mode === 'endless' ? patrol.ready : trip.towerInfo
  return `${heading(trip.map, 'back', tag(g.dive ? trail.cove : g.room ? patrol.room : lands[g.stage][0]))}
    <div class="sheet">
      <div class="atlas">
        <div class="chart">${buttons.join('')}<span class="point me" style="${at(g.p)}" title="${esc(trip.me)}">${pic(g.hero)}</span></div>
        <div class="sites">${list.join('')}</div>
      </div>
      <div class="row map-tips">${pic(g.bonus ? 'atlas' : 'lit')}<p>${trip.pin}${esc(help)}</p></div>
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
    g.form ? tag(camp.forms[g.form][0], 'tint') : '',
    g.ward ? tag(gearText.ward[g.ward][0], 'mint') : '',
    g.pacifist ? tag(book.emptyPaws, 'tint') : '',
    g.signs.includes('coinBurst') ? tag(book.firework({ n: g.sparkBonus }), 'mint') : '',
    ...g.perks.map(id => tag(pacts[id][0], 'mint')), ...g.signs.map(id => tag(vows[id][0], 'tint')),
    ...g.augments.map(a => tag(trail.boon({ name: gearText.omen[a.card][0], n: Math.ceil((a.end - g.tick) / 60) }), 'mint')),
    ...g.arms.filter(w => w.mastery).map(w => tag((mastery[w.id] || trail.lesson)[0], 'tint'))]
  return `<div class="stats">${stats.map(row => key(...row)).join('')}</div>
    <div class="abilities">${talents.join('')}</div>
    <div class="abilities">${g.relics.map(id => stamp(id, '', 'evo')).join('')}</div>`
}

function gearDetails(g, result) {
  const list = [...g.arms, ...g.shades]
  const total = list.reduce((sum, w) => sum + w.damage, 0)
  if (g.pacifist) return `<p class="explain">${esc(relics.mutePaw[1])}</p>`
  return list.map(w => {
    const id = w.id, arm = arms[id]
    const next = weapons[id].charm
    const title = weaponName(w)
    const value = w.evolved || w.crowned ? ui.evolved : ui.lv({ n: w.rank })
    const ready = canEvolve(g, w)
    const pct = total ? Math.round(100 * w.damage / total) : 0
    const status = w.crowned ? gearText.crown[1] : w.school ? gearText.form({ n: w.school.length }) : w.shadow ? arm[1] : w.union ? forge.pairs[w.union][1] : ready ? ui.ready :
      w.scroll ? arms.scroll[3] : w.evolved ? arm[3] : matchText(id)
    const boosts = Object.entries(w.boost).filter(([, n]) => n).map(([stat, n]) => tag(forge.statRank({ name: forge.stat[stat], n }))).join('')
    return `<div class="gear-line">${stamp(weaponIcon(w), '', w.evolved ? 'evo' : '')}
      <div><b>${title}</b> <small>${value} ${w.limit ? ui.plus({ n: w.limit }) : ''}</small>
        ${result ? `<div class="damage"><i style="width:${pct}%;background:${weapons[id].color}"></i></div>` :
          `<p class="${ready ? 'lit' : ''}">${status}</p>${boosts ? `<div class="abilities">${boosts}</div>` : ''}`}</div>
        ${result ? `<strong>${Math.round(w.damage)}</strong>` : w.evolved ? icon('check') : next ? pic(next) : ''}
      </div>`
  }).join('')
}

function task(g) {
  const goal = objective(g)
  if (!goal) return ''
  return tag(trek.aim({ task: trek.target[goal.target], count: quantity(progressOf(g, goal.target), goal.need) }), 'mint') +
    tag(trip.goal({ time: clock(g.duration) }))
}

function squadDetails(g, result) {
  return g.members.map(m => `<section class="squad-report">
    <div class="row">${pic(m.hero)}<h3>${heroes[m.hero][0]}</h3>${tag(ui.lv({ n: m.level }))}
    ${tag(m.outcome ? trail.rest : ui.count({ n: Math.ceil(m.p.hp), max: m.s.hp }), 'mint')}</div>
    ${result ? '' : tacticButton(m)}
    ${gearDetails(m, result)}
    <div class="abilities">${Object.entries(m.charms).map(([id, n]) => stamp(id, n)).join('')}</div>
  </section>`).join('')
}

export function pause(g, demo) {
  return `${heading(ui.paused, 'resume', round('settings', page.settings, 'gear'))}
    <div class="sheet">
      <div class="split">
        <section>
          <div class="row">
            ${pic(g.hero)}<div><h3>${heroes[g.hero][0]} <small>${ui.lv({ n: g.level })}</small></h3>
            <p>${g.story ? trek.pages[g.story][0] : lands[g.stage][0]} · ${clock(g.time)}</p></div>
            <span class="spacer"></span>${money(g.fish)}
          </div>
          <p class="trait"><strong>${esc(heroes[g.hero][2])}</strong>${esc(heroes[g.hero][3])}
            ${g.trait.feast ? tag(ui.canCount({ n: g.meals }), 'mint') : ''}</p>
          <div class="abilities">${task(g)}</div>
          <div class="abilities">${action('pace', ui.paceLabel({ n: g.pace }), 'ghost')}
            ${g.relics.includes('shuffle') ? action('shuffle', trail.switch({ label: trail.random, state: g.shuffle ? ui.on : ui.off }), 'ghost') : ''}
            ${g.relics.includes('guide') ? action('manual', trail.guide, 'ghost') : ''}</div>
          ${g.signs.length ? `<details class="sign-list"><summary>${book.effects}</summary>
            ${g.signs.map(id => `<p><b>${esc(vows[id][0])}</b> ${esc(vows[id][1])}</p>`).join('')}</details>` : ''}
          ${storyProgress(g)}
          ${g.form ? `<p>${esc(camp.forms[g.form][1])}</p>` : ''}
          ${details(g)}
        </section>
        <section>
          ${gearDetails(g, false)}
          <div class="abilities">${Object.entries(g.charms).map(([id, n]) => stamp(id, n)).join('')}</div>
          ${squadDetails(g, false)}
          ${g.autoCash || g.members.some(m => m.autoCash) ? action('stopCash', trail.stopCash, 'ghost') : ''}
          ${g.autoLimit || g.members.some(m => m.autoLimit) ? action('stopAuto', trip.stopAuto, 'ghost') : ''}
        </section>
      </div>
      ${demo ? `<p class="explain">${ui.demoHint}</p>` : ''}
    </div>
    <div class="foot">
      ${action('quit', ui.quit, 'ghost')}${!demo ? action('suspend', trip.save, 'ghost') : ''}
      ${!g.dawn ? action('atlas', pic('atlas') + ui.map, 'ghost') : ''}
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
  const earned = !report ? tag(ui.demoHint) : g.story ? tag(trek.gained({ n: report.reward }), 'mint') :
    money(report.reward) + (report.pearls ? tag(camp.gained({ n: report.pearls }), 'mint') : '')
  return `<div class="sheet">
    ${g.reapers && g.outcome === 'won' ? `<div class="sunrise">${pic('crown')}<div><b>${patrol.sunrise}</b><small>${patrol.dawn}</small></div>${pic(g.hero)}</div>` : ''}
    <h2 class="ending">${title}</h2>
    ${recruits}
    <div class="split result">
      <section>
        <div class="row settlement">${pic(g.hero)}
          <div><h3>${g.story ? trek.pages[g.story][0] : lands[g.stage][0]}</h3>
          <p>${ui.elapsed({ time: clock(g.time) })}</p>
          ${earned}</div>
        </div>
        <div class="abilities">${task(g)}</div>
        <div class="stats">
          ${key(page.kills, g.kills)}${key(page.level, g.level)}${key(ui.rescue, g.allies.length)}
          ${key(ui.boss, g.bossKills)}${key(ui.best, g.bestStreak)}${key(patrol.gained, g.goldBonus)}
        </div>
      </section>
      <section>
        <b>${ui.damage}</b>${gearDetails(g, true)}${squadDetails(g, true)}
      </section>
    </div>
    <div class="abilities">${news.map(text => tag(text, 'tint')).join('')}</div>
  </div>
  <div class="foot">
    ${action('home', ui.return, 'ghost')}
    ${g.story ? action('adventure', trek.back, 'ghost') : ''}
    ${report && report.nextMap ? action('nextStage', ui.nextStage, 'ghost') : ''}
    ${g.story && report.next ? primary('chapter', trek.next, `data-id="${report.next}"`) : primary('retry', report ? ui.retry : ui.startNow)}
  </div>`
}
