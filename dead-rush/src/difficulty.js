import { difficultyText, breakout } from './copy.js'

// Only the 24-wave campaign and its final duel use these multipliers.
// Enemy durability is separate from g.scale, which also powers player skills.
export const difficulties={
  normal: {
    ...difficultyText.normal, color: '#ffd16a', score: 'high', reward: 'tide',
    hp: 1, boss: 1, damage: 1, speed: 1, interval: 1, raiders: 0
  },
  hard: {
    ...difficultyText.hard, color: '#ff9860', score: 'hardHigh', reward: 'chrono', requires: 'normal',
    hp: 1.35, boss: 1.3, damage: 1.2, speed: 1.1, interval: 0.9, raiders: 1
  },
  hell: {
    ...difficultyText.hell, color: '#ff658f', score: 'hellHigh', reward: 'fox', requires: 'hard',
    hp: 1.75, boss: 1.65, damage: 1.45, speed: 1.2, interval: 0.8, raiders: 2
  }
}
export const victoryMedal=1<<4
export const isDifficulty=id=>typeof id==='string'&&Object.hasOwn(difficulties,id)
export function clearedDifficulty(id,prefs){
  // Both legacy proofs predate difficulty selection and count as normal.
  if(id==='normal')return prefs.victories>0||(prefs.medals&victoryMedal)!==0
  return prefs[id+'Wins']>0
}
export const canStart=(id,prefs)=>isDifficulty(id)&&
  (id==='normal'||clearedDifficulty(difficulties[id].requires,prefs))
export const campaignName=g=>breakout(difficulties[g.run.difficulty].name)
