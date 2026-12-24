import { Run } from './run.js'
import { maps, randomSource, stats, weaponIds, charmIds } from './data.js'
import { initTraits } from './traits.js'
import { freshSave } from './progress.js'
import { prepare, awaken } from './collection.js'
import { boosts } from './forge.js'
import { survey } from './exploration.js'

// Persist the simulation, not canvas particles, input or cached spatial lists.
// Relationships use indices so a restored hit updates the same weapon, tower
// and tracking marker as a hit before closing the tab.
export function snapshot(g) {
  const { map, grid, rng, events, defeated, seen, boss, pin, enemies, shots, zones, ...run } = g
  const targets = [...g.boxes, ...g.sites, ...g.drops]
  return {
    ...run, version: 3, rngState: rng.state(), seen: Array.from(seen), pin: targets.indexOf(pin),
    enemies: enemies.map(e => ({ ...e, site: g.sites.indexOf(e.site) })),
    shots: shots.map(b => ({ ...b, w: g.arms.indexOf(b.w), hit: Array.from(b.hit) })),
    zones: zones.map(z => ({ ...z, w: g.arms.indexOf(z.w) }))
  }
}

export function restore(snapshot) {
  const { version, rngState, pin, ...data } = snapshot
  if (![1, 2, 3].includes(version) || !maps[data.stage] || !data.p || !data.arms.length || data.outcome) {
    throw new Error('Invalid Meow Survivors checkpoint')
  }
  const g = Object.assign(Object.create(Run.prototype), data)
  if (version < 3) {
    prepare(g, freshSave())
    g.nextLamp = g.time + 4
    g.flags = g.mode === 'night' ? [] : [g.mode]
    // Pre-catalog runs keep their original unlocks and all paid damage levels.
    g.loot.arms = weaponIds.slice()
    g.loot.charms = charmIds.slice()
    for (const w of g.arms) {
      w.boost = { ...boosts(), power: w.limit }
      w.union = ''
    }
    if (g.menu) {
      if (g.menu.type === 'chest') g.menu.source = 'boss'
      for (const card of g.menu.cards) if (card.kind === 'limit') card.stat = 'power'
    }
    for (const d of g.drops) if (d.id === 'chest') d.source = 'boss'
  }
  if (version === 1) {
    // Keep earned lives and the fraction of each rescue already completed.
    initTraits(g)
    for (const cat of g.boxes) cat.saved = Math.round(cat.saved / 1.6 * g.rescueTicks)
  }
  g.map = maps[g.stage]
  g.rng = randomSource(rngState)
  g.grid = new Map()
  g.events = []
  g.defeated = []
  if (version < 3) {
    awaken(g)
    g.s = stats(g)
  }
  g.seen = new Set(data.seen)
  g.boss = g.enemies.find(e => e.boss) || null
  g.pin = pin < 0 ? null : [...g.boxes, ...g.sites, ...g.drops][pin]
  // JSON represents a finished, infinite deadline as null.
  for (const key of ['nextSign', 'extraSign']) if (g[key] === null) g[key] = Infinity
  for (const e of g.enemies) {
    if (e.site < 0) delete e.site
    else e.site = g.sites[e.site]
  }
  for (const b of g.shots) {
    b.w = b.w < 0 ? null : g.arms[b.w]
    b.hit = new Set(b.hit)
  }
  for (const z of g.zones) z.w = g.arms[z.w]
  if (version < 3 && g.mode === 'endless') {
    if (g.region !== g.stage) {
      g.region = g.difficulty = g.stage
      g.enemies = g.enemies.filter(e => !e.site)
      survey(g)
    }
    if (g.dawn) g.cycle()
  }
  return g
}
