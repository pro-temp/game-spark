import { page as labels, escapeHTML } from './src/copy.js'
import { readFile, writeFile, rename } from 'node:fs/promises'
import { build } from 'esbuild'
import sharp from 'sharp'

const read = path => readFile(path, 'utf8')
const result = await build({
  entryPoints: ['src/main.js'],
  bundle: true, minify: true, write: false, target: 'es2020',
  legalComments: 'inline',
  loader: { '.flac': 'dataurl' },
  plugins: [{
    name: 'textures',
    setup(builder) {
      builder.onLoad({ filter: /\.webp$/ }, async ({ path }) => {
        const bytes = await sharp(path).webp({ quality: 90, alphaQuality: 98 }).toBuffer()
        return { loader: 'text', contents: 'data:image/webp;base64,' + bytes.toString('base64') }
      })
    }
  }]
})
const css = await read('src/style.css')
const page = (await read('src/game.html'))
  .replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (typeof labels[key] !== 'string') throw new Error('Missing page.' + key)
    return escapeHTML(labels[key])
  })
  .replace('/* STYLE */', () => css)
  .replace('/* SCRIPT */', () => result.outputFiles[0].text)
const license = await read('node_modules/three/LICENSE')
const html = page + '\n<!--\n' + license + '-->\n'
await writeFile('.index.tmp', html)
await rename('.index.tmp', 'index.html')
console.log('锈湾防线 · index.html  ' + (Buffer.byteLength(html) / 1048576).toFixed(2) + ' MiB')
