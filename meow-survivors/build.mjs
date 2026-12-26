import { build } from 'esbuild'
import sharp from 'sharp'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { page, arms, foes, heroes, lands, relics, vows, forge, library, escapeHTML } from './src/copy.js'
import { charmIds, weaponIds, weapons, evolutions, evolvedIcon, KEEPER } from './src/data.js'
import { baseArts } from './src/arsenal.js'
import { maps, originalRelics, relicIds, roomTile, sideTrip } from './src/routes.js'
import { placedRelics, relicRoutes } from './src/exploration.js'
import { isBoss, baseFoeTypes } from './src/horde.js'
import { casts, contacts, impacts, sounds, swipes } from './src/cues.js'
import { originalCats, catSheets, specialCats, catIds } from './src/cats.js'
import { starter, batches, offers } from './src/recruitment.js'
import { soundtrack } from './soundtrack.mjs'
import { cloudPeak, peakTypes, peakProps, peakTiles, peakItems, peakCrowds, peakSeals, mountainDetails } from './src/expansions/cloudPeak/catalog.js'
import { recipes } from './src/forge.js'
import { peakMoves } from './src/expansions/cloudPeak/weapons.js'
import { expansions, packById, gearPacks, catPacks } from './src/expansions.js'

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
if (packById.size !== expansions.length || gearPacks.size !== expansions.flatMap(pack => pack.gear).length ||
    catPacks.size !== expansions.flatMap(pack => pack.heroIds).length || new Set(enemyIds).size !== enemyIds.length) {
  throw new Error('Duplicate expansion, item, recruit or enemy id')
}
for (const pack of expansions) {
  const text = library.packs[pack.id]
  const stages = maps.filter(map => map.pack === pack.id)
  if (!text || !text.name || !text.gate || stages.length !== pack.mapIds.length ||
      stages.some(map => !pack.mapIds.includes(map.id))) throw new Error('Invalid expansion listing: ' + pack.id)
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
      !map.crowd.every(type => Number.isInteger(type) && type !== KEEPER && !isBoss(type))) {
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

const art = {}
async function pack(key, image, width, quality) {
  const data = await image.resize({ width, withoutEnlargement: true })
    .webp({ quality, alphaQuality: 98, effort: 5 }).toBuffer()
  art[key] = 'data:image/webp;base64,' + data.toString('base64')
}

const sheet = name => sharp('assets/' + name + '.webp')
const numbered = (prefix, n) => Array.from({ length: n }, (_, i) => prefix + i)
const split = [0, 313, 627, 940, 1254]

// The painted gutters vary slightly by row. Cut the original alpha, then
// scale once for all uses of the sprite (HUD, arena and menus).
async function sprites(name, keys, width, ys, rows = []) {
  const master = sheet(name)
  const columns = keys.length / (ys.length - 1)
  await Promise.all(keys.map(async (key, index) => {
    const x = index % columns, y = Math.floor(index / columns)
    const xs = rows[y] || split
    const region = { left: xs[x], top: ys[y], width: xs[x + 1] - xs[x], height: ys[y + 1] - ys[y] }
    if (name === 'foes' && index === 13) {
      region.left -= 23
      region.width += 23
    }
    const sprite = master.clone().extract(region)
    // The king's cape projects into the crab's cell below its left claw.
    if (name === 'foes' && (index === 12 || index === 13)) {
      const edge = '0,0 299,0 299,181 321,260 321,330 0,330'
      const mask = Buffer.from(`<svg width="${region.width}" height="${region.height}" xmlns="http://www.w3.org/2000/svg"><polygon points="${edge}" transform="translate(${-region.left} 0)" fill="white"/></svg>`)
      const clipped = await sprite.composite([{ input: mask, blend: index === 12 ? 'dest-in' : 'dest-out' }]).png().toBuffer()
      return pack(key, sharp(clipped), width, 93)
    }
    await pack(key, sprite, width, 93)
  }))
}

// Find the transparent gutter near each quarter. Whiskers and reaching
// paws can extend past a nominal grid line, particularly in the first pose.
function seams(length, coverage) {
  const edges = [0]
  for (let i = 1; i < 4; i++) {
    const ideal = Math.round(length * i / 4)
    const margin = Math.round(length / 26)
    let best = ideal, low = Infinity
    for (let n = ideal - margin; n <= ideal + margin; n++) {
      const score = coverage(n) + Math.abs(n - ideal) * .02
      if (score < low) { low = score; best = n }
    }
    edges.push(best)
  }
  return [...edges, length]
}

async function cutSheet(name, receive) {
  const master = sheet(name)
  const { data, info: { width, height } } = await master.clone().extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
  const rows = seams(height, y => {
    let ink = 0
    for (let x = 0; x < width; x++) if (data[y * width + x] > 96) ink++
    return ink
  })
  for (let row = 0; row < 4; row++) {
    const top = rows[row], bottom = rows[row + 1]
    const columns = seams(width, x => {
      let ink = 0
      for (let y = top; y < bottom; y++) if (data[y * width + x] > 96) ink++
      return ink
    })
    // The raised-paw pose doubles as the menu portrait and the idle frame.
    await Promise.all([0, 1, 2, 3].map(pose => {
      const left = columns[pose]
      const image = master.clone().extract({ left, top, width: columns[pose + 1] - left, height: bottom - top })
      return receive(image, row, pose)
    }))
  }
}

async function packCats(group, i) {
  return cutSheet('cats-' + String(i + 1).padStart(2, '0'), (image, row, pose) => {
    const id = Object.keys(group)[row]
    return pack(pose === 3 ? id : id + pose, image, pose === 3 ? 282 : 144, 92)
  })
}

async function coastalArt() {
  const sheets = {
    ...baseArts,
    'trail-keepsakes': ['postbag', 'shout', 'bait', 'album', 'incense', 'pearlCoat', 'dragonCoat', 'frostCoat',
      'mothCoat', 'quillCoat', 'stone', 'mutePaw', 'mercy', 'chimes', 'printBlock', 'lever'],
    'tide-treasures': ['rainWard', 'foamWard', 'bellWard', 'tideCrown', 'pawnbell', 'mistStep', 'ricochet', 'dayCoin',
      'coinSpark', 'concord', 'defang', 'preserve', 'feverBloom', 'shadowBox', 'playbook', 'wardrobe'],
    'route-props': numbered('garden', 16),
    'sky-masters': baseArts['night-tools'].map(evolvedIcon),
    'sea-masters': [...['anchor', 'broom', 'chime', 'scroll', 'nacre', 'dragon', 'helm', 'moth', 'quill'].map(evolvedIcon),
      ...['paw', 'yarn', 'bell', 'feather', 'fish', 'bolt', 'crane'].map(id => 'shade-' + id)]
  }
  for (const [name, keys] of Object.entries(sheets)) {
    await cutSheet(name, (image, row, col) => pack(keys[row * 4 + col], image, 144, 93))
  }
  for (const [set, prefix] of ['night', 'dawn'].entries()) {
    for (const [file, key] of [['routes', 'stage'], ['tiles', 'tile']]) {
      const master = sheet(prefix + '-' + file)
      const { width, height } = await master.metadata()
      for (let n = 0; n < 9; n++) {
        const left = Math.round(n % 3 * width / 3) + 4, top = Math.round(Math.floor(n / 3) * height / 3) + 4
        await pack(key + (8 + set * 9 + n), master.clone().extract({ left, top,
          width: Math.floor(width / 3) - 8, height: Math.floor(height / 3) - 8 }), 428, 90)
      }
    }
  }
}

async function cloudArt() {
  const enemies = Object.values(peakTypes).map(type => 'foe' + type)
  const sheets = {
    'cloud-arms': [...cloudPeak.gear, ...cloudPeak.gear.map(evolvedIcon)],
    'cloud-host': [...enemies, ...peakProps],
    'cloud-props': mountainDetails,
    'cloud-keepsakes': peakItems
  }
  for (const [name, keys] of Object.entries(sheets)) {
    if (keys.length !== 16 || new Set(keys).size !== 16) throw new Error('Invalid sheet: ' + name)
    await cutSheet(name, (image, row, col) => {
      const key = keys[row * 4 + col]
      const big = name === 'cloud-host' && (row > 1 || row === 1 && col >= 2)
      return pack(key, image, big ? 270 : name === 'cloud-host' ? 190 : 144, 93)
    })
  }
  const scenes = ['mistScenic', 'abyssScenic', 'summitScenic', ...peakTiles, 'abyssTile']
  const sheetArt = sheet('cloud-mountain')
  const { width, height } = await sheetArt.metadata()
  for (const [index, key] of scenes.entries()) {
    await pack(key, sheetArt.clone().extract({
      left: Math.round(index % 3 * width / 3) + 3, top: Math.round(Math.floor(index / 3) * height / 3) + 3,
      width: Math.floor(width / 3) - 6, height: Math.floor(height / 3) - 6
    }), 428, 90)
  }
  for (const crowd of Object.values(peakCrowds)) {
    if (crowd.length !== 8 || crowd.some(type => isBoss(type) || !foes[type])) throw new Error('Invalid mountain crowd')
  }
  for (const seal of peakSeals) if (!cloudPeak.gear.includes(seal.weapon)) throw new Error('Invalid seal ' + seal.id)
  for (const id of cloudPeak.gear) if (!peakMoves[id] || !contacts[id]) throw new Error('Missing weapon behavior: ' + id)
}

async function artwork() {
  await coastalArt()
  if (packById.has(cloudPeak.id)) await cloudArt()
  await sprites('midnight-show', ['foe18', 'foe19', 'foe20', 'lionDawn'], 310,
    [0, 597, 1254], [[0, 623, 1254], [0, 613, 1254]])
  await pack('bazaar', sheet('post-bazaar'), 1254, 89)
  await pack('cover', sheet('cover'), 1672, 92)
  for (let i = 0; i < 4; i++) {
    const x = i % 2, y = Math.floor(i / 2)
    await pack('stage' + i, sheet('places').extract({
      left: x * 836 + 3, top: y * 470 + 3, width: 830, height: 464
    }), 650, 90)
    await pack('tile' + i, sheet('ground').extract({
      left: x * 627 + 2, top: y * 627 + 2, width: 623, height: 623
    }), 540, 88)
  }
  const cats = [0, 417, 843, 1254]
  const lights = [0, 417, 832, 1254]
  await sprites('flashes', ['slash', 'fire', 'breeze', 'glint', 'blast', 'shatter', 'soundwave', 'swirl', 'starlight'],
    290, [0, 413, 806, 1254], [lights, lights, lights])
  // The horizontal wakes face right. Keep the dark gutters for screen blending.
  const wakes = [0, 385, 770, 1150, 1536]
  await sprites('wakes', ['surf', 'plume', 'flame', 'frost', 'petals', 'dust', 'ink', 'rainbow',
    'volts', 'silk', 'rake', 'leaves', 'lunar', 'solar', 'pearlMist', 'dragonfire'],
    220, [0, 253, 497, 741, 988], [wakes, wakes, wakes, wakes])
  const rings = [0, 315, 623, 934, 1254]
  await sprites('rings', ['chord', 'breaker', 'mint', 'floe', 'fireworks', 'novaLight', 'plasma', 'foam',
    'blaze', 'inkSplash', 'blossoms', 'taiko', 'corona', 'pawPrint', 'thorns', 'canopy'],
    288, [0, 300, 596, 884, 1206], [rings, rings, rings, rings])
  const pieces = [0, 512, 1024, 1536]
  await sprites('materials', ['wool', 'spikedWool', 'darkWool', 'tentacle', 'paperDart', 'blowDart',
    'silkBow', 'inkNib', 'peacock'], 240, [40, 365, 650, 986], [pieces, pieces, pieces])
  const originals = Object.keys(originalCats)
  await sprites('cats', originals, 360, [0, 407, 834, 1254], [cats, cats, [0, 413, 842, 1254]])
  // The animation sheets have four footfall poses for each of three breeds.
  // Keep a shared 362px baseline instead of trimming each stretched leg.
  for (const [group, name] of ['stride', 'stride2', 'stride3'].entries()) {
    const master = sheet(name)
    const starts = [0, 369, 729, 1086]
    for (let row = 0; row < 3; row++) {
      const hero = originals[group * 3 + row]
      await Promise.all(starts.map((left, i) => pack(hero + i, master.clone().extract({
        left, top: row * 362, width: 362, height: 362
      }), 152, 92)))
    }
  }
  for (const [i, group] of catSheets.entries()) await packCats(group, i)
  await sprites('foes', numbered('foe', 16), 190, [0, 309, 639, 928, 1254],
    [[0, 309, 628, 918, 1254], [0, 311, 623, 923, 1254], [0, 306, 621, 941, 1254], [0, 321, 626, 937, 1254]])
  await sprites('props', numbered('prop', 16), 182, [0, 319, 623, 932, 1254])
  for (const [name, first] of [['bonus', 4], ['trials', 6]]) {
    for (let i = 0; i < 4; i++) {
      const key = (i < 2 ? 'stage' : 'tile') + (first + i % 2)
      await pack(key, sheet(name).extract({
        left: 3 + 627 * (i % 2), top: 3 + 627 * Math.floor(i / 2), width: 621, height: 621
      }), 545, 89)
    }
  }
  await sprites('forms', [...numbered('tiger', 4), ...numbered('lynx', 4), ...numbered('leopard', 4),
    'lantern', 'bow', 'sailor', 'crown'], 168, [0, 306, 627, 939, 1254],
    [[0, 324, 626, 940, 1254], [0, 321, 627, 942, 1254], [0, 333, 633, 941, 1254]])
  await sprites('treasures', ['silver', 'gold', 'choice', 'fever', 'loom', 'thunder', 'festival', 'pearl',
    'portal', 'beacon', 'spark', 'iceTower', 'sunCard', 'darkCard', 'mail', 'postage'],
    148, [0, 313, 622, 939, 1254], [[0, 313, 627, 939, 1254], split, split, [0, 313, 606, 940, 1254]])
  await sprites('guardians', ['foe16', 'rage', 'merchant', 'foe17'], 310, [0, 651, 1254],
    [[0, 608, 1254], [0, 610, 1254]])
  await sprites('relics', [...originalRelics, 'tower', 'lit', 'seal', 'broken', 'atlas', 'stall', 'cards', 'openChest'],
    160, [0, 313, 623, 938, 1254], [[0, 313, 623, 938, 1254], [0, 326, 623, 946, 1254]])
  await sprites('weapons', [...weaponIds.slice(0, 12), 'coin', 'chest', 'can', 'xp'], 142, [0, 317, 624, 933, 1254])
  await sprites('charms', [...charmIds.slice(0, 12), 'gift', 'trophy', 'home', 'journal'], 144, [0, 318, 613, 911, 1254],
    [[0, 323, 598, 930, 1254], [0, 302, 626, 919, 1254], [0, 290, 650, 936, 1254], [0, 305, 600, 954, 1254]])
  await sprites('evolved', [...weaponIds.slice(0, 12).map(evolvedIcon), 'box', 'potion', 'purse', 'candy'], 144,
    [0, 311, 625, 923, 1254], [split, split, split, [0, 327, 612, 940, 1254]])
  const required = [roomTile, sideTrip.art, sideTrip.tile, ...maps.flatMap(m =>
    [m.art, m.tile, ...(m.tiles || []), m.prop, 'foe' + m.boss, ...m.crowd.map(type => 'foe' + type)]),
    ...specials.flatMap(cat => [cat.sprite, cat.awakenedSprite]),
    ...Object.keys(weapons), ...charmIds, ...relicIds, ...evolutions.map(evolvedIcon),
    ...expansions.flatMap(pack => [pack.icon, pack.cover || pack.icon, ...pack.scenic, ...pack.combatArt, ...pack.artKeys])]
  for (const key of required) {
    if (typeof key !== 'string' || !Object.hasOwn(art, key)) throw new Error('Missing packed sprite: ' + key)
  }
  // Parallel WebP encodes finish in different orders. Give esbuild the
  // same atlas order for a reproducible single-file download.
  return Object.fromEntries(Object.keys(art).sort().map(id => [id, art[id]]))
}

const read = async name => (await readFile('src/' + name, 'utf8')).replaceAll('\r\n', '\n')
const js = await build({
  loader: { '.flac': 'binary' },
  entryPoints: ['src/main.js'], bundle: true, write: false, minify: true,
  target: 'es2020', charset: 'utf8',
  plugins: [{
    name: 'embedded-art',
    setup(builder) {
      builder.onResolve({ filter: /^virtual:music$/ }, () => ({ path: 'music', namespace: 'music' }))
      builder.onLoad({ filter: /.*/, namespace: 'music' }, async () => ({
        loader: 'json', contents: JSON.stringify(await soundtrack())
      }))
      builder.onResolve({ filter: /^virtual:art$/ }, () => ({ path: 'art', namespace: 'embedded' }))
      builder.onLoad({ filter: /.*/, namespace: 'embedded' }, async () => ({
        loader: 'json', contents: JSON.stringify(await artwork())
      }))
    }
  }]
})
const css = await read('style.css') + '\n' + await read('battle.css') + '\n' + await read('camp.css') + '\n' + await read('tides.css') + '\n' + await read('nightbook.css')
const html = (await read('game.html'))
  .replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (typeof page[key] !== 'string') throw new Error('Missing page.' + key)
    return escapeHTML(page[key])
  })
  .replace('/* STYLE */', () => css)
  .replace('/* SCRIPT */', () => js.outputFiles[0].text)
await writeFile('.index.tmp', html)
await rename('.index.tmp', 'index.html')
console.log('Meow Survivors · index.html  ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB')
