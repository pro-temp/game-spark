import { heroText } from './copy.js'
import { clearedDifficulty } from './difficulty.js'

export const heroes = {
  assault: { ...heroText.assault, unlock: 0, bonus: 0, icon: 'bolt', color: '#ffbf38' },
  frost: { ...heroText.frost, unlock: 0, bonus: 0, icon: 'frost', color: '#6aedff' },
  guard: { ...heroText.guard, unlock: 0, bonus: 0, icon: 'shield', color: '#ff7854' },
  volt: { ...heroText.volt, unlock: 3, bonus: 20, icon: 'thunder', color: '#ceff40' },
  phoenix: { ...heroText.phoenix, unlock: 6, bonus: 30, icon: 'phoenix', color: '#ff9347' },
  eclipse: { ...heroText.eclipse, unlock: 9, bonus: 40, icon: 'eclipse', color: '#e39aff' },
  tide: { ...heroText.tide, unlock: 'normal', bonus: 50, icon: 'fluke', color: '#6dffdb' },
  chrono: { ...heroText.chrono, unlock: 'hard', bonus: 60, icon: 'dial', color: '#ffda78' },
  fox: { ...heroText.fox, unlock: 'hell', bonus: 70, icon: 'fox', color: '#ff799e' }
}
export const heroIds=Object.keys(heroes)
export const champions=heroIds.filter(id=>heroes[id].unlock)
export function canDeploy(id,progress) {
  if(!heroIds.includes(id))return false
  const goal=heroes[id].unlock
  return typeof goal==='number'?progress.cleared>=goal:clearedDifficulty(goal,progress)
}
export const SKILL_SECONDS=5
