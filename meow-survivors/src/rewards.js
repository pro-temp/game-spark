import { branchIds, charmCap, masks, boxes } from './arsenal.js'
import { MAX_CHARMS, armCap, stats, blessings, weapons, evolving, cats } from './data.js'
import { armSlots, awaken, shadowOaths } from './collection.js'
import { burst } from './attacks.js'
import { omenIcons, wardIds } from './omens.js'
import { recipes, nextShoal, canAdd, canEvolve, canForge, boosts, join, resetLimit, upgradesFor, requirements, includesWeapon } from './forge.js'
export { canEvolve, omenIcons }

export function arm(id) {
  const w = { id, rank: 1, evolved: false, mastery: false, delay: 0, damage: 0, limit: 0, casts: 0, boost: boosts(), union: '' }
  if (branchIds.includes(id)) w.school = [id]
  return w
}

const evolvedArm = id => ({ ...arm(id), rank: armCap(id), evolved: true })
export function startingArm(hero) {
  const { weapon, evolved } = cats[hero]
  return evolved ? evolvedArm(weapon) : arm(weapon)
}

export const xpFactor = g => g.level === 20 || g.level === 40 ? 2 : 1

export function xpTarget(level) {
  const crossing = level === 20 ? 280 : level === 40 ? 960 : 0
  // Let the next few levels come more quickly after the first crossing.
  const climb = 5 + (level - 1) * 5.6 - Math.max(0, level - 20) * 3.4 + Math.max(0, level - 30) * 3.8
  return Math.floor(climb + Math.max(0, level - 38) * 2.55 + Math.max(0, level - 72) * 1.9 + crossing)
}

const charmWeight = {
  steak: 1.12, clock: .83, scarf: 1.14, shoe: 1.15, magnet: 1.22, heart: 1.17, eye: .95,
  guard: 1.18, bag: .62, book: .81, clover: .79, glass: 1.04, weight: .54,
  coinTree: .89, tonic: 1.13, quiver: 1.07, perfume: .69, kettle: 1.06, emberHeart: .31
}
const limitWeight = { power: 1.8, radius: 1.2, haste: .82, speed: 1, amount: .52, pierce: .84, linger: .94 }
const fortune = g => g.s.luck / (1 + g.s.luck)

function toolWeight(g, id) {
  const art = weapons[id]
  const base = art.rare ? .26 + fortune(g) * .32 : art.full ? .58 : art.chain ? .73 :
    art.cap ? .84 + art.cap * .035 : Math.min(1.3, .76 + art.power / art.interval * .012)
  return base * (requirements(id).some(key => g.charms[key]) ? 3 : 1)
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
      add('arm', id, 1, toolWeight(g, id))
    }
  }
  for (const id of equipped) {
    if (g.charms[id] < charmCap(id)) add('charm', id, g.charms[id] + 1, g.level % 2 ? 3 : 2)
  }
  if (equipped.length < MAX_CHARMS + Number(Boolean(g.charms.wingMask))) {
    for (const id of g.loot.charms) {
      if (g.charms[id]) continue
      const partner = g.arms.find(w => requirements(w.id).includes(id))
      add('charm', id, 1, partner ? partner.rank + 2 : charmWeight[id])
    }
  }
  if (!pool.length) {
    if (g.breakthrough) for (const w of g.arms) {
      if (g.bans.includes(w.id) || w.rank < armCap(w.id)) continue
      for (const stat of upgradesFor(w)) pool.push({ kind: 'limit', id: w.id, stat, rank: w.limit + 1, weight: limitWeight[stat] })
    }
    if (!pool.length) pool.push({ kind: 'heal', id: 'can', weight: 1 }, { kind: 'fish', id: 'purse', weight: 1 })
  }
  const cards = []
  const count = 3 + Number(g.rng() < fortune(g))
  while (cards.length < count && pool.length) {
    let candidates = pool.filter(item => !exclude.includes(item.id))
    if (cards.length === 0 && g.level <= 3) {
      const early = candidates.filter(item => item.kind === 'arm' && item.rank === 1)
      if (early.length) candidates = early
    }
    if (!candidates.length) candidates = pool
    const distinct = candidates.filter(item => !cards.some(shown => shown.id === item.id))
    if (distinct.length) candidates = distinct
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
  if (g.signs.includes('debt')) g.fish = Math.max(g.signs.includes('pawnshop') ? 1 : 0, g.fish - 5)
  awaken(g)
  g.s = stats(g)
  if (g.signs.includes('river')) { g.vacuum(); g.heal(12) }
  const cards = draft(g)
  const limit = cards.some(item => item.kind === 'limit')
  if (g.shuffle || limit && g.autoLimit || g.autoCash && cards.some(c => c.kind === g.autoCash)) improve(g, cards.find(c => c.kind === g.autoCash) || g.pick(cards))
  else g.menu = { type: 'level', cards, limit }
  if (g.signs.includes('spring')) g.heal(6)
  if (g.signs.includes('generous') && g.level % 9 === 0) {
    const leader = g.member ? g.leader : g
    leader.drop('charmBox', g.p, 1, 'generous', g.member || 0)
  }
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

function legalSigns(g) {
  if (!g.cards) return []
  const startingOnly = !g.pacifist && [g, ...g.members].every(cat => cat.arms.length === 1 &&
    cat.arms[0].id === cats[cat.hero].weapon && !cat.arms[0].union)
  return g.availableCards.filter(id => {
    if (g.signs.includes(id)) return false
    if (id === 'solitary') return startingOnly
    if (id === 'coinBurst') return !g.signs.includes('pawnshop')
    if (id === 'pawnshop') return !g.signs.includes('coinBurst')
    return true
  })
}

export const hasCards = g => legalSigns(g).length > 0

function sample(g, pool, count, kind) {
  const cards = []
  while (pool.length && cards.length < count) {
    const i = Math.floor(g.rng() * pool.length)
    cards.push({ kind, id: pool.splice(i, 1)[0] })
  }
  return cards
}

function signChoices(g, pool, dark, count, exclude = []) {
  // Keep a reroll useful even when few cards remain in the preferred deck.
  const groups = [[], [], [], []]
  for (const id of pool) {
    const tier = Number(shadowOaths.includes(id) !== dark) + 2 * Number(exclude.includes(id))
    groups[tier].push(id)
  }
  const cards = []
  for (const group of groups) cards.push(...sample(g, group, count - cards.length, 'sign'))
  return cards
}

export function drawCards(g, dark = false, source = 'field') {
  const pool = legalSigns(g)
  if (!pool.length) return false
  const wide = g.availableCards.length >= 22
  const count = wide ? 6 : 4
  const cards = source === 'shop' ? pool.map(id => ({ kind: 'sign', id })) : signChoices(g, pool, dark, count)
  const freeRoll = pool.length > cards.length ? Number(wide) + Number(g.relics.includes('oracle')) : 0
  g.menu = { type: 'sign', cards, dark, freeRoll }
  g.event('rescue', g.p)
  return true
}

export function drawOmen(g) {
  const keys = Object.keys(omenIcons)
  const deck = g.relics.includes('printBlock') ? keys : keys.slice(0, 4)
  const fresh = deck.filter(id => !g.augments.some(a => a.card === id))
  const cards = sample(g, fresh, 3, 'omen')
  if (cards.length < 3) {
    const refresh = deck.filter(id => !cards.some(c => c.id === id))
    cards.push(...sample(g, refresh, 3 - cards.length, 'omen'))
  }
  if (g.shuffle) improve(g, g.pick(cards))
  else g.menu = { type: 'omen', cards }
}

function changeShoal(g, id) {
  const w = g.arms.find(slot => branchIds.includes(slot.id))
  if (!w.school) w.school = [w.id]
  if (id === 'tideCrown') {
    w.crowned = true
    w.rank = armCap(w.id)
  } else {
    w.school.push(id)
    w.id = id
    w.rank = Math.max(1, w.rank - 2)
  }
  w.casts = 0
  resetLimit(w)
  g.event('tide', g.p, { crowned: Boolean(w.crowned) })
}

export function undertow(g) {
  g.vacuum()
  for (const cat of [g, ...g.members]) {
    if (cat.outcome) continue
    const w = cat.arms.find(slot => slot.school && slot.school.length > 1)
    if (!w) continue
    for (const d of g.drops) if (d.id === 'chest' || boxes.includes(d.id)) d.pull = true
    const reach = (208 + w.school.length * 24) * cat.s.area
    burst(cat, cat.p, reach, (40 + w.rank * 12) * w.school.length, w, '#60f7eb', -260, 1.6)
    cat.event('tide', cat.p, { crowned: Boolean(w.crowned) })
    return
  }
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
      w.boost[item.stat] = (w.boost[item.stat] || 0) + 1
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
      g.onSign(item.id)
      if (item.id === 'ghost') g.lives++
      if (item.id === 'relay') g.rolls += 3
      break
    case 'shoal':
      changeShoal(g, item.id)
      break
    case 'ward':
      g.ward = item.id
      g.nextWard = g.tick
      break
    case 'omen': {
      const old = g.augments.findIndex(a => a.card === item.id)
      if (old >= 0) g.augments.splice(old, 1)
      if (!g.omenSet.includes(item.id)) g.omenSet.push(item.id)
      g.augments.push({ card: item.id, end: g.tick + 60 * 35, next: g.tick })
      g.event('omenCard', g.p, { card: item.id })
      return
    }
    case 'mask':
      delete g.charms.mimic
      g.charms[item.id] = 1
      break
    case 'complete':
      g.arms.push(evolvedArm(item.id))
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
  if (g.shuffle) {
    const mask = g.pick(cards)
    improve(g, mask)
    if (mask.id === 'tideMask') improve(g, { kind: 'ward', id: g.pick(wardIds) })
  } else g.menu = { type: 'mask', cards }
}

export function openBox(g, d) {
  if (d.source !== 'generous' && d.id !== 'creel' && g.usedBoxes.includes(d.id)) {
    g.fish += 20
    return g
  }
  const owner = d.owner ? g.members[d.owner - 1] : g
  const cat = owner.outcome ? g : owner
  treasury(cat, d.id, d.source)
  return cat
}

export function charmChoices(g) {
  const ids = g.loot.charms.filter(id => !g.bans.includes(id) && !g.charms[id])
  if (ids.length) return ids.map(id => ({ kind: 'charm', id, rank: 1 }))
  return Object.keys(g.charms)
    .filter(id => !g.bans.includes(id) && g.charms[id] < charmCap(id))
    .map(id => ({ kind: 'charm', id, rank: g.charms[id] + 1 }))
}

export const evolutionChoices = g => g.loot.arms.filter(id => evolving.includes(id) && canAdd(g, id))

export function treasury(g, box = 'choice', source = '') {
  const leader = g.member ? g.leader : g
  leader.choiceBoxes++
  const free = id => !includesWeapon(g, id) && !g.bans.includes(id)
  let cards = []
  const solo = g.signs.includes('solitary')
  if (box === 'charmBox' || g.pacifist) {
    cards = charmChoices(g)
  } else if (!solo && box === 'evoBox') {
    cards = evolutionChoices(g).map(id => ({ kind: 'complete', id }))
  } else if (!solo && box === 'creel') {
    const w = g.arms.find(slot => branchIds.includes(slot.id))
    cards = w ? nextShoal(g, w) : branchIds.filter(free).map(id => ({ kind: 'arm', id, rank: 1 }))
  } else if (!solo && !leader.chosen) {
    cards = g.loot.arms.filter(free).map(id => ({ kind: 'arm', id, rank: 1 }))
  }
  if (!cards.length) {
    for (const w of g.arms) if (!g.bans.includes(w.id)) {
      if (w.rank < armCap(w.id)) cards.push({ kind: 'arm', id: w.id, rank: w.rank + 1 })
      else if (g.breakthrough) cards.push({ kind: 'limit', id: w.id, stat: g.pick(upgradesFor(w)), rank: w.limit + 1 })
    }
    if (!cards.length) cards = [{ kind: 'fish', id: 'purse' }, { kind: 'heal', id: 'can' }]
  }
  if (source !== 'generous' && box !== 'creel' && !g.usedBoxes.includes(box)) g.usedBoxes.push(box)
  g.menu = { type: 'choice', cards, box }
  g.event('chest', g.p)
}

// The first threshold is for a five-item chest, the second for three.
// Spending luck on a vault still leaves a chance of a single prize.
const chestOdds = {
  elite: [.006, .10], silver: [.022, .21], boss: [.032, .27], tower: [.052, .29], vault: [.11, .36]
}

function chestCount(g, source) {
  const [five, three] = chestOdds[g.bonus === 'vault' ? 'vault' : source] || chestOdds.boss
  const roll = g.rng() / (1 + .9 * fortune(g))
  return roll < five ? 5 : roll < five + three ? 3 : 1
}

export function treasure(g, source = 'boss', chosen = null) {
  if (source === 'card' || source === 'dark') {
    if (g.signs.length < 3 && drawCards(g, source === 'dark')) return
    source = 'silver'
  }
  const forge = source !== 'elite'
  if (forge && !chosen) {
    const cards = Object.keys(recipes).filter(id => canForge(g, id)).map(id => ({ kind: recipes[id].kind, id }))
    for (const w of g.arms) {
      if (branchIds.includes(w.id) && canEvolve(g, w)) cards.push(...nextShoal(g, w))
    }
    if (cards.length) {
      cards.push({ kind: 'ordinary', id: 'chest' })
      g.menu = { type: 'forge', cards, source }
      g.event('chest', g.p)
      return
    }
  }
  const rewards = []
  const n = chestCount(g, source)
  for (let i = 0; i < n; i++) {
    const eligible = !i && forge && g.arms.find(w => !branchIds.includes(w.id) && canEvolve(g, w))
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
  g.event(rewards.some(i => ['union', 'gift', 'evolve', 'shoal'].includes(i.kind)) ? 'evolve' : 'chest', g.p)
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

function spend(g, name) {
  if (!g.s.preserve || g.rng() >= g.s.preserve) g[name]--
}

export function select(g, index, action) {
  const { type, cards } = g.menu
  if (type === 'sign' && action === 'roll') {
    if (g.menu.freeRoll) {
      g.menu.cards = signChoices(g, legalSigns(g), g.menu.dark, cards.length, cards.map(c => c.id))
      g.menu.freeRoll--
    }
    return
  }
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
    const leader = g.member ? g.leader : g
    leader.chosen = true
    if (!g.usedBoxes.includes('choice')) g.usedBoxes.push('choice')
  }
  if (type === 'level') {
    if (action === 'roll' && g.rolls) {
      spend(g, 'rolls')
      g.menu.cards = draft(g, cards.map(card => card.id))
      g.menu.limit = g.menu.cards.some(card => card.kind === 'limit')
      return
    }
    if (action === 'ban' && g.banish && ['arm', 'charm'].includes(cards[index].kind)) {
      g.bans.push(cards[index].id)
      spend(g, 'banish')
      g.menu.cards = draft(g)
      g.menu.limit = g.menu.cards.some(card => card.kind === 'limit')
      return
    }
    if (action === 'skip' && g.skips) {
      spend(g, 'skips')
      g.xp += xpTarget(g.level) * .3
    } else if (action === 'take') improve(g, cards[index])
    else return
  } else if (['rescue', 'sign', 'mastery', 'choice', 'mask', 'omen', 'ward'].includes(type)) {
    const item = cards[index]
    improve(g, item)
    if (type === 'mask' && item.id === 'tideMask') {
      g.menu = { type: 'ward', cards: wardIds.map(id => ({ kind: 'ward', id })) }
      return
    }
  }
  g.menu = null
  g.p.invuln = Math.max(.45, g.p.invuln)
}
