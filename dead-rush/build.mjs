import { page as labels, escapeHTML } from './src/copy.js'
import sharp from 'sharp'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { build } from 'esbuild'

// Embed compressed texture bytes so the very same file works offline and on LAN.
const image = async file => {
  const highTier=/(?:volt|phoenix|eclipse|tide|chrono|fox|champions)\.webp$/.test(file)
  const bytes=await sharp(file).webp(highTier?{quality:85,alphaQuality:93}:{quality:92,alphaQuality:100}).toBuffer()
  return 'data:image/webp;base64,' + bytes.toString('base64')
}
const bundle = await build({
  entryPoints: ['src/main.js'],
  loader:{'.flac':'dataurl'},
  plugins: [{
    name: 'textures',
    setup(builder) {
      builder.onLoad({ filter: /\.webp$/ }, async ({path}) => ({
        loader: 'text', contents: await image(path)
      }))
    }
  }],
  bundle: true, write: false, minify: true, target: 'es2020', legalComments: 'inline',
})
const read = path => readFile(path, 'utf8')
const css = await read('src/style.css')+'\n'+await read('src/campaign.css')
const page = (await read('src/game.html'))
  .replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (typeof labels[key] !== 'string') throw new Error('Missing page.' + key)
    return escapeHTML(labels[key])
  })
  .replace('/* STYLE */', () => css)
  .replace('COVER_IMAGE', await image('assets/poster.webp'))
  .replace('GUARD_IMAGE', await image('assets/poster-guard.webp'))
  .replace('FROST_IMAGE', await image('assets/poster-frost.webp'))
  .replace('VOLT_IMAGE', await image('assets/poster-volt.webp'))
  .replace('PHOENIX_IMAGE', await image('assets/poster-phoenix.webp'))
  .replace('ECLIPSE_IMAGE', await image('assets/poster-eclipse.webp'))
  .replace('TIDE_IMAGE', await image('assets/poster-tide.webp'))
  .replace('CHRONO_IMAGE', await image('assets/poster-chrono.webp'))
  .replace('FOX_IMAGE', await image('assets/poster-fox.webp'))
  .replace('CHAMPION_IMAGE', await image('assets/champions.webp'))
  .replace('HERO_IMAGE', await image('assets/heroes.webp'))
  .replace('LOGO_IMAGE', await image('assets/logo.webp'))
  .replace('/* SCRIPT */', () => bundle.outputFiles[0].text)
const license = await read('node_modules/three/LICENSE')
await writeFile('.index.tmp', page + '\n<!--\n' + license + '-->\n')
await rename('.index.tmp','index.html')
console.log('Built standalone index.html (' + (page.length / 1048576).toFixed(1) + ' MiB)')
