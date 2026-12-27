import { expansions } from './expansions.js'

// Row order within each sheet matches the four painted running sequences.
const cat = (hp, speed, weapon, color, trait) => ({ hp, speed, weapon, color, trait })

export const catSprites = id => [id, id + 0, id + 1, id + 2, id + 3]

export const originalCats = {
  tabby: cat(110, 186, 'paw', '#ffac50', { feast: 6 }),
  british: cat(146, 164, 'yarn', '#94bcff', { armor: 3 }),
  siamese: cat(90, 215, 'feather', '#50e5d2', { voice: 150 }),
  ragdoll: cat(108, 174, 'bell', '#d0a2ff', { snuggle: 1.2 }),
  coon: cat(150, 158, 'fish', '#6beaae', { magnet: 55 }),
  bengal: cat(97, 204, 'bolt', '#ff8551', { run: 15 }),
  calico: cat(105, 188, 'star', '#ff95c2', { mice: 35 }),
  persian: cat(124, 169, 'ice', '#84eeff', { nap: 2 }),
  bombay: cat(92, 195, 'moon', '#ffdf57', { rescue: 0.8 })
}

export const catSheets = [
  {
    lihua: cat(112, 197, 'dragon', '#ff9964', { first: 25 }),
    american: cat(130, 176, 'bamboo', '#99c7fc', { mouseHeal: 12 }),
    fold: cat(118, 171, 'parasol', '#fdd883', { sit: 4 }),
    sphynx: cat(98, 196, 'tea', '#f8a6cb', { cuddle: 3 })
  },
  {
    abyssinian: cat(95, 212, 'shuttle', '#74e4a8', { wisp: 14 }),
    russian: cat(105, 192, 'moth', '#bda5ff', { hide: 25 }),
    exotic: cat(134, 153, 'sakura', '#f9bc6b', { nap: 1.6, armor: 1 }),
    snowshoe: cat(111, 185, 'ice', '#80dbfa', { gather: 22 })
  },
  {
    norwegian: cat(143, 173, 'broom', '#71dfa4', { floor: 5 }),
    angora: cat(94, 210, 'quill', '#6bf4e1', { birds: 33 }),
    siberian: cat(151, 166, 'helm', '#c8e8ff', { contact: 5 }),
    van: cat(125, 189, 'anchor', '#75b8fb', { water: 40 })
  },
  {
    devon: cat(96, 205, 'top', '#ffbd6a', { shots: 5 }),
    munchkin: cat(100, 178, 'loaf', '#ffa371', { radius: 9 }),
    ragamuffin: cat(139, 165, 'chime', '#ffadc9', { snuggle: 0.8, cuddle: 1 }),
    curl: cat(103, 197, 'dice', '#64eed2', { roll: 2 })
  },
  {
    chinchilla: cat(119, 169, 'nacre', '#fddc97', { nap: 1.5, magnet: 18 }),
    britishLong: cat(147, 160, 'yarn', '#d4affe', { armor: 2, contact: 2 }),
    highlandFold: cat(122, 171, 'candle', '#ffd697', { sit: 3, nap: 0.7 }),
    germanLong: cat(140, 168, 'drum', '#ffd570', { near: 20 })
  },
  {
    highlandStraight: cat(129, 172, 'marble', '#ffd2a7', { contact: 3, shots: 2 }),
    minuetLong: cat(114, 162, 'ice', '#f8acde', { radius: 10, contact: 2 }),
    traditionalLong: cat(116, 174, 'star', '#f9d066', { nap: 1.3, shots: 2 }),
    selkirkLong: cat(135, 165, 'ribbon', '#d8c5ff', { tangle: 2 })
  },
  {
    americanBobtail: cat(130, 179, 'fish', '#5ee6d6', { learn: 10 }),
    curlLong: cat(106, 191, 'feather', '#ff8d9c', { roll: 1, voice: 95 }),
    aphrodite: cat(159, 155, 'paw', '#ffd06e', { shove: 45 }),
    asianLong: cat(106, 185, 'tea', '#cdc8ff', { snuggle: 0.7, roll: 1 })
  },
  {
    bengalLong: cat(116, 198, 'paw', '#ffb574', { run: 10, first: 12 }),
    tiffany: cat(120, 180, 'emberLamp', '#d69d78', { snuggle: 0.6, partner: 20 }),
    burmillaLong: cat(115, 183, 'moon', '#cdeafb', { magnet: 26, far: 12 }),
    cornishLong: cat(98, 203, 'bolt', '#96efcf', { wisp: 8, tangle: 0.8 })
  },
  {
    cymric: cat(128, 177, 'paw', '#ff8885', { bound: 24 }),
    japaneseLong: cat(112, 186, 'feather', '#a8eeae', { mice: 20, mouseHeal: 20 }),
    karelianLong: cat(132, 177, 'ice', '#ffe87c', { radius: 11, armor: 2 }),
    kurilianLong: cat(141, 169, 'fish', '#cc95fc', { water: 25, fishReach: 75 })
  },
  {
    laperm: cat(108, 187, 'yarn', '#93bfff', { tangle: 1.4, magnet: 20 }),
    polycoon: cat(149, 157, 'paw', '#ff9085', { gather: 36, magnet: 22 }),
    munchkinLong: cat(111, 173, 'yarn', '#ffb0d7', { radius: 9, magnet: 12 }),
    nebelung: cat(109, 183, 'moon', '#b3cfff', { hide: 35, contact: 1 })
  },
  {
    pixieLong: cat(137, 167, 'paw', '#ffb073', { near: 14, radius: 11 }),
    birman: cat(119, 181, 'bell', '#94d8ff', { gather: 26, snuggle: 0.5 }),
    somali: cat(101, 205, 'feather', '#84e1bc', { run: 9, magnet: 32 }),
    uralLong: cat(121, 178, 'tea', '#ffacdf', { tangle: 1.1, contact: 2 })
  },
  {
    york: cat(122, 178, 'moon', '#e6acff', { magnet: 38, hide: 16 }),
    americanBobShort: cat(127, 183, 'rocket', '#ff8e71', { learn: 7, radius: 11 }),
    wirehair: cat(121, 176, 'bolt', '#73dcd2', { bristle: 30 }),
    anatoli: cat(132, 178, 'fish', '#f6acc9', { near: 12, shove: 18 })
  },
  {
    aphroditeShort: cat(153, 166, 'paw', '#a7c9ff', { shove: 32, near: 10 }),
    arabian: cat(106, 204, 'feather', '#ffb997', { shots: 3, run: 8 }),
    asian: cat(108, 188, 'moon', '#d598ff', { roll: 1, learn: 6 }),
    mist: cat(117, 180, 'tea', '#89e1cc', { hide: 22, snuggle: 0.6 })
  },
  {
    aztek: cat(119, 185, 'ice', '#ffd176', { orbit: 18 }),
    brazilian: cat(113, 197, 'paw', '#91cbc4', { gather: 16, bound: 12 }),
    burmese: cat(122, 180, 'bell', '#f9ab74', { partner: 35 }),
    euroBurmese: cat(115, 187, 'yarn', '#ff9abd', { partner: 15, wisp: 7 })
  },
  {
    burmilla: cat(105, 195, 'moon', '#b1f3c4', { far: 20 }),
    european: cat(124, 185, 'fish', '#ffc66c', { mice: 20, contact: 1 }),
    ceylon: cat(99, 202, 'star', '#f9df91', { first: 15, bound: 12 }),
    chartreux: cat(141, 165, 'ice', '#9db8ff', { armor: 2, mice: 16 })
  },
  {
    chausie: cat(116, 211, 'paw', '#ffc270', { bound: 18, floor: 2 }),
    cornish: cat(95, 208, 'feather', '#ff9e8b', { wisp: 9, shots: 2 }),
    egyptian: cat(101, 221, 'bolt', '#92ceff', { run: 17 }),
    germanRex: cat(117, 182, 'yarn', '#91ebce', { tangle: 1.6, shots: 1 })
  },
  {
    kanaani: cat(102, 209, 'moon', '#fbd67d', { first: 19, far: 8 }),
    karelian: cat(118, 191, 'paw', '#ffc995', { radius: 11, bound: 15 }),
    korat: cat(107, 193, 'tea', '#86eab7', { snuggle: 1, far: 6 }),
    kurilian: cat(131, 182, 'fish', '#7cde92', { fishReach: 125, water: 12 })
  },
  {
    lapermShort: cat(110, 190, 'yarn', '#ff9ec9', { tangle: 1.2, wisp: 6 }),
    lykoi: cat(100, 202, 'moon', '#f69d94', { hunt: 24 }),
    manx: cat(133, 180, 'paw', '#ffdc7a', { radius: 10, bound: 12 }),
    minuet: cat(104, 176, 'star', '#8bdefa', { radius: 10, nap: 1 })
  },
  {
    ocicat: cat(111, 196, 'bolt', '#ecc1ff', { learn: 6, run: 8 }),
    pixiebob: cat(126, 180, 'rocket', '#f3bd82', { near: 15, contact: 1 }),
    savannah: cat(109, 217, 'feather', '#f8d480', { birds: 22, floor: 3 }),
    straight: cat(120, 180, 'bell', '#b9cafb', { shots: 3, sit: 2 })
  },
  {
    selkirk: cat(132, 169, 'yarn', '#ffd68a', { tangle: 0.9, armor: 2 }),
    singapura: cat(84, 203, 'star', '#ffccaf', { radius: 8 }),
    sokoke: cat(104, 208, 'feather', '#f4bb89', { hide: 30, run: 8 }),
    toyger: cat(125, 181, 'paw', '#ffb367', { near: 12, first: 14 })
  },
  {
    transylvanian: cat(117, 186, 'moon', '#e0c9c3', { hide: 31, shots: 2 }),
    ural: cat(113, 184, 'ice', '#f5bc82', { orbit: 15, tangle: 0.7 }),
    colorpoint: cat(100, 199, 'bell', '#f79168', { voice: 135, wisp: 4 }),
    foreignWhite: cat(96, 209, 'feather', '#b4df90', { voice: 122, shots: 2 })
  },
  {
    foreignWhiteLong: cat(106, 196, 'bell', '#f0bdce', { voice: 122, magnet: 22 }),
    havana: cat(115, 189, 'paw', '#bf936f', { gather: 30, roll: 1 }),
    khao: cat(105, 196, 'star', '#9be1ff', { near: 10, far: 13 }),
    mekong: cat(108, 190, 'bell', '#feda76', { radius: 11, voice: 134 })
  },
  {
    konja: cat(103, 197, 'moon', '#dfa5ec', { hide: 45 }),
    orientalLong: cat(104, 200, 'crane', '#d4a17b', { shots: 3, magnet: 30 }),
    oriental: cat(93, 216, 'bell', '#9baaff', { shots: 4, voice: 112 }),
    balinese: cat(103, 199, 'feather', '#a0cdff', { voice: 118, partner: 16 })
  },
  {
    suphalak: cat(113, 190, 'star', '#d9946e', { copper: 10 }),
    thai: cat(110, 198, 'bell', '#ecc087', { voice: 130, snuggle: 0.5 }),
    tonkinese: cat(110, 193, 'yarn', '#80ead9', { partner: 22, learn: 5 }),
    tonkineseLong: cat(118, 184, 'tea', '#a3cfe9', { snuggle: 0.8, magnet: 24 })
  },
  {
    toybob: cat(81, 201, 'star', '#c7b4ff', { radius: 8, rescue: 1.25 }),
    don: cat(106, 190, 'tea', '#febaa7', { snuggle: 1.1, cuddle: 1 }),
    peterbald: cat(96, 207, 'feather', '#e1afbd', { cuddle: 2, shots: 2 }),
    neva: cat(146, 166, 'ice', '#96c3ff', { contact: 3, hide: 20 })
  },
  {
    cherubim: cat(128, 178, 'tea', '#ffaccd', { partner: 19, snuggle: 0.9 }),
    cymricTailed: cat(132, 176, 'paw', '#9accff', { bound: 16, magnet: 23 }),
    highlander: cat(141, 165, 'rocket', '#fdae77', { shove: 24, radius: 11 }),
    highlanderShort: cat(125, 184, 'paw', '#83e8bf', { radius: 11, near: 17 })
  },
  {
    manxTailed: cat(123, 185, 'paw', '#ff98b9', { bound: 17, floor: 2 }),
    minuetTall: cat(114, 183, 'star', '#91ece5', { nap: 1.1, bound: 11 }),
    minuetTallLong: cat(123, 175, 'ice', '#c4adee', { nap: 1.1, magnet: 25 }),
    serengeti: cat(99, 212, 'feather', '#f7d177', { shots: 2, run: 11 })
  },
  {
    tennessee: cat(118, 178, 'yarn', '#ffbb86', { tangle: 1.2, bristle: 12 }),
    javanese: cat(105, 202, 'feather', '#fcc697', { voice: 105, run: 8 }),
    thaiLilac: cat(111, 183, 'tea', '#d4b1f4', { snuggle: 0.7, far: 12 }),
    thaiBluePoint: cat(105, 191, 'ice', '#a5cacc', { far: 15, hide: 15 })
  },
  {
    thaiLilacPoint: cat(107, 188, 'bell', '#d9baf6', { far: 10, snuggle: 0.9 }),
    russianWhite: cat(106, 191, 'star', '#e2faff', { far: 13, shots: 2 }),
    russianBlack: cat(106, 194, 'moon', '#90eac0', { hide: 26, far: 12 }),
    russianTabby: cat(112, 190, 'paw', '#a5c7ed', { first: 17, hide: 19 })
  },
  {
    california: cat(116, 192, 'star', '#fbb881', { first: 19, birds: 15 }),
    caracat: cat(139, 190, 'paw', '#e29964', { shots: 3, near: 11 }),
    bambino: cat(91, 188, 'tea', '#ffb1bc', { radius: 10, cuddle: 2 }),
    dwelf: cat(93, 185, 'bell', '#d8acbc', { radius: 10, roll: 1, snuggle: 0.5 })
  },
  {
    foldex: cat(120, 174, 'ice', '#aacaff', { sit: 2, nap: 1.1 }),
    kinkalow: cat(97, 188, 'yarn', '#ffc079', { radius: 9, roll: 1 }),
    lambkin: cat(102, 170, 'yarn', '#f5c9c3', { radius: 10, tangle: 1.2 }),
    minskin: cat(95, 186, 'tea', '#a6edcd', { radius: 9, snuggle: 0.6 })
  },
  {
    korean: cat(118, 187, 'yarn', '#a0e887', { radius: 11, gather: 18 }),
    orientalBicolor: cat(96, 208, 'feather', '#b196fa', { shots: 4, gather: 14 }),
    raas: cat(121, 180, 'paw', '#9ebadd', { hide: 21, near: 9 }),
    samSawet: cat(105, 193, 'tea', '#dfa675', { first: 10, wisp: 8 })
  },
  {
    levkoy: cat(100, 190, 'bell', '#ffbba8', { cuddle: 2, sit: 2 }),
    vanCat: cat(124, 182, 'fish', '#def4ff', { water: 22, magnet: 23 }),
    jianzhou: cat(127, 186, 'paw', '#ffc078', { shots: 4, mice: 15 }),
    linqing: cat(131, 173, 'star', '#e1f5ff', { near: 9, far: 9, magnet: 18 })
  },
  {
    midnight: cat(106, 199, 'moon', '#a2eca4', { shadow: 25 }),
    cow: cat(113, 200, 'rocket', '#a4cafa', { zoom: 35 }),
    tortie: cat(108, 193, 'paw', '#ff9869', { temper: 30 }),
    sanhua: cat(111, 191, 'star', '#fbd17e', { tri: 33 })
  },
  {
    himalayan: cat(125, 161, 'ice', '#acd5ff', { nap: 1.4, contact: 2 }),
    mandalay: cat(122, 182, 'bell', '#80ecd0', { hide: 24, partner: 14 }),
    devonLong: cat(108, 194, 'bolt', '#ffaf7e', { shots: 3, tangle: 1.3 }),
    templecat: cat(110, 186, 'paw', '#b6dcff', { gather: 33, partner: 12 })
  },
  {
    tasmanManx: cat(125, 180, 'yarn', '#ff9086', { radius: 10, tangle: 0.9 }),
    tasmanCymric: cat(133, 171, 'paw', '#e7a073', { bound: 16, tangle: 1.1 }),
    tasmanIsle: cat(120, 182, 'ice', '#a5b7f6', { orbit: 16, tangle: 1 }),
    tasmanIsleLong: cat(132, 170, 'crane', '#f2b978', { tangle: 1.2, magnet: 30 })
  },
  {
    celeste: cat(108, 189, 'brush', '#86c6ff', { far: 17, hide: 12 }),
    celesteLong: cat(119, 181, 'nib', '#95dff9', { far: 15, magnet: 21 }),
    aegean: cat(119, 188, 'tideShell', '#b7e5fd', { fishReach: 89, water: 18 }),
    australianTiffanie: cat(118, 175, 'moon', '#e9c3ff', { far: 11, magnet: 31 })
  },
  {
    alpineLynx: cat(121, 183, 'ice', '#ffe1ad', { radius: 11, floor: 3 }),
    americanLynx: cat(124, 190, 'paw', '#f4cb83', { radius: 11, first: 17 }),
    poly: cat(131, 172, 'fish', '#fdb57b', { gather: 40, fishReach: 44 }),
    ringtail: cat(112, 192, 'kite', '#c7acfe', { orbit: 26 })
  },
  {
    bramble: cat(135, 178, 'horseshoe', '#f2b25d', { bristle: 20, first: 12 }),
    desertLynx: cat(122, 185, 'feather', '#ffd094', { radius: 11, shots: 4 }),
    elf: cat(98, 193, 'tea', '#f6b2c1', { roll: 1, cuddle: 2 }),
    genetta: cat(99, 185, 'pod', '#f9c77b', { radius: 9, first: 14 })
  },
  {
    jungleCurl: cat(125, 182, 'blossomFan', '#fdb785', { first: 14, gather: 24 }),
    kucing: cat(111, 186, 'bell', '#9bcff8', { gather: 22, far: 12 }),
    mojave: cat(130, 181, 'fish', '#f9c06f', { gather: 33, first: 13 }),
    owyhee: cat(110, 186, 'fork', '#90bffd', { voice: 125, learn: 5 })
  },
  {
    pantherette: cat(127, 191, 'sunMirror', '#87e7be', { hide: 30, hunt: 14 }),
    safari: cat(115, 203, 'scope', '#8bd7f3', { first: 14, hunt: 14 }),
    skookum: cat(104, 175, 'pinwheel', '#fcb48c', { radius: 9, tangle: 0.7 }),
    cheetoh: cat(141, 177, 'paw', '#ffad60', { first: 15, shove: 23 })
  },
  ...expansions.flatMap(({ catSheets = [] }) => catSheets)
]

export const specialCats = {
  reaper: {
    id: 'reaper', ...cat(255, 300, 'moon', '#ff5268', { power: 20 }),
    evolved: true, sprite: 'foe16', awakenedSprite: 'rage'
  }
}

export const cats = Object.assign({}, originalCats, ...catSheets, specialCats)
export const catIds = Object.keys(cats)
