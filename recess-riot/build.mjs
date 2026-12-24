import { readFile, rename, writeFile } from 'node:fs/promises'
import { build } from 'esbuild'
import { page, escapeHTML } from './src/copy.js'

const read = file => readFile('src/' + file, 'utf8')
const result = await build({
  entryPoints: ['src/main.js'], bundle: true, minify: true,
  target: 'es2020', write: false, legalComments: 'inline',
  loader: { '.flac': 'binary' },
})
const css = await read('style.css')
const html = (await read('game.html'))
  .replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (typeof page[key] !== 'string') throw new Error('Missing page.' + key)
    return escapeHTML(page[key])
  })
  .replace('/* STYLE */', () => css)
  .replace('/* SCRIPT */', () => result.outputFiles[0].text)
await writeFile('.index.tmp', html)
await rename('.index.tmp', 'index.html')
console.log(page.title, '· index.html', (Buffer.byteLength(html) / 1024).toFixed(1), 'KiB')
