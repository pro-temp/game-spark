import { maps, openMap, stageIndex } from './routes.js'
import { secrets } from './collection.js'
import { clearedBy } from './nightbook.js'
import { expansions, packById } from './expansions.js'

export const starter = 'tabby'

// Keep the old districts and prices intact. A returning player can still
// buy every recruit that had already appeared at a counter before schema 5.
const batch = (at, price, ...ids) => ({ at, price, ids })
const legacyBatches = [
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

export { openMap } from './routes.js'

export const unlocked = (save, id) => save.ownedCats.includes(id)

function reached(save, stage, at) {
  const record = save.stages[stage]
  return at === 'clear' ? record.wins > 0 : record.best >= at * 60
}

export const invitations = Object.fromEntries(Object.entries(secrets).map(([key, card]) => [card.hero, key]))
export const partners = { genetta: 'lihua', jungleCurl: 'coon', dwelf: 'sphynx', templecat: 'siamese' }

export const recruitMissions = {
  highlandFold: { hero: 'fold', stage: 0 },
  highlandStraight: { hero: 'straight', stage: 11 },
  devonLong: { hero: 'devon', stage: 1 },
  neva: { hero: 'siberian', stage: 7 },
  polycoon: { hero: 'coon', stage: 10 },
  balinese: { hero: 'siamese', stage: 5 },
  bengalLong: { hero: 'bengal', stage: 2 },
  orientalLong: { hero: 'oriental', stage: 3 },
  foreignWhiteLong: { hero: 'foreignWhite', stage: 8 },
  munchkinLong: { hero: 'munchkin', stage: 4 },
  burmillaLong: { hero: 'burmilla', stage: 5 },
  curlLong: { hero: 'curl', stage: 17 },
  toyger: { weapon: 'paw' }, vanCat: { weapon: 'fish' },
  uralLong: { weapon: 'ice' }, peterbald: { weapon: 'bolt' },
  bambino: { weapon: 'yarn' }, japaneseLong: { weapon: 'bell' }
}

// A row now travels to the corresponding stop. Special invitations have
// permanent counters even when a one-off map has left the travel board.
const districts = [
  [0, 0, 0, 11, 7, 9, 6, 10], [1, 1, 1, 13, 12, 7, 18, 14],
  [2, 2, 2, 15, 13, 19, 20, 16], [3, 3, 3, stageIndex.finale, 21, 8, 18, stageIndex.suite],
  [4, 4, 17, 10, 11, 14], [5, 5, 12, 15, 19, stageIndex.alley]
]
const counters = { midnight: 0, mekong: 1, safari: 2, pantherette: 3, tennessee: 4, lykoi: stageIndex.finale }
const milestones = [0, 5, 10, 17, 'clear', 'task']
export const batches = maps.map(() => [])
// Results show the first three new faces and select the first offer.
export const offers = new Map([
  ['reaper', { cost: 666, stat: 'reapers', badge: 'death' }]
])
for (const [district, groups] of legacyBatches.entries()) {
  groups.forEach(({ price, ids }, row) => {
    const stop = districts[district][row]
    ids.forEach((id, i) => {
      const stage = invitations[id] ? counters[id] : stop
      let at
      if (invitations[id] || partners[id] || recruitMissions[id]) at = 'task'
      else if (stage < 6) at = row === 0 ? 0 : row === 1 ? 5 : i < 2 ? 17 : 'clear'
      else if (stage === stageIndex.finale || stage === stageIndex.alley) at = 0
      else at = [0, 5, 10, 'clear'][i]
      const list = batches[stage]
      let group = list.find(entry => entry.at === at)
      if (!group) {
        group = { at, ids: [] }
        list.push(group)
      }
      group.ids.push(id)
      offers.set(id, { stage, at, cost: price + i * 20 })
    })
  })
}
for (const pack of expansions) for (const id of pack.heroIds) {
  const offer = pack.recruits[id]
  const stage = stageIndex[offer.mapId || pack.mapIds[0]]
  const at = offer.task || offer.relic ? 'task' : offer.at
  const groups = batches[stage]
  let group = groups.find(entry => entry.at === at)
  if (!group) {
    group = { at, ids: [] }
    groups.push(group)
  }
  group.ids.push(id)
  offers.set(id, { ...offer, pack: pack.id, stage, at })
}
for (const groups of batches) groups.sort((a, b) => milestones.indexOf(a.at) - milestones.indexOf(b.at))

export function legacyInvitations(save, schema = 0) {
  const ids = []
  for (const [stage, groups] of legacyBatches.entries()) {
    const record = save.stages[stage]
    const prev = save.stages[stage - 1]
    const open = stage === 0 || record.wins || record.best ||
      (stage <= 3 ? prev.wins || prev.level >= [0, 15, 24, 32][stage] :
        stage === 4 ? save.records.kills >= 500 : save.records.evolved >= 2)
    if (!open) continue
    for (const group of groups) for (const id of group.ids) {
      // The pre-schema shop accepted either the timed milestone or its
      // secret. In v4 the special invitation replaced the timed milestone.
      const invite = invitations[id]
      const qualifies = !schema ? reached(save, stage, group.at) || invite && save.secrets.includes(invite) :
        invite ? save.secrets.includes(invite) : partners[id] ? save.winners.includes(partners[id]) : reached(save, stage, group.at)
      if (qualifies) ids.push(id)
    }
  }
  return ids
}

export function knownDistrict(save, stage) {
  const record = save.stages[stage]
  return Boolean(record.best || record.wins || openMap(save, stage) ||
    stage === stageIndex.alley && save.relics.includes('thread'))
}

export function pendingPairs(save) {
  const pairs = []
  for (const [cat, job] of Object.entries(recruitMissions)) {
    if (!job.hero || unlocked(save, cat) || save.introduced.includes(cat)) continue
    if (unlocked(save, job.hero) && openMap(save, job.stage) && knownDistrict(save, offers.get(cat).stage)
      && !clearedBy(save, job.hero, job.stage)) pairs.push({ ...job, cat })
  }
  return pairs
}

export function canRecruit(save, id) {
  const offer = offers.get(id)
  if (!offer || unlocked(save, id)) return false
  if (offer.stat) return save.records[offer.stat] > 0
  if (save.introduced.includes(id)) return true
  if (!knownDistrict(save, offer.stage)) return false
  if (offer.task) {
    const { tasks } = packById.get(offer.pack).details(save.expansions[offer.pack])
    return tasks.some(t => t.id === offer.task && t.done)
  }
  if (offer.relic) return save.relics.includes(offer.relic)
  if (invitations[id]) return save.secrets.includes(invitations[id])
  if (partners[id]) return save.winners.includes(partners[id])
  const job = recruitMissions[id]
  if (job) return job.weapon ? save.evolutions.includes(job.weapon) : clearedBy(save, job.hero, job.stage)
  return reached(save, offer.stage, offer.at)
}

export function mapProgress(save, stage) {
  const groups = batches[stage]
  const available = id => unlocked(save, id) || canRecruit(save, id)
  const next = groups.find(group => group.ids.some(id => !available(id)))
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
    if (!knownDistrict(save, stage)) continue
    const { next } = mapProgress(save, stage)
    for (const group of batches[stage]) if (group === next || group.at === 'task') {
      for (const id of group.ids) if (!ids.includes(id)) ids.push(id)
    }
  }
  return ids
}
