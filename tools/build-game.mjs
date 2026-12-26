import { readFile } from 'node:fs/promises'
import { Media } from './media.mjs'
import { writeBuild } from './outputs.mjs'

const read = async path => (await readFile(path, 'utf8')).replaceAll('\r\n', '\n')

// The caller supplies its own esbuild and texture encoder. A game therefore
// needs only its own lockfile, even when built in a fresh checkout.
export async function buildGame({
  build, page, escapeHTML, styles = ['style'], texture, posters = {},
  modules = {}, dev = false, three = false
}) {
  const media = new Media()
  const image = async path => media.add('webp', await texture(path))
  const result = await build({
    entryPoints: ['src/main.js'], bundle: true, write: false, minify: true,
    charset: 'utf8', target: 'es2020', legalComments: 'inline',
    define: { 'import.meta.DEV': String(dev) },
    plugins: [{
      name: 'game-assets',
      setup(builder) {
        builder.onLoad({ filter: /\.flac$/ }, async ({ path }) => ({
          loader: 'text', contents: media.add('flac', await readFile(path))
        }))
        if (texture) builder.onLoad({ filter: /\.webp$/ }, async ({ path }) => ({
          loader: 'text', contents: await image(path)
        }))
        builder.onResolve({ filter: /^virtual:/ }, ({ path }) => ({
          path: path.slice('virtual:'.length), namespace: 'game'
        }))
        builder.onLoad({ filter: /.*/, namespace: 'game' }, async ({ path }) => ({
          loader: 'json', contents: JSON.stringify(await modules[path](media))
        }))
      }
    }]
  })
  const css = await Promise.all(styles.map(name => read('src/' + name + '.css')))
  function label(key) {
    if (typeof page[key] !== 'string') throw new Error('Missing page.' + key)
    return escapeHTML(page[key])
  }
  const fill = template => template.replace(/\{\{(\w+)\}\}/g, (_, key) => label(key))
  let html = fill(await read('src/game.html')).replace('/* STYLE */', () => css.join('\n'))
  for (const [slot, source] of Object.entries(posters)) {
    html = html.replace(slot, await image('assets/' + source + '.webp'))
  }
  if (three) html += '\n<!--\n' + await read('node_modules/three/LICENSE') + '-->\n'
  const launcher = fill(await read(new URL('../shared/launcher.html', import.meta.url)))
  await writeBuild(html, result.outputFiles[0].text, media, dev, launcher)
}
