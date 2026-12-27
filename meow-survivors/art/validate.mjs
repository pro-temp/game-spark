import { arms, foes, heroes, lands, relics, vows, forge, library } from '../src/copy.js'
import { weapons, KEEPER } from '../src/data.js'
import { baseArts } from '../src/arsenal.js'
import { maps, sideTrip } from '../src/routes.js'
import { placedRelics, relicRoutes } from '../src/exploration.js'
import { isBoss, baseFoeTypes } from '../src/horde.js'
import { casts, contacts, impacts, sounds, swipes } from '../src/cues.js'
import { specialCats, catIds } from '../src/cats.js'
import { starter, batches, offers } from '../src/recruitment.js'
import { recipes } from '../src/forge.js'
import { expansions, packById, gearPacks, catPacks } from '../src/expansions.js'

const specials = Object.values(specialCats)
const roster = [starter, ...batches.flat().flatMap(group => group.ids), ...specials.map(cat => cat.id)]
if (roster.length !== catIds.length || offers.size !== catIds.length - 1 ||
    !catIds.every(id => roster.includes(id) && (id === starter || offers.has(id)))) {
  throw new Error('Each playable cat needs exactly one recruitment entry')
}

for (const [name, keys] of Object.entries(baseArts)) {
  if (keys.length !== 16 || !keys.every(key => typeof key === 'string' && key)) {
    throw new Error(`${name} needs exactly 16 sprite keys`)
  }
}
if (Object.keys(baseArts).length !== 5 || new Set(Object.values(baseArts).flat()).size !== 80) {
  throw new Error('The five base item sheets need 80 distinct sprite keys')
}

for (const id of Object.keys(weapons)) {
  const cues = id === 'paw' ? swipes : [casts[id]]
  if (!cues.length || !cues.every(key => Object.hasOwn(sounds, key))) throw new Error('Missing cast sound for ' + id)
}
for (const [id, key] of [...Object.entries(contacts), ...Object.entries(impacts)]) {
  if (!Object.hasOwn(sounds, key)) throw new Error('Missing hit sound for ' + id)
}

const positive = n => Number.isFinite(n) && n > 0
const enemyIds = [...baseFoeTypes, ...expansions.flatMap(pack => pack.foeTypes)]
const knownFoes = new Set(enemyIds)
if (packById.size !== expansions.length || gearPacks.size !== expansions.flatMap(pack => pack.gear).length ||
    catPacks.size !== expansions.flatMap(pack => pack.heroIds).length || knownFoes.size !== enemyIds.length) {
  throw new Error('Duplicate expansion, item, recruit or enemy id')
}
for (const pack of expansions) {
  const text = library.packs[pack.id]
  const stages = maps.filter(map => map.pack === pack.id)
  if (!text || !text.name || !text.gate || stages.length !== pack.mapIds.length ||
      stages.some((map, i) => map.id !== pack.mapIds[i])) throw new Error('Invalid expansion listing: ' + pack.id)
  const actual = new Set(pack.foes.map(foe => foe.id))
  if (actual.size !== pack.foes.length || actual.size !== pack.foeTypes.length ||
      pack.foeTypes.some(id => !actual.has(id))) throw new Error('Invalid foe IDs: ' + pack.id)
  for (const { id, stats } of pack.foes) {
    const [hp, speed, damage, radius] = stats
    if (!Number.isInteger(id) || id < 0 || stats.length !== 4 || !positive(hp) || !positive(radius) ||
        !Number.isFinite(speed) || speed < 0 || !Number.isFinite(damage) || damage < 0) {
      throw new Error('Invalid foe stats: ' + id)
    }
  }
  for (const [kind, ids, table] of [
    ['weapon', pack.gear, arms], ['cat', pack.heroIds, heroes], ['enemy', pack.foeTypes, foes],
    ['relic', pack.relicIds, relics], ['sign', pack.oaths, vows]
  ]) for (const id of ids) {
    if (!table[id] || !table[id][0] || kind === 'weapon' && (!weapons[id] || weapons[id].charm && !table[id][3])) {
      throw new Error('Missing ' + kind + ' copy: ' + id)
    }
  }
}
for (const id of Object.keys(recipes)) if (!forge.pairs[id]) throw new Error('Missing recipe copy: ' + id)
const mapIds = new Set([sideTrip.id])
for (const [index, map] of maps.entries()) {
  const { id, patrol, storm } = map
  if (!lands[index] || !lands[index][0]) throw new Error('Missing stage copy: ' + id)
  if (typeof id !== 'string' || !id.trim() || mapIds.has(id)) throw new Error('Invalid or duplicate map id: ' + id)
  mapIds.add(id)
  if (map.art === sideTrip.art || map.tile === sideTrip.tile || map.tiles && map.tiles.includes(sideTrip.tile)) {
    throw new Error('Reserved mirror vault art on ' + id)
  }
  if (!isBoss(map.boss) || !Array.isArray(map.crowd) || map.crowd.length !== 8 ||
      !map.crowd.every(type => knownFoes.has(type) && type !== KEEPER && !isBoss(type))) {
    throw new Error('Invalid enemy roster for ' + id)
  }
  if (!patrol || !Array.isArray(patrol.captains) || !patrol.captains.every(positive) ||
      !['ring', 'flank', 'climb', 'star', 'orchard', 'rail', 'rush'].includes(patrol.style) ||
      !Number.isFinite(patrol.silver) || patrol.silver < 0 ||
      ![patrol.first, patrol.elite, patrol.wave].every(n => positive(n) || map.challenge === 'rush' && n === 0)) {
    throw new Error('Invalid patrol for ' + id)
  }
  if (!storm || ![storm.move, storm.enemy, storm.shot, storm.reward].every(positive)) {
    throw new Error('Invalid storm rates for ' + id)
  }
  for (const relic of placedRelics(map)) {
    if (relic === 'chart' || relic === 'thread') continue
    const route = relicRoutes[relic]
    if (!Array.isArray(route) || !Number.isFinite(route[0]) || !positive(route[1])) {
      throw new Error(`Missing relic route for ${relic} on ${id}`)
    }
  }
}
