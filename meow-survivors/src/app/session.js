import { trail, ui, expedition as trip } from '../copy.js'
import { modeFor } from '../data.js'
import { $, loadParty, loadStage } from '../widgets.js'
import { freshSave, persist, unlocked, openMode, openMap, settle } from '../progress.js'
import { stageIndex } from '../routes.js'
import { Run } from '../run.js'
import { restore } from '../checkpoint.js'
import { View } from '../view.js'
import { Hud } from '../hud.js'
import { Pilot } from '../demo.js'
import { chapterOpen, canLead, pack } from '../voyage.js'
import { rewardTypes } from '../forge.js'
import { show, home, notice, loadingFailed } from './screens.js'

export function back(game) {
  if (game.screen === 'result') return home(game)
  if (game.screen === 'reward') {
    if (!rewardTypes.includes(game.run.menu.type)) choose(game, 0)
    return
  }
  if (game.screen === 'play') return show(game, 'pause')
  if (game.history.length) show(game, game.history.pop(), false)
}

export function resumeRun(game, story = false) {
  const { save } = game
  const owner = story ? save.story : save
  let g
  try {
    g = restore(JSON.parse(owner.active))
    if (story ? !chapterOpen(save.story, g.story, save) || !canLead(save.story, g.story, g.hero) :
      g.story || !unlocked(save, g.hero)) throw new Error('Unknown party leader')
  } catch (error) {
    console.warn(error)
    owner.active = null
    persist(save)
    show(game, story ? 'adventure' : 'home', false)
    notice(trip.restoreFailed)
    return
  }
  game.config = { hero: g.hero, stage: g.stage, flags: g.flags.slice() }
  return enter(game, g, false, true)
}

export function start(game, demo = false) {
  const { save } = game
  const profile = demo ? freshSave() : save
  if (!demo) {
    const { hero, stage, flags } = game.config
    if (save.active || !unlocked(save, hero) || !openMap(save, stage) || flags.some(id => !openMode(save, id, stage))) return
    Object.assign(save, { hero, stage, flags: flags.slice(), mode: modeFor(flags) })
    persist(save)
  }
  return enter(game, new Run(profile, demo ? 789 : undefined), demo, false)
}

export function beginStory(game, id) {
  const { save } = game
  if (save.story.active || !chapterOpen(save.story, id, save)) return
  return enter(game, new Run(pack(save.story, id, freshSave(), save)), false, false)
}

async function enter(game, g, demo, resuming) {
  const { save, audio } = game
  game.screen = 'loading'
  game.view = null
  // The previous map and squad selectors must leave the tab order while
  // the selected map is loading. The play screen replaces them on success.
  $('overlay').hidden = true
  $('loading').hidden = false
  try {
    await Promise.all([loadParty(g), loadStage(g)])
  } catch (error) {
    return loadingFailed(error)
  }
  $('loading').hidden = true
  game.demo = demo
  game.pilot = demo ? new Pilot() : null
  game.report = null
  game.run = g
  game.hud = new Hud(g, demo, save.settings)
  game.view = new View($('arena'), save.settings)
  if (demo) {
    // Open on a live fight rather than an inert title screen. No saved
    // currency, unlocks or abilities are used to prepare this run.
    for (let i = 0; i < 44 * 60 && !g.outcome; i++) {
      if (g.menu) g.choose(game.pilot.pick(g))
      g.step(game.pilot.move(g))
      g.events.length = 0
    }
    if (g.menu) g.choose(game.pilot.pick(g))
  }
  show(game, 'play', false)
  game.stamp = performance.now()
  if (resuming || g.menu) return show(game, g.menu ? 'reward' : 'pause')
  if (!demo && save.settings.voice) audio.announce('start')
  else audio.play('cat')
}

export function official(game) {
  const { save } = game
  home(game)
  if (save.active) return resumeRun(game)
  game.query = ''
  game.lists.roster.source = 'all'
  game.config = { hero: save.hero, stage: save.stage, flags: save.flags.slice() }
  show(game, 'roster')
}

export function takeover(game) {
  if (!game.pilot) return
  game.pilot = null
  $('demo').hidden = true
  notice(ui.demoHint)
}

export function choose(game, index, action = 'take') {
  const { audio } = game
  audio.play(action === 'roll' ? 'roll' : 'choose')
  game.run.choose(index, action)
  if (game.run.outcome) return finish(game)
  game.hud.update(game.run)
  show(game, game.run.menu ? 'reward' : 'play', false)
}

export function finish(game) {
  const { save, audio } = game
  const g = game.run
  if (!game.demo) game.report = settle(g, save)
  if (g.crossing && !game.demo && !g.story) {
    game.config = { hero: g.hero, stage: stageIndex.alley, flags: [] }
    notice(trail.cross)
    return start(game)
  }
  audio.phase = 'home'
  audio.play(g.outcome === 'won' || g.outcome === 'survived' ? 'won' : 'lost')
  show(game, 'result', false)
  if (save.temporary) notice(ui.noSave)
}
