import { workshopWeapons, branchWeapons, giftWeapons, extraCharms, secondBrush, signatureIds } from './arsenal.js'
import { stormRate } from './routes.js'
import { cats } from './cats.js'
import { expansions } from './expansions.js'
export { cats, catIds } from './cats.js'

// Durations are seconds. Positions, sizes and speeds use logical canvas units.
export const STEP = 1 / 60
export const WAKE_TICKS = 14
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
const expansionWeapons = Object.assign({}, ...expansions.map(pack => pack.weapons))
export const weapons = { ...starterWeapons, ...workshopWeapons, ...branchWeapons, ...giftWeapons, ...expansionWeapons }
export const weaponIds = [...Object.keys(starterWeapons), ...Object.keys(workshopWeapons), ...Object.keys(expansionWeapons)]
export const evolving = weaponIds.filter(id => weapons[id].charm || weapons[id].chain)
export const evolutions = [...evolving, secondBrush, ...signatureIds]
// The original collection goal stays fixed as new recipes join the catalog.
export const baseEvolutions = [
  'paw', 'yarn', 'bell', 'feather', 'fish', 'bolt', 'ice', 'tea', 'rocket', 'moon', 'star', 'crane',
  'kite', 'top', 'blossomFan', 'bamboo', 'brush', 'emberLamp', 'dice', 'sakura', 'fork', 'marble',
  'ribbon', 'shuttle', 'sunMirror', 'tideShell', 'loaf', 'parasol', 'anchor', 'broom', 'chime',
  'scroll', 'nacre', 'dragon', 'helm', 'moth', 'quill'
]
export const armCap = id => weapons[id].cap || MAX_RANK
export const charmIds = ['steak', 'clock', 'scarf', 'shoe', 'magnet', 'eye', 'guard', 'heart', 'bag', 'book', 'clover', 'glass', ...extraCharms]
export const weaponsFor = id => weaponIds.filter(key => weapons[key].charm === id || weapons[key].pair === id)
export const weaponFor = id => weaponsFor(id)[0]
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
  roll:   { base: 90,  cap: 5, icon: 'clover' },
  lives:  { base: 550, cap: 1, icon: 'potion' },
  greed:  { base: 120, cap: 5, icon: 'coinTree' },
  curse:  { base: 85,  cap: 5, icon: 'weight' },
  charm:  { base: 115, cap: 5, icon: 'perfume' },
  grace:  { base: 150, cap: 4, icon: 'tonic' },
  keep:   { base: 250, cap: 4, icon: 'postage' },
  seal:   { base: 175, cap: 9, icon: 'almanac', relic: 'almanac' },
  luck:   { base: 90,  cap: 5, icon: 'dice' },
  recovery: { base: 110, cap: 4, icon: 'kettle' },
  reach:    { base: 170, cap: 3, icon: 'scarf' },
  missile:  { base: 145, cap: 3, icon: 'quiver' },
  duration: { base: 165, cap: 3, icon: 'glass' },
  amount:   { base: 1850,cap: 1, icon: 'bag' },
  skip:     { base: 105, cap: 5, icon: 'playbook' },
  ban:      { base: 180, cap: 5, icon: 'shadowBox' },
  harmony:  { base: 465, cap: 4, icon: 'concord', relic: 'stone' },
  mercy:    { base: 230, cap: 4, icon: 'defang', relic: 'mercy' },
  preserve: { base: 320, cap: 5, icon: 'preserve', relic: 'chimes' },
  fever:    { base: 365, cap: 5, icon: 'feverBloom', relic: 'incense' }
}
export const price = (key, rank) => talents[key].base * (rank + 1)
export const blessings = ['echo', 'trail', 'milk', 'wind', 'nova', 'frost', 'fortune', 'fang', 'nine']
export const blessingIcons = ['bell', 'paw', 'can', 'feather', 'star', 'ice', 'purse', 'eye', 'potion']

export { stormRate }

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
  const hp = (c.hp + 4 * vitality + feast * g.meals + dice('hp') * 3)
    * (1 + .064 * u.health) * (1 + .22 * ranks.heart + .055 * (charms.east || 0))
    + (charms.tideMask ? 35 : 0) + Math.floor(g.blood / 10)
  const { greed, curse, charm, grace, luck } = u
  const harmony = u.harmony * .024 + Math.min(4, ranks.weight) * .055
  // There is one enemy wave, one wallet and one group of rescued kittens.
  // Count equipment from active cats, but apply shared camp upgrades once.
  const leader = g.member ? g.leader : g
  let income = 0, pressure = 0, density = 0, partner = 0, reach = 0
  const pack = g.member ? [g] : [g, ...g.members]
  for (const cat of pack) {
    if (cat !== g && cat.outcome) continue
    const gear = cat.charms
    income += .11 * (gear.coinTree || 0) + .025 * (cat.dice.greed || 0)
    pressure += (gear.weight === 5 ? .88 : 0) + .05 * ((gear.south || 0) + (gear.west || 0))
    density += 10 * (gear.perfume || 0)
    partner += cat.trait.partner || 0
    reach = Math.max(reach, cat.trait.gather || 0)
  }
  return {
    partner, reach,
    thorns: ranks.guard * .09,
    fever: .06 * u.fever + .0065 * density,
    defang: .035 * u.mercy,
    preserve: .09 * u.preserve,
    hp: Math.ceil(hp * (has('ghost') ? .75 : 1)),
    power: 1 + (c.trait.power || 0) / 100 + .048 * u.power + .11 * ranks.steak + harmony + (has('ember') ? .35 : 0)
      + .02 * might + (g.form === 'tiger' ? .23 : 0) + (has('solitary') ? .85 : 0) + .018 * dice('power')
      + (charms.furMask ? .16 : 0) + (has('ghost') ? .6 : 0) + (has('relay') ? .12 * leader.allies.length : 0)
      + (has('cycle') ? .5 * g.round : 0) + (has('oathbound') ? g.form ? .65 : -.1 : 0),
    speed: c.speed * (1 + .03 * u.speed + .095 * ranks.shoe + (b('wind') ? .12 : 0)
      + .01 * stride + .008 * dice('speed') + (charms.hopMask ? .16 : 0)) * pace * stormRate(g) * (has('ghostWalk') ? 1.35 : 1),
    armor: u.armor + ranks.guard + armor + (has('shell') ? 4 : 0) + (g.form === 'lynx' ? 3 : 0) - (has('ruin') ? 3 : 0),
    regen: .14 * u.recovery + .1 * (charms.east || 0) + (g.form === 'lynx' ? .8 : 0) + ranks.kettle * .24 + (has('spring') ? .8 : 0),
    magnet: 94 * (1 + .135 * u.draw) * (1 + .56 * ranks.magnet) + magnet + (has('silk') ? 65 : 0) - (has('nightJob') ? 35 : 0) + 5 * dice('draw'),
    area: 1 + harmony + .04 * u.reach + ranks.scarf * .105 + .045 * (charms.north || 0) + (g.relics.includes('fan') ? .12 : 0) + (g.form === 'tiger' ? .14 : 0) + (has('comet') ? .25 : 0),
    cooldown: (1 - u.haste * .015 - ranks.clock * .078) * (g.form === 'leopard' ? .84 : 1) * (has('twilight') ? 1.15 : 1),
    xp: (1 + .04 * u.wisdom + .085 * ranks.book + .014 * dice('wisdom')) * (1 + learn / 100) * (has('ink') ? 1.6 : 1)
      * (g.flags.includes('hurry') ? 1.25 : 1) * (has('blood') ? .75 : 1) * (has('debt') ? 2 : 1) * (has('alchemy') ? .5 : 1),
    crit: .06 + .09 * ranks.eye + (b('fang') ? .1 : 0) + (has('prism') ? .18 : 0) + (has('ruin') ? .28 : 0),
    velocity: stormRate(g, 'shot') * (1 + harmony + .07 * u.missile + .11 * ranks.quiver + (has('prism') ? .2 : 0)),
    grace: .055 * ranks.tonic + .04 * grace,
    curse: curse * .095 + pressure
      + (has('swarm') ? .4 : 0) + (has('cycle') ? .15 : 0),
    extra: density + 18 * charm,
    greed: 1 + income + .105 * greed,
    luck: (g.flags.includes('mirror') ? .2 : 0) + .105 * ranks.clover + (b('fortune') ? .28 : 0) + (has('windfall') ? .5 : 0)
      + (charms.hopMask ? .2 : 0) + luck * .055 + .02 * dice('luck'),
    time: 1 + harmony + .09 * u.duration + .105 * ranks.glass + .05 * (charms.north || 0) + (has('comet') ? .3 : 0) + (has('twilight') ? .9 : 0),
    count: u.amount + ranks.bag + (has('twins') ? 2 : 0) + (g.form === 'leopard' ? 1 : 0) + (charms.wingMask ? 1 : 0) + (has('swarm') ? 3 : 0)
  }
}
