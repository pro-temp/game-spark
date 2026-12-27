import { page, trail, trek, ui } from '../copy.js'
import { $, fill, heading, hideHint } from '../widgets.js'
import { invested, persist } from '../progress.js'
import { recipient } from '../party.js'
import * as lodge from '../camp.js'
import * as menus from '../menus.js'
import * as panels from '../panels.js'
import { checkpoint } from './state.js'

let bannerTimer

export function notice(text) {
  clearTimeout(bannerTimer)
  $('message').textContent = text
  bannerTimer = setTimeout(() => { $('message').textContent = '' }, 2400)
}

export function dialog(body, cls = '') {
  hideHint()
  $('overlay').innerHTML = `<section class="panel ${cls}" role="dialog" aria-modal="true">${body}</section>`
  const panel = $('overlay').firstElementChild
  const h = panel.querySelector('h2,h3')
  if (h) panel.setAttribute('aria-label', h.textContent)
  fill(panel)
}

export function show(game, screen, remember = true) {
  hideHint()
  const { save, input } = game
  if (game.screen === 'home' && screen !== 'home') $('message').textContent = ''
  if (remember && game.screen !== screen) game.history.push(game.screen)
  const active = screen === 'play'
  game.screen = screen
  const { run: g, config } = game
  if (screen === 'pause' || screen === 'reward') checkpoint(game)
  input.reset()
  game.accumulator = 0
  $('front').hidden = Boolean(g)
  $('world').hidden = !g
  $('home').hidden = screen !== 'home'
  $('overlay').hidden = active || screen === 'home'
  $('world').inert = !active
  if (active) {
    $('overlay').replaceChildren()
    if (game.view.light !== save.settings.light) game.view.resize()
    game.hud.update(g)
    game.view.draw(g)
    game.history.length = 0
    return
  }
  switch (screen) {
    case 'home':
      game.history.length = 0
      $('overlay').replaceChildren()
      menus.home(save)
      break
    case 'slots': dialog(menus.saveSlots(save), 'compact slot-panel'); break
    case 'crew': dialog(lodge.crew(save, config, game.lists.crew), 'book workshop'); break
    case 'roster': dialog(menus.roster(save, config.hero, game.query, game.lists.roster.source), 'roster'); break
    case 'offer': dialog(menus.purchase(save, config.hero), 'compact'); break
    case 'manual': dialog(heading(trail.guide) + `<div class="sheet">${menus.manual(save, recipient(g))}</div>`, 'book'); break
    case 'maps':
      dialog(menus.mapPicker(save, config), 'map-picker')
      $('overlay').querySelector('.map-card.selected').scrollIntoView({ block: 'nearest' })
      break
    case 'camp': dialog(lodge.workshop(save, game.campTab, game.mentor, game.lists.camp), 'book workshop'); break
    case 'packs': dialog(lodge.packBook(save, game.detail), 'book workshop'); break
    case 'prepare': dialog(lodge.settings(save, config), 'book workshop'); break
    case 'ascend': dialog(menus.confirmAction(trek.confirm, 'restartRoute'), 'compact'); break
    case 'bazaar':
      game.walker = { x: 50, y: 94, tx: 50, ty: 94, shop: '' }
      dialog(lodge.bazaar(save.story, game.street), 'book fair')
      break
    case 'adventure': dialog(lodge.adventure(save), 'book workshop'); break
    case 'shop':
      dialog(menus.shop(save, game.talent), 'shop')
      $('overlay').querySelector('.sheet').scrollTop = game.shopTop
      break
    case 'refund': dialog(menus.confirmAction(ui.refundBody({ n: invested(save) }), 'reset'), 'compact'); break
    case 'journal':
      dialog(menus.journal(save, game.tab, game.albumQuery, game.lists.journal), 'book journal')
      if (game.tab === 'cats') $('album').scrollTop = game.albumTop
      break
    case 'goals': dialog(menus.achievements(save), 'book'); break
    case 'settings': dialog(menus.settings(save), 'compact'); break
    case 'help': dialog(menus.help(), 'book'); break
    case 'pause': dialog(panels.pause(g, game.demo), 'pause-panel'); break
    case 'quit': dialog(menus.confirmAction(ui.leaveText, 'leave'), 'compact'); break
    case 'atlas':
      dialog(panels.atlas(g), 'atlas-panel')
      panels.spacePins($('overlay').querySelector('.chart'))
      break
    case 'reward':
      if (g.menu.type === 'shop') dialog(panels.market(g), 'compact')
      else dialog(panels.decision(g), 'choice')
      break
    case 'result':
      game.history.length = 0
      dialog(panels.result(g, game.report), 'result-panel')
      break
  }
}

export function home(game) {
  const { save, audio } = game
  game.run = game.pilot = game.view = game.hud = game.report = null
  game.demo = false
  if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search)
  audio.pendingVoice = null
  audio.phase = 'home'
  audio.stage = 0
  show(game, 'home', false)
  if (save.temporary) notice(ui.noSave)
}

export function refresh(game) {
  const { save } = game
  const sheet = $('overlay').querySelector('.sheet,.select-body')
  const scroll = sheet.scrollTop
  const expanded = [...sheet.querySelectorAll('details')].map(d => d.open)
  persist(save)
  show(game, game.screen, false)
  const next = $('overlay').querySelector('.sheet,.select-body')
  next.querySelectorAll('details').forEach((d, i) => { if (expanded[i]) d.open = true })
  next.scrollTop = scroll
}

export function loadingFailed(error) {
  console.error(error)
  $('loading').hidden = false
  $('loading').textContent = page.failed
}
