import { page, ui, heroes, expedition as trip, trek, camp } from './copy.js'
import { STEP, maps, modifiers, modeFor } from './data.js'
import { $, loadArt, loadParty, fill } from './widgets.js'
import { freshSave, readSave, persist, unlocked, openMode, openMap, buy, refund, invested, settle, collect, recruit } from './progress.js'
import { offers, canRecruit } from './recruitment.js'
import { Run } from './run.js'
import { snapshot, restore } from './checkpoint.js'
import { View } from './view.js'
import { Hud } from './hud.js'
import { Input } from './input.js'
import { Audio } from './audio.js'
import { Pilot } from './demo.js'
import { trade } from './exploration.js'
import { maxSlots, train, resetTraining, toggleExclusion, hasOath, password, secrets, outfitOpen } from './collection.js'
import { chapters, chapterOpen, pack, buyKit } from './voyage.js'
import { rewardTypes } from './forge.js'
import * as lodge from './camp.js'
import * as menus from './menus.js'
import * as panels from './panels.js'

const save = readSave()
const audio = new Audio(save.settings)
const game = {
  screen: 'loading', history: [], tab: 'arms', config: null, query: '',
  albumQuery: '', albumTop: 0, campTab: 'gear', mentor: save.hero,
  run: null, demo: false, pilot: null, report: null, hud: null, view: null
}
const input = new Input(() => game.screen === 'play', takeover)
let bannerTimer, stamp = 0, accumulator = 0, hudTick = 0

function notice(text) {
  clearTimeout(bannerTimer)
  $('message').textContent = text
  bannerTimer = setTimeout(() => { $('message').textContent = '' }, 2400)
}

function dialog(body, cls = '') {
  $('overlay').innerHTML = `<section class="panel ${cls}" role="dialog" aria-modal="true">${body}</section>`
  const panel = $('overlay').firstElementChild
  const h = panel.querySelector('h2,h3')
  if (h) panel.setAttribute('aria-label', h.textContent)
  fill(panel)
}

function show(screen, remember = true) {
  if (game.screen === 'home' && screen !== 'home') $('message').textContent = ''
  if (remember && game.screen !== screen) game.history.push(game.screen)
  const active = screen === 'play'
  game.screen = screen
  const { run: g, config } = game
  if (screen === 'pause' || screen === 'reward') checkpoint()
  input.reset()
  accumulator = 0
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
    case 'roster': dialog(menus.roster(save, config.hero, game.query), 'roster'); break
    case 'offer': dialog(menus.purchase(save, config.hero), 'compact'); break
    case 'maps': dialog(menus.mapPicker(save, config), 'map-picker'); break
    case 'camp': dialog(lodge.workshop(save, game.campTab, game.mentor), 'book workshop'); break
    case 'prepare': dialog(lodge.settings(save, config), 'book workshop'); break
    case 'adventure': dialog(lodge.adventure(save.story), 'book workshop'); break
    case 'shop': dialog(menus.shop(save)); break
    case 'refund': dialog(menus.confirmAction(ui.refundBody({ n: invested(save) }), 'reset'), 'compact'); break
    case 'journal':
      dialog(menus.journal(save, game.tab, game.albumQuery), 'book journal')
      if (game.tab === 'cats') $('album').scrollTop = game.albumTop
      break
    case 'goals': dialog(menus.achievements(save), 'book'); break
    case 'settings': dialog(menus.settings(save), 'compact'); break
    case 'help': dialog(menus.help(), 'book'); break
    case 'pause': dialog(panels.pause(g, game.demo), 'book'); break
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
      dialog(panels.result(g, game.report), 'book')
      break
  }
}

function back() {
  if (game.screen === 'result') return home()
  if (game.screen === 'reward') {
    if (!rewardTypes.includes(game.run.menu.type)) choose(0)
    return
  }
  if (game.screen === 'play') return show('pause')
  if (game.history.length) show(game.history.pop(), false)
}

function home() {
  game.run = game.pilot = game.view = game.hud = game.report = null
  game.demo = false
  if (location.hash === '#demo') history.replaceState(null, '', location.pathname + location.search)
  audio.phase = 'home'
  audio.stage = 0
  show('home', false)
  if (save.temporary) notice(ui.noSave)
}

function checkpoint() {
  const g = game.run
  if (!g || game.demo || g.outcome || save.temporary) return
  const owner = g.story ? save.story : save
  owner.active = JSON.stringify(snapshot(g))
  persist(save)
}

function resumeRun(story = false) {
  const owner = story ? save.story : save
  let g
  try {
    g = restore(JSON.parse(owner.active))
    if (story ? !chapterOpen(save.story, g.story) || chapters[g.story].hero !== g.hero :
      g.story || !unlocked(save, g.hero)) throw new Error('Unknown party leader')
  } catch (error) {
    console.warn(error)
    owner.active = null
    persist(save)
    show(story ? 'adventure' : 'home', false)
    notice(trip.restoreFailed)
    return
  }
  game.config = { hero: g.hero, stage: g.stage, flags: g.flags.slice() }
  return enter(g, false, true)
}

function start(demo = false) {
  const profile = demo ? freshSave() : save
  if (!demo) {
    const { hero, stage, flags } = game.config
    if (save.active || !unlocked(save, hero) || !openMap(save, stage) || flags.some(id => !openMode(save, id))) return
    Object.assign(save, { hero, stage, flags: flags.slice(), mode: modeFor(flags) })
    persist(save)
  }
  return enter(new Run(profile, demo ? 789 : undefined), demo, false)
}

function beginStory(id) {
  if (save.story.active || !chapterOpen(save.story, id)) return
  return enter(new Run(pack(save.story, id, freshSave())), false, false)
}

async function enter(g, demo, resuming) {
  game.screen = 'loading'
  game.view = null
  $('loading').hidden = false
  try {
    await loadParty(g)
  } catch (error) {
    return loadingFailed(error)
  }
  $('loading').hidden = true
  game.demo = demo
  game.pilot = demo ? new Pilot() : null
  game.report = null
  game.run = g
  game.hud = new Hud(g, demo)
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
  show('play', false)
  stamp = performance.now()
  if (resuming) return show(g.menu ? 'reward' : 'pause')
  audio.play('cat')
}

function official() {
  home()
  if (save.active) return resumeRun()
  game.query = ''
  game.config = { hero: save.hero, stage: save.stage, flags: save.flags.slice() }
  show('roster')
}

function takeover() {
  if (!game.pilot) return
  game.pilot = null
  $('demo').hidden = true
  notice(ui.demoHint)
}

function choose(index, action = 'take') {
  game.run.choose(index, action)
  game.hud.update(game.run)
  show(game.run.menu ? 'reward' : 'play', false)
}

function finish() {
  const g = game.run
  if (!game.demo) game.report = settle(g, save)
  audio.phase = 'home'
  audio.play(g.outcome === 'won' || g.outcome === 'survived' ? 'won' : 'lost')
  show('result', false)
  if (save.temporary) notice(ui.noSave)
}

function keySelect(list, current, delta) {
  return list[(list.indexOf(current) + delta % list.length + list.length) % list.length]
}

function selectCat(query, hero) {
  const matches = menus.matchingCats(save, query)
  const keepSelection = (!query || query === game.query) && matches.includes(hero)
  if (matches.length) game.config.hero = keepSelection ? hero : matches[0]
  game.query = query
  $('cat-pages').innerHTML = menus.catPages(matches, game.config.hero)
  const selection = $('cat-selection')
  selection.innerHTML = menus.catSelection(save, matches, game.config.hero)
  fill(selection)
}

function searchCats(e) {
  const { id, value } = e.target
  if (e.isComposing) return
  if (id === 'cat-search' && value !== game.query) selectCat(value, game.config.hero)
  if (id === 'album-search' && value !== game.albumQuery) {
    game.albumQuery = value
    const matches = menus.matchingCats(save, value, true)
    $('album-count').textContent = ui.matchCount({ n: matches.length })
    $('album').innerHTML = menus.album(save, matches)
    $('album').scrollTop = 0
    fill($('album'))
  }
}
document.addEventListener('input', searchCats)
document.addEventListener('compositionend', searchCats)
document.addEventListener('change', e => {
  if (e.target.id === 'mentor' && unlocked(save, e.target.value)) {
    game.mentor = e.target.value
    show('camp', false)
  }
})

function refresh() {
  const sheet = $('overlay').querySelector('.sheet,.select-body')
  const scroll = sheet.scrollTop
  persist(save)
  show(game.screen, false)
  $('overlay').querySelector('.sheet,.select-body').scrollTop = scroll
}

function press(act, id, i) {
  if (game.screen === 'loading') return
  const { config, run: g } = game
  switch (act) {
    case 'start': case 'official': return official()
    case 'back': return back()
    case 'home': return home()
    case 'camp': case 'mentor': case 'deck':
      game.campTab = act === 'mentor' ? 'training' : act === 'deck' ? 'oaths' : 'gear'
      game.mentor = act === 'camp' ? save.hero : config.hero
      return show('camp')
    case 'campTab':
      game.campTab = id
      return show('camp', false)
    case 'recipes': return $('overlay').querySelector('.section-heading').scrollIntoView({ block: 'start' })
    case 'exclude':
      if (!toggleExclusion(save, game.campTab, id)) return notice(camp.retain)
      return refresh()
    case 'restorePool':
      save.excluded[game.campTab] = []
      return refresh()
    case 'train':
      if (train(save, game.mentor, id)) refresh()
      return
    case 'untrain':
      resetTraining(save, game.mentor)
      return refresh()
    case 'dress':
      if (!unlocked(save, game.mentor) || !outfitOpen(save, id)) return
      save.outfits[game.mentor] = id
      return refresh()
    case 'oath':
      if (!hasOath(save, id)) return
      save.oath = save.oath === id ? '' : id
      return refresh()
    case 'password': {
      const key = password(save, $('phrase').value)
      if (!key) return notice(camp.invalid)
      refresh()
      return notice(camp.secret({ name: heroes[secrets[key].hero][0] }))
    }
    case 'prepare': return show('prepare')
    case 'option': {
      const slots = Number(id)
      if (save.relics.includes('compass') && Number.isInteger(slots) && slots >= 0 && slots <= maxSlots(save.relics)) {
        save.limitSlots = slots
        refresh()
      }
      return
    }
    case 'adventure':
      if (g) home()
      return show('adventure')
    case 'resumeStory': return resumeRun(true)
    case 'chapter': return beginStory(id)
    case 'kit':
      if (buyKit(save.story, id)) refresh()
      return
    case 'shop': case 'goals': case 'settings': case 'help': case 'refund': case 'quit':
      return show(act)
    case 'journal':
      game.tab = 'arms'
      game.albumQuery = ''
      game.albumTop = 0
      return show('journal')
    case 'albumSelect':
      if (save.active || !(unlocked(save, id) || canRecruit(save, id))) return
      if (game.screen === 'journal') game.albumTop = $('album').scrollTop
      game.config = { hero: id, stage: save.stage, flags: save.flags.slice() }
      game.query = ''
      return show('roster')
    case 'tab': game.tab = id; return show('journal')
    case 'mute': {
      const silent = save.settings.sounds || save.settings.music
      save.settings.music = save.settings.sounds = !silent
      audio.apply()
      persist(save)
      menus.home(save)
      notice(silent ? ui.nowMuted : ui.nowSound)
      return
    }
    case 'toggle':
      save.settings[id] = !save.settings[id]
      audio.apply()
      persist(save)
      return show('settings')
    case 'buy': {
      if (!buy(save, id)) return notice(ui.poor)
      const scroll = $('overlay').querySelector('.sheet').scrollTop
      audio.play('coin')
      show('shop')
      $('overlay').querySelector('.sheet').scrollTop = scroll
      return
    }
    case 'reset': {
      const n = invested(save)
      refund(save)
      back()
      return notice(ui.refunded({ n }))
    }
    case 'collect': {
      const n = collect(save)
      show('goals')
      audio.play('chest')
      return notice(ui.award({ n }))
    }
    case 'hero':
      audio.play('cat')
      return selectCat(game.query, id)
    case 'clearSearch':
      $('cat-search').value = ''
      return selectCat('', config.hero)
    case 'catPage': {
      const list = menus.matchingCats(save, game.query)
      const size = menus.catsPerPage, pages = Math.ceil(list.length / size)
      if (pages < 2) return
      const page = Math.floor(list.indexOf(config.hero) / size)
      selectCat(game.query, list[((page + i + pages) % pages) * size])
      return
    }
    case 'offer':
      if (!canRecruit(save, config.hero)) return
      if (save.bank < offers.get(config.hero).cost) return notice(ui.poor)
      return show('offer')
    case 'recruit':
      if (game.screen !== 'offer') return
      if (!recruit(save, config.hero)) return back()
      audio.play('cat')
      back()
      return notice(save.temporary ? ui.noSave : ui.catJoined({ name: heroes[config.hero][0] }))
    case 'maps': if (unlocked(save, config.hero)) show('maps'); return
    case 'switch': return back()
    case 'stage':
      config.stage = i
      return show('maps')
    case 'mode':
      if (!openMode(save, id)) return notice(ui.lockedMode)
      if (id === 'night') config.flags = []
      else if (config.flags.includes(id)) config.flags = config.flags.filter(key => key !== id)
      else if (modifiers.includes(id)) config.flags.push(id)
      return refresh()
    case 'begin': return start()
    case 'takeover': return takeover()
    case 'pause': return show('pause')
    case 'suspend':
      checkpoint()
      if (save.temporary) return notice(ui.noSave)
      home()
      return notice(g.story ? trek.storyReturn : trip.saved)
    case 'resume': return show('play', false)
    case 'atlas': if (!g.dawn) show('atlas'); return
    case 'pin':
      g.pin = panels.locations(g)[i]
      return show('play', false)
    case 'stopAuto': g.autoLimit = false; return show('pause')
    case 'auto':
      g.autoLimit = true
      return choose(g.menu.cards.findIndex(item => item.kind === 'limit'))
    case 'roll': case 'skip': case 'ban': return choose(i, act)
    case 'choose': return choose(i)
    case 'accept': return choose(0)
    case 'trade':
      if (!trade(g, id)) return notice(ui.poor)
      show('reward', false)
      audio.play('coin')
      return notice(trip.bought)
    case 'leave':
      g.outcome = 'leave'
      return finish()
    case 'retry': return game.demo ? official() : g.story ? beginStory(g.story) : start()
    case 'recruits': {
      const first = game.report.recruits[0]
      official()
      return selectCat('', first)
    }
    case 'nextStage':
      official()
      game.config.stage = g.stage + 1
      return show('maps')
  }
}

document.addEventListener('click', e => {
  const button = e.target.closest('button[data-act]')
  if (!button || button.disabled || !button.isConnected) return
  const { act, id, index } = button.dataset
  audio.play('click')
  press(act, id, Number(index))
})
document.addEventListener('pointerdown', () => audio.unlock(), { passive: true })
window.addEventListener('keydown', e => {
  if (game.screen === 'loading' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return
  audio.unlock()
  const { screen, config, run: g } = game
  const code = e.code
  if (e.target.id === 'phrase' && code === 'Enter') {
    e.preventDefault()
    return press('password')
  }
  if (e.target.id === 'mentor' && code !== 'Escape') return
  if (e.target.id === 'album-search' && game.albumQuery && code === 'Escape') return
  if (screen === 'roster') {
    if (e.target.id === 'cat-search') {
      if (code === 'Escape' && game.query) { e.preventDefault(); return press('clearSearch') }
      if (code !== 'Enter' && code !== 'Escape') return
    }
    if (code === 'PageUp' || code === 'PageDown') {
      e.preventDefault()
      return press('catPage', '', code === 'PageUp' ? -1 : 1)
    }
  }
  if (code === 'Escape' || code === 'KeyP' && ['play', 'pause'].includes(screen)) {
    e.preventDefault()
    return back()
  }
  if (code === 'KeyM') {
    if (screen === 'atlas') return back()
    if (screen === 'play' || screen === 'pause') return press('atlas')
  }
  if (screen === 'reward') {
    const i = Number(e.key) - 1
    if (i >= 0 && i < g.menu.cards.length && rewardTypes.includes(g.menu.type)) return choose(i)
  }
  if (code.startsWith('Arrow') && (screen === 'roster' || screen === 'maps')) {
    const cols = screen === 'roster' ? 3 : 2
    const change = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[code]
    if (change) {
      e.preventDefault()
      if (screen === 'roster') {
        const list = menus.matchingCats(save, game.query)
        if (list.length) press('hero', keySelect(list, config.hero, change))
      }
      else press('stage', '', keySelect(maps.map((_, i) => i), config.stage, change))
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
})

function pauseOnBlur() {
  input.reset()
  if (game.screen === 'play' && !game.pilot) show('pause')
  else checkpoint()
  stamp = performance.now()
}
window.addEventListener('blur', pauseOnBlur)
window.addEventListener('pagehide', checkpoint)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseOnBlur()
  audio.apply()
})
window.addEventListener('resize', () => {
  if (game.screen === 'atlas') show('atlas', false)
  if (game.view) {
    game.view.resize()
    game.view.draw(game.run)
  }
})

function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(.2, Math.max(0, (now - stamp) / 1000))
  stamp = now
  const { run: g, view, hud, pilot } = game
  audio.update()
  if (game.screen !== 'play' || document.hidden) return
  audio.phase = g.boss ? 'boss' : 'battle'
  audio.stage = g.region
  accumulator += dt
  while (accumulator >= STEP && !g.outcome && !g.menu) {
    g.step(pilot ? pilot.move(g) : input.read())
    accumulator -= STEP
    view.effects.advance(STEP)
    view.effects.emit(g, save.settings)
    hud.notify(g)
    for (const e of g.events) if (e.kind !== 'lost') audio.play(e.kind, e.weapon)
    g.events.length = 0
    if (g.tick % 1800 === 0) checkpoint()
    if (pilot && g.menu) g.choose(pilot.pick(g))
  }
  if (now - hudTick >= 50 || g.outcome || g.menu) {
    hud.update(g)
    hudTick = now
  }
  view.draw(g)
  if (g.outcome) return pilot ? start(true) : finish()
  if (g.menu) show('reward', false)
}

function loadingFailed(error) {
  console.error(error)
  $('loading').hidden = false
  $('loading').textContent = page.failed
}

loadArt().then(() => {
  menus.initHome()
  $('loading').hidden = true
  if (location.hash === '#demo') start(true)
  else home()
  requestAnimationFrame(frame)
}).catch(loadingFailed)
