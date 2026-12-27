import { STEP } from './data.js'
import { $, loadArt, initHints } from './widgets.js'
import { initHome } from './menus.js'
import { musicStages } from './routes.js'
import { Input } from './input.js'
import { checkpoint, createGame } from './app/state.js'
import { home, loadingFailed, show } from './app/screens.js'
import { finish, start, takeover } from './app/session.js'
import { visit } from './app/adventure.js'
import { bindControls } from './app/controls.js'

const game = createGame()
const { audio } = game
game.input = new Input(() => ['play', 'bazaar'].includes(game.screen), () => takeover(game))
bindControls(game)
let hudTick = 0

function pauseOnBlur() {
  game.input.reset()
  if (game.screen === 'play' && !game.pilot) show(game, 'pause')
  else checkpoint(game)
  game.stamp = performance.now()
}
window.addEventListener('blur', pauseOnBlur)
window.addEventListener('pagehide', () => checkpoint(game))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseOnBlur()
  audio.apply()
})
window.addEventListener('resize', () => {
  if (game.screen === 'atlas') show(game, 'atlas', false)
  if (game.view) {
    game.view.resize()
    game.view.draw(game.run)
  }
})

function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(.2, Math.max(0, (now - game.stamp) / 1000))
  game.stamp = now
  const { save, input, run: g, view, hud, pilot } = game
  if (game.screen === 'play') {
    audio.phase = g.boss || g.map.bossMusic && save.settings.musicStage < 0 ? 'boss' : 'battle'
    audio.stage = g.map.track ? musicStages.indexOf(g.stage) : g.region % 4
  }
  audio.update(game.screen === 'settings')
  if (game.screen === 'bazaar' && !document.hidden) return visit(game, dt)
  if (game.screen !== 'play' || document.hidden) return
  game.accumulator += dt * g.pace
  while (game.accumulator >= STEP && !g.outcome && !g.menu) {
    g.step(pilot ? pilot.move(g) : input.read())
    game.accumulator -= STEP
    view.effects.advance(STEP)
    view.effects.emit(g, save.settings)
    hud.notify(g)
    for (const e of g.events) {
      if (e.kind !== 'lost') audio.play(e.kind, e.weapon, e.crit, (e.x - g.p.x) / view.w)
    }
    g.events.length = 0
    if (g.tick % 1800 === 0) checkpoint(game)
    if (pilot && g.menu) g.choose(pilot.pick(g))
  }
  if (now - hudTick >= 50 || g.outcome || g.menu) {
    hud.update(g)
    hudTick = now
  }
  view.draw(g)
  if (g.outcome) return pilot ? start(game, true) : finish(game)
  if (g.menu) show(game, 'reward', false)
}

loadArt().then(() => {
  initHints()
  initHome()
  $('loading').hidden = true
  if (location.hash === '#demo') start(game, true)
  else home(game)
  requestAnimationFrame(frame)
}).catch(loadingFailed)
