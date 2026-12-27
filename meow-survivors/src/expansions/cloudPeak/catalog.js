// The sheet is read across rows. Keep each weapon's evolved icon in the
// corresponding cell two rows below the base form.
export const peakWeapons = {
  ofuda:      { power: 30, interval: .92, color: '#ff8767', charm: 'book' },
  jadeLance:  { power: 28, interval: .78, color: '#8affab', charm: 'shoe', stopsAtWalls: true },
  mistBowl:   { power: 21, interval: 1.48, color: '#89faff', charm: 'heart', poolHeal: .8 },
  templeGong: { power: 29, interval: 1.34, color: '#ffac52', charm: 'scarf' },
  galeFan:    { power: 21, interval: .88, color: '#73ffea', charm: 'clock', close: true },
  wardCord:   { power: 29, interval: 1.04, color: '#e3a1ff', charm: 'magnet' },
  trailStar:  { power: 25, interval: .95, color: '#ffe887', charm: 'clover', close: true },
  lunaClaw:   { power: 37, interval: .91, color: '#be9bff', charm: 'eye' }
}

export const peakRelics = ['cloudPass', 'sealLens', 'springFlask', 'abyssEmber']
export const peakSigns = ['twinPaws', 'risingSun']
export const peakSeals = [
  { zone: 'grove', id: 'jadeSeal', weapon: 'jadeLance', pad: 'jadePad', x: -4620, y: 0 },
  { zone: 'spring', id: 'mistSeal', weapon: 'mistBowl', pad: 'mistPad', x: 4620, y: 0 },
  { zone: 'temple', id: 'mapleSeal', weapon: 'templeGong', pad: 'maplePad', x: 0, y: 4920 }
]

export const peakRecruits = {
  miko: { cost: 480, at: 0 },
  sasa: { cost: 620, task: 'jadeSeal' },
  yuzu: { cost: 620, task: 'mistSeal' },
  kaede: { cost: 620, task: 'mapleSeal' },
  gust: { cost: 550, relic: 'cloudPass' },
  knot: { cost: 780, at: 'clear' },
  pilgrim: { cost: 820, at: 0, mapId: 'abyssDen' },
  tsuki: { cost: 999, at: 'clear', mapId: 'abyssDen' }
}

const cat = (hp, speed, weapon, color, trait) => ({ hp, speed, weapon, color, trait })
const catSheets = [
  {
    miko: cat(118, 192, 'ofuda', '#ff826f', { sense: true, stepCast: 288 }),
    sasa: cat(101, 219, 'jadeLance', '#88f3a5', { bambooRun: 32 }),
    yuzu: cat(140, 171, 'mistBowl', '#8ae8ff', { steam: 6 }),
    kaede: cat(120, 186, 'templeGong', '#ff8049', { frenzy: 35 })
  },
  {
    gust: cat(108, 211, 'galeFan', '#67ece2', { gust: 2 }),
    knot: cat(133, 183, 'wardCord', '#d195ff', { weave: 4 }),
    pilgrim: cat(126, 188, 'trailStar', '#ffd06a', { pilgrimage: 8 }),
    tsuki: cat(155, 203, 'lunaClaw', '#bea6ff', { eclipse: 40 })
  }
]

export const peakTiles = ['villageTile', 'groveTile', 'springTile', 'templeTile', 'summitTile']
export const peakProps = ['groveProp', 'springProp', 'villageProp', 'templeProp', 'summitProp', 'abyssProp']
export const mountainDetails = [
  'riceBags', 'stoneLamp', 'stoneCat', 'shrineFence', 'bambooSprig', 'wetRock', 'bambooFence', 'mapleTree',
  'snowPine', 'snowRock', 'bathSign', 'snowLamp', 'templePillar', 'mapleRock', 'caveSpike', 'lionStatue'
]
export const peakItems = [...peakRelics, ...peakSigns, 'skyPact', 'abyssMedal',
  ...peakSeals.map(s => s.id), 'abyssSeal', ...peakSeals.map(s => s.pad), 'abyssDoor']

export const peakTypes = {
  tanuki: 21, sprout: 22, otter: 23, lantern: 24, owl: 25, bat: 26,
  panda: 27, crane: 28, lion: 29, eclipse: 30
}
const gear = Object.keys(peakWeapons)
const combatArt = [...gear, ...gear.map(id => 'evo-' + id), 'skyPact']
const foeTypes = Object.values(peakTypes)
const sealIds = peakSeals.map(s => s.id)
const gate = save => save.relics.includes('flock') || save.records.cleared >= 5
export const cloudPeak = {
  id: 'cloudPeak', icon: 'cloudPass', cover: 'mistScenic', mapIds: ['mistPeak', 'abyssDen'], foeTypes,
  gear, heroIds: Object.keys(peakRecruits), oaths: peakSigns, relicIds: peakRelics,
  catSheets, recruits: peakRecruits,
  recipes: { skyPact: { kind: 'union', parent: 'ofuda', other: 'lunaClaw', bothEvolved: true } },
  weapons: peakWeapons, gateKey: 'cloudOpen', gate,
  oathRules: { twinPaws: ['peakSeals', 1], risingSun: ['abyssWin', 1] },
  scenic: ['summitScenic'],
  combatArt, artKeys: [...peakItems, ...mountainDetails, ...peakProps, ...foeTypes.map(id => 'foe' + id)],
  init(old) {
    const seals = Array.isArray(old.seals) ? sealIds.filter(id => old.seals.includes(id)) : []
    return { ...old, seals, medal: old.medal === true }
  },
  progress(save, key) {
    const own = save.expansions.cloudPeak
    if (key === 'cloudOpen') return Number(gate(save))
    if (key === 'peakSeals') return own.seals.length
    if (key === 'abyssWin') return Number(own.medal)
  },
  settle(own, g, win) {
    if (g.map.id === 'mistPeak') return { ...own, seals: sealIds.filter(id => own.seals.includes(id) || g.peak.seals.includes(id)) }
    if (g.map.id === 'abyssDen' && win) return { ...own, medal: true }
    return own
  },
  details(own) {
    return {
      progress: { n: own.seals.length },
      tasks: peakSeals.map(({ id, weapon }) => ({ id, icon: id, weapon, done: own.seals.includes(id) })),
      medal: { icon: 'abyssMedal', done: own.medal }
    }
  },
  destination(own, map) {
    if (map.id === 'abyssDen') return { art: map.art, icon: 'foe' + map.boss, goal: 'final' }
    const pending = peakSeals.filter(s => !own.seals.includes(s.id))
    return pending.length ? {
      art: map.art, icon: pending[0].id, goal: 'seals', n: own.seals.length,
      required: pending.flatMap(s => [s.weapon, peakWeapons[s.weapon].charm])
    } : { art: 'summitScenic', icon: 'abyssDoor', goal: 'awakened' }
  }
}

const { tanuki, sprout, otter, lantern, owl, bat } = peakTypes
export const peakCrowds = {
  village: [tanuki, tanuki, 0, sprout, 2, otter, lantern, owl],
  grove: [sprout, sprout, tanuki, 1, sprout, 10, bat, owl],
  spring: [otter, otter, tanuki, 3, otter, 5, owl, bat],
  temple: [lantern, tanuki, lantern, 4, sprout, 7, lantern, bat],
  summit: [owl, bat, sprout, otter, owl, lantern, bat, owl],
  abyss: [bat, tanuki, sprout, otter, lantern, owl, bat, owl]
}
