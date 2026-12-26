import { includesWeapon } from './forge.js'

// Stamps record one specific patrol. Keep the conditions next to their icons
// so the notebook, gear gates and results all refer to the same achievement.
export const stamps = {
  orangeYarn:   ['yarn', (g, win) => win && g.hero === 'tabby' && includesWeapon(g, 'yarn')],
  fiveCans:     ['can', g => g.hero === 'tabby' && g.meals >= 5],
  frozenPier:   ['ice', g => g.stage === 1 && includesWeapon(g, 'ice') && g.level >= 36],
  firstWatch:   ['dayCoin', (g, win) => win && g.stage === 0 && g.seals === 3],
  marbleRun:    ['ricochet', (g, win) => win && !g.map.pack && g.bonus && includesWeapon(g, 'marble')],
  railFare:     ['pawnbell', g => g.stage === 10 && g.trainKills >= 20],
  alchemyLab:   ['tonic', g => g.stage === 11 && g.schoolWave >= 4 && g.level >= 30],
  winds:        ['pinwheel', g => g.stage === 12 && (g.windLap || (g.dawn || g.crossing) && g.tokens >= 4)],
  lanternLoop:  ['coinSpark', (g, win) => win && g.stage === 17 && g.lamps >= 24],
  teamRace:     ['flock', (g, win) => win && !g.map.pack && g.challenge && g.members.length > 0],
  doubleStorm:  ['sprint', (g, win) => win && g.hard && g.flags.includes('hurry')],
  nightShift:   ['reverse', (g, win) => win && g.flags.includes('mirror') && g.rooms > 0],
  rival:        ['bait', g => g.duelWon && g.bossKills > 0],
  emptyPaws:    ['mutePaw', g => g.pacifist && g.time >= 300 && !g.members.length],
  mascot:       ['wardrobe', g => g.form && g.arms.some(w => w.evolved)],
  longHaul:     ['loop', g => g.round >= 1 && g.flags.includes('chance')],
  corners:      ['north', g => g.guardKills >= 4],
  rainbow:      ['tideCrown', g => [g, ...g.members].some(cat => cat.arms.some(w => w.crowned))],
  silktime:     ['bellWard', g => [g, ...g.members].some(cat => cat.ward && cat.level >= 45)],
  lamplighter:  ['printBlock', g => g.omenSet.length >= 4],
  fourWinds:    ['playbook', (g, win) => win && new Set(g.members.map(m => m.tactic)).size === 3],
  lastWord:     ['foe16', g => g.dawn && g.reapers > 0]
}

export const stampIds = Object.keys(stamps)
export const newCounters = () => Object.fromEntries([...stampIds, 'squad', 'hurryWins',
  'mirrorWins', 'duels', 'guardians', 'stormMaps'].map(key => [key, 0]))
export function markPatrol(save, g, win) {
  const r = save.records
  if (win) {
    for (const cat of [g, ...g.members]) {
      if (!save.clearBook[cat.hero]) save.clearBook[cat.hero] = []
      const list = save.clearBook[cat.hero]
      if (!list.includes(g.stage)) list.push(g.stage)
      if (!save.winners.includes(cat.hero)) save.winners.push(cat.hero)
    }
    if (g.members.length) r.squad++
    if (g.flags.includes('hurry')) r.hurryWins++
    if (g.flags.includes('mirror')) r.mirrorWins++
  }
  r.duels = save.stages.filter(s => s.duel).length
  r.guardians += g.guardKills
  for (const id of g.omenSet) if (!save.omenBook.includes(id)) save.omenBook.push(id)
  const earned = stampIds.filter(id => !r[id] && stamps[id][1](g, win))
  for (const id of earned) r[id] = 1
  return earned
}

export const clearedBy = (save, hero, index) => Boolean(save.clearBook[hero] && save.clearBook[hero].includes(index))
