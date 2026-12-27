import { $ } from '../widgets.js'
import { persist, unlocked } from '../progress.js'
import { rewardTypes } from '../forge.js'
import { firstGearList } from '../camp.js'
import * as menus from '../menus.js'
import { show } from './screens.js'
import { selectCat, searchCats } from './roster.js'
import { press } from './actions.js'

function keySelect(list, current, delta) {
  return list[(list.indexOf(current) + delta % list.length + list.length) % list.length]
}

function change(game, e) {
  const { save, audio } = game
  const key = e.target.dataset.list
  if (key) {
    const value = e.target.value
    const { screen, config, lists } = game
    if (screen === 'maps') {
      if (key === 'mapPage') press(game, 'stage', '', Number(value))
      else {
        const page = menus.stagePages(save).find(p => p.source === value)
        if (!page) return
        press(game, 'stage', '', page.indices[0])
      }
    } else {
      const list = lists[screen]
      list[key] = value
      if (screen === 'roster') return selectCat(game, game.query, config.hero)
      list.page = 0
      if (screen === 'camp' && key === 'source') lists.camp = firstGearList(value)
      if (screen === 'journal') game.albumTop = 0
      show(game, screen, false)
    }
    $('overlay').querySelector(`select[data-list="${key}"]`).focus({ preventScroll: true })
    return
  }
  if (e.target.id === 'musicStage') {
    save.settings.musicStage = Number(e.target.value)
    audio.play('toggle')
    persist(save)
  }
  if (e.target.id === 'mentor' && unlocked(save, e.target.value)) {
    game.mentor = e.target.value
    show(game, 'camp', false)
  }
}

function shortcut(game, e) {
  if (game.screen === 'loading' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return
  const { save, audio } = game
  audio.unlock()
  const { screen, config, run: g } = game
  const code = e.code
  if (code === 'Tab' && screen === 'play') {
    e.preventDefault()
    return press(game, 'pace')
  }
  if (e.target.id === 'phrase' && code === 'Enter') {
    e.preventDefault()
    return press(game, 'password')
  }
  if (e.target.tagName === 'SELECT' && code !== 'Escape') return
  if (e.target.id === 'album-search' && game.albumQuery && code === 'Escape') return
  if (screen === 'roster') {
    if (e.target.id === 'cat-search') {
      if (code === 'Escape' && game.query) { e.preventDefault(); return press(game, 'clearSearch') }
      if (code !== 'Enter' && code !== 'Escape') return
    }
    if (code === 'PageUp' || code === 'PageDown') {
      e.preventDefault()
      return press(game, 'catPage', '', code === 'PageUp' ? -1 : 1)
    }
  }
  if (code === 'PageUp' || code === 'PageDown') {
    if (e.target.tagName === 'INPUT') return
    const step = code === 'PageUp' ? -1 : 1
    if (screen === 'maps') {
      e.preventDefault()
      return press(game, 'mapPage', '', step)
    }
    const button = $('overlay').querySelector(`[data-act="listPage"][data-step="${step}"]`)
    if (button) { e.preventDefault(); return button.click() }
  }
  if (code === 'Escape' || code === 'KeyP' && ['play', 'pause'].includes(screen)) {
    e.preventDefault()
    return press(game, 'back')
  }
  if (code === 'KeyM') {
    if (screen === 'atlas') return press(game, 'back')
    if (screen === 'play' || screen === 'pause') return press(game, 'atlas')
  }
  if (screen === 'reward') {
    const i = Number(e.key) - 1
    if (i >= 0 && i < g.menu.cards.length && rewardTypes.includes(g.menu.type)) {
      return $('overlay').querySelector(`.cards button[data-index="${i}"]`).click()
    }
  }
  if (code.startsWith('Arrow') && (screen === 'roster' || screen === 'maps')) {
    const cols = screen === 'roster' ? Number(getComputedStyle($('cat-selection')).getPropertyValue('--cat-columns')) : 1
    const change = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[code]
    if (change) {
      e.preventDefault()
      if (screen === 'roster') {
        const list = menus.matchingCats(save, game.query, false, game.lists.roster.source)
        if (list.length) press(game, 'hero', keySelect(list, config.hero, change))
      }
      else press(game, 'stage', '', keySelect(menus.stageOrder(save), config.stage, change))
    }
  }
  if (code === 'Enter' && !e.target.closest('button,a')) {
    const primary = screen === 'roster' ? (unlocked(save, config.hero) ? 'maps' : 'offer') :
      { home: 'start', offer: 'recruit', maps: 'begin', pause: 'resume', reward: 'accept' }[screen]
    if (primary) {
      const target = $(screen === 'home' ? 'home' : 'overlay').querySelector(`[data-act="${primary}"]`)
      if (target) target.click()
    }
  }
}

export function bindControls(game) {
  document.addEventListener('input', e => searchCats(game, e))
  document.addEventListener('compositionend', e => searchCats(game, e))
  document.addEventListener('change', e => change(game, e))
  document.addEventListener('click', e => {
    const button = e.target.closest('button[data-act]')
    if (!button || button.disabled || !button.isConnected) return
    const { act, id, index } = button.dataset
    press(game, act, id, Number(index))
  })
  document.addEventListener('pointerdown', () => {
    if (game.screen !== 'loading') game.audio.unlock()
  }, { passive: true })
  window.addEventListener('keydown', e => shortcut(game, e))
}
