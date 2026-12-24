import { charmCap } from './arsenal.js'
import { armCap, weapons } from './data.js'

// A union replaces two occupied slots with one. A gift leaves the parent
// alone and equips another weapon, even when the ordinary slots are full.
export const recipes = {
  loom:     { kind: 'union', parent: 'paw', other: 'yarn' },
  thunder:  { kind: 'union', parent: 'fish', other: 'bolt', charm: 'quiver' },
  festival: { kind: 'union', parent: 'rocket', other: 'star', twins: true },
  post:     { kind: 'gift', parent: 'bell', charm: 'clover', other: 'sunbird' },
  sorbet:   { kind: 'gift', parent: 'tea', charm: 'clock', other: 'iceWolf' }
}

export const includesWeapon = (g, id) => g.arms.some(w => w.id === id || w.union && recipes[w.union].other === id)
export const canAdd = (g, id) => g.loot.arms.includes(id) && !g.bans.includes(id) && !includesWeapon(g, id)
export const requirements = id => [weapons[id].charm, weapons[id].pair].filter(Boolean)
export function canEvolve(g, w) {
  if (w.union || w.rank < armCap(w.id) || g.bans.includes(w.id)) return false
  const shape = weapons[w.id]
  if (shape.chain) return !w.scroll
  if (w.evolved || !shape.charm) return false
  return requirements(w.id).every(id => g.charms[id] >= (shape.full ? charmCap(id) : 1))
}

export function canForge(g, id) {
  const { kind, parent, other, charm, twins } = recipes[id]
  const first = g.arms.find(w => w.id === parent && !w.union)
  if (!first || g.bans.includes(parent) || g.bans.includes(other)) return false
  if (twins ? first.rank < armCap(parent) : !first.evolved) return false
  if (kind === 'union') {
    return (!charm || g.charms[charm] >= charmCap(charm)) &&
      g.arms.some(w => w.id === other && w.rank >= armCap(other) && !w.union)
  }
  return !g.signs.includes('solitary') && !g.gifts.includes(id) && g.charms[charm] >= 2 && !includesWeapon(g, other)
}

export function resetLimit(w) {
  w.delay = w.limit = 0
  w.boost = boosts()
}

export const boosts = () => ({ power: 0, radius: 0, speed: 0, amount: 0, haste: 0 })
export const areaOf = (g, w) => g.s.area * (1 + w.boost.radius * .1)
export const velocity = w => 1 + w.boost.speed * .13
export function upgradesFor(w) {
  const choices = ['power']
  if (w.boost.radius < 9) choices.push('radius')
  if (w.boost.haste < 8) choices.push('haste')
  if (w.boost.speed < 7 && ['paw', 'yarn', 'fish', 'feather', 'ice', 'crane', 'kite', 'top', 'marble', 'bamboo', 'pod', 'nacre', 'shuttle', 'moth', 'ribbon', 'sword', 'pinwheel'].includes(w.id)) choices.push('speed')
  if (w.boost.amount < 5 && !['bell', 'tea', 'parasol', 'drum', 'loaf', 'chime', 'scope', 'candle', 'fork'].includes(w.id)) choices.push('amount')
  return choices
}

export function join(g, id) {
  const { parent, other } = recipes[id]
  const main = g.arms.find(w => w.id === parent)
  const partner = g.arms.find(w => w.id === other)
  main.union = id
  resetLimit(main)
  main.damage += partner.damage
  if (partner.evolved) g.retired.push(other)
  // In-flight attacks keep credit and point to a live slot after resuming.
  for (const effect of [...g.shots, ...g.zones]) if (effect.w === partner) effect.w = main
  g.arms.splice(g.arms.indexOf(partner), 1)
  g.unions.push(id)
}

export const rewardTypes = ['level', 'rescue', 'sign', 'mastery', 'choice', 'forge', 'curtain', 'mask']
