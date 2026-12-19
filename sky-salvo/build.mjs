import { page as labels, escapeHTML } from './src/copy.js'
import { themes } from './src/content.js'
import { build } from 'esbuild'
import { readFile, rename, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { soundtrack } from './soundtrack.mjs'

// Keep the development bundle separate even when both builds run together.
const dev = process.argv.includes('--dev')
const entry = dev ? 'dev' : 'index'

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
  for (const sky of themes) await pack(sky,sky,2048)
  await pack('dragon','dragon',1136)
  await pack('ruler8','dragon',306,[105,28,593,593])
  await pack('ruler6','omens',306,[0,0,613,608])
  await pack('ruler7','omens',306,[622,0,632,608])
  await pack('lamp','omens',196,[96,614,438,640])
  await pack('eye','omens',218,[612,725,642,410])
  await pack('meteorite','spells',326,[0,0,608,580])
  await pack('blackSun','spells',460,[608,0,646,580])
  await pack('aegis','spells',322,[0,590,611,612])
  await pack('fracture','spells',446,[611,580,643,625])
  for(const [id,sheet] of ['witch','diver','thundercat'].entries())await pack('surge'+id,sheet,876)
  await pack('voyage','voyage',1456)
  await pack('galleon','galleon',984)
  await pack('jackpot','jackpot',964)
  const crestX=[0,362,722,1078,1448],crestY=[0,366,717,1086]
  for(let i=0;i<24;i++){
    const x=i%4,y=Math.floor(i%12/4)
    await pack('crest'+(i+1),i<12?'insignia':'insignia2',168,
      [crestX[x],crestY[y],crestX[x+1]-crestX[x],crestY[y+1]-crestY[y]])
  }
  for(let i=0;i<4;i++){
    await pack(i===3?'coin':'mate'+i,'mates',i===3?100:296,[i%2*627,i<2?0:627,627,627])
    await pack('bell'+i,'fortune',i===3?320:258,[i%2*768,i<2?0:497,768,i<2?497:527])
  }
  for (let i=0;i<6;i++) {
    await pack('sky'+i,i<3?'skylines':'farskies',508,[i%3*512+2,0,508,1024])
  }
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
  // The new regions share a sheet. Gaps between rows aren't evenly spaced.
  for (const [i,[y,h]] of [[0,325],[336,323],[664,337]].entries()) {
    await pack('coast'+(i+3),'frontiers',650,[218,y,650,h])
    await pack('crag'+(i+3)+'a','frontiers',184,[892,y,184,h])
    await pack('crag'+(i+3)+'b','frontiers',182,[1106,y,182,h])
  }
  // Cut each pillar to its own waterline so the collision grid has a
  // solid foot. An empty row under a sprite would collapse on first hit.
  for(const [i,[top,left,right,bottom]] of [[102,8,7,327],[438,342,343,666],[776,681,689,1009]].entries()){
    await pack('coast'+(i+6),'abyss',936,[5,top,975,bottom-top])
    await pack('crag'+(i+6)+'a','abyss',236,[1000,left,236,bottom-left])
    await pack('crag'+(i+6)+'b','abyss',246,[1283,right,246,bottom-right])
  }
  for (const [sheet,w] of [['tidewhale',672],['firebird',492]]) {
    for (let n=0;n<4;n++) {
      const left=n%2 ? 757 : 0
      await pack(sheet+n,sheet,w,[left,n<2 ? 0 : 501,left ? 779 : 757,n<2 ? 501 : 523])
    }
  }
  const splits=[0,507,1018,1536]
  const edges=[0,517,1023,1536]
  for(let i=0;i<4;i++){
    await pack('surf'+i,'breaker',560,[i%2*768,i<2?0:512,768,512])
  }
  for (let n=0;n<6;n++) {
    const x=n%3
    await pack('ruler'+n,'rulers',260,[512*x,n<3?0:498,512,n<3?498:526])
    await pack('evo'+n,'evolved',228,[512*x,n<3?0:512,512,512])
    await pack('burst'+n,'bursts',298,[512*x,n<3?0:493,512,n<3?493:531])
    await pack('crest'+(25+n),'regalia',384,[edges[x],n<3?0:445,edges[x+1]-edges[x],n<3?445:521])
    await pack('icon'+(9+n),'marvels',236,[splits[x],n<3 ? 0 : 510,splits[x+1]-splits[x],n<3 ? 510 : 514])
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
  define: { 'import.meta.DEV': String(dev) },
  plugins: [{
    name: 'embedded-art',
    setup(builder) {
      builder.onResolve({ filter: /^virtual:audio$/ }, () => ({ path:'audio', namespace:'sounds' }))
      builder.onLoad({ filter: /.*/, namespace:'sounds' }, async () => ({
        loader:'json', contents:JSON.stringify(await soundtrack())
      }))
      builder.onResolve({ filter: /^virtual:art$/ }, () => ({ path: 'atlas', namespace: 'sprites' }))
      builder.onLoad({ filter: /.*/, namespace: 'sprites' }, async () => ({
        loader: 'json', contents: JSON.stringify(await artwork())
      }))
    }
  }]
})
const styles=['style','harbor','treasure','tides','draft']
if(dev)styles.push('dev')
const css = (await Promise.all(styles.map(name=>read(name+'.css')))).join('\n')
const html = (await read('game.html'))
  .replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (typeof labels[key] !== 'string') throw new Error('Missing page.' + key)
    return escapeHTML(labels[key])
  })
  .replace('/* STYLE */', () => css)
  .replace('/* SCRIPT */', () => result.outputFiles[0].text)
await writeFile('.' + entry + '.tmp', html)
await rename('.' + entry + '.tmp', entry + '.html')
console.log('Sky Salvo · 独立入口 ' + entry + '.html  ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB')
