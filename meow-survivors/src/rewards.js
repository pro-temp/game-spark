import { branchIds, charmCap, masks } from './arsenal.js'
import { MAX_CHARMS, armCap, stats, blessings, weapons, evolving } from './data.js'
import { armSlots, awaken, shadowOaths } from './collection.js'
import { recipes, canAdd, canEvolve, canForge, boosts, join, resetLimit, upgradesFor, requirements, includesWeapon } from './forge.js'
export { canEvolve }

export function arm(id) {
  return { id, rank: 1, evolved: false, mastery: false, delay: 0, damage: 0, limit: 0, casts: 0, boost: boosts(), union: '' }
}
export function xpTarget(level) {
  const step = level < 20 ? 0 : level < 40 ? 14 : level < 60 ? 34 : 54
  return Math.floor(3 + 1.64 * level + step + .68 * Math.max(0, level - 20) + 1.1 * Math.max(0, level - 40))
}

export function draft(g, exclude = []) {
  const pool = []
  const add = (kind, id, rank, weight) => {
    if (!g.bans.includes(id)) pool.push({ kind, id, rank, weight })
  }
  const equipped = Object.keys(g.charms)
  const existing = g.level % 2 ? 4 : 6
  for (const w of g.arms) if (w.rank < armCap(w.id)) add('arm', w.id, w.rank + 1, existing)
  if (g.arms.length < armSlots(g)) {
    for (const id of g.loot.arms) {
      if (!canAdd(g, id)) continue
      const rare = weapons[id].rare ? .28 + .14 * g.s.luck : 1
      add('arm', id, 1, rare * (requirements(id).some(key => g.charms[key]) ? 3 : 1))
    }
  }
  for (const id of equipped) {
    if (g.charms[id] < charmCap(id)) add('charm', id, g.charms[id] + 1, g.level % 2 ? 3 : 2)
  }
  if (equipped.length < MAX_CHARMS) {
    for (const id of g.loot.charms) {
      if (g.charms[id]) continue
      const partner = g.arms.find(w => requirements(w.id).includes(id))
      add('charm', id, 1, partner ? partner.rank + 2 : id === 'emberHeart' ? .35 : .85)
    }
  }
  if (!pool.length) {
    if (g.breakthrough) for (const w of g.arms) {
      if (g.bans.includes(w.id) || w.rank < armCap(w.id)) continue
      for (const stat of upgradesFor(w)) pool.push({ kind: 'limit', id: w.id, stat, rank: w.limit + 1, weight: 1 })
    }
    if (!pool.length) pool.push({ kind: 'heal', id: 'can', weight: 1 }, { kind: 'fish', id: 'purse', weight: 1 })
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
  if (g.signs.includes('debt')) g.fish = Math.max(0, g.fish - 5)
  awaken(g)
  g.s = stats(g)
  if (g.signs.includes('river')) { g.vacuum(); g.heal(12) }
  const cards = draft(g)
  const limit = cards.some(item => item.kind === 'limit')
  if (g.shuffle || limit && g.autoLimit || g.autoCash && cards.some(c => c.kind === g.autoCash)) improve(g, cards.find(c => c.kind === g.autoCash) || g.pick(cards))
  else g.menu = { type: 'level', cards, limit }
  if (g.signs.includes('spring')) g.heal(6)
  if (g.signs.includes('generous') && g.level % 9 === 0) g.drop('charmBox', g.p)
  g.event('level', g.p)
}

const shadeBases = ['paw', 'yarn', 'bell', 'feather', 'fish', 'bolt', 'crane']

export function companions(g) {
  if (!g.signs.includes('shade')) return
  for (const w of g.arms) {
    if (!shadeBases.includes(w.id) || g.shades.some(s => s.id === w.id)) continue
    g.shades.push({ ...arm(w.id), shadow: true })
  }
}

export function drawCards(g, dark = false) {
  if (!g.cards) return false
  const startingOnly = g.arms.length === 1 && g.members.every(m => m.arms.length === 1)
  const available = g.availableCards.filter(id => !g.signs.includes(id) && (id !== 'solitary' || startingOnly))
  const group = available.filter(id => shadowOaths.includes(id) === dark)
  const pool = group.length ? group : available
  if (!pool.length) return false
  const cards = []
  while (pool.length && cards.length < 4) {
    const index = Math.floor(g.rng() * pool.length)
    cards.push({ kind: 'sign', id: pool.splice(index, 1)[0] })
  }
  g.menu = { type: 'sign', cards }
  g.event('rescue', g.p)
  return true
}

export function improve(g, item) {
  switch (item.kind) {
    case 'arm':
      if (item.rank === 1) g.arms.push(arm(item.id))
      else g.arms.find(w => w.id === item.id).rank++
      break
    case 'charm':
      g.charms[item.id] = item.rank
      if (item.id === 'emberHeart') g.lives++
      if (item.id === 'mimic' && item.rank === charmCap('mimic')) g.rewardsDue.push('mask')
      break
    case 'limit': {
      const w = g.arms.find(w => w.id === item.id)
      w.limit++
      w.boost[item.stat]++
      break
    }
    case 'union': join(g, item.id); break
    case 'gift':
      g.arms.push(arm(item.promised || recipes[item.id].other))
      g.gifts.push(item.id)
      break
    case 'mastery': g.arms.find(w => w.id === item.id).mastery = true; break
    case 'sign':
      g.signs.push(item.id)
      if (item.id === 'ghost') g.lives++
      if (item.id === 'relay') g.rolls += 3
      break
    case 'mask':
      delete g.charms.mimic
      g.charms[item.id] = 1
      break
    case 'complete':
      g.arms.push({ ...arm(item.id), rank: armCap(item.id), evolved: true })
      break
    case 'heal': g.eatCan(38); return
    case 'fish': g.fish += 28; break
    case 'perk':
      g.perks.push(item.id)
      if (item.id === 'nine') g.lives++
      break
    case 'evolve': {
      const w = g.arms.find(w => w.id === item.id)
      if (weapons[w.id].chain) {
        if (w.evolved) {
          w.scroll = true
          item.scroll = true
        } else w.rank = 1
      }
      w.evolved = true
      resetLimit(w)
      break
    }
  }
  companions(g)
  const prev = g.s.hp
  g.s = stats(g)
  g.p.hp = Math.max(1, g.p.hp + g.s.hp - prev)
  if (g.member && item.kind === 'charm') g.leader.s = stats(g.leader)
  if (item.kind === 'sign' || item.kind === 'perk') {
    for (const cat of g.members) {
      if (item.id === 'ghost' || item.id === 'nine') cat.lives++
      companions(cat)
      cat.s = stats(cat)
      cat.p.hp = Math.min(cat.s.hp, cat.p.hp)
    }
  }
}

export function openMask(g) {
  const cards = masks.map(id => ({ kind: 'mask', id }))
  if (g.shuffle) improve(g, g.pick(cards))
  else g.menu = { type: 'mask', cards }
}

export function treasury(g, box = 'choice') {
  g.choiceBoxes++
  const free = id => !includesWeapon(g, id) && !g.bans.includes(id)
  const solo = g.signs.includes('solitary')
  let cards = []
  if (box === 'charmBox') {
    cards = g.loot.charms.filter(id => !g.bans.includes(id) && !g.charms[id]).map(id => ({ kind: 'charm', id, rank: 1 }))
  } else if (!solo && box === 'evoBox') {
    cards = g.loot.arms.filter(id => evolving.includes(id) && free(id)).map(id => ({ kind: 'complete', id }))
  } else if (!solo && box === 'creel') {
    cards = branchIds.filter(free).map(id => ({ kind: 'arm', id, rank: 1 }))
  } else if (!solo && !g.chosen) {
    cards = g.loot.arms.filter(free).map(id => ({ kind: 'arm', id, rank: 1 }))
  }
  if (!cards.length) {
    for (const w of g.arms) if (!g.bans.includes(w.id)) {
      if (w.rank < armCap(w.id)) cards.push({ kind: 'arm', id: w.id, rank: w.rank + 1 })
      else if (g.breakthrough) cards.push({ kind: 'limit', id: w.id, stat: g.pick(upgradesFor(w)), rank: w.limit + 1 })
    }
    if (!cards.length) cards = [{ kind: 'fish', id: 'purse' }, { kind: 'heal', id: 'can' }]
  }
  if (!g.usedBoxes.includes(box)) g.usedBoxes.push(box)
  g.menu = { type: 'choice', cards, box }
  g.event('chest', g.p)
}

export function treasure(g, source = 'boss', chosen = null) {
  if (source === 'card' || source === 'dark') {
    if (drawCards(g, source === 'dark')) return
    source = 'silver'
  }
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
  const n = odds < .045 ? 5 : odds < .26 ? 3 : 1
  for (let i = 0; i < n; i++) {
    const eligible = !i && forge && g.arms.find(w => canEvolve(g, w))
    let item
    if (!i && chosen && chosen.kind !== 'ordinary') item = chosen
    else if (eligible) item = { kind: 'evolve', id: eligible.id }
    else {
      const choices = g.arms.filter(w => w.rank < armCap(w.id) && !g.bans.includes(w.id))
      const w = g.pick(choices)
      const charms = Object.keys(g.charms).filter(id => g.charms[id] < charmCap(id) && !g.bans.includes(id))
      if (w) item = { kind: 'arm', id: w.id, rank: w.rank + 1 }
      else if (charms.length) {
        const id = g.pick(charms)
        item = { kind: 'charm', id, rank: g.charms[id] + 1 }
      } else {
        const target = g.pick(g.arms.filter(w => !g.bans.includes(w.id)))
        item = target && g.breakthrough ? { kind: 'limit', id: target.id, stat: g.pick(upgradesFor(target)), rank: target.limit + 1 }
          : { kind: 'fish', id: 'purse' }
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
  if (g.menu.opening) {
    if (action === 'decline') { g.menu = null; return }
    g.oath = cards[index].id
  }
  if (type === 'curtain') {
    g.relics.push(cards[index].id)
    g.found.push(cards[index].id)
    g.menu = null
    g.outcome = 'curtain'
    return
  }
  if (type === 'forge') {
    const { source } = g.menu
    g.menu = null
    treasure(g, source, cards[index])
    return
  }
  if (type === 'choice' && g.menu.box === 'choice' && cards[index].kind === 'arm' && cards[index].rank === 1) {
    g.chosen = true
    if (!g.usedBoxes.includes('choice')) g.usedBoxes.push('choice')
  }
  if (type === 'level') {
    if (action === 'roll' && g.rolls) {
      g.rolls--
      g.menu.cards = draft(g, cards.map(card => card.id))
      g.menu.limit = g.menu.cards.some(card => card.kind === 'limit')
      return
    }
    if (action === 'ban' && g.banish && ['arm', 'charm'].includes(cards[index].kind)) {
      g.bans.push(cards[index].id)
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
  } else if (['rescue', 'sign', 'mastery', 'choice', 'mask'].includes(type)) improve(g, cards[index])
  g.menu = null
  g.p.invuln = Math.max(.45, g.p.invuln)
}
