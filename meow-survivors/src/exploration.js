import { charmCap } from './arsenal.js'
import { distance2, offset, TAU, stats, KEEPER, regular } from './data.js'
import { clearGates, constrain, layout, landmarkPosition } from './terrain.js'
import { spawn } from './horde.js'
import { burst } from './attacks.js'
import { canAdd } from './forge.js'
import { drawCards, improve, treasury } from './rewards.js'
import { sideTrip } from './routes.js'
import { addPearl, pearlStats, awaken, hideouts, introduce } from './collection.js'

export const shopStock = {
  can: 10, potion: 24, book: 40, nine: 95, pearl: 225, cards: 130,
  sunMirror: 165, tideShell: 165, pinwheel: 100, scope: 100, candle: 100,
  charter: 155, pardon: 70, again: 170
}
const rares = ['sunMirror', 'tideShell', 'pinwheel', 'scope', 'candle']
export function stockFor(g) {
  const stock = ['can', 'potion', 'book', 'nine']
  if (!g.story) stock.push('pearl')
  if (!g.signs.includes('solitary')) {
    const options = rares.filter(id => canAdd(g, id))
    if (options.length) stock.push(options[g.round % options.length])
  }
  if (g.cards && g.availableCards.some(id => !g.signs.includes(id))) stock.push('cards')
  if (g.flags.includes('mirror')) {
    if (!g.usedBoxes.includes('evoBox') && !g.signs.includes('solitary')) stock.push('charter')
    stock.push('pardon')
  }
  if (g.mode === 'endless' && g.round) stock.push('again')
  return stock
}

export function survey(g) {
  const pos = (angle, radius) => landmarkPosition(g, angle, radius)
  g.sites = []
  g.seals = 0
  g.pin = null
  g.stock = stockFor(g)
  g.shelf = g.stock.slice()
  if (g.relics.includes('till') || g.story) g.sites.push({ ...pos(-1.2, 840), kind: 'shop', id: 'merchant' })
  if (!g.story) {
    for (const [i, id] of g.map.relics.entries()) {
      if (g.relics.includes(id) && !g.map.hidden) continue
      const where = id === 'windup' ? { x: 85, y: 0 } : id === 'chart' ? { x: -98, y: 40 } :
        id === 'thread' ? { x: 3750, y: 0 } : pos(i * 2.34 - .33, 570 + 310 * i)
      g.sites.push({ ...where, kind: 'relic', id })
    }
    if (g.stage === 5 && g.flags.includes('mirror')) g.sites.push({ ...pos(.42, 1355), kind: 'gate', id: 'portal' })
    if (g.bonus === 'lagoon') g.drop('creel', pos(.6, 148))
  }
  if (g.bonus === 'winds' || g.challenge === 'wheels') {
    for (let i = 0; i < (g.challenge ? 6 : 4); i++) {
      g.sites.push({ ...pos(i * 1.58 - g.region * 1.24, 605 + i * 74), kind: 'mark', id: 'pinwheel', index: i })
    }
  }
  if (!g.story) {
    if (g.stage < 4) {
      const id = hideouts[g.stage]
      if (!g.secrets.includes(id)) g.sites.push({ ...pos(-.82, 1560), kind: 'hatch', id: 'box', key: id })
    }
    if (g.relics.includes('thread') && !g.map.hidden && !g.map.special) {
      for (const [i, id] of ['north', 'south', 'west', 'east'].entries()) {
        g.sites.push({ ...pos(i * 1.57, 2600 + i * 308), kind: 'charm', id })
      }
    }
    if (g.stage === 8 || g.bonus === 'lesson' || g.map.special === 'suite') {
      g.sites.push({ ...pos(.4, 918), kind: 'charm', id: 'mimic' })
    }
  }
  const marks = g.map.goal && g.map.goal[0] === 'tokens' && !g.map.hidden && g.challenge !== 'wheels' ? g.map.goal[1] : 0
  for (let i = 0; i < marks; i++) {
    const where = g.challenge === 'ascent' ? { x: (i % 2 ? -1 : 1) * 120, y: (g.turn ? 1 : -1) * (620 + 660 * i) } :
      g.challenge === 'maze' ? { x: (i - 2) * 360, y: i % 2 ? 380 : -380 } :
      g.map.special === 'suite' ? { x: i % 2 ? 395 : -395, y: (i - 2) * 360 } :
      pos(i * TAU / marks + .28, 880 + 160 * i)
    if (g.turn && (g.challenge === 'maze' || g.map.special === 'suite')) { where.x *= -1; where.y *= -1 }
    g.sites.push({ ...where, kind: 'mark', id: g.challenge === 'kiln' ? 'fire' : 'spark', index: i })
  }
  if (g.challenge === 'relay') {
    for (let i = 0; i < 6; i++) {
      g.sites.push({ ...pos(i * 1.28 + .25, 680 + i * 182), kind: 'beacon', id: 'lit', index: i, at: i * 125 })
    }
  } else if ((regular(g.stage) || g.challenge === 'watch') && (!g.story || g.story === 'ferry' || g.challenge === 'watch')) {
    for (let i = 0; i < 3; i++) {
      g.sites.push({ ...pos(i * TAU / 3 + .68, 2140 + i * 235), kind: 'tower', id: 'tower', guard: false, frost: g.challenge === 'watch' })
    }
  }
  const gifts = g.loot.ground.slice()
  for (let i = 0; gifts.length && i < (g.bonus === 'vault' ? 6 : 3); i++) {
    const id = gifts.splice(Math.floor(g.rng() * gifts.length), 1)[0]
    const place = pos(i * 2.4 + 1.45, 645 + 235 * i)
    if (g.loot.exclude.includes(id)) g.drop('coin', place, 35)
    else g.sites.push({ ...place, kind: 'charm', id })
  }
}

// Reopen the same stall, without duplicating map charms, rescued cats,
// discovered rooms or main-stage bells. Trials must be completed each lap.
export function revisit(g) {
  g.stock = stockFor(g)
  g.shelf = g.stock.slice()
  g.beacons = g.wardens = 0
  for (const site of g.sites) {
    if (['shop', 'beacon', 'mark'].includes(site.kind)) site.done = false
    if (g.challenge === 'watch' && site.kind === 'tower') {
      Object.assign(site, { id: 'tower', done: false, guard: false })
    }
  }
  if (g.map.layout === 'rotor') clearGates(g)
}

function claim(g, site) {
  site.done = true
  if (g.pin === site) g.pin = null
  if (site.kind === 'charm') {
    g.bans = g.bans.filter(id => id !== site.id)
    if (g.charms[site.id] >= charmCap(site.id)) g.drop('coin', site, 35)
    else {
      improve(g, { kind: 'charm', id: site.id, rank: (g.charms[site.id] || 0) + 1 })
      g.event('item', site, { id: site.id })
    }
    return
  }
  if (!g.relics.includes(site.id)) {
    g.relics.push(site.id)
    g.found.push(site.id)
  }
  if (site.id === 'thread') g.tokens++
  if (site.id === 'till') g.sites.push({ ...landmarkPosition(g, -1.2, 840), kind: 'shop', id: 'merchant' })
  if (site.id === 'oracle') g.extraSign = g.elapsed + 4
  for (const cat of [g, ...g.members]) {
    if (site.id === 'fox') cat.lives++
    awaken(cat)
    cat.s = stats(cat)
  }
  g.menu = { type: 'relic', cards: [{ kind: 'relic', id: site.id }] }
  g.event('relic', site)
}

export function ring(g, guardian) {
  const site = guardian.site
  site.done = true
  site.id = 'lit'
  const watch = g.challenge === 'watch'
  if (watch) {
    g.wardens++
    for (const e of g.enemies) if (e.type === KEEPER && e.hp > 0) {
      const fraction = e.hp / e.max
      e.max = Math.ceil(e.baseMax * (2.4 + g.wardens * 1.35))
      e.hp = Math.ceil(e.max * fraction)
      e.damage += 3
    }
  }
  else g.seals++
  const count = watch ? g.wardens : g.seals
  if (g.pin === site) g.pin = null
  g.drop('chest', guardian, 1, 'tower')
  if (count === 1 && !g.story && !watch) {
    const portal = constrain(g, offset(site, g.turn ? Math.PI : 0, 380), 48)
    g.sites.push({ ...portal, kind: 'passage', id: 'box' })
    g.event('passage', portal)
  }
  if (count === 3) {
    if (!g.story) introduce(g, 'keeper')
    g.drop('choice', offset(guardian, Math.PI / 2, 49))
  }
  g.vacuum()
  g.event(watch ? 'warden' : 'tower', site, { count })
  g.menu = { type: 'tower', cards: [{ kind: 'tower', id: count === 3 ? 'seal' : 'lit' }] }
}

export function trade(g, item) {
  if (!g.stock.includes(item) || g.fish < shopStock[item]) return false
  if (rares.includes(item) && (!canAdd(g, item) || g.signs.includes('solitary'))) return false
  if (item === 'charter' && (g.usedBoxes.includes('evoBox') || g.signs.includes('solitary'))) return false
  if (item === 'cards' && !drawCards(g, g.flags.includes('mirror'))) return false
  g.fish -= shopStock[item]
  g.stock.splice(g.stock.indexOf(item), 1)
  switch (item) {
    case 'can': g.heal(g.s.hp); break
    case 'potion': g.vacuum(); g.freeze = 7; break
    case 'book': g.rolls += 3; g.banish += 2; break
    case 'nine': g.lives++; break
    case 'pardon': g.bans = []; g.banish += 2; break
    case 'charter': treasury(g, 'evoBox'); break
    case 'again': g.lives++; g.heal(g.s.hp); g.p.invuln = 5; break
    case 'pearl': {
      const id = g.pick(pearlStats)
      addPearl(g.dice, id)
      addPearl(g.earnedDice, id)
      g.s = stats(g)
      g.lastPearl = id
      break
    }
    default: if (rares.includes(item)) improve(g, { kind: 'arm', id: item, rank: 1 })
  }
  if (!g.stock.length) g.sites.find(s => s.kind === 'shop').done = true
  return true
}

function warp(g, pos) {
  g.pin = null
  Object.assign(g.p, { x: pos.x, y: pos.y, invuln: 1.5 })
  for (const ally of g.allies) Object.assign(ally, { x: pos.x, y: pos.y })
}

function enterRoom(g, gate) {
  const center = { x: gate.x, y: gate.y - 5100 }
  g.room = { ...center, lit: 0, key: hideouts[g.stage] || '' }
  warp(g, center)
  g.sites.push({ ...offset(center, Math.PI / 2, 330), kind: 'exit', id: 'box' })
  for (let i = 0; i < 3; i++) {
    g.sites.push({ ...offset(center, i * TAU / 3 - .5, 212), kind: 'spark', id: 'lit', index: i })
  }
  g.event('inside', center)
}

export function leaveRoom(g) {
  const gate = g.sites.find(s => s.kind === 'passage')
  g.sites = g.sites.filter(s => s.kind !== 'spark' && s.kind !== 'exit')
  gate.done = g.room.lit === 3
  g.room = null
  warp(g, offset(gate, Math.PI / 2, 90))
  g.event('outside', g.p)
}

export function visibleSite(g, site) {
  if (g.dive) return false
  if (g.room) return site.kind === 'exit' || site.kind === 'spark'
  return true
}

function ignite(g, site) {
  if (site.kind === 'spark') {
    if (g.room.lit !== site.index) return
    g.room.lit++
    if (g.room.lit === 3) {
      g.rooms++
      if (g.room.key) introduce(g, g.room.key)
      g.drop('choice', g.p)
      g.event('roomPrize', g.p)
    } else g.event('spark', site, { count: g.room.lit })
  } else {
    if (g.beacons !== site.index || g.elapsed < site.at) return
    g.beacons++
    g.event('beacon', site, { count: g.beacons })
    g.drop(g.beacons % 2 ? 'chest' : 'choice', site, 1, 'tower')
    g.heal(20)
  }
  site.done = true
  if (g.pin === site) g.pin = null
  g.event('burst', site, { r: 130, color: '#ffd788' })
}

export function explore(g) {
  if (g.dawn || g.encounter || g.dive) return
  for (const site of g.sites) {
    if (site.done || !visibleSite(g, site)) continue
    const d = distance2(site, g.p)
    if (site.kind === 'shop') {
      if (d > 116 ** 2) site.visited = false
      if (d < 61 ** 2 && !site.visited) {
        site.visited = true
        g.menu = { type: 'shop', cards: [] }
        if (g.pin === site) g.pin = null
        return
      }
    } else if (site.kind === 'tower') {
      if (d < 225 ** 2 && !site.guard) {
        const e = spawn(g, KEEPER, site)
        if (g.challenge === 'watch') {
          e.baseMax = e.max
          e.hp = e.max = Math.ceil(e.hp * (2.4 + g.wardens * 1.35))
          e.damage += 5 + g.wardens * 3
        }
        e.site = site
        site.guard = true
        g.event('keeper', e)
      }
    } else if (d < 48 ** 2) {
      if (site.kind === 'passage') return enterRoom(g, site)
      if (site.kind === 'hatch') {
        introduce(g, site.key)
        site.done = true
        if (g.pin === site) g.pin = null
        g.drop('charmBox', site)
        return
      }
      if (site.kind === 'gate') {
        if (g.boss || g.enemies.some(e => e.site)) return
        site.done = true
        g.dive = { origin: { x: g.p.x, y: g.p.y }, ticks: 0, limit: sideTrip.seconds, drops: g.drops }
        g.drops = []
        for (const cat of [g, ...g.members]) cat.shots.length = cat.zones.length = 0
        g.enemies.length = g.hostile.length = g.hazards.length = 0
        warp(g, { x: 0, y: g.p.y - 32000 })
        g.event('dive', g.p)
        return
      }
      if (site.kind === 'mark') {
        if (site.index !== g.tokens) continue
        if (g.challenge === 'kiln') {
          if (g.fish < 35) {
            if (g.tick % 90 === 0) g.event('toll', site)
            return
          }
          g.fish -= 35
        }
        site.done = true
        g.tokens++
        if (g.map.layout === 'rotor') {
          layout(g)
          clearGates(g)
        }
        g.pin = g.sites.find(s => s.kind === 'mark' && s.index === g.tokens) || null
        g.drop(g.tokens % 2 ? 'chest' : 'charmBox', site, 1, 'tower')
        g.event('burst', site, { r: 180, color: g.map.color })
        return
      }
      if (site.kind === 'exit') return leaveRoom(g)
      if (site.kind === 'spark' || site.kind === 'beacon') {
        ignite(g, site)
        continue
      }
      claim(g, site)
      if (g.menu) return
    }
  }
  if (g.cards && g.elapsed >= g.extraSign) {
    g.extraSign = Infinity
    drawCards(g)
  }
}

function lamp(g, angle) {
  g.enemies.push({ ...constrain(g, offset(g.p, angle, 188 + g.rng() * 72), 50), id: ++g.serial, type: -1,
    lantern: true, r: 15, hp: 1, max: 1, slow: 0, shield: 0 })
}

export function lootLamp(g, e) {
  g.lamps++
  g.roundLamps++
  if (g.signs.includes('lanternRain')) g.drop('xp', e, 8)
  if (g.signs.includes('nightJob')) g.fish += 12
  if (g.bonus === 'orchard') {
    g.drop('can', offset(e, 1, 65))
    if (!(g.lamps % 5)) g.drop('charmBox', offset(e, 2, 77))
  }
  if (g.challenge === 'drought') g.drop('xp', offset(e, 1, 38), 37)
  const id = g.lamps % 32 === 22 ? 'evoBox' : g.lamps % 18 === 8 ? 'choice' : g.lamps % 5 === 1 ? 'fever' :
    g.pick(['can', 'potion', 'candy', 'purse', 'ice', 'nova', 'omenCard', 'trial', 'charmBox', 'creel'])
  g.drop(id, e)
  g.drop('coin', offset(e, g.rng() * TAU, 38), 3)
  g.event('burst', e, { r: 53, color: '#ffb749' })
}

const chances = ['rain', 'pack', 'lanterns', 'snow', 'parcel']
function surprise(g) {
  const bad = g.rng() < .34 / (1 + g.s.luck)
  const id = bad ? 'pack' : g.pick(chances.filter(key => key !== 'pack' && key !== g.lastChance))
  g.lastChance = id
  g.nextChance = (Math.floor(g.time / 60) + 1) * 60
  g.dial = null
  const angle = g.rng() * TAU
  if (id === 'snow') { g.freeze = 6; g.vacuum() }
  if (id === 'parcel') g.drop('choice', offset(g.p, angle, 115))
  if (id === 'rain') {
    for (let i = 0; i < 20; i++) g.drop(i % 2 ? 'xp' : 'coin', offset(g.p, angle + i * .5, 90 + i * 8), 6)
  }
  if (id === 'lanterns') for (let i = 0; i < 6; i++) lamp(g, angle + i * TAU / 6)
  if (id === 'pack') for (let i = 0; i < 3; i++) spawn(g, g.map.crowd[i], offset(g.p, angle + i * TAU / 3, 380), true)
  g.event('chance', g.p, { id })
}

export function pulse(g) {
  if (g.dawn || g.dive || g.encounter) return
  if (g.elapsed >= g.nextSpecial) {
    if (g.bonus === 'rail') {
      const ticket = { x: g.p.x + (g.turn ? -1 : 1) * 540, y: 60 }
      g.drop('chest', ticket, 1, 'tower')
      for (let i = 0; i < 15; i++) g.drop('xp', offset(ticket, g.turn ? 0 : Math.PI, i * 33), 5)
    }
    if (g.bonus === 'lesson') g.drop(g.nextSpecial % 240 ? 'choice' : 'charmBox', offset(g.p, 0, 118))
    if (g.bonus === 'lagoon') g.drop('creel', offset(g.p, g.rng() * TAU, 140))
    if (g.bonus === 'drums') g.drop('trial', g.p)
    g.nextSpecial += g.bonus === 'rail' ? 50 : 120
  }
  if (g.time >= g.nextLamp) {
    g.nextLamp = g.time + (g.challenge === 'drought' || g.bonus === 'orchard' ? 6 : 19 + g.rng() * 9) * (g.signs.includes('lanternRain') ? .5 : 1)
    if (g.enemies.filter(e => e.lantern).length < 7) lamp(g, g.rng() * TAU)
  }
  if (g.flags.includes('chance')) {
    if (g.time >= g.nextChance) surprise(g)
    else if (g.time >= g.nextChance - 3) g.dial = chances[Math.floor(g.motionTime * 9) % chances.length]
  }
  if (g.signs.includes('tideWard') && g.tick % 1200 === 0) g.p.invuln = Math.max(g.p.invuln, 2)
  if (g.signs.includes('blackIce') && g.tick % 900 === 0) g.freeze = Math.max(g.freeze, 3)
  if (g.signs.includes('tidepool') && g.tick % 2100 === 0) { g.freeze = 2.5; g.vacuum() }
  if (g.signs.includes('meteor') && g.tick % 360 === 0) {
    const target = g.boss || g.pick(g.enemies)
    if (target) burst(g, target, 150, 240 + 7 * g.level, null, '#ff9288', 100)
  }
  if (g.tick % 5400 === 0 && g.relics.includes('compass')) g.vacuum()
  if (g.tick % 3600 === 0 && g.relics.includes('tide')) g.haste = 9
  if (g.tick % 300 === 0 && g.signs.includes('solar')) {
    burst(g, g.p, 342, 165, null, '#ffd562', 190)
  }
  if (g.bonus === 'market' && (g.tick === 1 || g.tick % 1080 === 0)) {
    const angle = g.rng() * TAU
    for (let i = 0; i < 16; i++) {
      g.drop('coin', offset(g.p, angle + .1 * i, 95 + i * 28), 5)
    }
    g.event('trail', g.p)
  }
}
