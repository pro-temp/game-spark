import { cats, stats, distance2, offset, TAU } from './data.js'
import { initTraits } from './traits.js'
import { attack } from './attacks.js'
import { untrained } from './collection.js'
import { arm, companions, levelUp, select, treasure, xpTarget, xpFactor, openMask, openBox } from './rewards.js'
import { constrain, blocked } from './terrain.js'

export const squadFor = (save, hero) => save.relics.includes('flock') ?
  save.party.filter(id => id !== hero && save.ownedCats.includes(id)).slice(0, 3) : []

export const tactics = ['follow', 'guard', 'forage', 'pounce']
export const tacticFor = (save, hero) => save.tactics[hero] || tactics[0]
const nextOrder = order => tactics[(tactics.indexOf(order) + 1) % tactics.length]

export function cycleTactic(save, hero) {
  if (!save.party.includes(hero) || !save.ownedCats.includes(hero)) return false
  save.tactics[hero] = nextOrder(tacticFor(save, hero))
  return true
}

export function crewTactic(g, save, hero) {
  const m = g.members.find(cat => cat.hero === hero)
  if (!m) return false
  m.tactic = save.tactics[hero] = nextOrder(m.tactic)
  m.goal = null
  return true
}

// World state belongs to the leader. A teammate borrows the same combat
// methods but owns its build, clocks for attacks, position and health.
// Non-enumerable references are rebound after loading the checkpoint.
const shared = ['map', 'stage', 'room', 'dive', 'bounds', 'enemies', 'boss', 'tick', 'time', 'round', 'flags',
  'relics', 'dawn', 'mode', 'events', 'rng', 'upgrades', 'hard', 'loot', 'limitSlots', 'signs', 'oath',
  'beacons', 'perks', 'cards', 'augments', 'shuffle', 'breakthrough', 'availableCards', 'bonus', 'drops',
  'usedBoxes', 'omenSet', 'stopped', 'elapsed']
export function bind(g, m) {
  Object.setPrototypeOf(m, Object.getPrototypeOf(g))
  if (!m.tactic) m.tactic = tactics[0] // Suspended formations from before orders existed.
  Object.defineProperty(m, 'leader', { value: g })
  for (const key of shared) Object.defineProperty(m, key, { get: () => g[key] })
  for (const key of ['hostile', 'fish', 'skips', 'rolls', 'banish']) {
    Object.defineProperty(m, key, { get: () => g[key], set: n => { g[key] = n } })
  }
  return m
}

function create(g, save, hero, i) {
  const m = bind(g, {
    hero, arms: [arm(cats[hero].weapon)], charms: {}, shades: [], gifts: [], unions: [], bans: [], retired: [],
    level: 1, xp: 0, p: { ...g.p, ...offset(g.p, TAU * i / 3, 74) }, shots: [], zones: [], allies: [],
    training: { ...(save.training[hero] || untrained()) }, dice: { ...save.pearlsByCat[hero] }, outfit: save.outfits[hero] || 'plain',
    blood: 0, lives: g.upgrades.lives + Number(g.relics.includes('fox')) + Number(g.signs.includes('ghost')), revive: 0, form: '',
    combo: 0, streak: 0, freeze: 0, fever: 0, surge: 0, haste: 0, fishCharge: 0, outcome: null, menu: null,
    autoLimit: false, rewardsDue: [], member: i + 1, tactic: tacticFor(save, hero), goal: null
  })
  initTraits(m)
  g.rolls += m.trait.roll || 0
  companions(m)
  m.s = stats(m)
  m.p.hp = m.s.hp
  return m
}

export function formSquad(g, save) {
  g.nextChest = 0
  g.members = g.story ? [] : squadFor(save, g.hero).map((id, i) => create(g, save, id, i))
}

function escort(g, m) {
  const facing = Math.atan2(g.p.dy, g.p.dx)
  const spread = m.member - (g.members.length + 1) / 2
  return offset(g.p, facing + Math.PI + spread * 1.04, 79)
}

// Watch the point a projectile will pass near the leader, not its current
// position. A guard's actual hitbox catches the projectile in dangers().
function interceptShot(g, m) {
  let earliest = .65, goal
  for (const shot of g.hostile) {
    const dx = g.p.x - shot.x, dy = g.p.y - shot.y
    const speed2 = shot.vx ** 2 + shot.vy ** 2
    const t = (dx * shot.vx + dy * shot.vy) / speed2
    if (t <= 0 || t > earliest) continue
    if ((dx - t * shot.vx) ** 2 + (dy - t * shot.vy) ** 2 > (g.p.r + shot.r + 20) ** 2) continue
    earliest = t
    const gap = Math.max(0, t - (g.p.r + m.p.r + 12) / Math.sqrt(speed2))
    goal = { x: shot.x + gap * shot.vx, y: shot.y + gap * shot.vy }
  }
  return goal
}

function front(g, m, guard) {
  if (guard && g.hostile.length && !g.freeze) {
    const intercept = interceptShot(g, m)
    if (intercept) return intercept
  }
  let best = Infinity, enemy
  for (const e of g.enemies) {
    if (e.hp <= 0 || e.lantern) continue
    const d = distance2(e, g.p)
    if (d > (guard ? 190 : 330) ** 2) continue
    const score = !guard && (e.boss || e.elite) ? d * .1 : d
    if (score < best) { best = score; enemy = e }
  }
  if (!enemy) return escort(g, m)
  const a = Math.atan2(enemy.y - g.p.y, enemy.x - g.p.x)
  if (guard) return offset(g.p, a, 46)
  // Take the enemy's flank, keeping a larger margin around bosses.
  const side = m.member % 2 ? 1 : -1
  return offset(enemy, a + Math.PI + side * .82, enemy.r + (enemy.boss ? 103 : 64))
}

function forage(g, m) {
  let best = Infinity, target
  for (const d of g.drops) {
    if (d.pull || d.id !== 'xp' && d.id !== 'coin' || distance2(d, g.p) > 355 ** 2) continue
    const cost = distance2(m.p, d) / Math.min(8, d.value)
    if (cost < best) { target = d; best = cost }
  }
  if (!target) return escort(g, m)
  // Leave all chests, selectors and map objectives to the player.
  return { x: target.x, y: target.y }
}

function destination(g, m) {
  if (m.tactic === 'follow') return constrain(g, escort(g, m), m.p.r)
  if (m.goal && (g.tick + m.member * 2) % 6) return m.goal
  const guard = m.tactic === 'guard'
  let goal = m.tactic === 'forage' ? forage(g, m) : front(g, m, guard)
  // A detour must stay on the crew's side of the maze. Return to formation if
  // a wall cuts the intended path or a changing gate blocks the destination.
  const dx = goal.x - m.p.x, dy = goal.y - m.p.y
  const steps = Math.ceil(Math.hypot(dx, dy) / 35)
  for (let i = 1; i <= steps; i++) {
    if (blocked(g, { x: m.p.x + dx * i / steps, y: m.p.y + dy * i / steps })) {
      goal = escort(g, m)
      break
    }
  }
  m.goal = constrain(g, goal, m.p.r)
  return m.goal
}

export function march(g) {
  for (const m of g.members) {
    if (m.outcome) {
      if (!m.revive) m.revive = g.tick + 60 * 40
      if (g.tick < m.revive) continue
      m.revive = 0
      m.p.hp = m.s.hp * .5
      m.p.invuln = 3
      m.outcome = null
      m.goal = null
      g.s = stats(g)
      Object.assign(m.p, { x: g.p.x, y: g.p.y })
      g.event('revive', m.p)
    }
    // Only the leader can move the crew between rooms. Never teleport a cat
    // to a distant drop when two consecutive targets are on opposite sides.
    if (distance2(g.p, m.p) > 510 ** 2) {
      Object.assign(m.p, { x: g.p.x, y: g.p.y })
      m.goal = null
    }
    const goal = destination(g, m)
    const gap = Math.sqrt(distance2(m.p, goal))
    const dx = goal.x - m.p.x, dy = goal.y - m.p.y
    const k = Math.max(12, gap)
    m.move({ x: dx / k, y: dy / k })
    if (gap > 95 && distance2(m.p, g.p) > 95 ** 2) {
      m.p.x += dx * .024
      m.p.y += dy * .024
      constrain(g, m.p, m.p.r)
    }
    if (g.haste) m.haste = Math.max(g.haste, m.haste)
    if (g.surge) m.surge = Math.max(g.surge, m.surge)
    if (g.trialTimer) m.p.invuln = Math.max(m.p.invuln, g.trialTimer)
    for (const e of g.enemies) {
      if (e.lantern || e.hp <= 0 || e.frozen || g.freeze && !e.boss) continue
      if (distance2(m.p, e) < (m.p.r + e.r) ** 2) { m.hurt(e.damage, e, 'contact'); break }
    }
    if (!m.outcome) attack(m)
    g.freeze = Math.max(g.freeze, m.freeze)
  }
}

export function credit(g, value) {
  for (const m of g.members) if (!m.outcome) m.xp += value * m.s.xp * xpFactor(m)
}

function showMemberMenu(g, m) {
  if (!m.menu) return
  g.menu = { ...m.menu, owner: m.member }
  m.menu = null
}

export function advanceSquad(g) {
  for (const m of g.members) {
    if (m.outcome) continue
    if (m.rewardsDue.length) { m.rewardsDue.shift(); openMask(m) }
    else if (m.xp >= xpTarget(m.level)) levelUp(m)
    showMemberMenu(g, m)
    if (g.menu) return
  }
}

export function dispatchChest(g, source) {
  if (!g.members.length || source === 'card' || source === 'dark') return treasure(g, source)
  const alive = [g, ...g.members.filter(m => !m.outcome)]
  const member = alive[g.nextChest++ % alive.length]
  treasure(member, source)
  if (member !== g) showMemberMenu(g, member)
}

export function dispatchBox(g, drop) {
  const cat = openBox(g, drop)
  if (cat !== g) showMemberMenu(g, cat)
}

export const recipient = g => g.menu && g.menu.owner ? g.members[g.menu.owner - 1] : g
export function chooseFor(g, index, action) {
  const m = recipient(g)
  if (m === g) {
    select(g, index, action)
    return
  }
  m.menu = g.menu
  g.menu = null
  select(m, index, action)
  showMemberMenu(g, m)
}
