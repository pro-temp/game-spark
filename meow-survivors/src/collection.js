import { weapons, cats, charmIds, weaponIds, MAX_WEAPONS } from './data.js'
import { maps, morphRelics, stageIndex } from './routes.js'
import { disabledGear, expansionProgress, expansions, gearPacks, packById } from './expansions.js'

// Lifetime records only grow. Read eligibility from these once per patrol,
// so a suspended run keeps its own loot table even after a visit to camp.
const previousGear = {
  paw: [], yarn: [], bell: [],
  feather: ['kills', 50], fish: ['rescues', 1], bolt: ['level', 8], ice: ['best', 300],
  tea: ['seals', 1], rocket: ['relics', 3], crane: ['friends', 3],
  star: ['bonus', 1], moon: ['cleared', 3],
  kite: ['kills', 25], top: ['level', 4], blossomFan: ['best', 75], bamboo: ['level', 5],
  brush: ['lamps', 4], emberLamp: ['lamps', 15], dice: ['relics', 2], sakura: ['best', 480],
  fork: ['encounters', 1], marble: ['bosses', 1], ribbon: ['rescues', 2], shuttle: ['level', 20],
  sunMirror: ['relics', 8], tideShell: ['relics', 10], loaf: ['earned', 600], parasol: ['bonus', 2],
  anchor: ['rooms', 1], broom: ['kills', 800], chime: ['cleared', 2], nib: ['lamps', 25],
  scope: ['challenge', 1], pinwheel: ['level', 32], drum: ['ranked', 1], pod: ['rescues', 5],
  horseshoe: ['storm', 1], candle: ['encounters', 2], nacre: ['wins', 3], dragon: ['bosses', 6],
  helm: ['seals', 3], moth: ['gifts', 1], quill: ['evolved', 5],
  steak: [], clock: [], scarf: [], shoe: [],
  magnet: ['kills', 100], heart: ['rescues', 1], eye: ['level', 6], guard: ['best', 180],
  bag: ['cleared', 2], book: ['relics', 1], clover: ['evolved', 1], glass: ['cleared', 1],
  weight: ['kills', 450], coinTree: ['earned', 150], tonic: ['level', 3], quiver: ['kills', 30],
  perfume: ['friends', 2], kettle: ['best', 90], emberHeart: ['bosses', 3]
}

export const gear = {
  ...previousGear,
  ...Object.fromEntries(expansions.flatMap(pack => pack.gear.map(id => [id, [pack.gateKey, 1]]))),
  tea: ['seals', 3], rocket: ['relics', 7], crane: ['squad', 1],
  kite: ['heroes', 2], top: ['level', 14], blossomFan: ['hurryWins', 1], bamboo: ['runs', 2],
  brush: ['lamps', 24], emberLamp: ['lamps', 145], dice: ['relics', 5], sakura: ['cleared', 2],
  ribbon: ['rescues', 12], shuttle: ['level', 58], sunMirror: ['mirrorWins', 1],
  tideShell: ['duels', 2], loaf: ['earned', 9600], broom: ['kills', 55000], nib: ['rooms', 3],
  pinwheel: ['winds', 1], pod: ['friends', 3], candle: ['encounters', 3],
  dragon: ['bosses', 48], helm: ['guardians', 1], quill: ['evolved', 12],
  heart: ['rescues', 5], eye: ['heroes', 3], guard: ['cleared', 1],
  book: ['relics', 6], clover: ['evolved', 4], glass: ['bonus', 2],
  weight: ['stormMaps', 2], coinTree: ['earned', 5800], tonic: ['runs', 3], quiver: ['bosses', 24],
  perfume: ['bonus', 1], kettle: ['best', 660], emberHeart: ['challenge', 1]
}

const lights = {
  silk: ['kills', 50], feast: ['rescues', 1], tidepool: ['seals', 1], meteor: ['bosses', 1],
  hunter: [], river: [], shell: [], ember: ['level', 15], harvest: ['earned', 120],
  windfall: ['lamps', 6], solar: ['best', 600], twins: ['friends', 2],
  shade: ['evolved', 1], prism: ['relics', 3], spring: ['rescues', 4], frostbite: ['kills', 700],
  fortune: ['earned', 850], relay: ['challenge', 1], comet: ['cleared', 2], tideWard: ['seals', 2],
  generous: ['bonus', 1], lanternRain: ['lamps', 24]
}
const shadows = {
  solitary: ['evolved', 2], ink: ['cleared', 1], eclipse: ['challenge', 1], eclipseGold: ['reapers', 1],
  blood: ['bosses', 3], debt: ['earned', 1200], ghost: ['rooms', 1], swarm: ['kills', 2500],
  twilight: ['best', 900], alchemy: ['level', 30], ruin: ['unions', 1], nightJob: ['lamps', 18],
  blackIce: ['storm', 1], cycle: ['rounds', 1], oathbound: ['heroes', 3]
}
const keepsakes = {
  pawnshop: ['railFare', 1], ghostWalk: ['emptyPaws', 1], luckyBounce: ['marbleRun', 1],
  aurora: ['firstWatch', 1], coinBurst: ['lanternLoop', 1]
}
export const oaths = {
  ...lights, ...shadows, ...keepsakes,
  ...Object.assign({}, ...expansions.map(pack => pack.oathRules)),
  silk: ['orangeYarn', 1], feast: ['fiveCans', 1], comet: ['hurryWins', 2], shade: ['rival', 1],
  relay: ['teamRace', 1], tideWard: ['guardians', 4], ghost: ['nightShift', 1],
  alchemy: ['alchemyLab', 1], cycle: ['longHaul', 1], oathbound: ['mascot', 1],
  blackIce: ['doubleStorm', 1], frostbite: ['frozenPier', 1], eclipse: ['mirrorWins', 1]
}

// Preserve previous rewards on a one-time migration. A later run must meet
// the current requirements, even if the new goals use different counters.
export function keepLicences(save) {
  for (const [id, rule] of Object.entries(previousGear)) {
    if (ready(save, rule) && !knows(save, id)) save.discoveries.push(id)
  }
  for (const [id, rule] of Object.entries({ ...lights, ...shadows })) {
    if (ready(save, rule) && !ready(save, oaths[id])) save.legacyCards.push(id)
  }
}
export const shadowOaths = Object.keys(shadows)
export const oathIcons = { silk: 'yarn', feast: 'can', tidepool: 'conch', meteor: 'star',
  ...Object.fromEntries(expansions.flatMap(pack => pack.oaths.map(id => [id, id]))),
  hunter: 'evo-paw', river: 'potion', shell: 'guard', ember: 'evo-rocket', harvest: 'purse',
  windfall: 'clover', solar: 'evo-star', twins: 'crane', shade: 'shade-bell', prism: 'shard', spring: 'kettle',
  frostbite: 'ice', fortune: 'coinTree', relay: 'beacon', comet: 'evo-kite', tideWard: 'tide', generous: 'gift',
  lanternRain: 'lantern', solitary: 'evo-paw', ink: 'book', eclipse: 'evo-moon', eclipseGold: 'purse',
  blood: 'emberHeart', debt: 'weight', ghost: 'shade-crane', swarm: 'moth', twilight: 'evo-sunMirror',
  alchemy: 'tonic', ruin: 'helm', nightJob: 'emberLamp', blackIce: 'iceWolf', cycle: 'loop', oathbound: 'fox',
  pawnshop: 'pawnbell', ghostWalk: 'mistStep', luckyBounce: 'ricochet', aurora: 'dayCoin', coinBurst: 'coinSpark' }

export const supplies = ['can', 'potion', 'candy', 'purse', 'ice', 'nova', 'fever', 'choice', 'evoBox', 'charmBox', 'creel', 'trial', 'omenCard']
export const trackIds = ['might', 'vitality', 'stride']
export const trainingCap = 12
export const untrained = () => ({ might: 0, vitality: 0, stride: 0 })
export const ready = (save, [key, need]) => !key || expansionProgress(save, key) >= need
export const knows = (save, id) => save.discoveries.includes(id) || ready(save, gear[id])
export const known = (save, list) => Object.keys(list).filter(id => list === gear ? knows(save, id) : hasOath(save, id))
export const hasOath = (save, id) => !id || Boolean(oaths[id] && save.relics.includes('deck') &&
  (!shadowOaths.includes(id) || save.relics.includes('lanternKey')) && (ready(save, oaths[id]) || save.legacyCards.includes(id)))
export const sealCap = save => save.relics.includes('almanac') ? Math.min(Object.keys(gear).length + supplies.length - 3, 3 + save.relics.length + save.upgrades.seal * 5) : 0
export const outfits = ['plain', 'bow', 'sailor', 'crown']
export function outfitOpen(save, id) {
  if (id === 'plain') return true
  if (id === 'crown') return save.records.reapers > 0
  return outfits.includes(id) && save.relics.includes('lucky')
}
export const maxSlots = () => MAX_WEAPONS
export const armSlots = g => g.pacifist ? 0 : g.signs.includes('solitary') ? 1 : g.limitSlots || maxSlots(g.relics)

export function formOf(hero) {
  const { weapon } = cats[hero]
  if (['paw', 'bolt', 'rocket', 'moon', 'dragon', 'drum', 'horseshoe', 'emberLamp', 'anchor', 'fork', 'sunMirror'].includes(weapon)) return 'tiger'
  if (['tea', 'ice', 'bell', 'yarn', 'nacre', 'helm', 'loaf', 'parasol', 'tideShell', 'candle', 'sakura', 'chime'].includes(weapon)) return 'lynx'
  return 'leopard'
}

export function morphGate(hero) {
  const id = morphRelics[hero]
  return id ? { id, level: 70 } : { id: 'fox', level: 30 }
}

export function awaken(g) {
  if (g.form) return
  const { id, level } = morphGate(g.hero)
  if (g.level < level || !g.relics.includes(id)) return
  g.form = formOf(g.hero)
  const start = g.arms.find(w => w.id === cats[g.hero].weapon)
  if (start && weapons[start.id].morph === g.hero) {
    start.evolved = true
    start.limit = start.delay = 0
    for (const key of Object.keys(start.boost)) start.boost[key] = 0
    g.event('evolve', g.p)
  }
  g.event('awaken', g.p, { hero: g.hero, form: g.form })
  g.p.invuln = Math.max(g.p.invuln, 1.6)
}

export function catalog(save, homePack) {
  const disabled = disabledGear(save, homePack)
  const pack = packById.get(homePack)
  const local = new Set()
  if (pack) for (const id of pack.gear) {
    local.add(id)
    const weapon = weapons[id]
    if (weapon && weapon.charm) local.add(weapon.charm)
    if (weapon && weapon.pair) local.add(weapon.pair)
  }
  const available = id => !disabled.has(id) && (local.has(id) || knows(save, id))
  const allowed = id => available(id) && !save.excluded.gear.includes(id)
  return {
    arms: weaponIds.filter(allowed),
    charms: charmIds.filter(allowed),
    exclude: [...save.excluded.gear, ...save.excluded.supplies],
    ground: charmIds.filter(available),
    supplies: supplies.filter(id => !save.excluded.supplies.includes(id))
  }
}

export function toggleExclusion(save, group, id) {
  const list = save.excluded[group]
  if (list.includes(id)) {
    list.splice(list.indexOf(id), 1)
    return true
  }
  if (save.excluded.gear.length + save.excluded.supplies.length >= sealCap(save)) return false
  const pack = gearPacks.get(id)
  if (pack && !knows(save, id)) return false
  const pool = catalog(save, pack)
  const choices = group === 'supplies' ? pool.supplies : weaponIds.includes(id) ? pool.arms : pool.charms
  // The last base option must survive a later change of the mixing switch.
  if (!choices.includes(id) || !pack && !choices.some(key => key !== id && !gearPacks.has(key))) return false
  list.push(id)
  return true
}

export function train(save, hero, id) {
  if (!save.ownedCats.includes(hero) || !trackIds.includes(id) || save.pearls < 1) return false
  const ranks = save.training[hero] || untrained()
  if (ranks[id] >= trainingCap) return false
  save.training[hero] = ranks
  ranks[id]++
  save.pearls--
  return true
}

export function resetTraining(save, hero) {
  if (!save.training[hero]) return
  save.pearls += Object.values(save.training[hero]).reduce((total, rank) => total + rank, 0)
  delete save.training[hero]
}

// A hidden route gives an early introduction, never a free purchase.
// Each phrase is also discoverable in the game, independently of the route.
export const secrets = {
  alley: { hero: 'midnight', phrase: 'NIGHTWINDOW', clue: ['seals', 1] },
  ferry: { hero: 'mekong', phrase: 'SALTPAW', clue: ['cleared', 1] },
  maple: { hero: 'safari', phrase: 'REDLEAF', clue: ['cleared', 2] },
  roof: { hero: 'pantherette', phrase: 'LASTSTAR', clue: ['cleared', 3] },
  keeper: { hero: 'tennessee', phrase: 'BELLKEEPER', clue: ['bosses', 3] },
  dawn: { hero: 'lykoi', phrase: 'SUNDIAL', clue: ['seals', 3] }
}
export const spells = {
  suite: { phrase: 'MOONINN', clue: ['rooms', 1], map: stageIndex.suite },
  repeat: { phrase: 'SILKROAD', clue: ['bonus', 3], map: stageIndex.alley },
  return: { phrase: 'ENCORE', clue: ['finale', 1], map: stageIndex.finale },
  speed: { phrase: 'MOUSEGEAR', clue: ['level', 3], relic: 'windup' },
  scroll: { phrase: 'INKSTONE', clue: ['lamps', 2], gear: 'brush' },
  green: { phrase: 'SEEDLING', clue: ['kills', 100], gear: 'coinTree' },
  paper: { phrase: 'STARBOOK', clue: ['bosses', 2], relic: 'deck' }
}

export const pearlStats = ['power', 'hp', 'speed', 'wisdom', 'draw', 'luck', 'greed']
export function addPearl(ranks, key) {
  ranks[key] = (ranks[key] || 0) + 1
}
export function refine(save, hero) {
  if (!save.ownedCats.includes(hero) || save.pearls < 1) return ''
  const id = pearlStats[Math.floor(Math.random() * pearlStats.length)]
  if (!save.pearlsByCat[hero]) save.pearlsByCat[hero] = {}
  addPearl(save.pearlsByCat[hero], id)
  save.pearls--
  return id
}
export function removePearls(save, hero) {
  const dice = save.pearlsByCat[hero]
  if (!dice) return
  save.pearls += Object.values(dice).reduce((sum, n) => sum + n, 0)
  delete save.pearlsByCat[hero]
}

export const hideouts = ['alley', 'ferry', 'maple', 'roof']
export function introduce(g, id) {
  if (g.secrets.includes(id)) return
  g.secrets.push(id)
  g.event('secret', g.p, { id })
}
export function password(save, value) {
  const phrase = value.trim().toUpperCase()
  if (!save.relics.includes('cipher')) return false
  const codes = { ...secrets, ...spells }
  const id = Object.keys(codes).find(key => codes[key].phrase === phrase)
  if (!id || save.secrets.includes(id)) return false
  const code = codes[id]
  if (code.gear && !save.discoveries.includes(code.gear)) save.discoveries.push(code.gear)
  if (code.relic && !save.relics.includes(code.relic)) {
    save.relics.push(code.relic)
    save.records.relics = save.relics.length
  }
  if (id === 'repeat') save.crossing = true
  save.secrets.push(id)
  return id
}

export function prepare(g, profile) {
  g.loot = catalog(profile, maps[profile.stage].pack)
  g.training = { ...(profile.training[g.hero] || untrained()) }
  g.outfit = profile.outfits[g.hero] || 'plain'
  g.limitSlots = profile.relics.includes('compass') ? profile.limitSlots : 0
  g.pacifist = !profile.storyId && profile.options.pacifist && profile.relics.includes('mutePaw')
  g.availableCards = Object.keys(oaths).filter(id => hasOath(profile, id) && (!g.pacifist || id !== 'solitary'))
  g.oath = profile.storyId || g.availableCards.includes(profile.oath) ? profile.oath : ''
  g.shades = []
  g.rewardsDue = []
  g.augments = []
  g.dice = { ...profile.pearlsByCat[g.hero] }
  g.earnedDice = {}
  g.blood = g.smallChange = 0
  g.form = ''
  g.secrets = profile.secrets.slice()
  g.unions = []
  g.gifts = []
  g.retired = []
  g.fever = g.goldBonus = g.goldChain = g.lamps = g.choiceBoxes = 0
  g.chosen = false
  g.nextLamp = 4
  g.nextChance = 60
  g.dial = null
  g.lastChance = ''
  g.room = null
  g.rooms = g.beacons = g.wardens = 0
  g.story = profile.storyId
}
