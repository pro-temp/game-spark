import { build } from 'esbuild'
import { readFile, rename, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

// Each sheet has generous empty gutters. Split only on these, keeping original alpha.
async function artwork() {
  const art = {}
  async function pack(id, sheet, width, region) {
    const image = sharp('assets/' + sheet + '.webp')
    if (region) {
      const [left, top, width, height] = region
      image.extract({ left, top, width, height })
    }
    const data = await image.resize({ width, withoutEnlargement: true })
      .webp({ quality: region ? 91 : 88, alphaQuality: 96 }).toBuffer()
    art[id] = 'data:image/webp;base64,' + data.toString('base64')
  }
  for (const sky of ['azure', 'honey', 'aurora']) await pack(sky, sky, 2048)
  for (let i = 0; i < 3; i++) await pack('sky' + i, 'skylines', 508, [i * 512 + 2, 0, 508, 1024])
  for (let i = 0; i < 2; i++) {
    await pack('captain' + i, 'skippers', 400, [i * 887, 0, 887, 887])
    await pack('happy' + i, 'moods', 380, [i * 627 + 19, 21, 598, 586])
    await pack('dizzy' + i, 'moods', 380, [i * 627 + 19, 648, 598, 586])
    const sheets=['keeps','ramparts','royals','spires','imperials','suns']
    for (const [rank, sheet] of sheets.entries()) {
      const w=sheet==='spires' || sheet==='suns' ? 866 : 838
      await pack('fort'+rank+'-'+i, sheet, 752, [i ? 1769-w : 5, 0, w, 879])
    }
  }
  for (const [i, sheet] of ['cliffs', 'autumn', 'tundra'].entries()) {
    await pack('coast' + i, sheet, 1000, [0, 20, 1102, 857])
    await pack('crag' + i + 'a', sheet, 258, [1148, 0, 260, 876])
    await pack('crag' + i + 'b', sheet, 290, [1471, 0, 300, 876])
  }
  const rows = [0, 405, 822, 1254]
  const columns = [0, 421, 825, 1254]
  for (let n = 0; n < 9; n++) {
    const x = n % 3
    const y = Math.floor(n / 3)
    await pack('icon' + n, 'relics', 236, [columns[x], rows[y], columns[x+1]-columns[x], rows[y+1]-rows[y]])
  }
  return art
}

const read = path => readFile('src/' + path, 'utf8')
const result = await build({
  entryPoints: ['src/main.js'], bundle: true, write: false, target: 'es2020', minify: true,
  plugins: [{
    name: 'embedded-art',
    setup(builder) {
      builder.onResolve({ filter: /^virtual:art$/ }, () => ({ path: 'atlas', namespace: 'sprites' }))
      builder.onLoad({ filter: /.*/, namespace: 'sprites' }, async () => ({
        loader: 'json', contents: JSON.stringify(await artwork())
      }))
    }
  }]
})
const css = await read('style.css')
const html = (await read('game.html'))
  .replace('/* STYLE */', () => css)
  .replace('/* SCRIPT */', () => result.outputFiles[0].text)
await writeFile('.index.tmp', html)
await rename('.index.tmp', 'index.html')
console.log('Sky Salvo · 独立入口 index.html  ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB')
