import { build } from 'esbuild'
import { buildGame } from '../tools/build-game.mjs'
import { page, escapeHTML } from './src/copy.js'
import { soundtrack } from './soundtrack.mjs'
import { artwork } from './art/atlas.mjs'
import './art/validate.mjs'

await buildGame({
  build, page, escapeHTML,
  styles: ['style', 'battle', 'camp', 'tides', 'nightbook'],
  modules: { art: artwork, music: soundtrack }
})
