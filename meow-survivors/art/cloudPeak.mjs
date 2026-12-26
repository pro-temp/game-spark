import { peakTypes, peakProps, peakTiles, peakItems, peakCrowds, peakSeals, mountainDetails } from '../src/expansions/cloudPeak/catalog.js'
import { evolvedIcon } from '../src/data.js'
import { isBoss } from '../src/horde.js'
import { foes } from '../src/copy.js'
import { contacts } from '../src/cues.js'

export async function packArt(cloudPeak, { sheet, cutSheet, pack }) {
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
  for (const id of cloudPeak.gear) if (!cloudPeak.moves[id] || !contacts[id]) throw new Error('Missing weapon behavior: ' + id)
}
