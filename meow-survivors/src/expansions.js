// @ts-check
import { cloudPeak } from './expansions/cloudPeak/index.js'

// One entry per installed pack, in permanent save-slot order. The registry
// must load in both Node (art validation) and the offline browser bundle.
/** @typedef {import('./expansions/content.js').Expansion} Expansion */
/** @typedef {import('./expansions/content.js').Profile} Profile */
/** @type {Expansion[]} */
export const expansions = [cloudPeak]

// A recruited cat keeps its signature attack in any arena. These lookups
// follow installed content, independent of the workshop's random-pool switch.
/**
 * @template T
 * @param {(pack: Expansion) => Record<string, T>} select
 * @returns {Record<string, T>}
 */
export function expansionTable(select) {
  /** @type {Record<string, T>} */
  const table = {}
  for (const pack of expansions) Object.assign(table, select(pack))
  return table
}
export const expansionMoves = expansionTable(pack => pack.moves)
export const expansionSounds = expansionTable(pack => pack.sounds)
export const expansionSites = expansionTable(pack => pack.sites)
export const expansionEvents = expansionTable(pack => pack.events)
export const expansionPulses = expansions.map(pack => pack.pulse).filter(fn => fn !== undefined)
export const expansionDamage = expansions.map(pack => pack.damageBonus).filter(fn => fn !== undefined)
export const expansionFoes = expansions.flatMap(pack => pack.foes)
export const expansionWeapons = expansionTable(pack => pack.weapons)
export const packById = new Map(expansions.map(pack => [pack.id, pack]))
export const gearPacks = new Map(expansions.flatMap(pack => pack.gear.map(key => [key, pack.id])))
export const catPacks = new Map(expansions.flatMap(pack => pack.heroIds.map(key => [key, pack.id])))
/** @param {string} hero @param {string} source */
export const sourceCat = (hero, source) => source === 'all' || (catPacks.get(hero) || 'base') === source
/** @param {string} hero @param {string | undefined} homePack */
export const nativeCat = (hero, homePack) => !catPacks.has(hero) || catPacks.get(hero) === homePack

/** @param {Profile} save @param {string} id */
export function togglePack(save, id) {
  const pack = packById.get(id)
  if (!pack || !pack.gate(save)) return false
  save.expansions[id].enabled = !mixesGear(save, id)
  return true
}

/** @param {Profile} save */
export function initExpansions(save) {
  for (const pack of expansions) {
    const old = save.expansions[pack.id] || {}
    save.expansions[pack.id] = { ...pack.init(old), enabled: old.enabled === true }
  }
}

/** @param {Profile} save @param {string} key */
export function expansionProgress(save, key) {
  for (const pack of expansions) {
    const value = pack.progress(save, key)
    if (value !== undefined) return value
  }
  return save.records[key]
}

/** @param {Profile} save @param {string} id */
export const mixesGear = (save, id) => Object.hasOwn(save.expansions, id) && save.expansions[id].enabled === true

/** @param {Profile} save @param {string | undefined} homePack */
export function disabledGear(save, homePack) {
  return new Set(expansions.filter(pack => pack.id !== homePack &&
    (!pack.gate(save) || !mixesGear(save, pack.id))).flatMap(pack => pack.gear))
}

/** @param {import('./expansions/content.js').Session} g @param {Profile} save @param {boolean} win */
export function settleExpansion(g, save, win) {
  if (!g.map.pack) return ''
  const pack = packById.get(g.map.pack)
  if (!pack) return ''
  const before = save.expansions[pack.id]
  const previous = pack.details(before).medal
  const after = pack.settle(before, g, win)
  save.expansions[pack.id] = after
  const { medal } = pack.details(after)
  return medal && medal.done && !(previous && previous.done) ? medal.icon : ''
}
