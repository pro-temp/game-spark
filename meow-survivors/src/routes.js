// Save indices 0–7 are permanent. The order on the board is independent.
export const mainRoute = [0, 1, 2, 3, 8]
export const originalRelics = ['compass', 'lucky', 'conch', 'tide', 'fan', 'fox', 'sphere', 'oracle']
export const finaleKeys = ['chart', 'compass', 'conch', 'till', 'fan', 'deck', 'sprint', 'sphere', 'wrack', 'zenith']
export const modeRelic = { hurry: 'sprint', mirror: 'reverse', chance: 'omen', endless: 'loop' }
export const choices = ['reverse', 'loop']
export const modeOptions = { cards: 'deck', shuffle: 'shuffle', breakthrough: 'wrack', randomCard: 'deck', pacifist: 'mutePaw' }
export const morphRelics = {
  chinchilla: 'pearlCoat', lihua: 'dragonCoat', siberian: 'frostCoat', russian: 'mothCoat', angora: 'quillCoat'
}

const crowds = [
  [0, 0, 1, 2, 11, 4, 9, 7], [2, 3, 0, 5, 1, 4, 3, 9],
  [11, 0, 8, 7, 9, 10, 6, 4], [6, 1, 10, 4, 8, 5, 7, 9],
  [0, 0, 1, 0, 2, 11, 0, 7], [2, 1, 0, 6, 5, 9, 4, 8]
]
function land(skin, minutes, color, relics, features) {
  return { skin, minutes, color, relics, crowd: crowds[skin], boss: 12 + skin % 4, ...features }
}

export const maps = [
  land(0, 30, '#ffc27a', ['chart', 'compass', 'lucky', 'guide'], { layout: 'plaza', duel: 11 }),
  land(1, 30, '#6cdeff', ['conch', 'tide', 'till'], { previous: 0, level: 18, layout: 'pier', duel: 3 }),
  land(2, 30, '#ff9567', ['fan', 'fox', 'deck', 'sprint'], { previous: 1, level: 36, layout: 'tower', duel: 7 }),
  land(3, 30, '#c7a2ff', ['sphere', 'oracle', 'wrack'], { previous: 2, level: 54, layout: 'roof', duel: 6 }),
  land(4, 15, '#ffbd56', ['shuffle'], { bonus: 'market', gate: ['stormMaps', 1] }),
  land(5, 15, '#96ffed', ['visor'], { bonus: 'vault', gate: ['stormMaps', 4], layout: 'vault', duel: 5 }),
  land(2, 20, '#ffae82', ['quillCoat'], { challenge: 'relay', gate: ['cleared', 1], goal: ['beacons', 6] }),
  land(3, 20, '#98d0ff', ['omen', 'pearlCoat'], { challenge: 'watch', gate: ['seals', 3], goal: ['wardens', 3], chase: true }),
  land(3, 30, '#ffd888', ['zenith', 'almanac'], { previous: 3, level: 72, layout: 'cathedral', duel: 10,
    crowd: [1, 5, 2, 7, 10, 6, 4, 9], mixed: true }),
  land(0, 20, '#ffbb91', ['cipher', 'mercy'], { bonus: 'orchard', layout: 'orchard', gate: ['rescues', 3] }),
  land(1, 20, '#42e1cf', [], { bonus: 'rail', layout: 'pier', gate: ['bosses', 3], chase: true }),
  land(2, 20, '#ffbe8b', ['windup'], { bonus: 'lesson', gate: ['level', 28], layout: 'school',
    crowd: [0, 1, 0, 6, 2, 4, 8, 5] }),
  land(5, 15, '#ccaaff', [], { bonus: 'winds', gate: ['relics', 8], chase: true, layout: 'rotor' }),
  land(1, 20, '#6efef7', ['bait', 'album'], { bonus: 'lagoon', gate: ['lamps', 35], layout: 'lagoon' }),
  land(4, 20, '#ff909a', ['shout', 'incense'], { bonus: 'drums', gate: ['bonus', 3], mixed: true, chase: true, duel: 9 }),
  land(0, 20, '#80e9a3', ['chimes'], { challenge: 'maze', gate: ['mirror0', 72], layout: 'maze', goal: ['tokens', 5] }),
  land(3, 15, '#ed95ec', ['postbag'], { challenge: 'rush', gate: ['stormMaps', 5], goal: ['roundBosses', 8], layout: 'arena' }),
  land(2, 30, '#ffdf8b', ['frostCoat'], { challenge: 'drought', gate: ['stormMaps', 3], goal: ['roundLamps', 18], chase: true }),
  land(1, 20, '#99dfff', ['mothCoat'], { challenge: 'ascent', gate: ['mirror1', 72], layout: 'tower', goal: ['tokens', 7] }),
  land(0, 30, '#89ecd6', ['mutePaw'], { challenge: 'mosaic', gate: ['stormMaps', 2], mixed: true, duel: 8, goal: ['roundKills', 3600], chase: true }),
  land(2, 20, '#ff9762', ['dragonCoat', 'stone'], { challenge: 'kiln', gate: ['mirror2', 72], layout: 'kiln', goal: ['tokens', 4] }),
  land(3, 20, '#ffc1fd', ['flock'], { challenge: 'wheels', gate: ['mirror3', 72], layout: 'rotor', goal: ['tokens', 6] }),
  land(3, 30, '#ffe5ac', [], { special: 'finale', layout: 'arena', mixed: true, boss: 20, goal: ['roundBosses', 3] }),
  land(2, 30, '#f59abb', ['lanternKey'], { special: 'suite', layout: 'suite', duel: 4, goal: ['tokens', 5] }),
  land(5, 5, '#fee1c0', ['thread'], { hidden: true, layout: 'pier', goal: ['tokens', 1] })
]
// A trip inside the mirror vault uses a separate clock. It has no stage index.
export const sideTrip = { seconds: 300, tile: 25 }
export const categories = ['regular', 'bonus', 'challenge', 'special', 'hidden']
export const category = m => m.bonus ? 'bonus' : m.challenge ? 'challenge' : m.special ? 'special' : m.hidden ? 'hidden' : 'regular'
export const regular = stage => mainRoute.includes(stage)
export const duration = ({ stage }) => maps[stage].minutes * 60
export const relicIds = [...maps.flatMap(m => m.relics), ...choices, 'shard', 'printBlock']
export const nextMain = index => mainRoute[mainRoute.indexOf(index) + 1]
export const routesFor = save => maps.map((m, i) => i).filter(i =>
  i === 22 ? (save.stages[i].permit || finaleKeys.every(id => save.relics.includes(id))) && (!save.stages[i].wins || save.secrets.includes('return')) :
  i === 23 ? save.secrets.includes('suite') :
  i === 24 ? save.crossing && (!save.relics.includes('thread') || save.secrets.includes('repeat')) : true)

export function stageGate(save, index) {
  const m = maps[index]
  if (!m.gate) return m.level ? ['level', m.level, save.stages[m.previous].level] : ['', 0, 0]
  const [id, target] = m.gate
  const current = id.startsWith('mirror') ? save.stages[Number(id.slice(6))].mirrorLevel : save.records[id]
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

// A straight route favors travel speed. Tight rooms shift the same benefit
// to shots and earnings. The indices also apply to the AI squad members.
const storm = [
  { move: 1.78, enemy: 1.57, shot: 1.24, reward: 1.55 },
  { move: 1.89, enemy: 1.64, shot: 1.19, reward: 1.62 },
  { move: 1.63, enemy: 1.49, shot: 1.38, reward: 1.72 },
  { move: 1.45, enemy: 1.36, shot: 1.51, reward: 1.78 },
  { move: 1.66, enemy: 1.53, shot: 1.29, reward: 1.85 }
]
const winds = [0, 1, 2, 3, 4, 3, 0, 2, 4, 0, 1, 3, 2, 2, 4, 3, 3, 4, 1, 0, 2, 2, 3, 3, 1]
export const stormRate = (g, kind = 'move') => g.hard ? storm[winds[g.stage]][kind] : 1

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
    if (['compass', 'conch', 'fan', 'sphere', 'zenith'].every(id => save.relics.includes(id))) save.stages[22].permit = true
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
