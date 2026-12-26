import { patrols } from './waves.js'
import { cloudPeak, peakRelics, peakTiles, peakCrowds, peakTypes } from './expansions/cloudPeak/catalog.js'
import { expansionProgress, packById } from './expansions.js'

// These collection goals refer only to the original board.
export const baseMaps = {
  cleared: ['town', 'harbor', 'ridge', 'rooftop', 'cathedral'],
  bonus: ['market', 'vault', 'orchard', 'rail', 'lesson', 'winds', 'lagoon', 'drums'],
  challenge: ['relay', 'watch', 'maze', 'rush', 'drought', 'ascent', 'mosaic', 'kiln', 'wheels']
}
export const originalRelics = ['compass', 'lucky', 'conch', 'tide', 'fan', 'fox', 'sphere', 'oracle']
export const finaleKeys = ['chart', 'compass', 'conch', 'till', 'fan', 'deck', 'sprint', 'sphere', 'wrack', 'zenith']
export const modeRelic = { hurry: 'sprint', mirror: 'reverse', chance: 'omen', endless: 'loop' }
export const choices = ['reverse', 'loop']
export const modeOptions = { cards: 'deck', shuffle: 'shuffle', breakthrough: 'wrack', randomCard: 'deck', pacifist: 'mutePaw' }
export const morphRelics = {
  chinchilla: 'pearlCoat', lihua: 'dragonCoat', siberian: 'frostCoat', russian: 'mothCoat', angora: 'quillCoat'
}

// A straight route favors travel speed. Tight rooms shift the same benefit
// to shots and earnings. Squad members share the same map.
const storm = [
  { move: 1.78, enemy: 1.57, shot: 1.24, reward: 1.55 },
  { move: 1.89, enemy: 1.64, shot: 1.19, reward: 1.62 },
  { move: 1.63, enemy: 1.49, shot: 1.38, reward: 1.72 },
  { move: 1.45, enemy: 1.36, shot: 1.51, reward: 1.78 },
  { move: 1.66, enemy: 1.53, shot: 1.29, reward: 1.85 }
]

const crowds = [
  [0, 0, 1, 2, 11, 4, 9, 7], [2, 3, 0, 5, 1, 4, 3, 9],
  [11, 0, 8, 7, 9, 10, 6, 4], [6, 1, 10, 4, 8, 5, 7, 9],
  [0, 0, 1, 0, 2, 11, 0, 7], [2, 1, 0, 6, 5, 9, 4, 8]
]
function land(id, skin, minutes, color, relics, features) {
  return { id, skin, minutes, color, relics, patrol: patrols[id], crowd: crowds[skin], boss: 12 + skin % 4, ...features }
}

// Indices 0–24 are permanent save slots. Art and patrols are independent
// of that order. The original districts mix several props on the same street.
export const maps = [
  land('town', 0, 30, '#ffc27a', ['chart', 'compass', 'lucky', 'guide'], {
    art: 'stage0', tile: 'tile0', prop: 'prop0', mixedProps: true, storm: storm[0],
    layout: 'plaza', duel: 11 }),
  land('harbor', 1, 30, '#6cdeff', ['conch', 'tide', 'till'], {
    art: 'stage1', tile: 'tile1', prop: 'prop4', mixedProps: true, storm: storm[1],
    previous: 0, level: 18, layout: 'pier', duel: 3 }),
  land('ridge', 2, 30, '#ff9567', ['fan', 'fox', 'deck', 'sprint'], {
    art: 'stage2', tile: 'tile2', prop: 'prop8', mixedProps: true, storm: storm[2],
    previous: 1, level: 36, layout: 'tower', duel: 7 }),
  land('rooftop', 3, 30, '#c7a2ff', ['sphere', 'oracle', 'wrack'], {
    art: 'stage3', tile: 'tile3', prop: 'prop12', mixedProps: true, storm: storm[3],
    previous: 2, level: 54, layout: 'roof', duel: 6 }),
  land('market', 4, 15, '#ffbd56', ['shuffle'], {
    art: 'stage4', tile: 'tile4', prop: 'prop2', mixedProps: true, storm: storm[4],
    bonus: 'market', gate: ['stormMaps', 1] }),
  land('vault', 5, 15, '#96ffed', ['visor'], {
    art: 'stage5', tile: 'tile5', prop: 'prop12', mixedProps: true, storm: storm[3],
    bonus: 'vault', gate: ['stormMaps', 4], layout: 'vault', duel: 5 }),
  land('relay', 2, 20, '#ffae82', ['quillCoat'], {
    art: 'stage6', tile: 'tile6', prop: 'prop8', mixedProps: true, storm: storm[0],
    challenge: 'relay', gate: ['cleared', 1], goal: ['beacons', 6] }),
  land('watch', 3, 20, '#98d0ff', ['omen', 'pearlCoat'], {
    art: 'stage7', tile: 'tile7', prop: 'prop12', mixedProps: true, storm: storm[2],
    challenge: 'watch', gate: ['seals', 3], goal: ['wardens', 3], chase: true }),
  land('cathedral', 3, 30, '#ffd888', ['zenith', 'almanac'], {
    art: 'stage8', tile: 'tile8', prop: 'garden0', storm: storm[4],
    previous: 3, level: 72, layout: 'cathedral', duel: 10,
    crowd: [1, 5, 2, 7, 10, 6, 4, 9], mixed: true }),
  land('orchard', 0, 20, '#ffbb91', ['cipher', 'mercy'], {
    art: 'stage9', tile: 'tile9', prop: 'garden1', storm: storm[0],
    bonus: 'orchard', layout: 'orchard', gate: ['rescues', 3] }),
  land('rail', 1, 20, '#42e1cf', [], {
    art: 'stage10', tile: 'tile10', prop: 'garden2', storm: storm[1],
    bonus: 'rail', layout: 'pier', gate: ['bosses', 3], chase: true }),
  land('lesson', 2, 20, '#ffbe8b', ['windup'], {
    art: 'stage11', tile: 'tile11', prop: 'garden3', storm: storm[3],
    bonus: 'lesson', gate: ['level', 28], layout: 'school',
    crowd: [0, 1, 0, 6, 2, 4, 8, 5] }),
  land('winds', 5, 15, '#ccaaff', [], {
    art: 'stage12', tile: 'tile12', prop: 'garden4', storm: storm[2],
    bonus: 'winds', gate: ['relics', 8], chase: true, layout: 'rotor' }),
  land('lagoon', 1, 20, '#6efef7', ['bait', 'album'], {
    art: 'stage13', tile: 'tile13', prop: 'garden5', storm: storm[2],
    bonus: 'lagoon', gate: ['lamps', 35], layout: 'lagoon' }),
  land('drums', 4, 20, '#ff909a', ['shout', 'incense'], {
    art: 'stage14', tile: 'tile14', prop: 'garden6', storm: storm[4],
    bonus: 'drums', gate: ['bonus', 3], mixed: true, chase: true, duel: 9 }),
  land('maze', 0, 20, '#80e9a3', ['chimes'], {
    art: 'stage15', tile: 'tile15', prop: 'garden7', storm: storm[3],
    challenge: 'maze', gate: ['mirror0', 72], layout: 'maze', goal: ['tokens', 5] }),
  land('rush', 3, 15, '#ed95ec', ['postbag'], {
    art: 'stage16', tile: 'tile16', prop: 'garden8', storm: storm[3],
    challenge: 'rush', gate: ['stormMaps', 5], goal: ['roundBosses', 8], layout: 'arena' }),
  land('drought', 2, 30, '#ffdf8b', ['frostCoat'], {
    art: 'stage17', tile: 'tile17', prop: 'garden9', storm: storm[4],
    challenge: 'drought', gate: ['stormMaps', 3], goal: ['roundLamps', 18], chase: true }),
  land('ascent', 1, 20, '#99dfff', ['mothCoat'], {
    art: 'stage18', tile: 'tile18', prop: 'garden10', storm: storm[1],
    challenge: 'ascent', gate: ['mirror1', 72], layout: 'tower', goal: ['tokens', 7] }),
  land('mosaic', 0, 30, '#89ecd6', ['mutePaw'], {
    art: 'stage19', tile: 'tile19', prop: 'garden11', storm: storm[0],
    challenge: 'mosaic', gate: ['stormMaps', 2], mixed: true, duel: 8, goal: ['roundKills', 3600], chase: true }),
  land('kiln', 2, 20, '#ff9762', ['dragonCoat', 'stone'], {
    art: 'stage20', tile: 'tile20', prop: 'garden12', storm: storm[2],
    challenge: 'kiln', gate: ['mirror2', 72], layout: 'kiln', goal: ['tokens', 4] }),
  land('wheels', 3, 20, '#ffc1fd', ['flock'], {
    art: 'stage21', tile: 'tile21', prop: 'garden13', storm: storm[2],
    challenge: 'wheels', gate: ['mirror3', 72], layout: 'rotor', goal: ['tokens', 6] }),
  land('finale', 3, 30, '#ffe5ac', [], {
    art: 'stage22', tile: 'tile22', prop: 'garden8', storm: storm[3],
    special: 'finale', layout: 'arena', mixed: true, boss: 20, goal: ['roundBosses', 3] }),
  land('suite', 2, 30, '#f59abb', ['lanternKey'], {
    art: 'stage23', tile: 'tile23', prop: 'garden14', storm: storm[3],
    special: 'suite', layout: 'suite', duel: 4, goal: ['tokens', 5] }),
  land('alley', 5, 5, '#fee1c0', ['thread'], {
    art: 'stage24', tile: 'tile24', prop: 'garden15', storm: storm[1],
    hidden: true, layout: 'pier', goal: ['tokens', 1] }),
  land('mistPeak', 0, 30, '#7af0d0', peakRelics, {
    pack: cloudPeak.id, art: 'mistScenic', tile: 'villageTile', tiles: peakTiles, prop: 'villageProp',
    layout: 'mountain', track: 'cloud', crowd: peakCrowds.village, boss: peakTypes.lion, gate: ['cloudOpen', 1],
    storm: { move: 1.77, enemy: 1.55, shot: 1.3, reward: 1.9 } }),
  land('abyssDen', 3, 20, '#c797ff', [], {
    pack: cloudPeak.id, art: 'abyssScenic', tile: 'abyssTile', prop: 'abyssProp',
    layout: 'abyss', bossMusic: true, crowd: peakCrowds.abyss, boss: peakTypes.eclipse, gate: ['peakSeals', 3],
    goal: ['abyssGates', 3], storm: { move: 1.39, enemy: 1.31, shot: 1.44, reward: 2 } })
].filter(m => !m.pack || packById.has(m.pack))
export const stageIndex = Object.fromEntries(maps.map((map, i) => [map.id, i]))
// Preserve the four original music settings. New tracks append in map order.
export const musicStages = maps.flatMap((map, i) => i < 4 || map.track ? [i] : [])
export const mainRoute = baseMaps.cleared.map(id => stageIndex[id])
export const roomTile = 'tile5'
// A trip inside the mirror vault uses a separate clock. It has no stage index.
export const sideTrip = { id: 'cove', seconds: 300, art: 'stage25', tile: 'tile25', relic: 'shard' }
export const categories = ['regular', 'bonus', 'challenge', 'special', 'hidden']
export const category = m => m.pack ? 'expansion' : m.bonus ? 'bonus' : m.challenge ? 'challenge' : m.special ? 'special' : m.hidden ? 'hidden' : 'regular'
export const regular = stage => mainRoute.includes(stage)
export const duration = ({ stage }) => maps[stage].minutes * 60
export const relicsFor = map => map.special === 'finale' ? choices : map.relics
export const relicIds = [...maps.flatMap(m => m.relics), ...choices, sideTrip.relic, 'printBlock']
export const nextMain = index => mainRoute[mainRoute.indexOf(index) + 1]
export const routesFor = save => maps.map((m, i) => i).filter(i =>
  maps[i].special === 'finale' ? (save.stages[i].permit || finaleKeys.every(id => save.relics.includes(id))) && (!save.stages[i].wins || save.secrets.includes('return')) :
  maps[i].special === 'suite' ? save.secrets.includes('suite') :
  maps[i].id === 'alley' ? save.crossing && (!save.relics.includes('thread') || save.secrets.includes('repeat')) : true)

export function stageGate(save, index) {
  const m = maps[index]
  if (!m.gate) return m.level ? ['level', m.level, save.stages[m.previous].level] : ['', 0, 0]
  const [id, target] = m.gate
  const current = id.startsWith('mirror') ? save.stages[Number(id.slice(6))].mirrorLevel : expansionProgress(save, id)
  return [id, target, current]
}

export function openMap(save, index) {
  const m = maps[index]
  if (index === 0) return true
  if (m.hidden || m.special) return routesFor(save).includes(index)
  const stage = save.stages[index]
  if (stage.best > 0 || stage.wins || stage.permit) return true
  const [, target, current] = stageGate(save, index)
  return current >= target
}

export function openMode(save, id, index = save.stage) {
  const m = maps[index]
  if (id === 'night') return true
  if (m.hidden || m.special === 'finale') return false
  if (id === 'storm') return save.stages[index].crown || save.stages[index].wins > 0
  return save.relics.includes(modeRelic[id])
}

export const stormRate = (g, kind = 'move') => g.hard ? g.map.storm[kind] : 1

// Preserve unvisited destinations already shown as open on the previous board.
const oldGates = {
  4: ['kills', 500], 5: ['evolved', 2], 12: ['relics', 5], 15: ['rooms', 1], 16: ['bosses', 8],
  17: ['evolved', 4], 18: ['level', 45], 19: ['cleared', 3], 20: ['unions', 1], 21: ['challenge', 3]
}
const countStorm = save => mainRoute.filter(i => openMode(save, 'storm', i)).length
export function initRouteSave(save, oldSchema) {
  if (!oldSchema || oldSchema < 5) {
    for (const stage of save.stages) {
      stage.mirrorLevel = 0
      stage.duel = false
    }
    for (const [i, [id, need]] of Object.entries(oldGates)) {
      if (save.records[id] >= need) save.stages[i].permit = true
    }
    for (const [n, level] of [15, 24, 32, 40].entries()) {
      const from = save.stages[mainRoute[n]]
      if (from.wins || from.level >= level) save.stages[mainRoute[n + 1]].permit = true
    }
    if (['compass', 'conch', 'fan', 'sphere', 'zenith'].every(id => save.relics.includes(id))) save.stages[stageIndex.finale].permit = true
  }
  save.records.stormMaps = countStorm(save)
}

export function settleRoute(g, save) {
  const stage = save.stages[g.stage]
  if (g.flags.includes('mirror')) stage.mirrorLevel = Math.max(stage.mirrorLevel, g.level)
  if (g.duelWon) stage.duel = true
  save.records.stormMaps = countStorm(save)
}

export function initRoute(g, profile) {
  g.duelWon = false
  g.duelCleared = !g.story && profile.stages[g.stage].duel
  g.train = null
  g.trainKills = g.guardKills = g.schoolWave = 0
}

export function repairRoute(g, version) {
  if (version >= 5) return
  // Keep old clocks, purchased stock, placed items and any active timed duel.
  g.duelWon = g.duelCleared = false
  g.train = null
  g.trainKills = g.guardKills = g.schoolWave = 0
  if (g.bonus === 'lesson') g.schoolWave = Math.floor(g.elapsed / 60)
}
