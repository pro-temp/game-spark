import { distance2 } from '../../geometry.js'
import { peakText, arms, charms, lands } from '../../copy.js'
import { peakWeapons } from './catalog.js'
import { activePad, gateY, peakFacing, springs, hotSpring } from './landscape.js'

export const peakEvents = {
  sealBreak: {
    message: e => e.count === 3 ? peakText.opened : peakText.broken({ name: peakText.sites[e.id], n: e.count }),
    priority: 5
  },
  gateOpen: {
    message: e => e.count === 3 ? peakText.completed : peakText.passed({ n: e.count }),
    priority: 5
  },
  region: { message: e => peakText.zones[e.zone], priority: 2 },
  travel: { message: e => peakText.zones[e.zone], priority: 2 }
}

export const mountainObjective = {
  area: g => peakText.zones[g.peak.zone],
  progress: g => peakText.progress({ n: g.peak.seals.length })
}

export function peakHint(g, clock) {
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
