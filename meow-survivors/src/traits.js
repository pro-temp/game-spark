import { cats, STEP, distance2 } from './data.js'

export const isMouse = type => type === 0 || type === 4 || type === 12
export const resting = g => !g.p.moving && g.motionTicks >= 2 / STEP
export const running = g => g.p.moving && g.motionTicks >= 2 / STEP
export const zooming = g => g.trait.zoom && g.tick >= 10 / STEP && g.tick % (10 / STEP) < 2 / STEP
export const beside = (g, ally) => distance2(g.p, ally) <= 68 ** 2

// Only counters belong in a checkpoint. The active trait always comes from
// the selected cat, even after loading a run from an older build.
export function initTraits(g) {
  g.meals = g.mice = g.motionTicks = g.neighbors = 0
  g.hitCount = g.angryUntil = 0
  g.p.r = cats[g.hero].trait.radius || 12
  if (g.trait.stepCast) g.stepDistance = 0
  if (g.trait.frenzy) g.frenzyUntil = 0
}

export function updateTraits(g, moving) {
  const { p, trait } = g
  if (trait.gust && !moving && p.moving && g.motionTicks >= trait.gust / STEP) {
    g.haste = Math.max(g.haste, 1.5)
    g.event('burst', p, { r: 107, color: '#8af2e9', weapon: 'galeFan' })
  }
  g.motionTicks = moving === p.moving ? g.motionTicks + 1 : 1
  p.moving = moving
  let regen = g.s.regen
  if (trait.nap && resting(g)) regen += trait.nap
  if (trait.snuggle || trait.cuddle) {
    const leader = g.member ? g.leader : g
    g.neighbors = Number(g !== leader && beside(g, leader.p))
    for (const m of leader.members) if (m !== g && !m.outcome && beside(g, m.p)) g.neighbors++
    for (const ally of leader.allies) if (beside(g, ally)) g.neighbors++
    if (g.neighbors && trait.snuggle) regen += trait.snuggle
  }
  p.hp = Math.min(g.s.hp, p.hp + STEP * regen)
  if (trait.steam && resting(g) && g.motionTicks % (3 / STEP) === 0) {
    const team = g.member ? g.leader : g
    for (const cat of [team, ...team.members]) {
      if (!cat.outcome && distance2(p, cat.p) < 172 ** 2) cat.heal(trait.steam)
    }
    g.event('burst', p, { r: 172, color: '#8ae8ff', weapon: 'mistBowl' })
  }
  if (trait.copper && g.tick % (trait.copper / STEP) === 0) {
    for (const drop of g.drops) if (drop.id === 'coin') drop.pull = true
  }
  if (trait.zoom && g.tick % (10 / STEP) === 0) g.event('zoom', p, { hero: g.hero })
  if (trait.voice && g.tick % (6 / STEP) === 0) {
    for (const e of g.enemies) {
      if (!e.boss && distance2(e, p) <= (trait.voice + e.r) ** 2) e.slow = Math.max(e.slow, 1.2)
    }
    g.event('burst', p, { r: trait.voice, color: cats[g.hero].color, weapon: 'voice' })
    g.event('meow', p)
  }
}

export function moveSpeed(g) {
  const { run, bound } = g.trait
  if (zooming(g)) return g.s.speed * (1 + g.trait.zoom / 100)
  if (bound && g.p.moving && g.motionTicks <= 1 / STEP) return g.s.speed * (1 + bound / 100)
  return g.s.speed * (run && running(g) ? 1 + run / 100 : 1)
}

export function cooldown(g) {
  const { wisp } = g.trait
  return g.s.cooldown * (wisp && g.p.moving ? 1 - wisp / 100 : 1)
}

export function armor(g) {
  const { sit, cuddle } = g.trait
  const team = g.member ? g.leader : g
  const weaver = team.trait.weave ? team : team.members.find(m => m.trait.weave && !m.outcome)
  const ward = weaver && distance2(weaver.p, g.p) <= 162 ** 2 ? weaver.trait.weave : 0
  return g.s.armor + ward + (sit && resting(g) ? sit : 0) + (cuddle ? cuddle * g.neighbors : 0)
}

export function damageScale(g, e) {
  const t = g.trait
  let bonus = 0
  if (t.bambooRun && running(g)) bonus += t.bambooRun
  if (t.frenzy && g.tick < g.frenzyUntil) bonus += 55
  if (t.eclipse && e.boss) bonus += t.eclipse
  if (t.pilgrimage) {
    const team = g.member ? g.leader : g
    bonus += t.pilgrimage * (team.peak ? team.peak.seals.length : team.seals)
  }
  if (g.signs.includes('twinPaws')) {
    const team = g.member ? g.leader : g
    if (team.members.length || team.allies.length) bonus += 18
  }
  if (e.boss && g.map.layout === 'abyss' && g.relics.includes('abyssEmber')) bonus += 20
  if (t.tri && g.hitCount % 3 === 0) bonus += t.tri
  if (t.temper && g.tick < g.angryUntil) bonus += t.temper
  if (t.near && distance2(g.p, e) <= 85 ** 2) bonus += t.near
  if (t.far && distance2(g.p, e) > 200 ** 2) bonus += t.far
  if (t.mice && isMouse(e.type)) bonus += t.mice
  if (t.birds && (e.type === 1 || e.type === 6 || e.type === 8 || e.type === 15)) bonus += t.birds
  if (t.water && (e.type === 3 || e.type === 5 || e.type === 13)) bonus += t.water
  if (t.hunt && e.hp < e.max / 2) bonus += t.hunt
  if (e.hp === e.max) {
    if (t.first) bonus += t.first
    if (t.hide && resting(g)) bonus += t.hide
  }
  return 1 + bonus / 100
}
