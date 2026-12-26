import { catIds, maps, talents, price, modeFor, modes, modifiers, clamp, regular, stormRate, baseEvolutions } from './data.js'
import { starter, offers, legacyInvitations, canRecruit, availableCats, openMap, unlocked } from './recruitment.js'
import { gear, oaths, known, maxSlots, hasOath, outfitOpen, keepLicences } from './collection.js'
import { newStory, logStory, restoreStory, baseChapters } from './voyage.js'

import { newCounters, markPatrol } from './nightbook.js'
import { initExpansions, settleExpansion } from './expansions.js'
import { openMode, routesFor, nextMain, modeRelic, initRouteSave, settleRoute, baseMaps, musicStages } from './routes.js'

export { openMap, unlocked, openMode }

const KEY = 'meow-survivors.v1'
const SELECTED = KEY + '.selected'
export const slots = [0, 1, 2]
const saveKey = slot => slot === 0 ? KEY : KEY + '.slot.' + (slot + 1)
const upgradeIds = Object.keys(talents)
export const emptyUpgrades = () => Object.fromEntries(upgradeIds.map(key => [key, 0]))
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
  legend:  { stat: 'kills',    need: 20000,fish: 1200,icon: 'evo-paw' },
  skyline: { stat: 'cleared',  need: 5,    fish: 900, icon: 'zenith' },
  feasts:  { stat: 'bonus',    need: 8,    fish: 900, icon: 'creel' },
  ordeals: { stat: 'challenge',need: 9,    fish: 1400,icon: 'omen' },
  studio:  { stat: 'evolved',  need: 37,   fish: 3200,icon: 'evo-scroll' },
  stage:   { stat: 'finale',   need: 1,    fish: 1800,icon: 'foe20' },
  mail:    { stat: 'adventures',need: 3,   fish: 1300,icon: 'mail' },
  rating:  { stat: 'ranked',   need: 5,    fish: 500, icon: 'trial' },
  ambush:  { stat: 'encounters',need: 5,   fish: 650, icon: 'shade-paw' }
}
export const goalIds = Object.keys(goals)
export const complete = (save, id) => save.records[goals[id].stat] >= goals[id].need
export const unclaimed = save => goalIds.filter(id => complete(save, id) && !save.claimed.includes(id))
const stageRecord = () => ({ wins: 0, best: 0, kills: 0, level: 0, crown: false, mirrorLevel: 0, duel: false })

export function freshSave(slot = 0) {
  const save = {
    schema: 7, slot, expansions: {}, tactics: {}, clearBook: {}, legacyCards: [], omenBook: [],
    crossing: false, party: [], pearlsByCat: {}, reserve: 0, discoveries: [], introduced: [],
    options: { cards: true, randomCard: false, shuffle: false, breakthrough: true, pacifist: false },
    bank: 0, upgrades: emptyUpgrades(), hero: starter, ownedCats: [starter], stage: 0, mode: modes[0],
    flags: [], limitSlots: 0, oath: '', excluded: { gear: [], supplies: [] }, training: {}, outfits: {},
    pearls: 0, secrets: [], story: newStory(), recipes: [],
    settings: { music: true, sounds: true, numbers: true, shake: true, light: false, background: true, tips: true, voice: false, turn: true, musicStage: -1 },
    records: { ...newCounters(), runs: 0, kills: 0, best: 0, level: 0, earned: 0, rescues: 0, friends: 0, evolved: 0,
      wins: 0, cleared: 0, heroes: 0, rounds: 0, storm: 0, bonus: 0, relics: 0, seals: 0, reapers: 0,
      challenge: 0, finale: 0, adventures: 0, encounters: 0, ranked: 0, bosses: 0, lamps: 0, rooms: 0, gifts: 0, unions: 0 },
    stages: maps.map(stageRecord),
    claimed: [], evolutions: [], winners: [], bestiary: [], relics: [], active: null
  }
  initExpansions(save)
  return save
}

export function readSave(slot) {
  try {
    if (slot === undefined) slot = Number(localStorage.getItem(SELECTED))
    if (!slots.includes(slot)) slot = 0
    const data = localStorage.getItem(saveKey(slot))
    if (!data) return freshSave(slot)
    const old = JSON.parse(data)
    const base = freshSave(slot)
    const { schema = 0 } = old
    const save = { ...base, ...old, schema: base.schema, slot, records: { ...base.records, ...old.records } }
    // The selection must exist in the saved board before adding new destinations.
    if (!Array.isArray(old.stages) || !Number.isInteger(save.stage) || !old.stages[save.stage] ||
        old.stages.length > maps.length || !old.stages.every(s => s && Number.isSafeInteger(s.wins) && s.wins >= 0)) {
      throw new Error('Invalid Meow Survivors save')
    }
    while (save.stages.length < maps.length) save.stages.push(stageRecord())
    if (!Number.isInteger(schema) || schema < 0 || schema > base.schema ||
        ![old.records, old.upgrades, old.settings, save.expansions].every(v => v && typeof v === 'object' && !Array.isArray(v)) ||
        !catIds.includes(save.hero) || !modes.includes(save.mode) || !Number.isSafeInteger(save.bank) ||
        ![save.claimed, save.evolutions, save.winners, save.bestiary, save.relics].every(Array.isArray)) {
      throw new Error('Invalid Meow Survivors save')
    }
    initExpansions(save)
    save.options = { ...base.options, ...old.options }
    save.story = { ...base.story, ...old.story }
    save.settings = { ...base.settings, ...old.settings }
    if (save.settings.musicStage >= musicStages.length) save.settings.musicStage = -1
    if (!schema) {
      save.stages = save.stages.map(s => ({ ...stageRecord(), ...s, crown: Boolean(s.wins) }))
      const legacy = ['chart', 'guide', 'till', 'deck', 'wrack', 'cipher']
      legacy.push('almanac', 'lanternKey')
      if (old.records.cleared) {
        legacy.push(...Object.values(modeRelic))
        for (const s of save.stages.slice(0, 8)) s.crown = true
      }
      save.relics = [...new Set([...save.relics, ...legacy])]
      save.records.relics = save.relics.length
    }
    initRouteSave(save, schema)
    restoreStory(save, schema)
    if (schema < 5) {
      save.introduced = [...new Set([...save.introduced, ...legacyInvitations(save, schema)])]
      if (old.settings.voice && !save.relics.includes('shout')) save.relics.push('shout')
      save.records.relics = save.relics.length
      keepLicences(save)
    }
    if (!routesFor(save).includes(save.stage)) save.stage = 0
    if (!old.flags && old.mode !== 'night') save.flags = [old.mode]
    if (!Object.hasOwn(old.records, 'bosses')) {
      save.records.bosses = save.bestiary.filter(type => type >= 12 && type <= 16).length
    }
    save.flags = modifiers.filter(id => save.flags.includes(id) && openMode(save, id))
    save.mode = modeFor(save.flags)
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
    } else {
      if (!Array.isArray(save.ownedCats)) throw new Error('Invalid cat collection')
      save.ownedCats = [...new Set([starter, ...save.ownedCats.filter(id => offers.has(id))])]
      if (!unlocked(save, save.hero)) save.hero = starter
    }
    return save
  } catch (error) {
    console.warn(error)
    return { ...freshSave(slot), temporary: true }
  }
}

export function persist(save) {
  if (save.temporary) return
  try {
    localStorage.setItem(saveKey(save.slot), JSON.stringify(save))
  } catch (error) {
    console.warn(error)
    save.temporary = true
  }
}

export function switchSlot(save, slot) {
  if (slot === save.slot || !slots.includes(slot) || save.temporary) return save
  persist(save)
  if (save.temporary) return save
  const next = readSave(slot)
  if (next.temporary) return save
  try {
    localStorage.setItem(SELECTED, String(slot))
    return next
  } catch (error) {
    console.warn(error)
    return save
  }
}

export function canBuyTalent(save, key) {
  const item = talents[key]
  return Boolean(item && (!item.relic || save.relics.includes(item.relic)))
}

export function buy(save, key) {
  if (!canBuyTalent(save, key)) return false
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
    if (report.gift && baseChapters.has(g.story)) save.records.adventures++
    save.bank += report.fish
    save.pearls += report.pearls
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
  const lockedBefore = maps.map((_, i) => i).filter(i => !openMap(save, i))
  const stormLocked = !openMode(save, 'storm', g.stage)
  const prize = g.bonus === 'vault' ? g.chests * 15 : 0
  const base = Math.max(0, g.fish - g.creditLimit) + Math.floor(g.kills / 64) + 18 * g.allies.length + 140 * Number(win) + 500 * g.reapers + prize
  const reward = Math.floor(base * (1 + .13 * g.difficulty) * stormRate(g, 'reward') * (g.flags.includes('mirror') ? 2.4 : 1)
    * (g.relics.includes('lucky') ? 1.15 : 1) * (g.signs.includes('harvest') ? 1.35 : 1) * (1 + g.sparkBonus / 100))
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
  r.ranked += g.ranked
  r.encounters += g.encounters
  save.reserve = Math.min(g.rolls, save.upgrades.keep)
  for (const member of [g, ...g.members]) {
    r.unions += member.unions.length
    r.gifts += member.gifts.length
  }
  let pearls = Number(g.bossKills > 0) + g.rooms + Number(g.seals === 3) + 2 * Number(win) + (g.dawn && g.outcome === 'won' ? 6 : 0) + g.round
  if (Object.keys(g.earnedDice).length) {
    if (!save.pearlsByCat[g.hero]) save.pearlsByCat[g.hero] = {}
    for (const [key, n] of Object.entries(g.earnedDice)) {
      const ranks = save.pearlsByCat[g.hero]
      ranks[key] = (ranks[key] || 0) + n
    }
  }
  for (const cat of [g, ...g.members]) {
    for (const id of [...cat.unions, ...cat.gifts]) if (!save.recipes.includes(id)) save.recipes.push(id)
    for (const w of cat.arms) if (w.evolved && !save.evolutions.includes(w.id)) save.evolutions.push(w.id)
    if (cat.arms.some(w => w.scroll) && !save.evolutions.includes('scroll')) save.evolutions.push('scroll')
    for (const id of cat.retired) if (!save.evolutions.includes(id)) save.evolutions.push(id)
  }
  for (const id of g.secrets) if (!save.secrets.includes(id)) save.secrets.push(id)
  save.relics = [...new Set([...save.relics, ...g.relics])]
  if (g.crossing) save.crossing = true
  if (g.crown) stage.crown = true
  stage.level = Math.max(stage.level, g.level)
  r.relics = save.relics.length
  stage.best = Math.max(time, stage.best)
  stage.kills = Math.max(g.kills, stage.kills)
  save.bank += reward
  for (const type of g.seen) if (!save.bestiary.includes(type)) save.bestiary.push(type)
  r.evolved = Math.max(r.evolved, baseEvolutions.filter(id => save.evolutions.includes(id)).length)
  if (win) {
    stage.wins++
    r.wins++
    if (g.hard) r.storm++
    if (first) {
      for (const [stat, ids] of Object.entries(baseMaps)) if (ids.includes(g.map.id)) r[stat]++
      if (g.map.special === 'finale') r.finale++
    }
  }
  settleRoute(g, save)
  const medal = settleExpansion(g, save, win)
  const stamps = markPatrol(save, g, win)
  r.heroes = save.winners.length
  pearls += stamps.length * 2
  save.pearls += pearls
  const opened = lockedBefore.filter(i => openMap(save, i))
  const next = regular(g.stage) && nextMain(g.stage)
  if (!routesFor(save).includes(save.stage)) { save.stage = 0; save.flags = []; save.mode = 'night' }
  persist(save)
  return { reward, win, pearls, stamps, medal,
    nextMap: opened.includes(next) && next, bonusMaps: opened.filter(i => i !== next),
    gear: known(save, gear).filter(id => !oldGear.includes(id)),
    oaths: known(save, oaths).filter(id => !oldOaths.includes(id)),
    recruits: availableCats(save).filter(id => !previousCats.has(id)),
    modes: stormLocked && openMode(save, 'storm', g.stage), goals: newGoal.filter(id => complete(save, id)) }
}
