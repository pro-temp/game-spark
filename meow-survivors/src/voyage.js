import { modeFor, charmIds, weaponIds, weapons } from './data.js'
import { supplies } from './collection.js'
import { openMode } from './routes.js'

// The mail route has a separate team, supply ledger and checkpoint. It
// borrows unlocked travel aids and selected modes, never the main purse.
export const chapters = {
  mail:   { stage: 4, minutes: 15, hero: 'tabby', target: 'allies', need: 2, arms: ['paw', 'yarn', 'bell', 'feather'], oath: 'silk' },
  sparks: { stage: 6, minutes: 18, hero: 'siamese', target: 'beacons', need: 6, arms: ['fish', 'bolt', 'rocket'], oath: 'feast' },
  ferry:  { stage: 1, minutes: 20, hero: 'coon', target: 'seals', need: 3, arms: ['ice', 'tea', 'crane'], oath: 'tidepool' },
  dawn:   { stage: 3, minutes: 30, hero: 'bombay', target: 'bossKills', need: 4, arms: ['star', 'moon'], oath: 'meteor' },
  orchard:{ stage: 9, minutes: 15, hero: 'exotic', target: 'roundLamps', need: 12, arms: ['sakura', 'broom'], oath: 'lanternRain' },
  express:{ stage: 10, minutes: 20, hero: 'devon', target: 'chests', need: 7, arms: ['top', 'anchor'], oath: 'river' },
  shells: { stage: 13, minutes: 20, hero: 'aegean', target: 'level', need: 26, arms: ['tideShell', 'fish', 'bell', 'bamboo'], oath: 'spring' },
  school: { stage: 11, minutes: 15, hero: 'celeste', target: 'allies', need: 3, arms: ['brush', 'nib'], oath: 'prism' },
  pantry: { stage: 17, minutes: 15, hero: 'munchkin', target: 'roundLamps', need: 16, arms: ['loaf', 'candle'], oath: 'lanternRain' },
  frost:  { stage: 7, minutes: 20, hero: 'siberian', target: 'wardens', need: 3, arms: ['helm', 'ice', 'chime'], oath: 'frostbite' },
  climb:  { stage: 18, minutes: 20, hero: 'ringtail', target: 'tokens', need: 7, arms: ['kite', 'feather'], oath: 'comet' },
  gala:   { stage: 14, minutes: 20, hero: 'germanLong', target: 'ranked', need: 4, arms: ['drum', 'marble'], oath: 'windfall' },
  hedge:  { stage: 15, minutes: 20, hero: 'lihua', target: 'tokens', need: 5, arms: ['paw', 'dragon', 'pod', 'broom'], oath: 'relay' },
  forge:  { stage: 20, minutes: 20, hero: 'tiffany', target: 'tokens', need: 4, arms: ['emberLamp', 'rocket'], oath: 'nightJob' },
  wheel:  { stage: 21, minutes: 20, hero: 'skookum', target: 'tokens', need: 6, arms: ['pinwheel', 'dice'], oath: 'tideWard' },
  arena:  { stage: 16, minutes: 15, hero: 'angora', target: 'roundBosses', need: 8, arms: ['quill', 'bolt'], oath: 'hunter' },
  stamp:  { stage: 8, minutes: 30, hero: 'chinchilla', target: 'roundKills', need: 3400, arms: ['nacre', 'sunMirror', 'moon'], oath: 'twins' }
}
export const chapterIds = Object.keys(chapters)
export const kits = { provisions: 2, compass: 3, armor: 4, revive: 6 }
export const routes = [chapterIds.slice(0, 6), chapterIds.slice(6, 12), chapterIds.slice(12)]
export const lineFor = id => routes.findIndex(ids => ids.includes(id))
export const points = ['power', 'wisdom', 'luck', 'health']
const newRank = () => ({ tier: 0, points: { power: 0, wisdom: 0, luck: 0, health: 0 }, purchases: [], awarded: false })
export const newStory = () => ({
  active: null, stamps: 0, kits: [], pages: {}, line: 0, ranks: routes.map(newRank)
})
export const chapterOpen = (book, id) => {
  const line = lineFor(id)
  if (line < 0) return false
  const index = routes[line].indexOf(id)
  const previous = book.pages[routes[line][index - 1]]
  return index === 0 || Boolean(previous && previous.wins)
}
export const stock = ['ribbon', 'sakura', 'fork', 'scope', 'tea', 'broom', 'parasol', 'shuttle', 'bell',
  'pinwheel', 'dice', 'brush', 'anchor', 'top', 'horseshoe', 'drum', 'kite', 'loaf']
export const stallPrice = id => 2 + stock.indexOf(id) % 3
export function patronize(book, id) {
  const route = book.ranks[book.line]
  if (!stock.includes(id) || route.purchases.includes(id) || book.stamps < stallPrice(id)) return false
  book.stamps -= stallPrice(id)
  route.purchases.push(id)
  return true
}
export function completed(book) {
  return routes[book.line].every(id => book.pages[id] && book.pages[id].wins > 0)
}
export function ascend(book) {
  if (book.active || !completed(book)) return false
  for (const id of routes[book.line]) delete book.pages[id]
  const rank = book.ranks[book.line]
  rank.tier++
  rank.purchases = []
  return true
}
export const remaining = rank => rank.tier - Object.values(rank.points).reduce((a, b) => a + b, 0)
export function allocate(book, key) {
  const rank = book.ranks[book.line]
  if (key === 'reset') {
    rank.points = newRank().points
    return true
  }
  if (!points.includes(key) || remaining(rank) <= 0) return false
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
  profile.route = current
  profile.stage = page.stage
  if (root) {
    profile.relics = root.relics.filter(k => ['chart', 'guide', 'windup', 'shuffle', 'till', 'sprint', 'visor', 'wrack', 'shard'].includes(k))
    profile.flags = root.flags.filter(k => ['hurry', 'mirror', 'storm', 'chance'].includes(k) && openMode(root, k, page.stage))
    profile.mode = modeFor(profile.flags)
    profile.options = { ...root.options, randomCard: false }
    profile.settings = root.settings
  }
  profile.hero = page.hero
  profile.ownedCats = ['tabby', 'siamese', 'coon', 'bombay', 'persian', 'british']
  profile.storyId = id
  profile.oath = page.oath
  // The three deliveries earn a loan from the mountain shrine. Neither
  // the mask nor this chapter's blessing transfers to the town collection.
  if (id === 'dawn' || ['frost', 'arena', 'stamp', 'hedge'].includes(id)) profile.relics.push('fox')
  if (book.kits.includes('provisions')) profile.upgrades.health = 3
  if (book.kits.includes('compass')) profile.upgrades.draw = 4
  if (book.kits.includes('armor')) profile.upgrades.armor = 3
  if (book.kits.includes('revive')) profile.upgrades.lives = 1
  for (const key of points) profile.upgrades[key] += current.points[key]
  return profile
}

export function storyLoot(g, route) {
  const page = chapters[g.story]
  g.duration = page.minutes * 60
  const arms = routeWeapons(g.story, route)
  const parts = arms.flatMap(id => [weapons[id].charm, weapons[id].pair])
  const charms = [...new Set(['guard', 'clock', 'heart', 'steak', ...parts.filter(id => charmIds.includes(id))])]
  g.loot = { arms, charms, ground: charms, exclude: [], supplies: supplies.slice() }
}

export function routeWeapons(id, rank = newRank()) {
  const ids = routes[lineFor(id)]
  const open = ids.slice(0, ids.indexOf(id) + 1).flatMap(key => chapters[key].arms).concat(rank.purchases)
  return weaponIds.filter(key => open.includes(key))
}

export function objective(g) {
  if (g.story) return chapters[g.story]
  if (g.map.goal) return { target: g.map.goal[0], need: g.map.goal[1] }
  return null
}

export const progressOf = (g, target) => target === 'allies' ? g.allies.length : g[target]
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
  const reward = (win ? (page.wins ? 2 : 4) : 0) + Number(g.bossKills > 0) + Number(progressOf(g, target) >= need)
  page.best = Math.max(page.best, Math.floor(g.time))
  page.record = Math.max(page.record, progressOf(g, target))
  if (win) page.wins++
  book.pages[id] = page
  book.stamps += reward
  book.line = lineFor(id)
  const route = routes[book.line]
  const next = win && route[route.indexOf(id) + 1]
  const rank = book.ranks[book.line]
  const gift = completed(book) && !rank.awarded
  if (gift) rank.awarded = true
  return { win, reward, next, gift, first: win && page.wins === 1 }
}
