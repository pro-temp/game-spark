import { page, escapeHTML } from './src/copy.js'
import { build } from 'esbuild'
import { buildGame } from '../tools/build-game.mjs'
import { soundtrack } from './soundtrack.mjs'
import { artwork } from './atlas.mjs'

const dev = process.argv.includes('--dev')
const styles = ['style', 'harbor', 'treasure', 'tides', 'draft']
if (dev) styles.push('dev')
await buildGame({
  build, page, escapeHTML, styles, dev,
  modules: { art: artwork, audio: soundtrack }
})
