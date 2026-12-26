import { trek } from '../copy.js'
import { $, fill } from '../widgets.js'
import { persist } from '../progress.js'
import { routeOpen, setEnvoy, setLoadout, buyKit, patronize, ascend, allocate, routes } from '../voyage.js'
import * as lodge from '../camp.js'
import { modeUnlock } from '../menus.js'
import { show, home, refresh, notice } from './screens.js'
import { resumeRun, beginStory, back } from './session.js'

function updateShop(game, id) {
  const { save } = game
  game.walker.shop = id
  $('wares').innerHTML = lodge.sale(save.story, id)
  fill($('wares'))
}

export function visit(game, dt) {
  const { input } = game
  const m = game.walker, board = $('plaza')
  const v = input.read()
  const ratio = board.clientWidth / board.clientHeight
  const speed = 52 * dt
  const dx = m.tx - m.x, dy = (m.ty - m.y) / ratio
  if (v.x || v.y) {
    m.destination = ''
    m.tx = m.x = Math.max(6, Math.min(94, m.x + speed * v.x))
    m.ty = m.y = Math.max(28, Math.min(94, m.y + speed * v.y * ratio))
  } else {
    const fraction = Math.min(1, speed / (Math.hypot(dx, dy) || 1))
    m.x += dx * fraction
    m.y += dy * fraction * ratio
  }
  const walker = board.querySelector('.walker')
  walker.style.left = m.x + '%'
  walker.style.top = m.y + '%'
  let id = ''
  for (const element of board.querySelectorAll('.stand')) {
    const close = m.destination ? m.destination === element.dataset.id && Math.hypot(m.x - m.tx, m.y - m.ty) < 3 :
      Math.hypot(element.dataset.x - m.x, Number(element.dataset.y) + 7 - m.y) < 14
    element.classList.toggle('here', close)
    if (close) id = element.dataset.id
  }
  if (id !== m.shop) updateShop(game, id)
}

export const adventureActions = {
  adventure(game) {
    const { run: g } = game
    if (g) home(game)
    return show(game, 'adventure')
  },
  route(game, { index }) {
    const { save } = game
    if (routes[index]) save.story.line = index
    persist(save)
    return show(game, 'adventure', false)
  },
  envoy(game, { id }) {
    const { save } = game
    if (setEnvoy(save.story, id)) refresh(game)
  },
  loadout(game, { id }) {
    const { save } = game
    if (setLoadout(save.story, id)) refresh(game)
  },
  ascend: game => show(game, 'ascend'),
  restartRoute(game) {
    const { save } = game
    if (ascend(save.story)) persist(save)
    return back(game)
  },
  allocate(game, { id }) {
    const { save } = game
    if (allocate(save.story, id)) refresh(game)
  },
  bazaar(game) {
    const { save } = game
    if (!routeOpen(save.story, save)) return notice(modeUnlock('postbag'))
    game.street = 0
    return show(game, 'bazaar')
  },
  street(game, { index }) {
    game.street = index
    return show(game, 'bazaar', false)
  },
  stand(game, { id }) {
    const stall = document.querySelector(`.stand[data-id="${id}"]`)
    game.walker.destination = id
    updateShop(game, '')
    game.walker.tx = Number(stall.dataset.x) + 13
    game.walker.ty = Number(stall.dataset.y) + 7
  },
  order(game, { id }) {
    const { save, audio } = game
    if (id === game.walker.shop && patronize(save.story, id)) {
      audio.play('coin')
      persist(save)
      const stand = document.querySelector(`.stand[data-id="${id}"]`)
      stand.classList.add('sold')
      updateShop(game, id)
      notice(trek.purchased)
    }
  },
  resumeStory: game => resumeRun(game, true),
  chapter: (game, { id }) => beginStory(game, id),
  kit(game, { id }) {
    const { save } = game
    if (buyKit(save.story, id)) refresh(game)
  }
}
