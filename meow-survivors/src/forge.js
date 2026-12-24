import { MAX_RANK, weapons } from './data.js'

// A union replaces two occupied slots with one. A gift leaves the parent
// alone and equips another weapon, even when the ordinary slots are full.
export const recipes = {
  loom:     { kind: 'union', parent: 'paw', other: 'yarn' },
  thunder:  { kind: 'union', parent: 'fish', other: 'bolt' },
  festival: { kind: 'union', parent: 'rocket', other: 'star' },
  post:     { kind: 'gift', parent: 'bell', charm: 'clover', other: 'crane' },
  sorbet:   { kind: 'gift', parent: 'tea', charm: 'clock', other: 'ice' },
  eclipse:  { kind: 'gift', parent: 'moon', charm: 'steak', other: 'paw' }
}

export const includesWeapon = (g, id) => g.arms.some(w => w.id === id || w.union && recipes[w.union].other === id)
export const canAdd = (g, id) => g.loot.arms.includes(id) && !g.bans.includes(id) && !includesWeapon(g, id)
export const canEvolve = (g, w) => !w.evolved && w.rank === MAX_RANK && Boolean(g.charms[weapons[w.id].charm])
export const canForge = (g, id) => {
  const { kind, parent, other, charm } = recipes[id]
  if (!g.arms.some(w => w.id === parent && w.evolved && !w.union)) return false
  if (kind === 'union') return g.arms.some(w => w.id === other && w.rank === MAX_RANK && !w.union)
  return g.oath !== 'solitary' && !g.gifts.includes(id) && g.charms[charm] >= 2 && canAdd(g, other)
}

export const boosts = () => ({ power: 0, radius: 0, speed: 0, amount: 0, haste: 0 })
export const areaOf = (g, w) => g.s.area * (1 + w.boost.radius * .1)
export const velocity = w => 1 + w.boost.speed * .13
export function upgradesFor(w) {
  const choices = ['power']
  if (w.boost.radius < 9) choices.push('radius')
  if (w.boost.haste < 8) choices.push('haste')
  if (w.boost.speed < 7 && ['paw', 'yarn', 'fish', 'feather', 'ice', 'crane'].includes(w.id)) choices.push('speed')
  if (w.boost.amount < 5 && !['bell', 'tea'].includes(w.id)) choices.push('amount')
  return choices
}

export function join(g, id) {
  const { parent, other } = recipes[id]
  const main = g.arms.find(w => w.id === parent)
  const partner = g.arms.find(w => w.id === other)
  main.union = id
  main.delay = 0
  main.damage += partner.damage
  main.limit += partner.limit
  for (const key of Object.keys(main.boost)) main.boost[key] += partner.boost[key]
  if (partner.evolved) g.retired.push(other)
  // In-flight attacks keep credit and point to a live slot after resuming.
  for (const effect of [...g.shots, ...g.zones]) if (effect.w === partner) effect.w = main
  g.arms.splice(g.arms.indexOf(partner), 1)
  g.unions.push(id)
}

export const rewardTypes = ['level', 'rescue', 'sign', 'mastery', 'choice', 'forge']
