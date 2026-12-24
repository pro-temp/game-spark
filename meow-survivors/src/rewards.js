import { MAX_CHARMS, MAX_RANK, CHARM_RANK, stats, blessings, weapons } from './data.js'
import { armSlots, awaken } from './collection.js'
import { recipes, canAdd, canEvolve, canForge, boosts, join, upgradesFor } from './forge.js'
export { canEvolve }

export function arm(id) {
  return { id, rank: 1, evolved: false, mastery: false, delay: 0, damage: 0, limit: 0, casts: 0, boost: boosts(), union: '' }
}
export function xpTarget(level) {
  return Math.floor(3 + 1.54 * level + .123 * level * level + .31 * Math.max(0, level - 27) ** 2)
}

export function draft(g, exclude = []) {
  const pool = []
  const add = (kind, id, rank, weight) => {
    if (!g.bans.includes(id)) pool.push({ kind, id, rank, weight })
  }
  const equipped = Object.keys(g.charms)
  for (const w of g.arms) if (w.rank < MAX_RANK) add('arm', w.id, w.rank + 1, 4)
  if (g.arms.length < armSlots(g)) {
    for (const id of g.loot.arms) if (canAdd(g, id)) add('arm', id, 1, g.charms[weapons[id].charm] ? 3 : 1)
  }
  for (const id of g.loot.charms) {
    const rank = g.charms[id] || 0
    const partner = g.arms.find(w => weapons[w.id].charm === id)
    if (rank && rank < CHARM_RANK) add('charm', id, rank + 1, 2)
    else if (!rank && equipped.length < MAX_CHARMS) add('charm', id, 1, partner ? partner.rank + 2 : .85)
  }
  if (!pool.length) {
    // Once the available upgrades are exhausted the cat can still grow.
    for (const w of g.arms) for (const stat of upgradesFor(w)) {
      pool.push({ kind: 'limit', id: w.id, stat, rank: w.limit + 1, weight: 1 })
    }
    pool.push({ kind: 'heal', id: 'can', weight: .8 }, { kind: 'fish', id: 'purse', weight: .8 })
  }
  const cards = []
  const count = 3 + Number(g.rng() < g.s.luck * .48)
  while (cards.length < count && pool.length) {
    let candidates = pool.filter(item => !exclude.includes(item.id))
    if (cards.length === 0 && g.level <= 3) {
      const early = candidates.filter(item => item.kind === 'arm' && item.rank === 1)
      if (early.length) candidates = early
    }
    if (!candidates.length) candidates = pool
    let ticket = g.rng() * candidates.reduce((sum, item) => sum + item.weight, 0)
    const pick = candidates.find(item => (ticket -= item.weight) <= 0)
    pool.splice(pool.indexOf(pick), 1)
    cards.push(pick)
  }
  return cards
}

export function levelUp(g) {
  g.xp -= xpTarget(g.level)
  g.level++
  awaken(g)
  g.s = stats(g)
  if (g.signs.includes('river')) { g.vacuum(); g.heal(12) }
  const cards = draft(g)
  const limit = cards.some(item => item.kind === 'limit')
  if (limit && g.autoLimit) {
    improve(g, g.pick(cards.filter(item => item.kind === 'limit')))
  } else g.menu = { type: 'level', cards, limit }
  g.event('level', g.p)
}

export function improve(g, item) {
  switch (item.kind) {
    case 'arm':
      if (item.rank === 1) g.arms.push(arm(item.id))
      else g.arms.find(w => w.id === item.id).rank++
      break
    case 'charm':
      g.charms[item.id] = item.rank
      break
    case 'limit': {
      const w = g.arms.find(w => w.id === item.id)
      w.limit++
      w.boost[item.stat]++
      break
    }
    case 'union': join(g, item.id); break
    case 'gift':
      g.arms.push(arm(recipes[item.id].other))
      g.gifts.push(item.id)
      break
    case 'mastery': g.arms.find(w => w.id === item.id).mastery = true; break
    case 'sign': g.signs.push(item.id); break
    case 'heal': g.eatCan(38); return
    case 'fish': g.fish += 28; break
    case 'perk':
      g.perks.push(item.id)
      if (item.id === 'nine') g.lives++
      break
    case 'evolve': {
      const w = g.arms.find(w => w.id === item.id)
      w.evolved = true
      w.delay = 0
      break
    }
  }
  const prev = g.s.hp
  g.s = stats(g)
  g.p.hp += g.s.hp - prev
}

export function treasury(g) {
  g.choiceBoxes++
  const pool = g.oath === 'solitary' ? [] : g.loot.arms.filter(id => canAdd(g, id))
  // One extra choice slot per run. Later boxes let the player direct
  // another rank or a specific breakthrough instead of wasting the drop.
  let cards = g.chosen ? [] : pool.map(id => ({ kind: 'arm', id, rank: 1 }))
  if (!cards.length) cards = g.arms.map(w => w.rank < MAX_RANK
    ? { kind: 'arm', id: w.id, rank: w.rank + 1 }
    : { kind: 'limit', id: w.id, stat: g.pick(upgradesFor(w)), rank: w.limit + 1 })
  g.menu = { type: 'choice', cards }
  g.event('chest', g.p)
}

export function treasure(g, source = 'boss', chosen = null) {
  const forge = source !== 'elite'
  if (forge && !chosen) {
    const cards = Object.keys(recipes).filter(id => canForge(g, id)).map(id => ({ kind: recipes[id].kind, id }))
    if (cards.length) {
      cards.push({ kind: 'ordinary', id: 'chest' })
      g.menu = { type: 'forge', cards, source }
      g.event('chest', g.p)
      return
    }
  }
  const rewards = []
  const odds = g.rng() - g.s.luck * .15 - (g.bonus === 'vault' ? .24 : 0)
  const n = odds < .065 ? 3 : odds < .34 ? 2 : 1
  for (let i = 0; i < n; i++) {
    const eligible = forge && g.arms.find(w => canEvolve(g, w))
    let item
    if (!i && chosen && chosen.kind !== 'ordinary') item = chosen
    else if (eligible) item = { kind: 'evolve', id: eligible.id }
    else {
      const choices = g.arms.filter(w => w.rank < MAX_RANK)
      const w = g.pick(choices)
      const charms = Object.keys(g.charms).filter(id => g.charms[id] < CHARM_RANK)
      if (w) item = { kind: 'arm', id: w.id, rank: w.rank + 1 }
      else if (charms.length) {
        const id = g.pick(charms)
        item = { kind: 'charm', id, rank: g.charms[id] + 1 }
      } else {
        const target = g.pick(g.arms)
        item = { kind: 'limit', id: target.id, stat: g.pick(upgradesFor(target)), rank: target.limit + 1 }
      }
    }
    improve(g, item)
    rewards.push(item)
  }
  g.fish += 15 * n
  if (!g.autoLimit || !rewards.every(item => item.kind === 'limit')) {
    g.menu = { type: 'chest', cards: rewards, source }
  } else g.event('autoChest', g.p, { count: rewards.length })
  g.event(rewards.some(i => ['union', 'gift', 'evolve'].includes(i.kind)) ? 'evolve' : 'chest', g.p)
}

export function mastery(g) {
  g.masteryPending = false
  const pool = g.arms.filter(w => !w.mastery)
  if (!pool.length) return
  const cards = []
  while (pool.length && cards.length < 3) {
    const i = Math.floor(g.rng() * pool.length)
    cards.push({ kind: 'mastery', id: pool.splice(i, 1)[0].id })
  }
  g.menu = { type: 'mastery', cards }
  g.event('evolve', g.p)
}

export function rescue(g, cat) {
  const choices = blessings.filter(id => !g.perks.includes(id))
  const cards = []
  while (cards.length < 3) {
    const id = g.pick(choices)
    cards.push({ kind: 'perk', id })
    choices.splice(choices.indexOf(id), 1)
  }
  g.allies.push({ ...cat, delay: 0 })
  g.p.invuln = Math.max(g.p.invuln, 1.2)
  g.heal(18)
  g.menu = { type: 'rescue', cat: cat.id, cards }
  g.event('rescue', cat)
}

export function select(g, index, action) {
  const { type, cards } = g.menu
  if (type === 'forge') {
    const { source } = g.menu
    g.menu = null
    treasure(g, source, cards[index])
    return
  }
  if (type === 'choice' && cards[index].kind === 'arm' && cards[index].rank === 1) g.chosen = true
  if (type === 'level') {
    if (action === 'roll' && g.rolls) {
      g.rolls--
      g.menu.cards = draft(g, cards.map(card => card.id))
      g.menu.limit = g.menu.cards.some(card => card.kind === 'limit')
      return
    }
    if (action === 'ban' && g.banish && cards[index].rank === 1 && ['arm', 'charm'].includes(cards[index].kind)) {
      g.bans.push(cards[index].id)
      for (const site of g.sites) {
        if (site.kind === 'charm' && site.id === cards[index].id) {
          site.done = true
          if (g.pin === site) g.pin = null
        }
      }
      g.banish--
      g.menu.cards = draft(g)
      g.menu.limit = g.menu.cards.some(card => card.kind === 'limit')
      return
    }
    if (action === 'skip' && g.skips) {
      g.skips--
      g.heal(25)
    } else if (action === 'take') improve(g, cards[index])
    else return
  } else if (['rescue', 'sign', 'mastery', 'choice'].includes(type)) improve(g, cards[index])
  g.menu = null
  g.p.invuln = Math.max(.45, g.p.invuln)
}
