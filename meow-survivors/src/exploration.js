import { charmCap } from './arsenal.js'
import { armCap, distance2, offset, TAU, stats, KEEPER, regular, weapons } from './data.js'
import { clearGates, constrain, layout, landmarkPosition } from './terrain.js'
import { platforms, pullLever, transit } from './rail.js'
import { beginEncounter, spawn } from './horde.js'
import { burst } from './attacks.js'
import { canAdd } from './forge.js'
import { drawCards, hasCards, improve, treasury, undertow, charmChoices, evolutionChoices } from './rewards.js'
import { sideTrip } from './routes.js'
import { activePad, peakSurvey } from './expansions/cloudPeak/landscape.js'
import { explorePeak } from './expansions/cloudPeak/encounters.js'
import { addPearl, pearlStats, awaken, hideouts, introduce } from './collection.js'

export const shopStock = {
  can: 10, potion: 24, book: 40, nine: 95, pearl: 225, cards: 130,
  sunMirror: 165, tideShell: 165, pinwheel: 100, scope: 100, candle: 100,
  charter: 155, charmBox: 105, pardon: 70, again: 170, skip: 19, ban: 27, roll: 32, coach: 44,
  mercy: 186, album: 138, shout: 215
}
const rares = ['sunMirror', 'tideShell', 'pinwheel', 'scope', 'candle']
const exclusive = { orchard: 'mercy', lagoon: 'album', drums: 'shout' }
// [Region-relative angle, distance from spawn]. Aim through gaps in the walls
// and alternate ends on the pier and tower. Shorter stages use shorter trips.
export const relicRoutes = {
  cloudPass: [Math.PI + .08, 4450], sealLens: [-.09, 4510],
  springFlask: [1.50, 4690], abyssEmber: [-Math.PI / 2, 6590],
  compass: [2.52, 4400], lucky: [-1.68, 5500], guide: [.81, 6600],
  conch: [-.33, 4600], tide: [1.1, 5600], till: [4.35, 6800],
  fan: [-.33, 4600], fox: [1.4, 5300], deck: [4.35, 6300], sprint: [3.2, 7000],
  sphere: [-.43, 4600], oracle: [1.72, 5600], wrack: [-2.1, 6800],
  zenith: [-.58, 5000], almanac: [2.56, 6800],
  shuffle: [-.33, 4100], visor: [-.76, 4100],
  omen: [-.55, 4400], cipher: [1.68, 4400], bait: [-1.75, 4400], dragonCoat: [2.24, 4400],
  mutePaw: [-.65, 5200], lanternKey: [-2.56, 5200]
}
const delayed = {
  windup: g => g.schoolWave >= 4,
  postbag: g => g.elapsed >= 360 && g.relics.includes('thread'),
  stone: g => g.tokens >= 4,
  flock: g => g.tokens >= 6,
  incense: g => g.duelWon,
  quillCoat: g => g.beacons >= 6,
  pearlCoat: g => g.wardens >= 3,
  mothCoat: g => g.tokens >= 7,
  chimes: g => g.tokens >= 5,
  frostCoat: g => g.roundLamps >= 18
}
export const placedRelics = map => map.relics.filter(id => !delayed[id] && id !== exclusive[map.bonus])
const vendor = g => g.map.layout === 'mountain' || g.relics.includes('till') || g.story || g.signs.includes('pawnshop')
const weaponSale = g => !g.pacifist && !g.signs.includes('solitary')

function restock(g) {
  const stock = []
  const keepsake = exclusive[g.bonus]
  if (keepsake && !g.story && !g.relics.includes(keepsake)) stock.push(keepsake)
  if (vendor(g)) {
    stock.push('can', 'potion', 'book', 'nine')
    if (g.pacifist && !g.usedBoxes.includes('charmBox')) stock.push('charmBox')
    if (!g.story) stock.push(g.mode === 'endless' && g.round ? 'again' : 'pearl')
    if (g.flags.includes('mirror')) {
      stock.push('skip', 'ban', 'roll', 'pardon')
      if (g.cards && hasCards(g)) stock.push('cards')
      if (!g.usedBoxes.includes('evoBox') && weaponSale(g)) stock.push('charter')
    }
    if (weaponSale(g) && !g.signs.includes('pawnshop')) {
      const options = rares.filter(id => canAdd(g, id))
      if (options.length) stock.push(options[g.round % options.length])
    }
  }
  g.stock = stock
  g.shelf = stock.slice()
  g.pawnSale = false
  g.pawnListed = false
  stockFor(g)
}

// A sign can be drawn after the first visit. Add its counter exactly once
// per lap without replenishing services that have already been purchased.
export function stockFor(g) {
  if (g.signs.includes('pawnshop') && !g.pawnListed) {
    const extra = ['coach']
    if (g.pacifist && !g.shelf.includes('charmBox') && !g.usedBoxes.includes('charmBox')) extra.push('charmBox')
    if (weaponSale(g)) {
      const candidates = g.loot.arms.filter(id => canAdd(g, id) && !g.shelf.includes(id))
      for (let i = 0; i < Math.min(4, candidates.length); i++) extra.push(candidates[(i + g.round * 4) % candidates.length])
    }
    g.stock.push(...extra)
    g.shelf.push(...extra)
    g.pawnListed = true
  }
  return g.shelf
}

function coached(g) {
  for (const w of g.arms) {
    if (!g.pacifist && w.rank < armCap(w.id) && !g.bans.includes(w.id)) return { kind: 'arm', id: w.id, rank: w.rank + 1 }
  }
  for (const [id, rank] of Object.entries(g.charms)) {
    if (rank < charmCap(id) && !g.bans.includes(id)) return { kind: 'charm', id, rank: rank + 1 }
  }
}

export function tradePrice(g, item) {
  // Even the smallest full-health advance covers an empty-paw starter
  // box, one coaching session and a few remaining fish.
  const intro = item === 'charmBox' && g.pledged && !Object.keys(g.charms).length
  const base = intro ? 34 : weapons[item] && !shopStock[item] ? 105 : shopStock[item]
  return g.charms.hopMask ? Math.ceil(base / 2) : base
}

// Funds are checked separately. A spent or newly ineligible item is sold
// out even if a prior visit (or a checkpoint) still has it on display.
export function canTrade(g, item) {
  if (!g.stock.includes(item)) return false
  if (item === 'cards') return g.cards && hasCards(g)
  if (item === 'coach') return Boolean(coached(g))
  if (item === 'charmBox') return g.pacifist && !g.usedBoxes.includes(item) && charmChoices(g).length > 0
  if (item === 'charter') return !g.usedBoxes.includes('evoBox') && weaponSale(g) && evolutionChoices(g).length > 0
  if (weapons[item]) return weaponSale(g) && canAdd(g, item) && !g.pawnSale
  return !g.relics.includes(item)
}

function openStall(g) {
  const pos = landmarkPosition(g, -1.2, 840)
  if (g.signs.includes('pawnshop')) {
    // The counter follows a newly acquired sign, even far from the start.
    Object.assign(pos, constrain(g, offset(g.p, -.75, 212), 56))
  }
  g.sites.push({ ...pos, kind: 'shop', id: 'merchant' })
}

export function survey(g) {
  const pos = (angle, radius) => landmarkPosition(g, angle, radius)
  g.sites = []
  g.seals = 0
  g.pin = null
  if (g.peak) peakSurvey(g)
  restock(g)
  if (g.stock.length) openStall(g)
  if (!g.story) {
    for (const id of placedRelics(g.map)) {
      if (g.relics.includes(id) && !g.map.hidden) continue
      const where = id === 'chart' ? { x: -98, y: 40 } :
        id === 'thread' ? { x: 3750, y: 0 } : pos(...relicRoutes[id])
      g.sites.push({ ...where, kind: 'relic', id })
    }
    if (g.bonus === 'vault' && g.flags.includes('mirror')) g.sites.push({ ...pos(.42, 1355), kind: 'gate', id: 'portal' })
    if (g.bonus === 'lagoon') g.drop('creel', pos(.6, 148))
    if (g.relics.includes('bait') && g.map.duel) {
      g.sites.push({ ...pos(2.27, 1210), kind: 'duel', id: 'foe' + g.map.duel, type: g.map.duel })
    }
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
    if (g.relics.includes('thread') && !g.map.hidden && !g.map.special && g.map.layout !== 'abyss') {
      for (const [i, id] of ['north', 'south', 'west', 'east'].entries()) {
        g.sites.push({ ...pos(i * 1.57, 2600 + i * 308), kind: 'charm', id, sealed: true, guard: false })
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
  platforms(g)
}

// Reopen the same stall, without duplicating map charms, rescued cats,
// discovered rooms or main-stage bells. Trials must be completed each lap.
export function revisit(g) {
  restock(g)
  g.beacons = g.wardens = 0
  g.train = null
  if (g.stock.length && !g.sites.some(site => site.kind === 'shop')) openStall(g)
  for (const site of g.sites) {
    if (site.kind === 'shop') {
      site.done = !g.stock.length
      site.visited = false
      if (!g.room) Object.assign(site, constrain(g, offset(g.p, g.turn ? 2.7 : -.45, 255), 56))
    }
    if (site.kind === 'beacon' || site.kind === 'mark') site.done = false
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
    const owner = site.pair && [g, ...g.members].find(m => !m.outcome && m.arms.some(w => w.id === site.pair)) || g
    owner.bans = owner.bans.filter(id => id !== site.id)
    if (owner.charms[site.id] >= charmCap(site.id)) g.drop('coin', site, 35)
    else {
      improve(owner, { kind: 'charm', id: site.id, rank: (owner.charms[site.id] || 0) + 1 })
      g.event('item', site, { id: site.id })
    }
    return
  }
  if (!g.relics.includes(site.id)) {
    g.relics.push(site.id)
    g.found.push(site.id)
  }
  if (site.id === 'thread') g.tokens++
  if (site.id === 'till' && !g.sites.some(s => s.kind === 'shop')) { restock(g); openStall(g) }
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
  if (site.kind === 'charm') {
    g.guardKills++
    site.sealed = site.guard = false
    // The hunter can follow the player beyond the original pedestal.
    if (!g.room) Object.assign(site, constrain(g, { x: guardian.x, y: guardian.y }, 48))
    g.drop('coin', offset(site, 0, 40), 18)
    g.event('route', site, { id: 'unsealed' })
    return
  }
  site.done = true
  site.id = 'lit'
  const watch = g.challenge === 'watch'
  if (watch) {
    g.wardens++
    for (const e of g.enemies) if (e.type === KEEPER && e.hp > 0 && !e.hunter) {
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
  if (!canTrade(g, item)) return false
  const price = tradePrice(g, item)
  const pledged = g.signs.includes('pawnshop')
  if (g.fish < price + Number(pledged)) return false
  if (item === 'cards' && !drawCards(g, false, 'shop')) return false
  g.fish -= price
  if (item !== 'coach') g.stock.splice(g.stock.indexOf(item), 1)
  switch (item) {
    case 'can': g.heal(g.s.hp); break
    case 'potion': undertow(g); g.freeze = 7; break
    case 'book': g.rolls += 3; g.banish += 2; break
    case 'nine': g.lives++; break
    case 'roll': g.rolls++; break
    case 'ban': g.banish++; break
    case 'skip': g.skips++; break
    case 'coach': {
      const up = coached(g)
      improve(g, up)
      g.event('coach', g.p, { id: up.id, rank: up.rank })
      break
    }
    case 'pardon': g.bans = []; g.banish += 2; break
    case 'charter': treasury(g, 'evoBox'); break
    case 'charmBox': treasury(g, 'charmBox'); break
    case 'again': g.lives++; g.heal(g.s.hp); g.p.invuln = 5; break
    case 'pearl': {
      const id = g.pick(pearlStats)
      addPearl(g.dice, id)
      addPearl(g.earnedDice, id)
      g.s = stats(g)
      g.lastPearl = id
      break
    }
    case 'mercy': case 'album': case 'shout':
      claim(g, { x: g.p.x, y: g.p.y, kind: 'relic', id: item })
      break
    default:
      if (weapons[item]) {
        improve(g, { kind: 'arm', id: item, rank: 1 })
        if (pledged) g.pawnSale = true
      }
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
  if (site.kind === 'cloudPad') return activePad(g, site)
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
  if (g.signs.includes('pawnshop') && !g.pawnListed && !g.room) {
    const shop = g.sites.find(s => s.kind === 'shop')
    if (shop) {
      stockFor(g)
      shop.done = shop.visited = false
    } else {
      restock(g)
      openStall(g)
    }
  }
  for (const site of g.sites) {
    if (site.done || !visibleSite(g, site)) continue
    const d = distance2(site, g.p)
    if (site.kind === 'cloudSeal' || site.kind === 'cloudPad' || site.kind === 'peakCache' ||
        site.kind === 'altar' || site.kind === 'abyssGate') {
      if (explorePeak(g, site, d)) return
      continue
    }
    if (site.kind === 'gate' && d >= 48 ** 2) site.busy = false
    if (site.kind === 'shop') {
      if (d > 116 ** 2) site.visited = false
      if (d < 61 ** 2 && !site.visited) {
        site.visited = true
        stockFor(g)
        g.menu = { type: 'shop', cards: [] }
        if (g.pin === site) g.pin = null
        return
      }
    } else if (site.kind === 'duel') {
      if (d < 105 ** 2) {
        if (beginEncounter(g, site)) return
        if (!site.busy) g.event('route', site, { id: 'busy' })
        site.busy = true
      } else site.busy = false
    } else if (site.sealed) {
      if (d < 196 ** 2 && !site.guard) {
        const hunter = spawn(g, KEEPER, constrain(g, offset(site, g.turn ? 2.8 : -.34, 96), 40))
        hunter.site = site
        hunter.hunter = true
        hunter.speed *= 1.44
        hunter.max = hunter.hp = Math.ceil(hunter.max * 2.1 + 91 * g.level)
        site.guard = true
        g.event('route', hunter, { id: 'sealed' })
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
      if (site.kind === 'lever') {
        pullLever(g, site)
        continue
      }
      if (site.kind === 'passage') return enterRoom(g, site)
      if (site.kind === 'hatch') {
        introduce(g, site.key)
        site.done = true
        if (g.pin === site) g.pin = null
        g.drop('charmBox', site)
        return
      }
      if (site.kind === 'gate') {
        if (g.boss || g.enemies.some(e => e.site || e.card)) {
          if (!site.busy) g.event('route', site, { id: 'busy' })
          site.busy = true
          return
        }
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
          if (g.fish < 35 + Number(g.signs.includes('pawnshop'))) {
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
  const pool = ['can', 'potion', 'candy', 'purse', 'ice', 'nova', 'trial', 'charmBox', 'creel']
  if (g.relics.includes('album')) pool.push('omenCard')
  const id = g.lamps % 32 === 22 ? 'evoBox' : g.lamps % 18 === 8 ? 'choice' : g.lamps % 5 === 1 ? 'fever' : g.pick(pool)
  g.drop(id, e)
  g.drop('coin', offset(e, g.rng() * TAU, 38), 3)
  g.event('burst', e, { r: 53, color: '#ffb749' })
}

const prizes = ['rain', 'lanterns', 'snow', 'parcel', 'aid', 'cache', 'hunt']
const setbacks = ['pack', 'fog', 'tax']
const chances = [...prizes, ...setbacks]
function surprise(g) {
  const bad = g.rng() < .39 / (1 + Math.max(0, g.s.luck))
  const options = (bad ? setbacks : prizes).filter(key => key !== g.lastChance && (key !== 'tax' || g.fish > 6))
  const id = g.pick(options)
  g.lastChance = id
  g.nextChance = (Math.floor(g.time / 60) + 1) * 60
  g.dial = null
  const angle = g.rng() * TAU
  if (id === 'snow') { g.freeze = 6; g.vacuum() }
  if (id === 'parcel') studyBox(g, 'choice', offset(g.p, angle, 115))
  if (id === 'rain') {
    for (let i = 0; i < 20; i++) g.drop(i % 2 ? 'xp' : 'coin', offset(g.p, angle + i * .5, 90 + i * 8), 6)
  }
  if (id === 'lanterns') for (let i = 0; i < 6; i++) lamp(g, angle + i * TAU / 6)
  if (id === 'pack') for (let i = 0; i < 3; i++) spawn(g, g.map.crowd[i], offset(g.p, angle + i * TAU / 3, 380), true)
  if (id === 'aid') { g.heal(36); g.p.invuln = Math.max(g.p.invuln, 4) }
  if (id === 'cache') g.drop('chest', offset(g.p, angle, 123), 1, 'vault')
  if (id === 'hunt') g.drop('trial', g.p)
  if (id === 'fog') {
    for (let i = 0; i < 9; i++) {
      g.hazards.push({ ...offset(g.p, angle + TAU * i / 9, 182), kind: 'spore', radius: 49,
        angle: 0, length: 0, wind: 1.5, time: 1.5, damage: 15 })
    }
  }
  if (id === 'tax') {
    const amount = Math.min(7, Math.floor((g.fish - 1) / 6))
    g.fish -= 6 * amount
    for (let i = 0; i < 6; i++) {
      g.drop('coin', constrain(g, offset(g.p, angle + TAU * i / 6, 189), 20), amount)
    }
  }
  g.event('chance', g.p, { id })
}

function studyBox(g, id, place) {
  if (g.usedBoxes.includes(id)) g.drop('chest', place, 1, 'silver')
  else g.drop(id, place)
}

function fieldPrizes(g) {
  if (g.bonus === 'lesson' && g.elapsed >= (g.schoolWave + 1) * 60) {
    g.schoolWave = Math.floor(g.elapsed / 60)
    layout(g)
    clearGates(g)
    g.event('route', g.p, { id: 'school' })
  }
  for (const id of g.map.relics) {
    if (!delayed[id] || !delayed[id](g) || g.relics.includes(id) || g.sites.some(s => s.id === id)) continue
    const point = id === 'windup' ? { x: g.turn ? -686 : 686, y: 0 } :
      constrain(g, offset(g.p, g.turn ? 2.74 : -.4, 156), 58)
    const site = { ...point, kind: 'relic', id }
    g.sites.push(site)
    if (!g.pin || g.pin.done) g.pin = site
    g.event('route', site, { id: 'reward' })
  }
}

export function pulse(g) {
  if (g.dawn || g.dive || g.encounter) return
  if (!g.story && !g.room) fieldPrizes(g)
  if (g.train || g.bonus === 'rail') transit(g)
  if (g.elapsed >= g.nextSpecial) {
    if (g.bonus === 'rail') {
      const ticket = { x: g.p.x + (g.turn ? -1 : 1) * 620, y: g.nextSpecial % 100 ? -83 : 83 }
      g.drop('chest', ticket, 1, 'tower')
      for (let i = 0; i < 15; i++) g.drop('xp', offset(ticket, g.turn ? 0 : Math.PI, i * 33), 5)
    }
    if (g.bonus === 'lesson') studyBox(g, g.nextSpecial % 240 ? 'choice' : 'charmBox', offset(g.p, 0, 118))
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
  if (g.signs.includes('risingSun') && g.tick % 720 === 0) {
    for (const cat of [g, ...g.members]) {
      if (!cat.outcome) cat.p.invuln = Math.max(cat.p.invuln, 1.5)
    }
    burst(g, g.p, 235 * g.s.area, 78 + 4 * g.level, null, '#ffd887', 202, 0, 'sunMirror')
  }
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
