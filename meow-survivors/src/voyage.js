import { cats, modeFor, charmIds, weaponIds, weapons } from './data.js'
import { supplies, morphGate } from './collection.js'
import { openMode } from './routes.js'

// The mail route has a separate team, supply ledger and checkpoint. It
// borrows unlocked travel aids and selected modes, never the main purse.
export const chapters = {
  mail:   { stage: 4, minutes: 15, hero: 'tabby', target: 'allies', need: 2, arms: ['paw', 'yarn', 'bell', 'feather'], oath: 'silk' },
  sparks: { stage: 6, minutes: 20, hero: 'siamese', target: 'beacons', need: 6, arms: ['fish', 'bolt', 'rocket'], oath: 'feast' },
  ferry:  { stage: 1, minutes: 20, hero: 'coon', target: 'seals', need: 3, arms: ['ice', 'tea', 'crane'], oath: 'tidepool' },
  dawn:   { stage: 3, minutes: 30, hero: 'bombay', target: 'bossKills', need: 4, arms: ['star', 'moon'], oath: 'meteor' },
  orchard:{ stage: 9, minutes: 20, hero: 'exotic', target: 'roundLamps', need: 12, arms: ['sakura', 'broom'], oath: 'lanternRain' },
  express:{ stage: 10, minutes: 20, hero: 'devon', target: 'chests', need: 7, arms: ['top', 'anchor'], oath: 'river' },
  shells: { stage: 13, minutes: 20, hero: 'aegean', target: 'level', need: 26, arms: ['tideShell', 'fish', 'bell', 'bamboo'], oath: 'spring' },
  school: { stage: 11, minutes: 20, hero: 'celeste', target: 'allies', need: 3, arms: ['brush', 'nib'], oath: 'prism' },
  pantry: { stage: 17, minutes: 30, hero: 'munchkin', target: 'roundLamps', need: 16, arms: ['loaf', 'candle'], oath: 'lanternRain' },
  frost:  { stage: 7, minutes: 20, hero: 'siberian', target: 'wardens', need: 3, arms: ['helm', 'ice', 'chime'], oath: 'frostbite' },
  climb:  { stage: 18, minutes: 20, hero: 'ringtail', target: 'tokens', need: 7, arms: ['kite', 'feather'], oath: 'comet' },
  gala:   { stage: 14, minutes: 20, hero: 'germanLong', target: 'ranked', need: 4, arms: ['drum', 'marble'], oath: 'windfall' },
  hedge:  { stage: 15, minutes: 20, hero: 'lihua', target: 'tokens', need: 5, arms: ['paw', 'dragon', 'pod', 'broom', 'bell', 'fish'], oath: 'relay' },
  forge:  { stage: 20, minutes: 20, hero: 'tiffany', target: 'tokens', need: 4, arms: ['emberLamp', 'rocket'], oath: 'nightJob' },
  wheel:  { stage: 21, minutes: 20, hero: 'skookum', target: 'tokens', need: 6, arms: ['pinwheel', 'dice'], oath: 'tideWard' },
  arena:  { stage: 16, minutes: 15, hero: 'angora', target: 'roundBosses', need: 8, arms: ['quill', 'bolt'], oath: 'hunter' },
  stamp:  { stage: 8, minutes: 30, hero: 'chinchilla', target: 'roundKills', need: 3400, arms: ['nacre', 'sunMirror', 'moon'], oath: 'twins' }
}
export const chapterIds = Object.keys(chapters)
export const kits = { provisions: 2, compass: 3, armor: 4, revive: 6, boots: 5, flask: 7, spices: 8, satchel: 12 }
export const kitUpgrades = {
  provisions: ['health', 3], compass: ['draw', 4], armor: ['armor', 3], revive: ['lives', 1],
  boots: ['speed', 3], flask: ['recovery', 4], spices: ['power', 5], satchel: ['amount', 1]
}
const baseRoutes = [
  ['mail', 'sparks', 'ferry', 'dawn', 'orchard', 'express'],
  ['shells', 'school', 'pantry', 'frost', 'climb', 'gala'],
  ['hedge', 'forge', 'wheel', 'arena', 'stamp']
]
export const baseChapters = new Set(baseRoutes.flat())
export const routes = [...baseRoutes]
export const lineFor = id => routes.findIndex(ids => ids.includes(id))

// Each delivery has two optional postmarks. A mark is earned on a
// successful delivery, once per chapter per tier, even across replays.
export const postmarks = {
  mail:    [['roundLamps', 8], ['level', 20]],
  sparks:  [['chests', 5], ['evolved', 1]],
  ferry:   [['allies', 2], ['roundKills', 1400]],
  dawn:    [['evolved', 2], ['level', 48]],
  orchard: [['roundLamps', 32], ['armCount', 5]],
  express: [['allies', 3], ['chests', 12]],
  shells:  [['charmCount', 4], ['roundLamps', 15]],
  school:  [['level', 38], ['armCount', 6]],
  pantry:  [['roundLamps', 36], ['charmCount', 5]],
  frost:   [['chests', 6], ['roundKills', 1800]],
  climb:   [['allies', 2], ['charmCount', 6]],
  gala:    [['roundLamps', 18], ['ranked', 7]],
  hedge:   [['level', 34], ['allies', 3]],
  forge:   [['chests', 6], ['evolved', 2]],
  wheel:   [['roundKills', 1500], ['level', 39]],
  arena:   [['chests', 7], ['roundBosses', 10]],
  stamp:   [['roundKills', 5000], ['evolved', 3]]
}
export const pointCaps = { wisdom: 15, luck: 18, greed: 15, curse: 12 }
export const points = Object.keys(pointCaps)
export const maxTier = Object.values(pointCaps).reduce((sum, cap) => sum + cap, 0)
const newRank = () => ({
  tier: 0, points: { wisdom: 0, luck: 0, greed: 0, curse: 0 }, purchases: [],
  envoy: '', loadout: '', awarded: false, paidTier: -1
})
export const newStory = () => ({
  active: null, stamps: 0, kits: [], pages: {}, line: 0, ranks: routes.map(newRank), legacy: false
})

export function restoreStory(save, schema = 0) {
  const book = save.story
  if (schema >= 5) {
    while (book.ranks.length < routes.length) book.ranks.push(newRank())
    return
  }
  book.ranks = routes.map((ids, i) => {
    const rank = { ...newRank(), ...book.ranks[i] }
    // Existing Power and Health points stay in effect until the player
    // chooses to refund them. No old points are converted into a penalty.
    rank.points = { ...newRank().points, ...rank.points }
    // Older routes had no ceiling. Preserve already invested bonus points
    // above the new ceiling outside the pool that can be redistributed.
    if (rank.tier > maxTier) {
      let extra = Object.values(rank.points).reduce((a, b) => a + b, 0) - maxTier
      rank.retained = {}
      for (const key of ['power', 'health', 'wisdom', 'luck']) {
        if (extra <= 0) break
        if (!rank.points[key]) continue
        const n = Math.min(extra, rank.points[key])
        rank.retained[key] = n
        rank.points[key] -= n
        extra -= n
      }
    }
    if (rank.awarded) rank.paidTier = rank.tier - Number(!ids.every(id => delivered(book, id)))
    return rank
  })
  book.legacy = Boolean(book.active || Object.keys(book.pages).length || book.stamps || book.kits.length ||
    book.ranks.some(rank => rank.tier || rank.purchases.length || rank.awarded))
  if (book.legacy && !save.relics.includes('postbag')) {
    save.relics.push('postbag')
    save.records.relics = save.relics.length
  }
}

const delivered = (book, id) => Boolean(book.pages[id] && book.pages[id].wins)
export const junctions = [null, { page: 'ferry', stage: 13 }, { page: 'frost', stage: 15 }]
export function routeOpen(book, root, line = book.line) {
  if (!routes[line]) return false
  if (book.legacy) return true
  if (root && !root.relics.includes('postbag')) return false
  if (!line) return true
  const { page, stage } = junctions[line]
  return delivered(book, page) || book.ranks[line - 1].awarded || Boolean(root && root.stages[stage].wins)
}
export const chapterOpen = (book, id, root) => {
  const line = lineFor(id)
  if (!routeOpen(book, root, line)) return false
  const index = routes[line].indexOf(id)
  return index === 0 || delivered(book, routes[line][index - 1])
}
const relief = [['british', 'fold', 'cow'], ['van', 'bengal', 'korat'], ['sanhua', 'sphynx', 'lykoi']]
export const marksOf = page => page && page.marks || []
export const markCount = (book, line = book.line) => routes[line].reduce((n, id) => n + marksOf(book.pages[id]).length, 0)
export function couriers(book, line = book.line) {
  const n = markCount(book, line)
  const entries = routes[line].map((id, i) => ({
    hero: chapters[id].hero, page: routes[line][i - 1], ready: !i || delivered(book, routes[line][i - 1])
  }))
  relief[line].forEach((hero, i) => entries.push({ hero, need: i * 3, ready: n >= i * 3 }))
  return entries
}
export function canLead(book, id, hero) {
  return chapters[id].hero === hero || couriers(book, lineFor(id)).some(entry => entry.hero === hero && entry.ready)
}
export function setEnvoy(book, hero) {
  if (book.active || hero && !couriers(book).some(entry => entry.ready && entry.hero === hero)) return false
  book.ranks[book.line].envoy = hero
  return true
}
export function setLoadout(book, id) {
  const rank = book.ranks[book.line]
  if (book.active || id && !rank.purchases.includes(id)) return false
  rank.loadout = id
  return true
}
export const stock = ['ribbon', 'sakura', 'fork', 'scope', 'tea', 'broom', 'parasol', 'shuttle', 'bell',
  'pinwheel', 'dice', 'brush', 'anchor', 'top', 'horseshoe', 'drum', 'kite', 'loaf']
export const stallPrice = id => 2 + stock.indexOf(id) % 3
export function patronize(book, id) {
  const route = book.ranks[book.line]
  if (!stock.includes(id) || route.purchases.includes(id) || book.stamps < stallPrice(id)) return false
  book.stamps -= stallPrice(id)
  route.purchases.push(id)
  if (!book.active && !route.loadout) route.loadout = id
  return true
}
export function completed(book) {
  return routes[book.line].every(id => delivered(book, id))
}
export function ascend(book) {
  const rank = book.ranks[book.line]
  if (book.active || rank.tier >= maxTier || !completed(book)) return false
  for (const id of routes[book.line]) delete book.pages[id]
  rank.tier++
  rank.purchases = []
  rank.envoy = rank.loadout = ''
  return true
}
export const remaining = rank => Math.min(maxTier, rank.tier) - Object.values(rank.points).reduce((a, b) => a + b, 0)
export function allocate(book, key) {
  if (book.active) return false
  const rank = book.ranks[book.line]
  if (key === 'reset') {
    rank.points = newRank().points
    return true
  }
  if (!points.includes(key) || rank.points[key] >= pointCaps[key] || remaining(rank) <= 0) return false
  rank.points[key]++
  return true
}

export function buyKit(book, id) {
  if (!kits[id] || book.kits.includes(id) || book.stamps < kits[id]) return false
  book.stamps -= kits[id]
  book.kits.push(id)
  return true
}

export function pack(book, id, profile, root) {
  const page = chapters[id]
  const current = book.ranks[lineFor(id)]
  profile.route = { ...current, marks: marksOf(book.pages[id]) }
  profile.stage = page.stage
  if (root) {
    profile.relics = root.relics.filter(k => ['chart', 'guide', 'windup', 'shuffle', 'till', 'sprint', 'visor', 'wrack', 'shard'].includes(k))
    profile.flags = root.flags.filter(k => ['hurry', 'mirror', 'storm', 'chance'].includes(k) && openMode(root, k, page.stage))
    profile.mode = modeFor(profile.flags)
    profile.options = { ...root.options, randomCard: false, pacifist: false }
    profile.settings = root.settings
  }
  profile.hero = current.envoy || page.hero
  profile.delivery = current.loadout
  profile.ownedCats = couriers(book, lineFor(id)).map(entry => entry.hero)
  profile.storyId = id
  profile.oath = page.oath
  // Shrine loans and chapter blessings stay on the mail route.
  if (['dawn', 'frost', 'arena', 'stamp', 'hedge'].includes(id)) {
    profile.relics.push('fox')
    const gate = morphGate(profile.hero)
    if (gate.id !== 'fox') profile.relics.push(gate.id)
  }
  for (const id of book.kits) {
    const [stat, n] = kitUpgrades[id]
    profile.upgrades[stat] += n
  }
  for (const [key, n] of Object.entries(current.points)) profile.upgrades[key] += n
  if (current.retained) {
    for (const [key, n] of Object.entries(current.retained)) profile.upgrades[key] += n
  }
  return profile
}

export function storyLoot(g, route) {
  const page = chapters[g.story]
  g.duration = page.minutes * 60
  g.postmarks = route.marks.slice()
  const arms = routeWeapons(g.story, route, g.hero)
  const parts = arms.flatMap(id => [weapons[id].charm, weapons[id].pair])
  const charms = [...new Set(['guard', 'clock', 'heart', 'steak', ...parts.filter(id => charmIds.includes(id))])]
  g.loot = { arms, charms, ground: charms, exclude: [], supplies: supplies.slice() }
}

export function routeWeapons(id, rank = newRank(), hero = rank.envoy || chapters[id].hero) {
  const ids = routes[lineFor(id)]
  const open = ids.slice(0, ids.indexOf(id) + 1).flatMap(key => chapters[key].arms).concat(rank.purchases, cats[hero].weapon)
  return weaponIds.filter(key => open.includes(key))
}

export function objective(g) {
  if (g.story) return chapters[g.story]
  if (g.map.goal) return { target: g.map.goal[0], need: g.map.goal[1] }
  return null
}

export function progressOf(g, target) {
  if (target === 'allies') return g.allies.length
  if (target === 'armCount') return g.arms.length
  if (target === 'charmCount') return Object.values(g.charms).filter(n => n > 0).length
  if (target === 'evolved') return g.arms.filter(w => w.evolved).length
  return g[target]
}
export function finalCheck(g) {
  const goal = objective(g)
  return !goal || progressOf(g, goal.target) >= goal.need
}

export function logStory(g, book) {
  book.active = null
  const id = g.story
  const { need, target } = chapters[id]
  const win = g.outcome === 'won'
  const page = book.pages[id] || { wins: 0, best: 0, record: 0 }
  const rank = book.ranks[lineFor(id)]
  const marks = marksOf(page)
  const before = marks.length
  if (win) {
    for (const [key, goal] of postmarks[id]) {
      if (!marks.includes(key) && progressOf(g, key) >= goal) marks.push(key)
    }
    page.marks = marks
  }
  const earned = marks.length - before
  const reward = (win ? (page.wins ? 2 : 4) + earned * 2 + Math.floor(g.upgrades.curse / 3) : 0)
    + Number(g.bossKills > 0) + Number(progressOf(g, target) >= need)
  page.best = Math.max(page.best, Math.floor(g.time))
  page.record = Math.max(page.record, progressOf(g, target))
  if (win) page.wins++
  book.pages[id] = page
  book.stamps += reward
  book.line = lineFor(id)
  const route = routes[book.line]
  const next = win && route[route.indexOf(id) + 1]
  const done = win && completed(book)
  const payout = done && rank.paidTier < rank.tier
  const gift = payout && !rank.awarded
  const fish = gift ? 900 : payout ? 320 + 40 * rank.tier : 0
  const pearls = gift ? 6 : payout ? 2 + Math.floor(rank.tier / 6) : 0
  if (payout) {
    rank.awarded = true
    rank.paidTier = rank.tier
  }
  return { win, reward, next, gift, fish, pearls, done, earned, tier: rank.tier, first: win && page.wins === 1 }
}
