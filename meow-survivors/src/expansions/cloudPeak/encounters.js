import { offset, TAU } from '../../geometry.js'
import { arms, peakText } from '../../copy.js'
import { drawPad, drawBarrier } from './scenery.js'
import { peakCrowds, peakTypes } from './catalog.js'
import { activePad, zoneAt } from './landscape.js'

function finishSite(g, site) {
  site.done = true
  if (g.pin === site) g.pin = null
}

function breakSeal(g, site, { spawn, layout }) {
  finishSite(g, site)
  g.peak.seals.push(site.id)
  layout(g)
  const all = g.peak.seals.length === 3
  const crowd = peakCrowds[zoneAt(g, site)]
  for (let i = 0; i < 12; i++) {
    const guard = spawn(g, crowd[i % 8], offset(site, i * TAU / 12, 295), i % 4 === 0)
    if (guard.elite) guard.chest = 'silver'
  }
  for (const cat of [g, ...g.members]) {
    if (cat.outcome) continue
    cat.p.invuln = Math.max(cat.p.invuln, 1.5)
    cat.surge = Math.max(cat.surge, 6)
  }
  g.event('burst', site, { r: 214, color: '#ffcf69', weapon: site.weapon, evolved: true })
  g.event('sealBreak', site, { id: site.id, count: g.peak.seals.length })
  if (all) g.pin = g.sites.find(s => s.kind === 'altar')
}

function travel(g, site) {
  // Leave the arrival pad clear and require a new approach for the return.
  const { x, y } = site.to
  const scale = 1 - 96 / Math.hypot(x, y)
  const landing = { x: x * scale, y: y * scale }
  for (const cat of [g, ...g.members]) {
    Object.assign(cat.p, landing)
    cat.p.invuln = Math.max(cat.p.invuln, 1.5)
    cat.shots.length = cat.zones.length = 0
    if (cat.member) cat.goal = null
    for (const w of cat.arms) if (w.laid) w.laid.length = 0
  }
  for (const ally of g.allies) Object.assign(ally, landing)
  g.hostile.length = g.hazards.length = 0
  if (g.pin === site) g.pin = null
  g.peak.zone = zoneAt(g, g.p)
  g.event('travel', landing, { zone: g.peak.zone })
  g.event('burst', landing, { r: 124, color: '#75edd5' })
}

function takeCache(g, site, { armCap, armSlots, canAdd, improve }) {
  const crew = [g, ...g.members].filter(cat => !cat.outcome && !cat.bans.includes(site.id))
  const owner = crew.find(cat => cat.arms.some(w => w.id === site.id)) ||
    crew.find(cat => canAdd(cat, site.id) && cat.arms.length < armSlots(cat))
  if (!owner) return false
  const arm = owner.arms.find(w => w.id === site.id)
  if (arm && arm.rank === armCap(arm.id)) g.drop('chest', site, 1, 'silver')
  else {
    improve(owner, { kind: 'arm', id: site.id, rank: arm ? arm.rank + 1 : 1 })
    g.event('coach', site, { id: site.id, rank: arm ? arm.rank : 1 })
  }
  finishSite(g, site)
  return true
}

// Keep the IDs in saved sites stable. A successful visit consumes the
// interaction for this tick, including a travel or a cache pickup.
export const peakSites = {
  cloudSeal: {
    priority: true,
    name: site => peakText.barrier({ name: peakText.sites[site.id], weapon: arms[site.weapon][2] }),
    draw: drawBarrier,
    visit(g, site, d, tools) {
      if (!site.hit) return false
      breakSeal(g, site, tools)
      return true
    }
  },
  peakCache: {
    name: site => peakText.cache({ name: arms[site.id][0] }),
    visit: (g, site, d, tools) => d < 46 ** 2 && takeCache(g, site, tools)
  },
  cloudPad: {
    name: site => peakText.pad({ name: peakText.zones[site.zone] }),
    visible: activePad,
    draw: drawPad,
    visit(g, site, d) {
      if (d >= 43 ** 2 || g.p.moving || g.motionTicks < 24) return false
      travel(g, site)
      return true
    }
  },
  altar: {
    name: site => peakText.sites[site.id],
    draw: drawBarrier,
    visit(g, site, d, { spawn }) {
      if (d >= 205 ** 2 || g.peak.seals.length !== 3 || g.boss || g.peak.summoned) return false
      finishSite(g, site)
      g.peak.summoned = true
      const lion = spawn(g, peakTypes.lion, offset(site, g.turn ? 1.57 : -1.57, 208))
      lion.grantsMastery = true
      g.event('boss', lion, { type: lion.type })
      return true
    }
  },
  abyssGate: {
    priority: true,
    name: (site, clock) => peakText.door({ n: site.index + 1, time: clock(site.at) }),
    draw: drawBarrier
  }
}

// A change of form doesn't award a free chest or count as a gate kill.
export function fallenGuardian(g, e, spawn, layout) {
  if (e.type === peakTypes.lion) {
    const next = spawn(g, peakTypes.eclipse, e)
    next.shield = 1.35
    next.cooldown = .35
    g.event('boss', next, { type: next.type })
    g.event('burst', next, { r: 245, color: '#bb83ff' })
    return true
  }
  if (![peakTypes.panda, peakTypes.crane, peakTypes.eclipse].includes(e.type)) return false
  const gate = g.sites.find(s => s.kind === 'abyssGate' && s.index === g.abyssGates)
  finishSite(g, gate)
  g.abyssGates++
  layout(g)
  g.event('gateOpen', gate, { count: g.abyssGates })
  g.event('burst', gate, { r: 157, color: '#ffd378' })
  g.pin = g.sites.find(s => s.kind === 'abyssGate' && !s.done) || null
  if (g.abyssGates === 3 && g.mode !== 'endless') g.outcome = 'won'
  return false
}
