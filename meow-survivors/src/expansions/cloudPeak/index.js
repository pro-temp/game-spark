import { patrol } from '../../waves.js'
import { cloudPeak as catalog, peakRelics, peakTiles, peakCrowds, peakTypes } from './catalog.js'
import { peakMoves } from './weapons.js'
import { peakFoes, mountainWaves, abyssWaves } from './foes.js'
import { startPeak, peakLap, mountainWalls, abyssWalls, mountainStep, peakSurvey, peakGuide, peakTarget, hitSeal } from './landscape.js'
import { peakSites, fallenGuardian } from './encounters.js'
import { peakScenery, mountainFloors } from './scenery.js'
import { peakEvents, mountainObjective, peakHint } from './guidance.js'
import { limits, effects, casts, contacts, sounds } from './equipment.js'
import { damageBonus, pulse } from './traits.js'

const shared = {
  start: startPeak, startLap: peakLap, survey: peakSurvey, guide: peakGuide, hint: peakHint, scenery: peakScenery
}

const maps = [
  {
    ...shared, id: 'mistPeak', skin: 0, minutes: 30, color: '#7af0d0', relics: peakRelics,
    art: 'mistScenic', tile: 'villageTile', tiles: peakTiles, prop: 'villageProp',
    layout: 'mountain', track: 'cloud', crowd: peakCrowds.village, boss: peakTypes.lion, gate: ['cloudOpen', 1],
    storm: { move: 1.77, enemy: 1.55, shot: 1.3, reward: 1.9 },
    patrol: patrol([5, 11, 17, 23, 28], 42, 54, 38, 0, 'star'), director: mountainWaves,
    walls: mountainWalls, floors: mountainFloors, move: mountainStep, vendor: true,
    objective: mountainObjective, target: peakTarget,
    onShot(g, shot) {
      if (shot.kind === 'jadeLance') hitSeal(g, shot.w, shot, shot.r)
    },
    onBurst(g, w, source, center, radius) {
      if (source === 'templeGong' || source === 'mistBowl') hitSeal(g, w, center, radius)
    }
  },
  {
    ...shared, id: 'abyssDen', skin: 3, minutes: 20, color: '#c797ff', relics: [],
    art: 'abyssScenic', tile: 'abyssTile', prop: 'abyssProp',
    layout: 'abyss', bossMusic: true, crowd: peakCrowds.abyss, boss: peakTypes.eclipse, gate: ['peakSeals', 3],
    goal: ['abyssGates', 3], storm: { move: 1.39, enemy: 1.31, shot: 1.44, reward: 2 },
    patrol: patrol([4, 9, 15], 35, 46, 31, 0, 'flank'), director: abyssWaves,
    walls: abyssWalls, landmarks: { x: 395, y: 322 }, noWardens: true, bossDefeated: fallenGuardian
  }
]

// Only map callbacks depend on the selected arena. Cats, cards and attacks
// are registered separately so they can travel without changing the map.
export const cloudPeak = {
  ...catalog, maps, foes: peakFoes, moves: peakMoves, sites: peakSites, events: peakEvents,
  limits, effects, casts, contacts, sounds, damageBonus, pulse,
  relicRoutes: {
    cloudPass: [Math.PI + .08, 4450], sealLens: [-.09, 4510],
    springFlask: [1.50, 4690], abyssEmber: [-Math.PI / 2, 6590]
  }
}
