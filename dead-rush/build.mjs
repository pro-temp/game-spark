import { page, escapeHTML } from './src/copy.js'
import sharp from 'sharp'
import { build } from 'esbuild'
import { buildGame } from '../tools/build-game.mjs'

function texture(file) {
  const highTier = /(?:volt|phoenix|eclipse|tide|chrono|fox|champions)\.webp$/.test(file)
  const options = highTier ? { quality: 85, alphaQuality: 93 } : { quality: 92, alphaQuality: 100 }
  return sharp(file).webp(options).toBuffer()
}

await buildGame({
  build, page, escapeHTML, three: true, texture, styles: ['style', 'campaign'],
  posters: {
    COVER_IMAGE: 'poster', GUARD_IMAGE: 'poster-guard', FROST_IMAGE: 'poster-frost',
    VOLT_IMAGE: 'poster-volt', PHOENIX_IMAGE: 'poster-phoenix', ECLIPSE_IMAGE: 'poster-eclipse',
    TIDE_IMAGE: 'poster-tide', CHRONO_IMAGE: 'poster-chrono', FOX_IMAGE: 'poster-fox',
    CHAMPION_IMAGE: 'champions', HERO_IMAGE: 'heroes', LOGO_IMAGE: 'logo'
  }
})
