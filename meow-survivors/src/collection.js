import { cats, charmIds, weaponIds, MAX_WEAPONS } from './data.js'

// Lifetime records only grow. Read eligibility from these once per patrol,
// so a suspended run keeps its own loot table even after a visit to camp.
export const gear = {
  paw: [], yarn: [], bell: [],
  feather: ['kills', 50], fish: ['rescues', 1], bolt: ['level', 8], ice: ['best', 300],
  tea: ['seals', 1], rocket: ['relics', 3], crane: ['friends', 3],
  star: ['bonus', 1], moon: ['cleared', 3],
  steak: [], clock: [], scarf: [], shoe: [],
  magnet: ['kills', 100], heart: ['rescues', 1], eye: ['level', 6], guard: ['best', 180],
  bag: ['cleared', 2], book: ['relics', 1], clover: ['evolved', 1], glass: ['cleared', 1]
}

export const oaths = {
  silk: ['kills', 50], feast: ['rescues', 1], tidepool: ['seals', 1], meteor: ['bosses', 1],
  solitary: ['evolved', 2], ink: ['cleared', 1], eclipse: ['challenge', 1], eclipseGold: ['reapers', 1]
}
export const shadowOaths = ['solitary', 'ink', 'eclipse', 'eclipseGold']
export const oathIcons = { silk: 'yarn', feast: 'can', tidepool: 'conch', meteor: 'star',
  solitary: 'evo-paw', ink: 'book', eclipse: 'evo-moon', eclipseGold: 'purse' }

export const supplies = ['can', 'potion', 'candy', 'purse', 'ice', 'nova', 'fever', 'choice']
export const trackIds = ['might', 'vitality', 'stride']
export const trainingCap = 12
export const untrained = () => ({ might: 0, vitality: 0, stride: 0 })
export const ready = (save, [key, need]) => !key || save.records[key] >= need
export const known = (save, list) => Object.keys(list).filter(id => ready(save, list[id]))
export const hasOath = (save, id) => !id || Boolean(oaths[id] && ready(save, oaths[id]))
export const outfits = ['plain', 'bow', 'sailor', 'crown']
export function outfitOpen(save, id) {
  if (id === 'plain') return true
  if (id === 'crown') return save.records.reapers > 0
  return outfits.includes(id) && save.relics.includes('lucky')
}
export const maxSlots = relics => MAX_WEAPONS + Number(relics.includes('sphere'))
export const armSlots = g => g.oath === 'solitary' ? 1 : g.limitSlots || maxSlots(g.relics)

export function formOf(hero) {
  const { weapon } = cats[hero]
  if (['paw', 'bolt', 'rocket', 'moon'].includes(weapon)) return 'tiger'
  if (['tea', 'ice', 'bell', 'yarn'].includes(weapon)) return 'lynx'
  return 'leopard'
}

export function awaken(g) {
  if (g.form || g.level < 18 || !g.relics.includes('fox')) return
  g.form = formOf(g.hero)
  g.event('awaken', g.p, { form: g.form })
  g.p.invuln = Math.max(g.p.invuln, 1.6)
}

export function catalog(save) {
  const allowed = id => ready(save, gear[id]) && !save.excluded.gear.includes(id)
  return {
    arms: weaponIds.filter(allowed),
    charms: charmIds.filter(allowed),
    supplies: supplies.filter(id => !save.excluded.supplies.includes(id))
  }
}

export function toggleExclusion(save, group, id) {
  const list = save.excluded[group]
  if (list.includes(id)) {
    list.splice(list.indexOf(id), 1)
    return true
  }
  const pool = catalog(save)
  const choices = group === 'supplies' ? pool.supplies : weaponIds.includes(id) ? pool.arms : pool.charms
  if (!choices.includes(id) || choices.length <= 1) return false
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
export const hideouts = ['alley', 'ferry', 'maple', 'roof']
export function introduce(g, id) {
  if (g.secrets.includes(id)) return
  g.secrets.push(id)
  g.event('secret', g.p, { id })
}
export function password(save, value) {
  const phrase = value.trim().toUpperCase()
  const id = Object.keys(secrets).find(key => secrets[key].phrase === phrase)
  if (!id || save.secrets.includes(id)) return false
  save.secrets.push(id)
  return id
}

export function prepare(g, profile) {
  g.loot = catalog(profile)
  g.training = { ...(profile.training[g.hero] || untrained()) }
  g.outfit = profile.outfits[g.hero] || 'plain'
  g.limitSlots = profile.relics.includes('compass') ? profile.limitSlots : 0
  g.oath = profile.oath
  g.form = ''
  g.secrets = profile.secrets.slice()
  g.unions = []
  g.gifts = []
  g.retired = []
  g.fever = g.goldBonus = g.goldChain = g.lamps = g.choiceBoxes = 0
  g.chosen = false
  g.nextLamp = 4
  g.nextChance = 82
  g.lastChance = ''
  g.room = null
  g.rooms = g.beacons = g.wardens = 0
  g.story = profile.storyId
}
