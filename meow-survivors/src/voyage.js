import { weaponIds, weapons } from './data.js'
import { supplies } from './collection.js'

// The mail route has a separate team, supply ledger and checkpoint. It
// never consults the town's purse, collection, exclusions or training.
export const chapters = {
  mail:   { stage: 4, minutes: 15, hero: 'tabby', target: 'allies', need: 2, arms: ['paw', 'yarn', 'bell', 'feather'], oath: 'silk' },
  sparks: { stage: 6, minutes: 18, hero: 'siamese', target: 'beacons', need: 6, arms: ['fish', 'bolt', 'rocket'], oath: 'feast' },
  ferry:  { stage: 1, minutes: 20, hero: 'coon', target: 'seals', need: 3, arms: ['ice', 'tea', 'crane'], oath: 'tidepool' },
  dawn:   { stage: 3, minutes: 30, hero: 'bombay', target: 'bossKills', need: 4, arms: ['star', 'moon'], oath: 'meteor' }
}
export const chapterIds = Object.keys(chapters)
export const kits = { provisions: 2, compass: 3, armor: 4, revive: 6 }
export const newStory = () => ({ active: null, stamps: 0, kits: [], pages: {} })
export const chapterOpen = (book, id) => {
  const index = chapterIds.indexOf(id)
  return index === 0 || index > 0 && Boolean(book.pages[chapterIds[index - 1]] && book.pages[chapterIds[index - 1]].wins)
}

export function buyKit(book, id) {
  if (!kits[id] || book.kits.includes(id) || book.stamps < kits[id]) return false
  book.stamps -= kits[id]
  book.kits.push(id)
  return true
}

export function pack(book, id, profile) {
  const page = chapters[id]
  profile.stage = page.stage
  profile.hero = page.hero
  profile.ownedCats = ['tabby', 'siamese', 'coon', 'bombay', 'persian', 'british']
  profile.storyId = id
  profile.oath = page.oath
  // The three deliveries earn a loan from the mountain shrine. Neither
  // the mask nor this chapter's blessing transfers to the town collection.
  if (id === 'dawn') profile.relics.push('fox')
  if (book.kits.includes('provisions')) profile.upgrades.health = 3
  if (book.kits.includes('compass')) profile.upgrades.draw = 4
  if (book.kits.includes('armor')) profile.upgrades.armor = 3
  if (book.kits.includes('revive')) profile.upgrades.lives = 1
  return profile
}

export function storyLoot(g) {
  const page = chapters[g.story]
  g.duration = page.minutes * 60
  const arms = routeWeapons(g.story)
  g.loot = { arms, charms: arms.map(id => weapons[id].charm), supplies: supplies.slice() }
}

export function routeWeapons(id) {
  const open = chapterIds.slice(0, chapterIds.indexOf(id) + 1).flatMap(key => chapters[key].arms)
  return weaponIds.filter(key => open.includes(key))
}

export function objective(g) {
  if (g.story) return chapters[g.story]
  if (g.challenge === 'relay') return { target: 'beacons', need: 6 }
  if (g.challenge === 'watch') return { target: 'wardens', need: 3 }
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
  const next = win && chapterIds[chapterIds.indexOf(id) + 1]
  return { win, reward, next, first: win && page.wins === 1 }
}
