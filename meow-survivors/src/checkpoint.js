import { bind } from './party.js'
import { Run } from './run.js'
import { armCap, maps, randomSource, stats, weaponIds, charmIds } from './data.js'
import { initTraits } from './traits.js'
import { repairRoute } from './routes.js'
import { freshSave, emptyUpgrades } from './progress.js'
import { prepare, awaken } from './collection.js'
import { boosts } from './forge.js'
import { survey } from './exploration.js'

// Persist the simulation, not canvas particles, input or cached spatial lists.
// Relationships use indices so a restored hit updates the same weapon, tower
// and tracking marker as a hit before closing the tab.
function weaponsInFlight(g) {
  const loadout = [...g.arms, ...g.shades]
  return {
    shots: g.shots.map(b => ({ ...b, w: loadout.indexOf(b.w), hit: Array.from(b.hit) })),
    zones: g.zones.map(z => ({ ...z, w: loadout.indexOf(z.w) }))
  }
}

export function snapshot(g) {
  const { map, grid, rng, events, defeated, seen, boss, pin, enemies, members, shots, zones, ...run } = g
  const targets = [...g.boxes, ...g.sites, ...g.drops]
  return {
    ...run, version: 7, rngState: rng.state(), seen: Array.from(seen), pin: targets.indexOf(pin),
    primaryBoss: boss ? boss.id : 0,
    enemies: enemies.map(e => ({ ...e, site: g.sites.indexOf(e.site) })),
    ...weaponsInFlight(g),
    members: members.map(m => ({ ...m, ...weaponsInFlight(m) }))
  }
}

export function restore(snapshot) {
  const { version, rngState, pin, ...data } = snapshot
  if (![1, 2, 3, 4, 5, 6, 7].includes(version) || !maps[data.stage] || !data.p || (!data.arms.length && !data.pacifist) || data.outcome) {
    throw new Error('Invalid Meow Survivors checkpoint')
  }
  const g = Object.assign(Object.create(Run.prototype), { members: [], nextChest: 0, sparkKills: 0 }, data)
  if (version < 4) {
    const profile = freshSave()
    profile.stage = g.stage
    profile.hero = g.hero
    const defaults = new Run(profile, g.seed)
    for (const key of Object.keys(defaults)) if (!Object.hasOwn(g, key)) g[key] = defaults[key]
    g.upgrades = { ...profile.upgrades, ...g.upgrades }
  }
  if (version < 3) {
    prepare(g, freshSave())
    g.nextLamp = g.time + 4
    g.flags = g.mode === 'night' ? [] : [g.mode]
    // Pre-catalog runs keep their original unlocks and all paid damage levels.
    g.loot.arms = weaponIds.slice(0, 12)
    g.loot.charms = charmIds.slice(0, 12)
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
  if (version < 4) {
    g.turn = g.flags.includes('mirror')
    g.cards = g.breakthrough = true
    g.shades = []
    g.shelf = g.stock.slice()
    if (g.chosen) g.usedBoxes.push('choice')
    g.loot.exclude = []
    g.loot.ground = g.loot.charms.slice()
    g.availableCards = ['hunter', 'river', 'shell', 'ember', 'harvest', 'windfall', 'solar', 'twins']
    g.signs = g.signs.map(id => id === 'meteor' ? 'solar' : id)
    if (g.oath) g.signs.push(g.oath)
    for (const w of g.arms) if (w.evolved || w.union) w.rank = armCap(w.id)
    if (g.menu) for (const card of g.menu.cards) {
      if (card.kind === 'sign' && card.id === 'meteor') card.id = 'solar'
      if (card.kind === 'gift') card.promised = { post: 'crane', sorbet: 'ice', eclipse: 'paw' }[card.id]
    }
    if (g.menu && g.menu.type === 'choice') g.menu.box = 'choice'
    g.nextEncounter = g.elapsed + 270
    g.nextChase = g.duration + (g.dawn ? 60 : 0)
    g.nextSign = g.elapsed < 600 ? 660 : g.elapsed < 1200 ? 1260 : Infinity
    g.nextChance = Math.ceil((g.time + 1) / 60) * 60
    g.nextShift = (Math.floor(g.elapsed / 60) + 1) * 60
    const legacy = ['chart', 'guide', 'till', 'deck', 'wrack', 'windup']
    for (const id of legacy) if (!g.relics.includes(id)) g.relics.push(id)
    // Previous runs had no barriers. Keep placed pickups and the hero accessible.
    g.bounds = { width: 0, height: 0, walls: [] }
  }
  if (version < 5) {
    g.upgrades = { ...emptyUpgrades(), ...g.upgrades }
    g.pacifist = false
    g.omenSet = [...new Set(g.augments.map(a => a.card))]
    g.creditLimit = g.coinSparks = g.pawnXP = 0
    for (const cat of [g, ...g.members]) {
      for (const w of [...cat.arms, ...cat.shades]) w.boost = { ...boosts(), ...w.boost }
    }
  }
  repairRoute(g, version)
  g.rng = randomSource(rngState)
  g.grid = new Map()
  g.events = []
  g.defeated = []
  if (version < 3) awaken(g)
  g.seen = new Set(data.seen)
  g.boss = g.enemies.find(e => e.boss && e.id === g.primaryBoss) || g.enemies.find(e => e.boss) || null
  delete g.primaryBoss
  g.pin = pin < 0 ? null : [...g.boxes, ...g.sites, ...g.drops][pin]
  // JSON represents a finished, infinite deadline as null.
  for (const key of ['nextSign', 'extraSign', 'nextEncounter']) if (g[key] === null) g[key] = Infinity
  for (const e of g.enemies) {
    if (e.site < 0) delete e.site
    else {
      e.site = g.sites[e.site]
      if (version < 4 && g.challenge === 'watch') e.baseMax = e.max / (2.4 + g.wardens * 1.35)
    }
  }
  for (const m of g.members) bind(g, m)
  for (const cat of [g, ...g.members]) {
    const oldMax = cat.s.hp
    cat.s = stats(cat)
    if (version < 5 && !cat.outcome) {
      cat.p.hp = Math.min(cat.s.hp, Math.max(1, cat.p.hp / oldMax * cat.s.hp))
    }
    const loadout = [...cat.arms, ...cat.shades]
    for (const b of cat.shots) {
      b.w = b.w < 0 ? null : loadout[b.w]
      b.hit = new Set(b.hit)
    }
    for (const z of cat.zones) z.w = loadout[z.w]
  }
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
