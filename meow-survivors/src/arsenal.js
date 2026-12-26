import { expansions } from './expansions.js'

// Atlas order is stable. Boxes, the creel and the mimic are selectors.
const tool = (power, interval, color, charm, details) => ({ power, interval, color, charm, ...details })
export const workshopWeapons = {
  kite:       tool(23, .91, '#64f7f3', 'quiver'),
  top:        tool(16, .78, '#ffc66d', 'shoe'),
  blossomFan: tool(24, 1.02, '#ff766b', 'scarf'),
  bamboo:     tool(18, .43, '#9deb62', 'bag'),
  brush:      tool(28, .97, '#8fbcff', '', { chain: true }),
  emberLamp:  tool(17, 1.48, '#ff8a44', 'tonic'),
  dice:       tool(23, 1.19, '#d7a3ff', 'clover', { full: true, cap: 6 }),
  sakura:     tool(17, .89, '#ff9dd3', 'kettle'),
  fork:       tool(25, .92, '#ff815e', 'perfume'),
  marble:     tool(22, 1.05, '#5ed9ff', 'glass'),
  ribbon:     tool(19, .56, '#ff8eb9', 'quiver'),
  shuttle:    tool(26, .82, '#95fff6', 'eye'),
  sunMirror:  tool(32, 1.44, '#ffe08c', 'north', { pair: 'south', full: true, rare: true }),
  tideShell:  tool(27, 1.26, '#a9ffed', 'east', { pair: 'west', full: true, rare: true }),
  loaf:       tool(38, 1.5, '#ffb467', 'heart', { pair: 'emberHeart', full: true }),
  parasol:    tool(32, 1.28, '#ff758b', 'guard', { full: true }),
  anchor:     tool(60, 1.77, '#7aacff', 'magnet', { pair: 'weight', full: true }),
  broom:      tool(28, .77, '#c2f772', 'coinTree'),
  chime:      tool(22, 1.04, '#60ecff', 'clock', { pair: 'book', full: true }),
  nib:        tool(22, .6, '#a398ff', '', { cap: 6 }),
  scope:      tool(87, 1.18, '#ffe6a4', '', { cap: 5 }),
  pinwheel:   tool(36, .88, '#ff78aa', '', { cap: 4 }),
  drum:       tool(38, 1.55, '#ff9765', '', { cap: 6 }),
  pod:        tool(19, .54, '#b3fe61'),
  horseshoe:  tool(27, .87, '#6fceff'),
  candle:     tool(16, 1.62, '#ffb74f', '', { cap: 5 }),
  nacre:      tool(23, .98, '#ffcbee', '', { morph: 'chinchilla', rare: true }),
  dragon:     tool(33, 1.1, '#60ffee', '', { morph: 'lihua', rare: true }),
  helm:       tool(28, 1.13, '#ff695c', '', { morph: 'siberian', rare: true }),
  moth:       tool(20, .79, '#df8eff', '', { morph: 'russian', rare: true }),
  quill:      tool(20, .71, '#ffe693', '', { morph: 'angora', rare: true })
}

export const branchWeapons = {
  koi:   tool(23, .76, '#ff9e55', '', { cap: 6 }),
  sword: tool(35, .97, '#589fff', '', { cap: 6 }),
  puff:  tool(36, 1.64, '#ffe06b', '', { cap: 6 }),
  jelly: tool(16, 1.58, '#b097ff', '', { cap: 6 }),
  octo:  tool(17, .94, '#ff7e71', '', { cap: 6 }),
  eel:   tool(28, .82, '#7cffdd', '', { cap: 6 })
}
export const giftWeapons = {
  sunbird: tool(24, .82, '#ffdf7f', '', { cap: 1 }),
  iceWolf: tool(44, 1.03, '#95fffd', '', { cap: 1 })
}
export const extraCharms = ['weight', 'coinTree', 'tonic', 'quiver', 'perfume', 'kettle', 'emberHeart']
export const mapCharms = ['north', 'south', 'west', 'east']
export const masks = ['furMask', 'wingMask', 'tideMask', 'hopMask']
export const specialCharms = [...mapCharms, 'mimic']
export const workshopIds = Object.keys(workshopWeapons)
export const signatureIds = workshopIds.filter(id => workshopWeapons[id].morph)
export const branchIds = Object.keys(branchWeapons)
export const giftIds = Object.keys(giftWeapons)
export const boxes = ['choice', 'creel', 'evoBox', 'charmBox']
export const secondBrush = 'scroll'
export const aimRange = 410
// Measured from each sound wave to the near edge of a target. Area
// upgrades widen control without moving the full-damage boundary.
export const bellScale = edge => edge <= 240 ? 1 : edge >= 349 ? .15 : 1 - .85 * (edge - 240) / (349 - 240)
export const charmCap = id => masks.includes(id) ? 1 : id === 'mimic' || id === 'bag' ? 3 :
  id === 'emberHeart' ? 2 : mapCharms.includes(id) ? 8 : 5
// Each attack family has its own set of useful limit upgrades. Projectile
// count is reserved for moves that really do gain a new attack on each pick.
export const limitFamilies = {
  amount: new Set([
    ...expansions.flatMap(pack => pack.limits.amount),
    'paw', 'yarn', 'feather', 'fish', 'bolt', 'ice', 'rocket', 'moon', 'star', 'crane',
    'kite', 'top', 'blossomFan', 'bamboo', 'brush', 'sakura', 'marble', 'ribbon',
    'shuttle', 'sunMirror', 'broom', 'nib', 'pinwheel', 'pod', 'horseshoe', 'nacre',
    'dragon', 'moth', 'quill', 'koi', 'sword', 'puff', 'eel', 'sunbird', 'iceWolf'
  ]),
  speed: new Set([
    ...expansions.flatMap(pack => pack.limits.speed),
    'paw', 'yarn', 'feather', 'fish', 'ice', 'crane', 'rocket', 'star',
    'kite', 'top', 'bamboo', 'marble', 'ribbon', 'shuttle', 'sakura', 'nib',
    'pinwheel', 'pod', 'horseshoe', 'nacre', 'dragon', 'moth', 'quill', 'koi',
    'sword', 'puff', 'sunbird', 'iceWolf'
  ]),
  pierce: new Set([
    ...expansions.flatMap(pack => pack.limits.pierce),
    'yarn', 'crane', 'feather', 'kite', 'top', 'bamboo', 'marble', 'sakura', 'nib',
    'pod', 'horseshoe', 'nacre', 'dragon', 'moth', 'quill', 'koi', 'puff', 'sunbird'
  ]),
  linger: new Set([
    ...expansions.flatMap(pack => pack.limits.linger),
    'tea', 'ice', 'moon', 'bell', 'emberLamp', 'candle', 'jelly', 'fork', 'broom',
    'helm', 'scope', 'octo', 'moth', 'horseshoe', 'iceWolf'
  ])
}
// Fixed cells of the five painted sheets. Adding a recipe must never
// shift a sprite or append a seventeenth key to a sheet.
export const baseArts = {
  'night-tools': ['kite', 'top', 'blossomFan', 'bamboo', 'brush', 'emberLamp', 'dice', 'sakura',
    'fork', 'marble', 'ribbon', 'shuttle', 'sunMirror', 'tideShell', 'loaf', 'parasol'],
  'port-tools': ['anchor', 'broom', 'chime', 'nib', 'scope', 'pinwheel', 'drum', 'pod',
    'horseshoe', 'candle', 'nacre', 'dragon', 'helm', 'moth', 'quill', 'creel'],
  'coast-kit': ['koi', 'sword', 'puff', 'jelly', 'octo', 'eel', 'sunbird', 'iceWolf',
    'weight', 'coinTree', 'tonic', 'quiver', 'perfume', 'kettle', 'emberHeart', 'trial'],
  'cat-relics': ['windup', 'chart', 'guide', 'till', 'flock', 'deck', 'sprint', 'wrack',
    'zenith', 'almanac', 'shuffle', 'visor', 'omen', 'cipher', 'reverse', 'loop'],
  'harbor-heirlooms': ['lanternKey', 'thread', 'shard', 'mimic', 'north', 'south', 'west', 'east',
    'furMask', 'wingMask', 'tideMask', 'hopMask', 'charmBox', 'evoBox', 'bronze', 'obsidian']
}
