import { distance2 } from '../../geometry.js'
import { peakSeals, peakWeapons } from './catalog.js'

// World coordinates are authored once. Mirror mode turns both the collision
// geometry and the sites, never the saved seal IDs.
export function mountainZone(x, y) {
  if (Math.max(Math.abs(x), Math.abs(y)) < 1420) return 'village'
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'grove' : 'spring'
  return y < 0 ? 'summit' : 'temple'
}

export function zoneAt(g, p) {
  if (g.map.layout === 'abyss') return 'abyss'
  return g.turn ? mountainZone(-p.x, -p.y) : mountainZone(p.x, p.y)
}

export const gateY = index => -400 - index * 800
export const peakFacing = g => g.turn ? -1 : 1
const point = (g, x, y) => ({ x: x * peakFacing(g), y: y * peakFacing(g) })

export function startPeak(g, profile) {
  g.peak = { zone: zoneAt(g, g.p), seals: profile.seals.slice(), summoned: false }
}

export function peakLap(g) {
  g.peak.summoned = false
  if (g.map.layout !== 'abyss') {
    if (g.round) g.sites.find(site => site.kind === 'altar').done = false
    return
  }
  g.abyssGates = 0
  if (!g.round) return
  for (const cat of [g, ...g.members]) {
    cat.p.x = cat.p.y = 0
    if (cat.member) cat.goal = null
  }
  for (const ally of g.allies) ally.x = ally.y = 0
  for (const site of g.sites) if (site.kind === 'abyssGate') site.done = false
  g.pin = null
}

export function mountainWalls(g, wall) {
  // Long walls flank the wind lanes, leaving lateral exits between stands.
  for (let n = 0; n < 5; n++) {
    for (const s of [-1, 1]) wall(-1820 - n * 585, s * 207, 180, 42)
    for (const s of [-1, 1]) wall(s * (166 + 64 * (n % 2)), 1780 + n * 626, 47, 56)
  }
  for (const { id, x, y } of peakSeals) {
    const across = Boolean(y)
    const gate = (offset, size) => across ? wall(offset, y, size, 31) : wall(x, offset, 31, size)
    for (const s of [-1, 1]) gate(s * 233, 133)
    if (!g.peak.seals.includes(id)) gate(0, 100)
  }
  for (const s of [-1, 1]) wall(s * 276, -5900, 155, 37)
  if (g.peak.seals.length < peakSeals.length) wall(0, -5900, 121, 37)
}

export function abyssWalls(g, wall, bounds) {
  bounds.width = 544
  bounds.minY = g.turn ? -410 : gateY(g.abyssGates)
  bounds.maxY = g.turn ? -gateY(g.abyssGates) : 410
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      wall(s * 335, gateY(i), 209, 42)
      wall(s * 327, gateY(i) + 400, 41, 55)
    }
  }
  wall(0, 452, 550, 42)
  wall(0, gateY(g.abyssGates) - 42, 126, 42)
}

export function peakSurvey(g) {
  if (g.map.layout === 'abyss') {
    for (const [index, minute] of g.map.patrol.captains.entries()) {
      g.sites.push({ ...point(g, 0, gateY(index)), kind: 'abyssGate', id: 'abyssSeal', index, at: minute * 60 })
    }
    return
  }
  for (const s of peakSeals) {
    const done = g.peak.seals.includes(s.id)
    g.sites.push({ ...point(g, s.x, s.y), kind: 'cloudSeal', id: s.id, weapon: s.weapon, done })
    // Each route has a training cache and its matching passive before the
    // barrier. This makes all three paths possible even for a solo recruit.
    const dx = Math.sign(s.x), dy = Math.sign(s.y)
    const at = (r, side) => point(g, dx * r - dy * side, dy * r + dx * side)
    if (!done && !g.loot.exclude.includes(s.weapon)) {
      g.sites.push({ ...at(1090, 0), kind: 'peakCache', id: s.weapon })
      const charm = peakWeapons[s.weapon].charm
      if (!g.loot.exclude.includes(charm)) g.sites.push({ ...at(2420, 68), kind: 'charm', id: charm, pair: s.weapon })
    }
    addPads(g, s)
  }
  g.sites.push({ ...point(g, 0, -5900), kind: 'altar', id: 'abyssDoor' })
}

function addPads(g, s) {
  const dx = Math.sign(s.x), dy = Math.sign(s.y)
  // Off the direct line between the spawn, cache and barrier. Running
  // straight back through a cleared pass must not send the crew out again.
  const village = point(g, dx * 345 - dy * 150, dy * 345 + dx * 150)
  const slope = point(g, s.x + dx * 273 - dy * 148, s.y + dy * 273 + dx * 148)
  for (const home of [false, true]) {
    g.sites.push({ ...(home ? village : slope), id: s.pad, kind: 'cloudPad', seal: s.id, home,
      to: home ? slope : village, zone: home ? s.zone : 'village' })
  }
}

export function activePad(g, site) {
  return g.peak.seals.includes(site.seal) && (!site.home || g.relics.includes('cloudPass'))
}

function matchingSeal(cat, w) {
  if (!w.evolved || cat.map.layout !== 'mountain' || cat.dawn || !peakSeals.some(s => s.weapon === w.id)) return
  const g = cat.member ? cat.leader : cat
  return g.sites.find(s => s.kind === 'cloudSeal' && !s.done && s.weapon === w.id)
}

export function peakTarget(cat, w) {
  const site = matchingSeal(cat, w)
  if (site && distance2(site, cat.p) <= 285 ** 2) return site
}

// A seal is scenery, never an enemy. It cannot earn kills, crit, freeze,
// attract an unrelated projectile or consume one of the crew's level-ups.
export function hitSeal(cat, w, pos, radius) {
  // A launched spear or a hot spring can land after the owner moves away.
  const site = matchingSeal(cat, w)
  if (site && distance2(site, pos) <= (radius + 39) ** 2) site.hit = true
}

export function peakGuide(g) {
  if (g.map.layout === 'abyss') return g.sites.find(s => s.kind === 'abyssGate' && !s.done)
  if (g.peak.seals.length === 3) return g.sites.find(s => s.kind === 'altar' && !s.done)
  const crew = [g, ...g.members].filter(cat => !cat.outcome)
  const seals = g.sites.filter(s => s.kind === 'cloudSeal' && !s.done)
  const equipped = (s, evolved) => crew.some(cat => cat.arms.some(w => w.id === s.weapon && (!evolved || w.evolved)))
  return seals.find(s => equipped(s, true)) || seals.find(s => equipped(s, false)) ||
    (g.relics.includes('sealLens') || crew.some(cat => cat.trait.sense) ? seals[0] : null)
}

// Hot pools and wind currents are anchored to the same fixed locations
// drawn by the renderer. Their phases use battle ticks, including in hurry.
export const springs = [1870, 2830, 3880, 4750]
export const hotSpring = tick => tick % 480 < 180
export const windPhase = tick => Math.sin(tick * Math.PI / 180)
export function mountainStep(cat) {
  const g = cat.member ? cat.leader : cat
  const p = cat.p, facing = peakFacing(g)
  const x = p.x * facing, y = p.y * facing
  if (x < -1480 && x > -4530 && Math.abs(y) < 165) {
    p.x += facing * windPhase(g.tick) * 1.16
  } else if (Math.abs(y) < 132 && springs.some(at => (at - x) ** 2 + y * y < 132 ** 2)) {
    if (hotSpring(g.tick)) {
      if (g.tick % 30 === 0) cat.heal(g.relics.includes('springFlask') ? 9 : 5)
    } else if (p.moving) {
      p.x -= p.dx * .72
      p.y -= p.dy * .72
    }
  }
}
