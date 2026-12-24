// Save indices 0–7 are permanent. The order on the board is independent.
export const mainRoute = [0, 1, 2, 3, 8]
export const originalRelics = ['compass', 'lucky', 'conch', 'tide', 'fan', 'fox', 'sphere', 'oracle']
export const finaleKeys = ['compass', 'conch', 'fan', 'sphere', 'zenith']
export const modeRelic = { hurry: 'sprint', mirror: 'reverse', chance: 'omen', endless: 'loop' }
export const choices = ['reverse', 'loop']
export const modeOptions = { cards: 'deck', shuffle: 'shuffle', breakthrough: 'wrack', randomCard: 'deck' }

const crowds = [
  [0, 0, 1, 2, 11, 4, 9, 7], [2, 3, 0, 5, 1, 4, 3, 9],
  [11, 0, 8, 7, 9, 10, 6, 4], [6, 1, 10, 4, 8, 5, 7, 9],
  [0, 0, 1, 0, 2, 11, 0, 7], [2, 1, 0, 6, 5, 9, 4, 8]
]
function land(skin, minutes, color, relics, features) {
  return { skin, minutes, color, relics, crowd: crowds[skin], boss: 12 + skin % 4, ...features }
}

export const maps = [
  land(0, 30, '#ffc27a', ['windup', 'chart', 'compass', 'lucky', 'guide'], { layout: 'plaza' }),
  land(1, 30, '#6cdeff', ['conch', 'tide', 'till', 'flock'], { previous: 0, level: 15, layout: 'pier' }),
  land(2, 30, '#ff9567', ['fan', 'fox', 'deck', 'sprint'], { previous: 1, level: 24, layout: 'tower' }),
  land(3, 30, '#c7a2ff', ['sphere', 'oracle', 'wrack'], { previous: 2, level: 32, layout: 'roof' }),
  land(4, 15, '#ffbd56', ['shuffle'], { bonus: 'market', gate: ['kills', 500] }),
  land(5, 15, '#96ffed', ['visor'], { bonus: 'vault', gate: ['evolved', 2], layout: 'vault' }),
  land(2, 18, '#ffae82', [], { challenge: 'relay', gate: ['cleared', 1], goal: ['beacons', 6] }),
  land(3, 20, '#98d0ff', ['omen'], { challenge: 'watch', gate: ['seals', 3], goal: ['wardens', 3] }),
  land(3, 30, '#ffd888', ['zenith', 'almanac'], { previous: 3, level: 40, layout: 'cathedral',
    crowd: [1, 5, 2, 7, 10, 6, 4, 9], mixed: true }),
  land(0, 15, '#ffbb91', ['cipher'], { bonus: 'orchard', layout: 'orchard', gate: ['rescues', 3] }),
  land(1, 20, '#42e1cf', [], { bonus: 'rail', layout: 'pier', gate: ['bosses', 3], chase: true }),
  land(2, 15, '#ffbe8b', [], { bonus: 'lesson', gate: ['level', 28], layout: 'school' }),
  land(5, 15, '#ccaaff', [], { bonus: 'winds', gate: ['relics', 5], chase: true, layout: 'rotor' }),
  land(1, 20, '#6efef7', [], { bonus: 'lagoon', gate: ['lamps', 35], layout: 'lagoon' }),
  land(4, 20, '#ff909a', [], { bonus: 'drums', gate: ['bonus', 3], mixed: true, chase: true }),
  land(0, 20, '#80e9a3', [], { challenge: 'maze', gate: ['rooms', 1], layout: 'maze', goal: ['tokens', 5] }),
  land(3, 15, '#ed95ec', [], { challenge: 'rush', gate: ['bosses', 8], goal: ['roundBosses', 8], layout: 'arena' }),
  land(2, 15, '#ffdf8b', [], { challenge: 'drought', gate: ['evolved', 4], goal: ['roundLamps', 18] }),
  land(1, 20, '#99dfff', [], { challenge: 'ascent', gate: ['level', 45], layout: 'tower', goal: ['tokens', 7] }),
  land(0, 30, '#89ecd6', [], { challenge: 'mosaic', gate: ['cleared', 3], mixed: true, goal: ['roundKills', 3600] }),
  land(2, 20, '#ff9762', [], { challenge: 'kiln', gate: ['unions', 1], layout: 'kiln', goal: ['tokens', 4] }),
  land(3, 20, '#ffc1fd', [], { challenge: 'wheels', gate: ['challenge', 3], layout: 'rotor', goal: ['tokens', 6] }),
  land(3, 15, '#ffe5ac', [], { special: 'finale', layout: 'arena', mixed: true, boss: 20, goal: ['roundBosses', 3] }),
  land(2, 20, '#f59abb', ['lanternKey'], { special: 'suite', layout: 'suite', goal: ['tokens', 5] }),
  land(5, 15, '#fee1c0', ['thread'], { hidden: true, layout: 'pier', goal: ['tokens', 1] })
]
// A trip inside the mirror vault uses a separate clock. It has no stage index.
export const sideTrip = { seconds: 300, tile: 25 }
export const categories = ['regular', 'bonus', 'challenge', 'special', 'hidden']
export const category = m => m.bonus ? 'bonus' : m.challenge ? 'challenge' : m.special ? 'special' : m.hidden ? 'hidden' : 'regular'
export const regular = stage => mainRoute.includes(stage)
export const duration = ({ stage }) => maps[stage].minutes * 60
export const relicIds = [...maps.flatMap(m => m.relics), ...choices, 'shard']
export const nextMain = index => mainRoute[mainRoute.indexOf(index) + 1]
export const routesFor = save => maps.map((m, i) => i).filter(i =>
  i === 22 ? finaleKeys.every(id => save.relics.includes(id)) && (!save.stages[i].wins || save.secrets.includes('return')) :
  i === 23 ? save.secrets.includes('suite') :
  i === 24 ? save.crossing && (!save.relics.includes('thread') || save.secrets.includes('repeat')) : true)

export function openMap(save, index) {
  const m = maps[index]
  if (index === 0) return true
  if (m.hidden || m.special) return routesFor(save).includes(index)
  if (save.stages[index].best > 0 || save.stages[index].wins) return true
  if (m.gate) return save.records[m.gate[0]] >= m.gate[1]
  const prev = save.stages[m.previous]
  return Boolean(prev.wins || prev.level >= m.level)
}

export function openMode(save, id, index = save.stage) {
  const m = maps[index]
  if (id === 'night') return true
  if (m.hidden || m.special === 'finale') return false
  if (id === 'storm') return save.stages[index].crown || save.stages[index].wins > 0
  return save.relics.includes(modeRelic[id])
}
