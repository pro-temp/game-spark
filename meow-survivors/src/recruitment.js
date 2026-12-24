import { openMap } from './routes.js'
import { secrets } from './collection.js'

export const starter = 'tabby'

// Each row is a map milestone in minutes, a starting price and the cats
// it introduces. Prices rise by 20 per slot, independent of purchase order.
const batch = (at, price, ...ids) => ({ at, price, ids })
export const batches = [
  [
    batch(0, 40, 'british', 'siamese', 'lihua'),
    batch(2, 100, 'ragdoll', 'american', 'fold', 'devon', 'cow'),
    batch(5, 160, 'persian', 'munchkin', 'ringtail', 'sanhua'),
    batch(10, 220, 'britishLong', 'european', 'wirehair', 'straight'),
    batch(15, 280, 'americanBobShort', 'curl', 'sphynx', 'midnight'),
    batch(20, 350, 'calico', 'jianzhou', 'ragamuffin', 'tortie'),
    batch(25, 420, 'selkirkLong', 'highlandFold', 'highlandStraight', 'devonLong'),
    batch('clear', 500, 'linqing', 'toyger', 'poly', 'selkirk')
  ],
  [
    batch(0, 220, 'coon', 'van', 'snowshoe', 'kurilian'),
    batch(2, 260, 'norwegian', 'angora', 'siberian', 'bengal'),
    batch(5, 300, 'kurilianLong', 'aegean', 'brazilian', 'vanCat'),
    batch(10, 360, 'anatoli', 'americanBobtail', 'cymric', 'karelian'),
    batch(15, 430, 'cymricTailed', 'manx', 'manxTailed', 'karelianLong'),
    batch(20, 510, 'neva', 'polycoon', 'russian', 'russianWhite'),
    batch(25, 600, 'tasmanManx', 'tasmanCymric', 'tasmanIsle', 'tasmanIsleLong'),
    batch('clear', 700, 'korean', 'javanese', 'balinese', 'mekong')
  ],
  [
    batch(0, 340, 'abyssinian', 'somali', 'bombay', 'bengalLong'),
    batch(2, 400, 'sokoke', 'arabian', 'ceylon', 'chausie'),
    batch(5, 470, 'germanLong', 'germanRex', 'ural', 'uralLong'),
    batch(10, 540, 'caracat', 'savannah', 'kanaani', 'egyptian'),
    batch(15, 620, 'aphrodite', 'aphroditeShort', 'ocicat', 'aztek'),
    batch(20, 720, 'pixiebob', 'pixieLong', 'highlander', 'highlanderShort'),
    batch(25, 840, 'desertLynx', 'americanLynx', 'alpineLynx', 'bramble'),
    batch('clear', 960, 'safari', 'cheetoh', 'genetta', 'mojave')
  ],
  [
    batch(0, 520, 'oriental', 'khao', 'chartreux', 'nebelung'),
    batch(2, 600, 'york', 'orientalLong', 'himalayan', 'singapura'),
    batch(5, 700, 'transylvanian', 'foreignWhite', 'foreignWhiteLong', 'russianBlack'),
    batch(10, 800, 'konja', 'peterbald', 'don', 'lykoi'),
    batch(15, 920, 'serengeti', 'california', 'celeste', 'celesteLong'),
    batch(20, 1040, 'cherubim', 'pantherette', 'jungleCurl', 'elf'),
    batch(25, 1160, 'skookum', 'dwelf', 'levkoy', 'bambino'),
    batch('clear', 1300, 'minskin', 'owyhee', 'cornish', 'cornishLong')
  ],
  [
    batch(0, 140, 'laperm', 'lapermShort', 'kinkalow'),
    batch(3, 210, 'munchkinLong', 'foldex', 'lambkin'),
    batch(6, 280, 'toybob', 'minuet', 'minuetLong', 'curlLong'),
    batch(9, 350, 'minuetTall', 'minuetTallLong', 'asian', 'asianLong'),
    batch(12, 440, 'tiffany', 'burmese', 'euroBurmese', 'havana'),
    batch('clear', 560, 'tennessee', 'japaneseLong', 'exotic', 'russianTabby')
  ],
  [
    batch(0, 280, 'chinchilla', 'traditionalLong', 'burmilla'),
    batch(3, 360, 'burmillaLong', 'australianTiffanie', 'birman'),
    batch(6, 440, 'thai', 'thaiLilac', 'thaiBluePoint', 'thaiLilacPoint'),
    batch(9, 540, 'korat', 'tonkinese', 'tonkineseLong', 'templecat'),
    batch(12, 650, 'mist', 'mandalay', 'kucing', 'samSawet'),
    batch('clear', 800, 'raas', 'orientalBicolor', 'suphalak', 'colorpoint')
  ]
]

export const offers = new Map()
for (const [stage, groups] of batches.entries()) {
  for (const { at, price, ids } of groups) {
    ids.forEach((id, i) => offers.set(id, { stage, at, cost: price + i * 20 }))
  }
}

export { openMap } from './routes.js'

export const unlocked = (save, id) => save.ownedCats.includes(id)

function reached(save, stage, at) {
  const record = save.stages[stage]
  return at === 'clear' ? record.wins > 0 : record.best >= at * 60
}

export const invitations = Object.fromEntries(Object.entries(secrets).map(([key, card]) => [card.hero, key]))
export const partners = { genetta: 'lihua', jungleCurl: 'coon', dwelf: 'sphynx', templecat: 'siamese' }

export function legacyInvitations(save) {
  return Object.keys({ ...invitations, ...partners }).filter(id => {
    const { stage, at } = offers.get(id)
    return openMap(save, stage) && reached(save, stage, at)
  })
}

export function canRecruit(save, id) {
  const offer = offers.get(id)
  if (!offer || unlocked(save, id) || !openMap(save, offer.stage)) return false
  if (save.introduced.includes(id)) return true
  if (invitations[id]) return save.secrets.includes(invitations[id])
  if (partners[id]) return save.winners.includes(partners[id])
  return reached(save, offer.stage, offer.at)
}

export function mapProgress(save, stage) {
  const groups = batches[stage]
  const available = id => unlocked(save, id) || canRecruit(save, id)
  const milestones = groups.map(group => ({ ...group, ids: group.ids.filter(id => !invitations[id] && !partners[id]) }))
  const next = milestones.find(group => group.ids.some(id => !available(id)))
  const total = groups.reduce((sum, group) => sum + group.ids.length, 0)
  const count = groups.reduce((sum, group) => sum + group.ids.filter(available).length, 0)
  return { next, count, total }
}

// A rescue adds a companion for this run only. Unseen cats never enter
// the pool. The starter and three town recruits cover the first patrol.
export function availableCats(save) {
  const ids = save.ownedCats.slice()
  for (const id of offers.keys()) if (canRecruit(save, id)) ids.push(id)
  return ids
}

export function listedCats(save) {
  const ids = availableCats(save)
  for (const stage of batches.keys()) {
    if (!openMap(save, stage)) continue
    const { next } = mapProgress(save, stage)
    if (next) for (const id of next.ids) if (!ids.includes(id)) ids.push(id)
  }
  return ids
}
