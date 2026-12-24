import { workshopWeapons, branchWeapons, giftWeapons, extraCharms, secondBrush, signatureIds } from './arsenal.js'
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

export { maps, regular, duration, relicIds } from './routes.js'

export const modes = ['night', 'storm', 'endless']
export const modifiers = ['storm', 'endless', 'hurry', 'mirror', 'chance']
export const modeFor = flags => flags.includes('endless') ? 'endless' : flags.includes('storm') ? 'storm' : 'night'
export const REAPER = 16
export const KEEPER = 17
export const MAX_WEAPONS = 6
export const MAX_CHARMS = 6
export const MAX_RANK = 8
export const CHARM_RANK = 5

// Pairings are explicit. Atlas order is independent of the recipe.
const starterWeapons = {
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
export const weapons = { ...starterWeapons, ...workshopWeapons, ...branchWeapons, ...giftWeapons }
export const weaponIds = [...Object.keys(starterWeapons), ...Object.keys(workshopWeapons)]
export const evolving = weaponIds.filter(id => weapons[id].charm || weapons[id].chain)
export const evolutions = [...evolving, secondBrush, ...signatureIds]
export const armCap = id => weapons[id].cap || MAX_RANK
export const charmIds = ['steak', 'clock', 'scarf', 'shoe', 'magnet', 'eye', 'guard', 'heart', 'bag', 'book', 'clover', 'glass', ...extraCharms]
export const weaponFor = id => weaponIds.find(key => weapons[key].charm === id || weapons[key].pair === id)
export const evolvedIcon = id => 'evo-' + id
export function dropIcon(drop) {
  if (drop.id === 'chest') {
    if (drop.source === 'card') return 'sunCard'
    if (drop.source === 'dark') return 'obsidian'
    if (drop.source === 'elite' || drop.source === 'silver' && !drop.marked) return 'bronze'
    return drop.marked ? 'silver' : 'gold'
  }
  if (drop.id === 'omenCard') return 'cards'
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
  lives:  { base: 550, cap: 1, icon: 'potion' },
  greed:  { base: 120, cap: 5, icon: 'coinTree' },
  curse:  { base: 85,  cap: 5, icon: 'weight' },
  charm:  { base: 115, cap: 5, icon: 'perfume' },
  grace:  { base: 150, cap: 4, icon: 'tonic' },
  keep:   { base: 250, cap: 4, icon: 'postage' },
  seal:   { base: 175, cap: 5, icon: 'almanac' },
  luck:   { base: 90,  cap: 5, icon: 'dice' }
}
export const price = (key, rank) => talents[key].base * (rank + 1)
export const blessings = ['echo', 'trail', 'milk', 'wind', 'nova', 'frost', 'fortune', 'fang', 'nine']
export const blessingIcons = ['bell', 'paw', 'can', 'feather', 'star', 'ice', 'purse', 'eye', 'potion']

export const stormRate = g => g.hard ? 1.16 + (g.stage % 5) * .035 : 1

export function stats(g) {
  const { upgrades: u, hero, charms, perks } = g
  const c = cats[hero]
  const { armor = 0, magnet = 0, feast = 0, learn = 0 } = c.trait
  const ranks = Object.fromEntries(charmIds.map(id => [id, charms[id] || 0]))
  const b = id => perks.includes(id)
  const { might, vitality, stride } = g.training
  const has = id => g.signs.includes(id)
  const pace = (has('silk') ? 1.12 : 1) * (has('blackIce') ? .85 : 1)
  const dice = id => g.dice[id] || 0
  const hp = c.hp + 12 * u.health + 22 * ranks.heart + feast * g.meals + 4 * vitality +
    (charms.east || 0) * 9 + (charms.tideMask ? 100 : 0) + dice('hp') * 3 + Math.floor(g.blood / 10)
  const { greed = 0, curse = 0, charm = 0, grace = 0, luck = 0 } = u
  // There is one enemy wave, one wallet and one group of rescued kittens.
  // Count equipment from active cats, but apply shared camp upgrades once.
  const leader = g.member ? g.leader : g
  let income = 0, pressure = 0, density = 0, partner = 0, reach = 0
  const pack = g.member ? [g] : [g, ...g.members]
  for (const cat of pack) {
    if (cat !== g && cat.outcome) continue
    const gear = cat.charms
    income += .14 * (gear.coinTree || 0) + .025 * (cat.dice.greed || 0)
    pressure += .12 * (gear.weight || 0) + .06 * ((gear.south || 0) + (gear.west || 0))
    density += 12 * (gear.perfume || 0)
    partner += cat.trait.partner || 0
    reach = Math.max(reach, cat.trait.gather || 0)
  }
  return {
    partner, reach,
    hp: Math.ceil(hp * (has('ghost') ? .75 : 1)),
    power: 1 + .055 * u.power + .15 * ranks.steak + (has('ember') ? .35 : 0)
      + .02 * might + (g.form === 'tiger' ? .23 : 0) + (has('solitary') ? .85 : 0) + .018 * dice('power')
      + (charms.furMask ? .4 : 0) + (has('ghost') ? .6 : 0) + (has('relay') ? .12 * leader.allies.length : 0)
      + (has('cycle') ? .5 * g.round : 0) + (has('oathbound') ? g.form ? .65 : -.1 : 0),
    speed: c.speed * (1 + .04 * u.speed + .09 * ranks.shoe + (b('wind') ? .12 : 0)
      + .01 * stride + .008 * dice('speed') + (charms.hopMask ? .3 : 0)) * pace * stormRate(g),
    armor: u.armor + ranks.guard * 2 + armor + (has('shell') ? 4 : 0) + (g.form === 'lynx' ? 3 : 0) - (has('ruin') ? 3 : 0),
    regen: .25 * ranks.heart + (g.form === 'lynx' ? .8 : 0) + ranks.kettle * .6 + (has('spring') ? .8 : 0),
    magnet: 95 + 18 * u.draw + 44 * ranks.magnet + magnet + (has('silk') ? 65 : 0) - (has('nightJob') ? 35 : 0) + 5 * dice('draw'),
    area: 1 + ranks.scarf * .12 + (g.relics.includes('fan') ? .12 : 0) + (g.form === 'tiger' ? .14 : 0) + (has('comet') ? .25 : 0),
    cooldown: (1 - u.haste * .035 - ranks.clock * .075) * (g.form === 'leopard' ? .84 : 1) * (has('twilight') ? 1.15 : 1),
    xp: (1 + .05 * u.wisdom + .13 * ranks.book + .014 * dice('wisdom')) * (1 + learn / 100) * (has('ink') ? 1.6 : 1)
      * (g.flags.includes('hurry') ? 1.25 : 1) * (has('blood') ? .75 : 1) * (has('debt') ? 2 : 1) * (has('alchemy') ? .5 : 1),
    crit: .06 + .09 * ranks.eye + (b('fang') ? .1 : 0) + (has('prism') ? .18 : 0) + (has('ruin') ? .28 : 0),
    velocity: stormRate(g) * (1 + .14 * ranks.quiver + (has('prism') ? .2 : 0)),
    grace: .08 * ranks.tonic + .04 * grace,
    curse: curse * .08 + pressure
      + (has('swarm') ? .4 : 0) + (has('cycle') ? .15 : 0),
    extra: density + 6 * charm,
    greed: 1 + income + .08 * greed,
    luck: (g.flags.includes('mirror') ? .28 : 0) + .16 * ranks.clover + (b('fortune') ? .28 : 0) + (has('windfall') ? .5 : 0)
      + (charms.hopMask ? .45 : 0) + luck * .055 + .02 * dice('luck'),
    time: 1 + .2 * ranks.glass + .08 * (charms.north || 0) + (has('comet') ? .3 : 0) + (has('twilight') ? .9 : 0),
    count: ranks.bag + (has('twins') ? 2 : 0) + (g.form === 'leopard' ? 1 : 0) + (charms.wingMask ? 3 : 0) + (has('swarm') ? 3 : 0)
  }
}
