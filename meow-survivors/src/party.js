import { cats, stats, distance2, offset, TAU } from './data.js'
import { initTraits } from './traits.js'
import { attack } from './attacks.js'
import { untrained } from './collection.js'
import { arm, companions, levelUp, select, treasure, xpTarget, openMask } from './rewards.js'
import { constrain } from './terrain.js'

export const squadFor = (save, hero) => save.relics.includes('flock') ?
  save.party.filter(id => id !== hero && save.ownedCats.includes(id)).slice(0, 3) : []

// World state belongs to the leader. A teammate borrows the same combat
// methods but owns its build, clocks for attacks, position and health.
// Non-enumerable references are rebound after loading the checkpoint.
const shared = ['map', 'stage', 'room', 'dive', 'bounds', 'enemies', 'boss', 'tick', 'time', 'round', 'flags',
  'relics', 'dawn', 'mode', 'events', 'rng', 'upgrades', 'hard', 'loot', 'limitSlots', 'signs', 'oath',
  'beacons', 'perks', 'cards', 'augments', 'shuffle', 'breakthrough', 'availableCards', 'bonus', 'drops']
export function bind(g, m) {
  Object.setPrototypeOf(m, Object.getPrototypeOf(g))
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
    autoLimit: false, rewardsDue: [], member: i + 1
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

export function march(g) {
  for (const m of g.members) {
    if (m.outcome) {
      if (!m.revive) m.revive = g.tick + 60 * 40
      if (g.tick < m.revive) continue
      m.revive = 0
      m.p.hp = m.s.hp * .5
      m.p.invuln = 3
      m.outcome = null
      g.s = stats(g)
      Object.assign(m.p, { x: g.p.x, y: g.p.y })
      g.event('revive', m.p)
    }
    const angle = Math.atan2(g.p.dy, g.p.dx) + Math.PI + (m.member - (g.members.length + 1) / 2) * 1.04
    const goal = constrain(g, offset(g.p, angle, 79), m.p.r)
    const gap = Math.sqrt(distance2(m.p, goal))
    // Rejoin immediately after a room transfer. In the field, steer and
    // close the gap gradually, without giving the player an active ability.
    if (gap > 510) Object.assign(m.p, goal)
    const dx = goal.x - m.p.x, dy = goal.y - m.p.y
    const k = Math.max(12, gap)
    m.move({ x: dx / k, y: dy / k })
    if (gap > 95 && gap <= 510) {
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
  for (const m of g.members) if (!m.outcome) m.xp += value * m.s.xp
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
