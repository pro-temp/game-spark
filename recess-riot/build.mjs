import { build } from 'esbuild'
import { page, escapeHTML } from './src/copy.js'
import { buildGame } from '../tools/build-game.mjs'

await buildGame({ build, page, escapeHTML })
