import { cloudPeak } from './expansions/cloudPeak/catalog.js'

export const expansions = [cloudPeak]
export const packById = new Map(expansions.map(pack => [pack.id, pack]))
export const gearPacks = new Map(expansions.flatMap(pack => pack.gear.map(key => [key, pack.id])))
export const catPacks = new Map(expansions.flatMap(pack => pack.heroIds.map(key => [key, pack.id])))
export const sourceCat = (hero, source) => source === 'all' || (catPacks.get(hero) || 'base') === source
export const nativeCat = (hero, homePack) => !catPacks.has(hero) || catPacks.get(hero) === homePack

export function togglePack(save, id) {
  const pack = packById.get(id)
  if (!pack || !pack.gate(save)) return false
  save.expansions[id].enabled = !mixesGear(save, id)
  return true
}

export function initExpansions(save) {
  for (const pack of expansions) {
    const old = save.expansions[pack.id] || {}
    save.expansions[pack.id] = { ...pack.init(old), enabled: old.enabled === true }
  }
}

export function expansionProgress(save, key) {
  for (const pack of expansions) {
    const value = pack.progress(save, key)
    if (value !== undefined) return value
  }
  return save.records[key]
}

export const mixesGear = (save, id) => Object.hasOwn(save.expansions, id) && save.expansions[id].enabled === true

export function disabledGear(save, homePack) {
  return new Set(expansions.filter(pack => pack.id !== homePack &&
    (!pack.gate(save) || !mixesGear(save, pack.id))).flatMap(pack => pack.gear))
}

export function settleExpansion(g, save, win) {
  for (const pack of expansions) {
    if (g.map.pack !== pack.id) continue
    const before = save.expansions[pack.id]
    const previous = pack.details(before).medal
    const after = pack.settle(before, g, win)
    save.expansions[pack.id] = after
    const { medal } = pack.details(after)
    if (medal && medal.done && !(previous && previous.done)) return medal.icon
  }
  return ''
}
