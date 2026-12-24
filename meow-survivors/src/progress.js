import { catIds, maps, talents, price, modes, modifiers, clamp, regular } from './data.js'
import { starter, offers, canRecruit, availableCats, openMap, unlocked } from './recruitment.js'
import { gear, oaths, known, maxSlots, hasOath, outfitOpen } from './collection.js'
import { newStory, logStory } from './voyage.js'

export { openMap, unlocked }

const KEY = 'meow-survivors.v1'
const upgradeIds = Object.keys(talents)
const emptyUpgrades = () => Object.fromEntries(upgradeIds.map(key => [key, 0]))
export const goals = {
  first:   { stat: 'kills',    need: 50,   fish: 40,  icon: 'foe0' },
  friend:  { stat: 'rescues',  need: 1,    fish: 60,  icon: 'box' },
  hunt:    { stat: 'kills',    need: 450,  fish: 100, icon: 'paw' },
  evolve:  { stat: 'evolved',  need: 1,    fish: 100, icon: 'evo-paw' },
  money:   { stat: 'earned',   need: 750,  fish: 150, icon: 'purse' },
  team:    { stat: 'friends',  need: 3,    fish: 125, icon: 'bell' },
  traveler:{ stat: 'cleared',  need: 3,    fish: 300, icon: 'atlas' },
  finish:  { stat: 'wins',     need: 1,    fish: 120, icon: 'foe12' },
  finder:  { stat: 'relics',   need: 1,    fish: 80,  icon: 'compass' },
  curator: { stat: 'relics',   need: 8,    fish: 800, icon: 'oracle' },
  chime:   { stat: 'seals',    need: 3,    fish: 330, icon: 'lit' },
  death:   { stat: 'reapers',  need: 1,    fish: 999, icon: 'foe16' },
  bonus:   { stat: 'bonus',    need: 2,    fish: 500, icon: 'openChest' },
  library: { stat: 'evolved',  need: 6,    fish: 200, icon: 'journal' },
  night:   { stat: 'cleared',  need: 4,    fish: 400, icon: 'foe15' },
  warrior: { stat: 'storm',    need: 1,    fish: 320, icon: 'evo-bolt' },
  wave:    { stat: 'rounds',   need: 3,    fish: 600, icon: 'evo-moon' },
  wick:    { stat: 'lamps',    need: 20,   fish: 100, icon: 'lit' },
  link:    { stat: 'unions',   need: 1,    fish: 200, icon: 'evo-bell' },
  parcel:  { stat: 'gifts',    need: 1,    fish: 160, icon: 'gift' },
  alley:   { stat: 'rooms',    need: 1,    fish: 180, icon: 'box' },
  trials:  { stat: 'challenge',need: 2,    fish: 540, icon: 'seal' },
  hero:    { stat: 'heroes',   need: 9,    fish: 900, icon: 'trophy' },
  mastery: { stat: 'evolved',  need: 12,   fish: 950, icon: 'evo-crane' },
  legend:  { stat: 'kills',    need: 20000,fish: 1200,icon: 'evo-paw' }
}
export const goalIds = Object.keys(goals)
export const complete = (save, id) => save.records[goals[id].stat] >= goals[id].need
export const unclaimed = save => goalIds.filter(id => complete(save, id) && !save.claimed.includes(id))
export const openMode = (save, mode) => mode === 'night' || save.records.cleared > 0
const stageRecord = () => ({ wins: 0, best: 0, kills: 0 })

export function freshSave() {
  return {
    bank: 0, upgrades: emptyUpgrades(), hero: starter, ownedCats: [starter], stage: 0, mode: modes[0],
    flags: [], limitSlots: 0, oath: '', excluded: { gear: [], supplies: [] }, training: {}, outfits: {},
    pearls: 0, secrets: [], story: newStory(), recipes: [],
    settings: { music: true, sounds: true, numbers: true, shake: true, light: false },
    records: { runs: 0, kills: 0, best: 0, level: 0, earned: 0, rescues: 0, friends: 0, evolved: 0,
      wins: 0, cleared: 0, heroes: 0, rounds: 0, storm: 0, bonus: 0, relics: 0, seals: 0, reapers: 0,
      challenge: 0, bosses: 0, lamps: 0, rooms: 0, gifts: 0, unions: 0 },
    stages: maps.map(stageRecord),
    claimed: [], evolutions: [], winners: [], bestiary: [], relics: [], active: null
  }
}

export function readSave() {
  try {
    const data = localStorage.getItem(KEY)
    if (!data) return freshSave()
    const old = JSON.parse(data)
    const base = freshSave()
    const save = { ...base, ...old, records: { ...base.records, ...old.records } }
    if (Array.isArray(save.stages) && save.stages.length === 6) save.stages.push(stageRecord(), stageRecord())
    if (!old.records || !old.upgrades || !old.settings || !Array.isArray(old.stages) || !catIds.includes(save.hero) ||
        !maps[save.stage] || !modes.includes(save.mode) || !Number.isSafeInteger(save.bank) ||
        ![save.stages, save.claimed, save.evolutions, save.winners, save.bestiary, save.relics].every(Array.isArray) ||
        !maps.every((_, i) => save.stages[i] && Number.isInteger(save.stages[i].wins))) {
      throw new Error('Invalid Meow Survivors save')
    }
    if (!old.flags && old.mode !== 'night') save.flags = [old.mode]
    if (!Object.hasOwn(old.records, 'bosses')) {
      save.records.bosses = save.bestiary.filter(type => type >= 12 && type <= 16).length
    }
    save.flags = modifiers.filter(id => save.flags.includes(id) && openMode(save, id))
    if (!hasOath(save, save.oath)) save.oath = ''
    if (!Number.isInteger(save.limitSlots) || save.limitSlots < 0 || save.limitSlots > maxSlots(save.relics)) save.limitSlots = 0
    for (const [hero, id] of Object.entries(save.outfits)) if (!outfitOpen(save, id)) delete save.outfits[hero]
    for (const key of upgradeIds) {
      const rank = save.upgrades[key]
      save.upgrades[key] = Number.isInteger(rank) ? clamp(rank, 0, talents[key].cap) : 0
    }
    if (!Object.hasOwn(old, 'ownedCats')) {
      // Before purchases, only the last selection, winners and the six
      // achievement grants were recorded. Never reapply them on later loads.
      const legacy = { friend: 'ragdoll', hunt: 'coon', evolve: 'bengal', money: 'calico', team: 'persian', traveler: 'bombay' }
      const owned = new Set([starter, save.hero, ...save.winners])
      for (const [id, hero] of Object.entries(legacy)) if (complete(save, id)) owned.add(hero)
      save.ownedCats = [...owned].filter(id => catIds.includes(id))
      persist(save)
    } else {
      if (!Array.isArray(save.ownedCats)) throw new Error('Invalid cat collection')
      save.ownedCats = [...new Set([starter, ...save.ownedCats.filter(id => offers.has(id))])]
      if (!unlocked(save, save.hero)) save.hero = starter
    }
    return save
  } catch (error) {
    console.warn(error)
    return { ...freshSave(), temporary: true }
  }
}

export function persist(save) {
  if (save.temporary) return
  try {
    localStorage.setItem(KEY, JSON.stringify(save))
  } catch (error) {
    console.warn(error)
    save.temporary = true
  }
}

export function buy(save, key) {
  const rank = save.upgrades[key]
  const cost = price(key, rank)
  if (rank >= talents[key].cap || save.bank < cost) return false
  save.bank -= cost
  save.upgrades[key]++
  persist(save)
  return true
}

export function recruit(save, id) {
  if (!canRecruit(save, id)) return false
  const { cost } = offers.get(id)
  if (save.bank < cost) return false
  save.bank -= cost
  save.ownedCats.push(id)
  persist(save)
  return true
}

export function invested(save) {
  return upgradeIds.reduce((sum, key) =>
    sum + price(key, 0) * save.upgrades[key] * (save.upgrades[key] + 1) / 2, 0)
}

export function refund(save) {
  save.bank += invested(save)
  save.upgrades = emptyUpgrades()
  persist(save)
}

export function collect(save) {
  const ids = unclaimed(save)
  const reward = ids.reduce((sum, id) => sum + goals[id].fish, 0)
  save.claimed.push(...ids)
  save.bank += reward
  persist(save)
  return reward
}

export function settle(g, save) {
  if (g.story) {
    const report = logStory(g, save.story)
    persist(save)
    return report
  }
  save.active = null
  const oldGear = known(save, gear), oldOaths = known(save, oaths)
  const previousCats = new Set(availableCats(save))
  const newGoal = goalIds.filter(id => !complete(save, id))
  const stage = save.stages[g.stage]
  const r = save.records
  const win = g.outcome === 'won' || g.dawn || g.round > 0
  const first = win && !stage.wins
  const bonusMaps = [4, 5, 6, 7].filter(i => !openMap(save, i))
  const prize = g.bonus === 'vault' ? g.chests * 15 : 0
  const base = g.fish + Math.floor(g.kills / 22) + 18 * g.allies.length + 140 * Number(win) + 500 * g.reapers + prize
  const reward = Math.floor(base * (1 + .13 * g.difficulty) * (g.hard ? 1.55 : 1) * (g.flags.includes('mirror') ? 1.25 : 1)
    * (g.relics.includes('lucky') ? 1.15 : 1) * (g.signs.includes('harvest') ? 1.35 : 1))
  const time = Math.floor(g.time)
  r.runs++
  r.kills += g.kills
  r.best = Math.max(time, r.best)
  r.level = Math.max(g.level, r.level)
  r.earned += reward
  r.rescues += g.allies.length
  r.friends = Math.max(r.friends, g.allies.length)
  r.rounds = Math.max(r.rounds, g.round)
  r.seals = Math.max(r.seals, g.seals)
  r.reapers += g.reapers
  r.bosses += g.bossKills
  r.rooms += g.rooms
  r.lamps += g.lamps
  r.unions += g.unions.length
  r.gifts += g.gifts.length
  const pearls = Number(g.bossKills > 0) + g.rooms + Number(g.seals === 3) + 2 * Number(win) + 4 * g.reapers + g.round
  save.pearls += pearls
  for (const id of [...g.unions, ...g.gifts]) if (!save.recipes.includes(id)) save.recipes.push(id)
  for (const id of g.secrets) if (!save.secrets.includes(id)) save.secrets.push(id)
  save.relics = g.relics.slice()
  r.relics = save.relics.length
  stage.best = Math.max(time, stage.best)
  stage.kills = Math.max(g.kills, stage.kills)
  save.bank += reward
  for (const type of g.seen) if (!save.bestiary.includes(type)) save.bestiary.push(type)
  for (const w of g.arms) if (w.evolved && !save.evolutions.includes(w.id)) save.evolutions.push(w.id)
  for (const id of g.retired) if (!save.evolutions.includes(id)) save.evolutions.push(id)
  r.evolved = save.evolutions.length
  if (win) {
    stage.wins++
    r.wins++
    if (g.hard) r.storm++
    if (first && g.bonus) r.bonus++
    else if (first && g.challenge) r.challenge++
    else if (first) r.cleared++
    if (!save.winners.includes(g.hero)) save.winners.push(g.hero)
    r.heroes = save.winners.length
  }
  persist(save)
  return { reward, win, pearls, nextMap: first && g.stage < 3, bonusMaps: bonusMaps.filter(i => openMap(save, i)),
    gear: known(save, gear).filter(id => !oldGear.includes(id)),
    oaths: known(save, oaths).filter(id => !oldOaths.includes(id)),
    recruits: availableCats(save).filter(id => !previousCats.has(id)),
    modes: first && regular(g.stage) && r.cleared === 1, goals: newGoal.filter(id => complete(save, id)) }
}
