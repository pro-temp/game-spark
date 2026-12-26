import { ui, nightbook as book } from '../copy.js'
import { $ } from '../widgets.js'
import { persist, collect } from '../progress.js'
import * as menus from '../menus.js'
import { selectSlot } from './state.js'
import { show, home, notice } from './screens.js'
import { back, official } from './session.js'
import { rosterActions } from './roster.js'
import { workshopActions } from './workshop.js'
import { adventureActions } from './adventure.js'
import { battleActions } from './battle.js'

const sounds = {
  back: 'back', switch: 'back', pause: 'back',
  catPage: 'flip', stage: 'flip', tab: 'flip', atlas: 'flip',
  start: 'enter', begin: 'enter', resume: 'enter'
}

function playButtonSound(game, act) {
  if (sounds[act]) game.audio.play(sounds[act])
  else if (act !== 'toggle' && game.screen !== 'reward') game.audio.play('click')
}

const actions = {
  ...rosterActions,
  ...workshopActions,
  ...adventureActions,
  ...battleActions,
  start: official,
  official,
  home,
  back,
  switch: back,
  slots: game => show(game, 'slots'),
  useSlot(game, { index }) {
    if (!selectSlot(game, index)) return notice(ui.noSave)
    home(game)
    return notice(book.switched({ n: index + 1 }))
  },
  goals: game => show(game, 'goals'),
  settings: game => show(game, 'settings'),
  help: game => show(game, 'help'),
  mute(game) {
    const { save, audio } = game
    const silent = save.settings.sounds || save.settings.music || save.settings.voice
    if (silent) save.settings.voice = false
    save.settings.music = save.settings.sounds = !silent
    audio.apply()
    persist(save)
    menus.home(save)
    notice(silent ? ui.nowMuted : ui.nowSound)
  },
  toggle(game, { id }) {
    const { save, audio } = game
    if (id === 'voice' && !save.relics.includes('shout')) return notice(menus.modeUnlock('shout'))
    save.settings[id] = !save.settings[id]
    audio.apply()
    if (id === 'voice' && save.settings.voice) audio.announce('start')
    else audio.play('toggle')
    persist(save)
    return show(game, 'settings')
  },
  collect(game) {
    const { save, audio } = game
    const n = collect(save)
    show(game, 'goals')
    audio.play('chest')
    return notice(ui.award({ n }))
  },
  listPage(game, { index }) {
    game.lists[game.screen].page = index
    if (game.screen === 'journal') game.albumTop = 0
    const step = document.activeElement.dataset.step
    show(game, game.screen, false)
    if (step) {
      const button = $('overlay').querySelector(`[data-act="listPage"][data-step="${step}"]`)
      if (button) button.focus({ preventScroll: true })
    }
  },
  mapPage(game, { index }) {
    const { save, config } = game
    return press(game, 'stage', '', menus.flipStage(save, config.stage, index))
  },
  nextStage(game) {
    const stage = game.report.nextMap
    official(game)
    return press(game, 'stage', '', stage)
  }
}

// The same path handles clicks, shortcuts and list changes. Nested page
// navigation also dispatches the stage action, including its flip sound.
export function press(game, act, id, index) {
  if (game.screen === 'loading') return
  playButtonSound(game, act)
  return actions[act](game, { id, index })
}
