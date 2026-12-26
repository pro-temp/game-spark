import { expansionTable } from './expansions.js'

// [offset, duration] in milliseconds within each 48 kHz stereo master.
export const voices = {
  start: [0, 1531],
  boss: [1661, 1182],
  revive: [2973, 1229],
  relic: [4332, 1250],
  evolve: [5712, 1202],
  friend: [7044, 1245],
  duel: [8419, 828],
  trial: [9377, 1619],
  cardBoss: [11126, 1128],
  midnight: [12384, 1374],
  cycle: [13888, 892],
  won: [14910, 1792]
}
export const sounds = {
  cat: [0, 1265],
  purr: [1305, 1239],
  rescue: [2584, 1136],
  swipe: [3760, 394],
  slice: [4194, 203],
  slip: [4437, 381],
  pad: [4858, 195],
  whack: [5093, 181],
  punch: [5314, 359],
  wallop: [5713, 330],
  smack: [6083, 186],
  knock: [6309, 248],
  thud: [6597, 343],
  snap: [6980, 495],
  flit: [7515, 371],
  splash: [7926, 346],
  drop: [8312, 230],
  bounce: [8582, 332],
  bell: [8954, 836],
  crash: [9830, 582],
  wood: [10452, 169],
  tap: [10661, 114],
  coins: [10815, 652],
  sip: [11507, 572],
  bloom: [12119, 1355],
  pulse: [13514, 769],
  flutter: [14323, 703],
  throw: [15066, 608],
  rattle: [15714, 555],
  whip: [16309, 435],
  bubbles: [16784, 896],
  metal: [17720, 314],
  bristle: [18074, 643],
  drum: [18757, 1241],
  gem: [20038, 380],
  glint: [20458, 324],
  glass: [20822, 751],
  card: [21613, 289],
  deal: [21942, 467],
  paper: [22449, 254],
  blast: [22743, 797],
  zap: [23580, 523],
  frost: [24143, 772],
  spell: [24955, 1256],
  boom: [26251, 1093],
  level: [27384, 2415],
  won: [29839, 2143],
  lost: [32022, 1990]
}

export const casts = {
  ...expansionTable(pack => pack.casts),
  yarn: 'bounce', bell: 'bell', feather: 'flit', fish: 'splash',
  bolt: 'zap', ice: 'glass', tea: 'bubbles', rocket: 'whip', moon: 'spell',
  star: 'glint', crane: 'flutter', kite: 'flit', top: 'metal', blossomFan: 'flutter',
  bamboo: 'whip', brush: 'bristle', emberLamp: 'flit', dice: 'rattle', sakura: 'bell',
  fork: 'metal', marble: 'drop', ribbon: 'paper', shuttle: 'flit', sunMirror: 'spell',
  tideShell: 'splash', loaf: 'throw', parasol: 'flutter', anchor: 'throw', broom: 'bristle',
  chime: 'bell', nib: 'drop', scope: 'whip', pinwheel: 'flit', drum: 'drum',
  pod: 'bounce', horseshoe: 'metal', candle: 'flit', nacre: 'glass', dragon: 'swipe',
  helm: 'swipe', moth: 'flutter', quill: 'paper', koi: 'splash', sword: 'whip',
  puff: 'drop', jelly: 'bubbles', octo: 'splash', eel: 'zap', sunbird: 'flutter', iceWolf: 'frost'
}
export const contacts = {
  ...expansionTable(pack => pack.contacts),
  bolt: 'snap', eel: 'snap', ice: 'frost', iceWolf: 'frost', chime: 'frost', marble: 'glass',
  fish: 'splash', koi: 'splash', sword: 'splash', tideShell: 'splash', jelly: 'drop',
  nib: 'drop', tea: 'drop', brush: 'drop', pod: 'drop', star: 'glint', moon: 'glint',
  fork: 'metal', helm: 'metal', horseshoe: 'metal', bamboo: 'snap', quill: 'snap'
}
export const impacts = { rocket: 'blast', anchor: 'boom', dragon: 'blast', emberLamp: 'blast',
  sunbird: 'blast', loaf: 'crash', dice: 'rattle', star: 'bell', yarn: 'snap' }
export const swipes = ['swipe', 'slice', 'slip']
