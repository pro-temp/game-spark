import { TAU, offset } from '../../geometry.js'
import { peakCrowds, peakTypes } from './catalog.js'
import { peakFacing, gateY, zoneAt } from './landscape.js'

const { tanuki, sprout, otter, lantern, owl, bat, panda, crane, lion, eclipse } = peakTypes

// The engine owns attack timing, movement and the elite's extra volley.
// Only the species-specific attack changes here.
export const peakFoes = [
  { id: tanuki, stats: [17, 57, 12, 14] },
  { id: sprout, stats: [14, 104, 11, 12], attack: (g, e, a, d, { charge }) => charge(e, a, Math.min(260, d + 45), .83) },
  { id: otter, stats: [32, 63, 13, 17], attack: (g, e, a, d, { shoot }) => shoot(g, e, a, 123, 11) },
  { id: lantern, stats: [23, 65, 13, 15], air: true, ranged: true, attack: (g, e, a, d, { volley }) => volley(g, e, a, 3, 138, .37) },
  { id: owl, stats: [42, 84, 17, 18], air: true, attack: (g, e, a, d, { hazard }) => hazard(g, 'comet', g.p, 52, 1.36, e.damage) },
  { id: bat, stats: [19, 116, 14, 13], air: true, swerve: true, attack: (g, e, a, d, { charge }) => charge(e, a + .18, 252, .94) },
  { id: panda, stats: [20800, 71, 26, 51], boss: true, attack: guardian },
  { id: crane, stats: [30500, 87, 24, 44], boss: true, attack: guardian },
  { id: lion, stats: [43700, 92, 31, 56], boss: true, attack: guardian },
  { id: eclipse, stats: [61600, 110, 34, 61], boss: true, attack: guardian }
]

function guardian(g, e, a, d, { charge, volley, shoot, hazard }, phase, cycle) {
  const p = g.p
  switch (e.type) {
    case panda: {
      if (!cycle) charge(e, a, Math.min(570, d + 180), 1.06)
      else {
        const axis = a + (cycle === 1 ? 0 : Math.PI / 2)
        for (let i = -2; i <= 2; i++) {
          if (i === e.phase - 1) continue
          const lane = offset(offset(p, axis, -380), axis + Math.PI / 2, i * 98)
          hazard(g, 'tide', lane, 32, 1.44, e.damage, axis, 760)
        }
      }
      if (phase) volley(g, e, a, 8, 113)
      break
    }
    case crane:
      if (cycle === 2) charge(e, a, Math.min(580, d + 205), .84)
      else for (const sign of [-1, 1]) {
        const wing = offset(e, a + sign * 1.57, 85)
        for (let i = 0; i < 7; i++) shoot(g, { ...wing, damage: e.damage }, a + sign * (.08 + i * .19), 184 - 11 * i)
        hazard(g, 'fire', offset(p, a + sign * 1.57, cycle ? 125 : 0), 78, 1.45, e.damage)
      }
      break
    case lion: case eclipse: {
      const dark = e.type === eclipse
      e.cooldown = (dark ? 2.55 : 3.18) - .32 * e.phase
      if (cycle === 0) charge(e, a, Math.min(597, d + 193), dark ? .77 : 1)
      if (cycle === 1 || dark && cycle === 0) {
        const rays = dark ? 12 : 8
        const base = e.attack * .48
        for (let i = 0; i < rays; i++) if (i % (rays / 2)) {
          hazard(g, 'clock', e, 19, 1.38, e.damage, base + i * TAU / rays, 592)
        }
      }
      if (cycle === 2) {
        const n = dark ? 9 : 6
        for (let i = 0; i < n; i++) {
          hazard(g, 'comet', offset(p, a + i * TAU / n, i ? 188 : 0), 61, 1.1 + i * .13, e.damage)
        }
        volley(g, e, a, dark ? 18 : 12, 141)
      }
      break
    }
  }
}

function weather(g, hazard) {
  const p = g.p
  const zone = g.peak.zone
  if (zone === 'village' || zone === 'spring') g.drop('can', offset(p, g.rng() * TAU, 175))
  else if (zone === 'grove') {
    const a = peakFacing(g) === 1 ? 0 : Math.PI
    for (const side of [-1, 1]) hazard(g, 'tide', offset({ x: p.x, y: p.y + side * 83 }, a, -350), 38, 1.38, 18, a, 700)
  } else {
    const count = zone === 'temple' ? 5 : 8
    for (let i = 0; i < count; i++) hazard(g, zone === 'temple' ? 'fire' : 'comet',
      offset(p, i * 2.4, i * 36), 59, 1.22 + i * .14, 21)
  }
}

export const mountainWaves = {
  difficulty: 3,
  bossScale: .5,
  weather,
  crowd(g) {
    const zone = zoneAt(g, g.p)
    if (zone !== g.peak.zone) {
      g.peak.zone = zone
      g.event('region', g.p, { zone })
    }
    return peakCrowds[zone]
  },
  intensity: g => g.peak.zone === 'village' && g.elapsed < 120 ? .72 : 1,
  elite(g, spawn) {
    if (g.peak.zone === 'summit') spawn(g, owl, offset(g.p, g.rng() * TAU, 368), true)
  },
  captain(g, chapter, visiting) {
    return chapter === 5 && !g.peak.summoned ? lion : visiting ? crane : panda
  }
}

export const abyssWaves = {
  difficulty: 5,
  bossScale: .5,
  weather,
  crowd: g => g.map.crowd,
  intensity: () => 1.24,
  captain(g, chapter) {
    if (g.chapter && g.p.y * peakFacing(g) > gateY(g.chapter - 1) - 50) return null
    return [panda, crane, lion][chapter - 1]
  }
}
