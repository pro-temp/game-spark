import { page, escapeHTML } from './src/copy.js'
import { build } from 'esbuild'
import sharp from 'sharp'
import { buildGame } from '../tools/build-game.mjs'

await buildGame({
  build, page, escapeHTML, three: true,
  texture: path => sharp(path).webp({ quality: 90, alphaQuality: 98 }).toBuffer()
})
