import { ui, trek, trail, expedition as trip, nightbook as book } from '../copy.js'
import { $ } from '../widgets.js'
import { openMap } from '../progress.js'
import { recipient, crewTactic } from '../party.js'
import { trade, tradePrice, canTrade } from '../exploration.js'
import * as panels from '../panels.js'
import { checkpoint } from './state.js'
import { show, refresh, home, dialog, notice } from './screens.js'
import { choose, finish, start, beginStory, takeover, official } from './session.js'

export const battleActions = {
  takeover,
  pace(game) {
    const { run: g } = game
    if (!g.relics.includes('windup')) {
      const mouse = g.sites.find(s => s.id === 'windup')
      if (mouse) g.pin = mouse
      return notice(ui.windupHint)
    }
    g.pace = g.pace === 2 ? 1 : g.pace + .5
    game.hud.update(g)
    if (game.screen === 'pause') show(game, 'pause', false)
  },
  pause: game => show(game, 'pause'),
  battleTactic(game, { id }) {
    const { save, run: g } = game
    if (!game.demo && crewTactic(g, save, id)) refresh(game)
  },
  shuffle(game) {
    const { run: g } = game
    g.shuffle = !g.shuffle
    return show(game, 'pause', false)
  },
  manual: game => show(game, 'manual'),
  quit: game => show(game, 'quit'),
  suspend(game) {
    const { save, run: g } = game
    checkpoint(game)
    if (save.temporary) return notice(ui.noSave)
    home(game)
    return notice(g.story ? trek.storyReturn : trip.saved)
  },
  resume: game => show(game, 'play', false),
  atlas(game) {
    const { run: g } = game
    if (!g.relics.includes('chart') && !g.story) {
      const chart = g.sites.find(site => site.id === 'chart')
      if (chart) g.pin = chart
      return notice(trail.chartGate)
    }
    if (!g.dawn) show(game, 'atlas')
  },
  pin(game, { index }) {
    const { run: g } = game
    g.pin = panels.locations(g)[index]
    return show(game, 'play', false)
  },
  cash(game) {
    const { run: g } = game
    recipient(g).autoCash = 'fish'
    return choose(game, g.menu.cards.findIndex(item => item.kind === 'fish'))
  },
  stopCash(game) {
    const { run: g } = game
    for (const cat of [g, ...g.members]) cat.autoCash = ''
    return show(game, 'pause', false)
  },
  stopAuto(game) {
    const { run: g } = game
    for (const cat of [g, ...g.members]) cat.autoLimit = false
    return show(game, 'pause')
  },
  auto(game) {
    const { run: g } = game
    recipient(g).autoLimit = true
    return choose(game, g.menu.cards.findIndex(item => item.kind === 'limit'))
  },
  banMode(game) {
    const { run: g } = game
    const active = $('overlay').querySelector('[data-act="banMode"]').getAttribute('aria-pressed') === 'true'
    return dialog(panels.decision(g, !active), 'choice')
  },
  roll: (game, { index }) => choose(game, index, 'roll'),
  skip: (game, { index }) => choose(game, index, 'skip'),
  ban: (game, { index }) => choose(game, index, 'ban'),
  choose: (game, { index }) => choose(game, index),
  decline: game => choose(game, 0, 'decline'),
  randomSign(game) {
    const { run: g } = game
    return choose(game, Math.floor(g.rng() * g.menu.cards.length))
  },
  accept: game => choose(game, 0),
  trade(game, { id }) {
    const { audio, run: g } = game
    if (!canTrade(g, id)) {
      show(game, 'reward', false)
      return notice(trip.sold)
    }
    if (g.fish < tradePrice(g, id) + Number(g.pledged)) return notice(g.pledged ? book.lastCoin : ui.poor)
    if (!trade(g, id)) return notice(trip.sold)
    show(game, 'reward', false)
    audio.play('coin')
    return notice(id === 'pearl' ? trail.pearl[g.lastPearl] : trip.bought)
  },
  leave(game) {
    const { run: g } = game
    g.outcome = 'leave'
    return finish(game)
  },
  retry(game) {
    const { save, run: g } = game
    if (game.demo || !g.story && !openMap(save, g.stage)) return official(game)
    return g.story ? beginStory(game, g.story) : start(game)
  }
}
