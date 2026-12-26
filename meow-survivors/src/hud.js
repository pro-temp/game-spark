import { gearText, nightbook as book, trail, ui, arms, charms, foes, lands, heroes, relics, expedition as trip, forge, camp, trek, patrol, peakText, escapeHTML as esc } from './copy.js'
import { peakWeapons } from './expansions/cloudPeak/catalog.js'
import { activePad, gateY, peakFacing, springs, hotSpring } from './expansions/cloudPeak/landscape.js'
import { objective, progressOf } from './voyage.js'
import { secrets } from './collection.js'
import { formName } from './camp.js'
import { distance2, evolvedIcon, dropIcon, MAX_WEAPONS, MAX_CHARMS } from './data.js'
import { canEvolve, xpTarget } from './rewards.js'
import { $, action, clock, quantity, fill, images, portrait, stamp, tag, pic } from './widgets.js'

export function weaponIcon(w) {
  if (w.crowned) return 'tideCrown'
  if (w.shadow) return 'shade-' + w.id
  if (w.scroll) return evolvedIcon('scroll')
  return w.union || (w.evolved ? evolvedIcon(w.id) : w.id)
}

export function placeIcon(site) {
  if (site.kind === 'passage' || site.kind === 'exit') return 'portal'
  if (site.kind === 'spark' || site.kind === 'beacon') return site.kind
  if (site.kind === 'tower' && site.frost && !site.done) return 'iceTower'
  return dropIcon(site)
}
export function placeName(site) {
  switch (site.kind) {
    case 'cloudPad': return peakText.pad({ name: peakText.zones[site.zone] })
    case 'peakCache': return peakText.cache({ name: arms[site.id][0] })
    case 'cloudSeal': return peakText.barrier({ name: peakText.sites[site.id], weapon: arms[site.weapon][2] })
    case 'altar': return peakText.sites[site.id]
    case 'abyssGate': return peakText.door({ n: site.index + 1, time: clock(site.at) })
    case 'duel': return book.rival({ name: foes[site.type][0] })
    case 'lever': return book.lever
    case 'mark': return trail.mark({ n: site.index + 1 })
    case 'gate': return trail.gate
    case 'hatch': return trail.hatch
    case 'tower': return site.done ? trip.towerLit : trip.tower
    case 'relic': return relics[site.id][0]
    case 'shop': return trip.shop
    case 'charm': return charms[site.id][0]
    case 'beacon': return patrol.beacon({ n: site.index + 1, time: clock(site.at) })
    case 'spark': return patrol.spark({ n: site.index + 1 })
    case 'exit': case 'passage': return patrol[site.kind]
    default:
      if (['creel', 'evoBox', 'charmBox'].includes(site.id)) return camp.suppliesList[site.id][0]
      if (site.id === 'choice') return forge.choose
      if (site.id === 'chest') return site.source === 'elite' ? forge.silver : forge.gold
      return heroes[site.id][0]
  }
}

export const stepsAway = (site, p) => trip.distance({ n: Math.ceil(Math.sqrt(distance2(site, p)) / 32) })

function slotRow(items, size) {
  const slots = Array.from({ length: size }, (_, i) =>
    i < items.length ? items[i] : '<span class="empty-slot"></span>')
  return `<div class="load-row">${slots.join('')}</div>`
}

export function pack(g) {
  const weapons = g.pacifist ? [stamp('mutePaw')] : g.arms.slice(0, MAX_WEAPONS).map(w => {
    const style = w.union || w.evolved || w.crowned ? 'evo' : ''
    return stamp(weaponIcon(w), w.rank, style + (canEvolve(g, w) ? ' ready' : ''))
  })
  const trinkets = Object.entries(g.charms).slice(0, MAX_CHARMS).map(([id, n]) => stamp(id, n))
  return slotRow(weapons, MAX_WEAPONS) + slotRow(trinkets, MAX_CHARMS)
}

function message(e) {
  switch (e.kind) {
    case 'sealBreak': return e.count === 3 ? peakText.opened : peakText.broken({ name: peakText.sites[e.id], n: e.count })
    case 'gateOpen': return e.count === 3 ? peakText.completed : peakText.passed({ n: e.count })
    case 'region': case 'travel': return peakText.zones[e.zone]
    case 'trial': return trail.trial
    case 'rated': return trail.rated({ n: e.n, name: trail.grades[e.grade] })
    case 'omenCard': return gearText.omen[e.card][0]
    case 'route': return trip.route[e.id]
    case 'daybreak': return trail.banner
    case 'toll': return trail.needFish
    case 'dive': return trail.cove
    case 'victory': case 'duel': case 'cardBoss': return trail[e.kind]
    case 'awaken': return patrol.awaken({ name: formName(e.hero, e.form) })
    case 'fever': case 'inside': case 'outside': return patrol[e.kind]
    case 'passage': return patrol.opened
    case 'roomPrize': return patrol.prize
    case 'cycle': return patrol.cycle({ n: e.count })
    case 'chance': return patrol.chance[e.id]
    case 'beacon': return patrol.lit({ n: e.count, bonus: e.count * 16 })
    case 'warden': return patrol.warden({ n: e.count })
    case 'spark': return patrol.spark({ n: e.count })
    case 'secret': return camp.secret({ name: heroes[secrets[e.id].hero][0] })
    case 'zoom': return heroes[e.hero][2]
    case 'coach': return book.coached({ name: (arms[e.id] || charms[e.id])[0], rank: e.rank })
    case 'purse': return e.amount ? book.gained({ n: e.amount }) : book.firework({ n: e.bonus })
    case 'item': return ui.pickup[e.id] || charms[e.id][0]
    case 'boss': return foes[e.type][0]
    case 'midnight': return e.sealed ? trip.vulnerable : trip.arrival
    case 'autoChest': return trip.autoChest({ count: e.count })
    case 'trail': return trip.trail
    case 'keeper': return trip.keeper
    case 'friend': return trip.friend({ name: heroes[e.id][0] })
    case 'combo': return e.count <= 100 || e.count % 1000 === 0 ? ui.combo({ n: e.count }) : ''
    case 'wave': case 'ring': case 'elite': case 'treasure': case 'barrier': case 'revive':
    case 'crescent': case 'wall': return ui[e.kind]
    default: return ''
  }
}

function peakHint(g) {
  if (g.map.layout === 'abyss') {
    if (g.boss || g.abyssGates === 3) return ''
    if (g.abyssGates && g.p.y * peakFacing(g) > gateY(g.abyssGates - 1) - 50) return peakText.nextGate({ n: g.abyssGates + 1 })
    const time = g.map.patrol.captains[g.abyssGates] * 60
    if (g.elapsed < 7) return lands[g.stage][1]
    return time - g.elapsed < 30 ? peakText.gateTime({ time: clock(time) }) : ''
  }
  if (g.dawn) return ''
  const pad = g.sites.find(s => s.kind === 'cloudPad' && activePad(g, s) && distance2(s, g.p) < 99 ** 2)
  if (pad) return peakText.stepOn({ name: peakText.zones[pad.zone] })
  const near = g.sites.find(s => !s.done && (s.kind === 'cloudSeal' || s.kind === 'peakCache' || s.kind === 'altar') &&
    distance2(s, g.p) < 235 ** 2)
  const seal = near || g.pin
  if (seal && seal.kind === 'cloudSeal') {
    const [weapon, , result] = arms[seal.weapon]
    return peakText.hint({ weapon, charm: charms[peakWeapons[seal.weapon].charm][0], result })
  }
  if (near && near.kind === 'altar') return g.peak.seals.length < 3 ? peakText.core : peakText.summon
  if (near && near.kind === 'peakCache' && distance2(g.p, near) < 46 ** 2) return peakText.noSlot
  if (g.peak.zone === 'spring' && springs.some(x => (g.p.x * peakFacing(g) - x) ** 2 + g.p.y ** 2 < 132 ** 2)) {
    return hotSpring(g.tick) ? peakText.bath : peakText.cold
  }
  return g.time < 7 ? lands[g.stage][1] : ''
}

export class Hud {
  signature = ''
  note = ''
  until = 0
  priority = 0
  hp = document.querySelector('.bar.hp i')
  xp = document.querySelector('.bar.xp i')
  shield = $('boss').querySelector('i')
  bossName = $('boss').querySelector('span')

  constructor(g, demo, settings) {
    this.settings = settings
    $('demo').hidden = !demo
    $('demo').innerHTML = demo ? `<div>${ui.titleDemo}<small>${ui.demoHint}</small></div>
      ${action('takeover', ui.takeover, 'gold')}${action('official', ui.startNow, 'ghost')}` : ''
    $('shout').textContent = ''
    $('tip').textContent = ''
    const wheel = $('wheel')
    const wheelIcons = ['xp', 'foe4', 'lantern', 'ice', 'choice', 'can', 'silver', 'trial', 'moth', 'coin']
    this.stepAngle = 360 / wheelIcons.length
    wheel.innerHTML = wheelIcons.map((id, i) =>
      `<span style="--angle:${i * this.stepAngle}deg">${pic(id)}</span>`).join('') + '<i></i>'
    fill(wheel)
    this.update(g)
  }

  notify(g) {
    for (const e of g.events) {
      const note = message(e)
      if (!note) continue
      const priority = ['midnight', 'cycle', 'secret', 'awaken', 'inside', 'sealBreak', 'gateOpen'].includes(e.kind) ? 5 :
        ['boss', 'revive', 'barrier', 'chance'].includes(e.kind) ? 3 : e.kind === 'combo' ? 1 : 2
      if (priority < this.priority && this.until > g.motionTime) continue
      this.note = note
      this.priority = priority
      this.until = g.motionTime + 1.75
    }
  }

  update(g) {
    const p = g.p
    const face = portrait(g.hero, g.form)
    if (face !== this.face) {
      this.face = face
      $('face').src = images[face].src
    }
    const gear = pack(g)
    $('rank').textContent = ui.lv({ n: g.level })
    if (this.signature !== gear) {
      this.signature = gear
      $('loadout').innerHTML = gear
      fill($('loadout'))
    }
    this.hp.style.transform = `scaleX(${g.healthRatio})`
    this.xp.style.transform = `scaleX(${g.pledged ? g.pawnXP / 8 : Math.min(1, g.xp / xpTarget(g.level))})`
    $('hp-value').textContent = g.pledged ? book.pouch({ n: g.fish }) : ui.count({ n: Math.ceil(p.hp), max: g.s.hp })
    $('life').textContent = g.lives ? ui.livesLeft({ n: g.lives }) : ''
    $('clock').textContent = clock(g.time)
    const pace = $('pace')
    pace.textContent = ui.pace({ n: g.pace })
    pace.title = g.relics.includes('windup') ? ui.paceLabel({ n: g.pace }) : ui.windupHint
    pace.setAttribute('aria-label', pace.title)
    pace.classList.toggle('fast', g.pace > 1)
    const goal = objective(g)
    const task = goal && trek.aim({ task: trek.target[goal.target], count: quantity(progressOf(g, goal.target), goal.need) })
    const side = g.dive || g.encounter
    const timer = side && side.duel ? book.rival({ name: foes[side.duel][0] }) :
      side && (g.dive ? trail.timer : trail.hunt)({ time: clock(Math.ceil(side.limit - side.ticks / 60)) })
    $('objective').textContent = timer || (g.dawn ? trip.chase : g.room ? patrol.room :
      g.map.layout === 'mountain' ? peakText.progress({ n: g.peak.seals.length }) :
      g.mode === 'endless' ? ui.nextRound({ n: g.round + 1 }) : goal ? task : '')
    $('kills').textContent = g.kills
    $('fish').textContent = g.fish
    $('boss').hidden = !g.boss
    if (g.boss) {
      this.bossName.textContent = g.boss.shield > 0 ? ui.barrier : foes[g.boss.type][0]
      this.shield.style.transform = `scaleX(${Math.max(0, g.boss.hp / g.boss.max)})`
      this.shield.classList.toggle('shield', g.boss.shield > 0)
    }
    const beacon = g.challenge === 'relay' && g.sites.find(s => s.kind === 'beacon' && s.index === g.beacons)
    const hint = g.challenge === 'relay' ? patrol.beaconHint : g.challenge === 'watch' ? patrol.watchHint :
      g.map.hidden ? trail.hiddenTip : g.challenge || g.map.special ? lands[g.stage][1] : g.story ? patrol.chapter : ''
    const tip = g.peak ? peakHint(g) : g.room ? patrol.explore :
      beacon && g.elapsed < beacon.at && distance2(g.p, beacon) < 95 ** 2 ? patrol.timeToLight({ n: beacon.index + 1, time: clock(beacon.at) }) :
      g.time < 7 ? hint : ''
    $('tip').textContent = this.settings.tips ? tip : ''
    if (this.pin !== g.pin || this.seals !== g.seals || this.dawn !== g.dawn) {
      const route = $('route')
      route.hidden = g.dawn || !g.pin && !g.seals
      route.innerHTML = (g.pin ? `${pic(placeIcon(g.pin))}<b>${esc(placeName(g.pin))}</b><small></small>` : '') +
        (g.seals ? `${pic(g.seals === 3 ? 'seal' : 'lit')}<b>${quantity(g.seals, 3)}</b>` : '')
      fill(route)
      this.pin = g.pin
      this.seals = g.seals
      this.dawn = g.dawn
    }
    if (g.pin) $('route').querySelector('small').textContent = stepsAway(g.pin, g.p)
    $('shout').textContent = g.motionTime < this.until && this.note !== ui.barrier ? this.note : ''
    const buffs = Object.keys(ui.buff).filter(id => g[id] > 0)
    const active = buffs.map(id => tag(ui.buff[id], 'mint'))
    const armsExtra = g.arms.length - MAX_WEAPONS, charmsExtra = Object.keys(g.charms).length - MAX_CHARMS
    if (armsExtra > 0) active.push(tag(ui.countAction({ label: ui.weapon, n: ui.plus({ n: armsExtra }) }), 'tint'))
    if (charmsExtra > 0) active.push(tag(ui.countAction({ label: ui.charm, n: ui.plus({ n: charmsExtra }) }), 'tint'))
    if (g.mode === 'endless' && task) active.push(tag(task, 'mint'))
    if (g.trialTimer) active.push(tag(trail.trialCount({ n: g.trialScore, sec: Math.ceil(g.trialTimer) }), 'tint'))
    const wheel = $('wheel')
    wheel.hidden = !g.dial
    if (g.dial) {
      const index = Object.keys(patrol.chance).indexOf(g.dial)
      wheel.style.setProperty('--rotation', `${index * this.stepAngle}deg`)
      for (const [i, child] of Array.from(wheel.children).entries()) child.classList.toggle('winner', i === index)
      active.push(tag(patrol.chance[g.dial], 'mint'))
    }
    if (g.ward) active.push(tag(gearText.ward[g.ward][0], 'mint'))
    if (g.fever) active.push(tag(patrol.streak({ time: Math.ceil(g.fever) }), 'tint'))
    if (g.streak >= 15) active.push(tag(ui.streak({ n: g.streak }), 'tint'))
    const content = active.join('')
    if (content !== this.active) {
      $('effects').innerHTML = content
      this.active = content
    }
  }
}
