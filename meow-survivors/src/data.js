import { cats } from './cats.js'
export { cats, catIds } from './cats.js'

// Durations are seconds. Positions, sizes and speeds use logical canvas units.
export const STEP = 1 / 60
export const TAU = 2 * Math.PI
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
export const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2
export const bearing = (from, to) => Math.atan2(to.y - from.y, to.x - from.x)
export const offset = (p, angle, r) => ({ x: p.x + Math.cos(angle) * r, y: p.y + Math.sin(angle) * r })

export function randomSource(seed) {
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  next.state = () => seed
  return next
}

export const maps = [
  { color: '#ffc27a', crowd: [0, 0, 1, 2, 11, 4, 9, 7], boss: 12, relics: ['compass', 'lucky'] },
  { color: '#6cdeff', crowd: [2, 3, 0, 5, 1, 4, 3, 9], boss: 13, relics: ['conch', 'tide'] },
  { color: '#ff9567', crowd: [11, 0, 8, 7, 9, 10, 6, 4], boss: 14, relics: ['fan', 'fox'] },
  { color: '#c7a2ff', crowd: [6, 1, 10, 4, 8, 5, 7, 9], boss: 15, relics: ['sphere', 'oracle'] },
  { color: '#ffbd56', crowd: [0, 0, 1, 0, 2, 11, 0, 7], boss: 12, bonus: 'market', relics: [] },
  { color: '#96ffed', crowd: [2, 1, 0, 6, 5, 9, 4, 8], boss: 13, bonus: 'vault', relics: [] },
  { color: '#ffae82', crowd: [1, 0, 8, 11, 4, 2, 7, 9], boss: 14, challenge: 'relay', skin: 2, minutes: 18, relics: [] },
  { color: '#98d0ff', crowd: [2, 6, 3, 10, 1, 5, 8, 9], boss: 15, challenge: 'watch', skin: 3, minutes: 20, relics: [] }
]

export const modes = ['night', 'storm', 'endless']
export const duration = ({ stage }) => (maps[stage].minutes || (maps[stage].bonus ? 15 : 30)) * 60
export const regular = stage => !maps[stage].bonus && !maps[stage].challenge
export const modifiers = ['storm', 'endless', 'hurry', 'mirror', 'chance']
export const modeFor = flags => flags.includes('endless') ? 'endless' : flags.includes('storm') ? 'storm' : 'night'
export const relicIds = maps.flatMap(map => map.relics)
export const REAPER = 16
export const KEEPER = 17
export const SIGNS = ['hunter', 'river', 'shell', 'ember', 'harvest', 'windfall', 'meteor', 'twins']
export const signIcons = ['evo-paw', 'potion', 'guard', 'evo-rocket', 'purse', 'clover', 'evo-star', 'crane']
export const MAX_WEAPONS = 4
export const MAX_CHARMS = 4
export const MAX_RANK = 5
export const CHARM_RANK = 3

// Pairings are explicit. Atlas order is independent of the recipe.
export const weapons = {
  paw:     { charm: 'steak',  power: 22, interval: .68, color: '#ffb437' },
  yarn:    { charm: 'clock',  power: 19, interval: .87, color: '#ff5973' },
  bell:    { charm: 'scarf',  power: 21, interval: .93, color: '#ffda57' },
  feather: { charm: 'shoe',   power: 14, interval: .69, color: '#47efdc' },
  fish:    { charm: 'magnet', power: 22, interval: .94, color: '#7aaeff' },
  bolt:    { charm: 'eye',    power: 24, interval: 1.2, color: '#fff462' },
  ice:     { charm: 'guard',  power: 18, interval: .47, color: '#80faff' },
  tea:     { charm: 'heart',  power: 13, interval: 1.6, color: '#97f472' },
  rocket:  { charm: 'bag',    power: 43, interval: 1.72,color: '#ff8250' },
  moon:    { charm: 'glass',  power: 26, interval: 1.2, color: '#c594ff' },
  star:    { charm: 'clover', power: 30, interval: 1.39,color: '#ff9adc' },
  crane:   { charm: 'book',   power: 16, interval: .78, color: '#fff5cc' }
}
export const weaponIds = Object.keys(weapons)
export const charmIds = ['steak', 'clock', 'scarf', 'shoe', 'magnet', 'eye', 'guard', 'heart', 'bag', 'book', 'clover', 'glass']
export const weaponFor = id => weaponIds.find(key => weapons[key].charm === id)
export const evolvedIcon = id => 'evo-' + id
export function dropIcon(drop) {
  if (drop.id === 'chest') return drop.source === 'elite' ? 'silver' : 'gold'
  if (drop.id === 'nova') return 'evo-star'
  return drop.id
}

// Base cost, max ranks and the icon used by each permanent upgrade.
export const talents = {
  power:  { base: 90,  cap: 5, icon: 'steak' },
  health: { base: 70,  cap: 5, icon: 'heart' },
  draw:   { base: 55,  cap: 4, icon: 'magnet' },
  armor:  { base: 150, cap: 3, icon: 'guard' },
  haste:  { base: 135, cap: 4, icon: 'clock' },
  wisdom: { base: 100, cap: 4, icon: 'book' },
  speed:  { base: 85,  cap: 4, icon: 'shoe' },
  roll:   { base: 90,  cap: 3, icon: 'clover' },
  lives:  { base: 550, cap: 1, icon: 'potion' }
}
export const price = (key, rank) => talents[key].base * (rank + 1)
export const blessings = ['echo', 'trail', 'milk', 'wind', 'nova', 'frost', 'fortune', 'fang', 'nine']
export const blessingIcons = ['bell', 'paw', 'can', 'feather', 'star', 'ice', 'purse', 'eye', 'potion']

export function stats(g) {
  const { upgrades: u, hero, charms, perks } = g
  const c = cats[hero]
  const { armor = 0, magnet = 0, feast = 0, learn = 0 } = c.trait
  const ranks = Object.fromEntries(charmIds.map(id => [id, charms[id] || 0]))
  const b = id => perks.includes(id)
  const { might, vitality, stride } = g.training
  const pace = g.oath === 'silk' ? 1.12 : 1
  return {
    hp: c.hp + 12 * u.health + 22 * ranks.heart + feast * g.meals + 4 * vitality,
    power: 1 + .055 * u.power + .15 * ranks.steak + (g.signs.includes('ember') ? .35 : 0)
      + .02 * might + (g.form === 'tiger' ? .23 : 0) + (g.oath === 'solitary' ? .85 : 0),
    speed: c.speed * (1 + .04 * u.speed + .09 * ranks.shoe + (b('wind') ? .12 : 0) + .01 * stride) * pace,
    armor: u.armor + ranks.guard * 2 + armor + (g.signs.includes('shell') ? 4 : 0) + (g.form === 'lynx' ? 3 : 0),
    regen: .25 * ranks.heart + (g.form === 'lynx' ? .8 : 0),
    magnet: 95 + 18 * u.draw + 44 * ranks.magnet + magnet + (g.oath === 'silk' ? 65 : 0),
    area: 1 + ranks.scarf * .12 + (g.relics.includes('fan') ? .12 : 0) + (g.form === 'tiger' ? .14 : 0),
    cooldown: (1 - u.haste * .035 - ranks.clock * .075) * (g.form === 'leopard' ? .84 : 1),
    xp: (1 + .05 * u.wisdom + .13 * ranks.book) * (1 + learn / 100) * (g.oath === 'ink' ? 1.6 : 1)
      * (g.flags.includes('hurry') ? 1.45 : 1),
    crit: .06 + .09 * ranks.eye + (b('fang') ? .1 : 0),
    luck: .16 * ranks.clover + (b('fortune') ? .28 : 0) + (g.signs.includes('windfall') ? .5 : 0),
    time: 1 + .2 * ranks.glass,
    count: ranks.bag + (g.signs.includes('twins') ? 2 : 0) + (g.form === 'leopard' ? 1 : 0)
  }
}
