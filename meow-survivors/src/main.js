import { nightbook as book, trail, page, ui, heroes, expedition as trip, trek, camp } from './copy.js'
import { STEP, maps, modifiers, modeFor, talents } from './data.js'
import { $, heading, loadArt, loadParty, loadStage, fill, initHints, hideHint } from './widgets.js'
import { freshSave, readSave, switchSlot, persist, unlocked, openMode, openMap, buy, refund, invested, settle, collect, recruit } from './progress.js'
import { offers, canRecruit, pendingPairs } from './recruitment.js'
import { modeOptions, routesFor, stageIndex, musicStages } from './routes.js'
import { clearedBy } from './nightbook.js'
import { recipient, squadFor, crewTactic, cycleTactic } from './party.js'
import { Run } from './run.js'
import { snapshot, restore } from './checkpoint.js'
import { View } from './view.js'
import { Hud } from './hud.js'
import { Input } from './input.js'
import { Audio } from './audio.js'
import { Pilot } from './demo.js'
import { trade, tradePrice, canTrade } from './exploration.js'
import { maxSlots, refine, removePearls, train, resetTraining, toggleExclusion, hasOath, password, secrets, outfitOpen } from './collection.js'
import { chapterOpen, routeOpen, canLead, setEnvoy, setLoadout, pack, buyKit, patronize, ascend, allocate, routes } from './voyage.js'
import { rewardTypes } from './forge.js'
import * as lodge from './camp.js'
import * as menus from './menus.js'
import * as panels from './panels.js'
import { catPacks, expansions, nativeCat, togglePack } from './expansions.js'
import { newLists } from './browse.js'

let save = readSave()
const audio = new Audio(save.settings)
const game = {
  lists: newLists(), detail: '',
  screen: 'loading', history: [], tab: 'arms', config: null, query: '',
  albumQuery: '', albumTop: 0, campTab: 'gear', mentor: save.hero, talent: Object.keys(talents)[0], shopTop: 0,
  street: 0, walker: null, run: null, demo: false, pilot: null, report: null, hud: null, view: null
}
const input = new Input(() => ['play', 'bazaar'].includes(game.screen), takeover)
let bannerTimer, stamp = 0, accumulator = 0, hudTick = 0

function notice(text) {
  clearTimeout(bannerTimer)
  $('message').textContent = text
  bannerTimer = setTimeout(() => { $('message').textContent = '' }, 2400)
}

function dialog(body, cls = '') {
  hideHint()
  $('overlay').innerHTML = `<section class="panel ${cls}" role="dialog" aria-modal="true">${body}</section>`
  const panel = $('overlay').firstElementChild
  const h = panel.querySelector('h2,h3')
  if (h) panel.setAttribute('aria-label', h.textContent)
  fill(panel)
}

function show(screen, remember = true) {
  hideHint()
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
    if (story ? !chapterOpen(save.story, g.story, save) || !canLead(save.story, g.story, g.hero) :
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
    if (save.active || !unlocked(save, hero) || !openMap(save, stage) || flags.some(id => !openMode(save, id, stage))) return
    Object.assign(save, { hero, stage, flags: flags.slice(), mode: modeFor(flags) })
    persist(save)
  }
  return enter(new Run(profile, demo ? 789 : undefined), demo, false)
}

function beginStory(id) {
  if (save.story.active || !chapterOpen(save.story, id, save)) return
  return enter(new Run(pack(save.story, id, freshSave(), save)), false, false)
}

async function enter(g, demo, resuming) {
  game.screen = 'loading'
  game.view = null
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
  show('play', false)
  stamp = performance.now()
  if (resuming || g.menu) return show(g.menu ? 'reward' : 'pause')
  if (!demo && save.settings.voice) audio.announce('start')
  else audio.play('cat')
}

function official() {
  home()
  if (save.active) return resumeRun()
  game.query = ''
  game.lists.roster.source = 'all'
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
  audio.play(action === 'roll' ? 'roll' : 'choose')
  game.run.choose(index, action)
  if (game.run.outcome) return finish()
  game.hud.update(game.run)
  show(game.run.menu ? 'reward' : 'play', false)
}

function finish() {
  const g = game.run
  if (!game.demo) game.report = settle(g, save)
  if (g.crossing && !game.demo && !g.story) {
    game.config = { hero: g.hero, stage: stageIndex.alley, flags: [] }
    notice(trail.cross)
    return start()
  }
  audio.phase = 'home'
  audio.play(g.outcome === 'won' || g.outcome === 'survived' ? 'won' : 'lost')
  show('result', false)
  if (save.temporary) notice(ui.noSave)
}

function keySelect(list, current, delta) {
  return list[(list.indexOf(current) + delta % list.length + list.length) % list.length]
}

function selectCat(query, hero) {
  hideHint()
  const matches = menus.matchingCats(save, query, false, game.lists.roster.source)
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
    game.lists.journal.page = 0
    game.albumTop = 0
    const matches = menus.matchingCats(save, value, true, game.lists.journal.source)
    $('album-count').textContent = ui.matchCount({ n: matches.length })
    $('album').innerHTML = menus.album(save, matches, 0)
    $('album').scrollTop = 0
    fill($('album'))
  }
}
document.addEventListener('input', searchCats)
document.addEventListener('compositionend', searchCats)
document.addEventListener('change', e => {
  const key = e.target.dataset.list
  if (key) {
    const value = e.target.value
    const { screen, config, lists } = game
    if (screen === 'maps') {
      if (key === 'mapPage') press('stage', '', Number(value))
      else {
        const page = menus.stagePages(save).find(p => p.source === value)
        if (!page) return
        press('stage', '', page.indices[0])
      }
    } else {
      const list = lists[screen]
      list[key] = value
      if (screen === 'roster') return selectCat(game.query, config.hero)
      list.page = 0
      if (screen === 'camp' && key === 'source') lists.camp = lodge.firstGearList(value)
      if (screen === 'journal') game.albumTop = 0
      show(screen, false)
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
    show('camp', false)
  }
})

function refresh() {
  const sheet = $('overlay').querySelector('.sheet,.select-body')
  const scroll = sheet.scrollTop
  const expanded = [...sheet.querySelectorAll('details')].map(d => d.open)
  persist(save)
  show(game.screen, false)
  const next = $('overlay').querySelector('.sheet,.select-body')
  next.querySelectorAll('details').forEach((d, i) => { if (expanded[i]) d.open = true })
  next.scrollTop = scroll
}

function press(act, id, i) {
  if (game.screen === 'loading') return
  if (act === 'back' || act === 'switch' || act === 'pause') audio.play('back')
  else if (act === 'catPage' || act === 'stage' || act === 'tab' || act === 'atlas') audio.play('flip')
  else if (act === 'start' || act === 'begin' || act === 'resume') audio.play('enter')
  else if (act !== 'toggle' && game.screen !== 'reward') audio.play('click')
  const { config, run: g } = game
  switch (act) {
    case 'start': case 'official': return official()
    case 'back': return back()
    case 'slots': return show('slots')
    case 'useSlot': {
      const selected = switchSlot(save, i)
      if (selected === save) return notice(ui.noSave)
      save = selected
      audio.settings = save.settings
      audio.apply()
      game.mentor = save.hero
      game.config = null
      game.lists = newLists()
      game.detail = ''
      game.query = game.albumQuery = ''
      game.albumTop = 0
      home()
      return notice(book.switched({ n: i + 1 }))
    }
    case 'quick': {
      if (save.active || !save.relics.includes('shuffle')) return
      const stages = routesFor(save).filter(i => !maps[i].pack && openMap(save, i))
      const pick = list => list[Math.floor(Math.random() * list.length)]
      const missions = pendingPairs(save)
      const unfinished = stages.filter(i => !save.stages[i].wins || maps[i].relics.some(key => !save.relics.includes(key)))
      const duo = missions.length ? pick(missions) : null
      const stage = duo ? duo.stage : pick(unfinished.length ? unfinished : stages)
      const base = save.ownedCats.filter(id => nativeCat(id))
      const cats = base.filter(id => !clearedBy(save, id, stage))
      const hero = duo ? duo.hero : pick(cats.length ? cats : base)
      game.config = { stage, hero, flags: save.flags.filter(id => openMode(save, id, stage)) }
      return start()
    }
    case 'crew':
      game.lists.crew = { source: 'all', page: 0 }
      return show('crew')
    case 'tactic':
      if (cycleTactic(save, id)) refresh()
      return
    case 'battleTactic':
      if (!game.demo && crewTactic(g, save, id)) refresh()
      return
    case 'mate': {
      if (!unlocked(save, id) || id === config.hero || !save.relics.includes('flock')) return
      const team = squadFor(save, config.hero)
      if (team.includes(id)) save.party = team.filter(key => key !== id)
      else if (team.length < 3) save.party = [...team, id]
      return refresh()
    }
    case 'solo': save.party = []; persist(save); return back()
    case 'home': return home()
    case 'camp': case 'mentor': case 'deck':
      game.campTab = act === 'mentor' ? 'training' : act === 'deck' ? 'oaths' : 'gear'
      game.lists.camp = lodge.firstGearList(game.screen === 'journal' ? game.lists.journal.source : 'base')
      game.mentor = act === 'camp' ? save.hero : config.hero
      return show('camp')
    case 'showExcluded':
      game.campTab = 'gear'
      game.lists.camp = lodge.gearListFor(id)
      game.mentor = save.hero
      show('camp')
      $('overlay').querySelector(`[data-act="exclude"][data-id="${id}"]`).focus()
      return
    case 'campTab':
      game.campTab = id
      game.lists.camp.page = 0
      return show('camp', false)
    case 'packs':
      if (!expansions.length) return
      game.detail = expansions[0].id
      return show('packs')
    case 'packDetail':
      game.detail = game.detail === id ? '' : id
      return show('packs', false)
    case 'packGear':
      game.campTab = 'gear'
      game.lists.camp = lodge.firstGearList(id)
      game.mentor = save.hero
      if (game.history[game.history.length - 1] === 'camp') return back()
      return show('camp')
    case 'togglePack': {
      if (game.screen !== 'packs' || !togglePack(save, id)) return
      refresh()
      $('overlay').querySelector(`button[data-act="togglePack"][data-id="${id}"]`).focus({ preventScroll: true })
      return
    }
    case 'recipes': return $('overlay').querySelector('#forge-heading').scrollIntoView({ block: 'start' })
    case 'listPage': {
      game.lists[game.screen].page = i
      if (game.screen === 'journal') game.albumTop = 0
      const step = document.activeElement.dataset.step
      show(game.screen, false)
      if (step) {
        const button = $('overlay').querySelector(`[data-act="listPage"][data-step="${step}"]`)
        if (button) button.focus({ preventScroll: true })
      }
      return
    }
    case 'exclude':
      if (!toggleExclusion(save, game.campTab, id)) return notice(camp.retain)
      return refresh()
    case 'restorePool':
      save.excluded[game.campTab] = []
      return refresh()
    case 'train':
      if (train(save, game.mentor, id)) refresh()
      return
    case 'refine': {
      const id = refine(save, game.mentor)
      if (!id) return
      refresh()
      return notice(trail.pearl[id])
    }
    case 'removePearls':
      removePearls(save, game.mentor)
      return refresh()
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
      return notice(secrets[key] ? camp.secret({ name: heroes[secrets[key].hero][0] }) : trail.spell[key])
    }
    case 'manual': return show('manual')
    case 'preference': {
      const relic = modeOptions[id]
      if (!save.relics.includes(relic) || id === 'randomCard' && !save.options.cards) return notice(id === 'randomCard' && !save.options.cards ? trail.disabled : menus.modeUnlock(relic))
      save.options[id] = !save.options[id]
      return refresh()
    }
    case 'shuffle':
      g.shuffle = !g.shuffle
      return show('pause', false)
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
    case 'route':
      if (routes[i]) save.story.line = i
      persist(save)
      return show('adventure', false)
    case 'envoy':
      if (setEnvoy(save.story, id)) refresh()
      return
    case 'loadout':
      if (setLoadout(save.story, id)) refresh()
      return
    case 'ascend': return show('ascend')
    case 'restartRoute':
      if (ascend(save.story)) persist(save)
      return back()
    case 'allocate':
      if (allocate(save.story, id)) refresh()
      return
    case 'bazaar':
      if (!routeOpen(save.story, save)) return notice(menus.modeUnlock('postbag'))
      game.street = 0
      return show('bazaar')
    case 'street': game.street = i; return show('bazaar', false)
    case 'stand': {
      const stall = document.querySelector(`.stand[data-id="${id}"]`)
      game.walker.destination = id
      updateShop('')
      game.walker.tx = Number(stall.dataset.x) + 13
      game.walker.ty = Number(stall.dataset.y) + 7
      return
    }
    case 'order':
      if (id === game.walker.shop && patronize(save.story, id)) {
        audio.play('coin')
        persist(save)
        const stand = document.querySelector(`.stand[data-id="${id}"]`)
        stand.classList.add('sold')
        updateShop(id)
        notice(trek.purchased)
      }
      return
    case 'resumeStory': return resumeRun(true)
    case 'chapter': return beginStory(id)
    case 'kit':
      if (buyKit(save.story, id)) refresh()
      return
    case 'shop':
      game.shopTop = 0
      game.talent = Object.keys(talents)[0]
      return show('shop')
    case 'talent': {
      game.talent = id
      for (const tile of $('overlay').querySelectorAll('.talent')) tile.setAttribute('aria-pressed', tile.dataset.id === id)
      const detail = $('overlay').querySelector('.talent-detail')
      detail.innerHTML = menus.talentDetail(save, id)
      fill(detail)
      return
    }
    case 'refund':
      game.shopTop = $('overlay').querySelector('.sheet').scrollTop
      return show('refund')
    case 'goals': case 'settings': case 'help': case 'quit':
      return show(act)
    case 'journal':
      game.tab = 'arms'
      game.lists.journal = { source: 'base', page: 0 }
      game.albumQuery = ''
      game.albumTop = 0
      return show('journal')
    case 'albumSelect':
      if (save.active || !(unlocked(save, id) || canRecruit(save, id))) return
      if (game.screen === 'journal') game.albumTop = $('album').scrollTop
      game.config = { hero: id, stage: save.stage, flags: save.flags.slice() }
      game.query = ''
      game.lists.roster.source = catPacks.get(id) || 'all'
      return show('roster')
    case 'tab': {
      const list = game.lists.journal
      list.source = menus.journalSource(id, list.source)
      list.page = game.albumTop = 0
      game.tab = id
      return show('journal', false)
    }
    case 'mute': {
      const silent = save.settings.sounds || save.settings.music || save.settings.voice
      if (silent) save.settings.voice = false
      save.settings.music = save.settings.sounds = !silent
      audio.apply()
      persist(save)
      menus.home(save)
      notice(silent ? ui.nowMuted : ui.nowSound)
      return
    }
    case 'toggle':
      if (id === 'voice' && !save.relics.includes('shout')) return notice(menus.modeUnlock('shout'))
      save.settings[id] = !save.settings[id]
      audio.apply()
      if (id === 'voice' && save.settings.voice) audio.announce('start')
      else audio.play('toggle')
      persist(save)
      return show('settings')
    case 'buy': {
      if (!buy(save, id)) return notice(ui.poor)
      game.shopTop = $('overlay').querySelector('.sheet').scrollTop
      audio.play('coin')
      return show('shop')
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
      if (!game.query && game.lists.roster.source !== 'all') {
        game.lists.roster.source = 'all'
        $('overlay').querySelector('select[data-list="source"]').value = 'all'
      }
      $('cat-search').value = ''
      return selectCat('', config.hero)
    case 'catPage': {
      const list = menus.matchingCats(save, game.query, false, game.lists.roster.source)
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
    case 'mapPage': return press('stage', '', menus.flipStage(save, config.stage, i))
    case 'stage':
      if (!routesFor(save).includes(i)) return
      config.stage = i
      config.flags = config.flags.filter(id => openMode(save, id, i))
      return show('maps', false)
    case 'mode':
      if (id !== 'night' && !config.flags.includes(id) && !openMode(save, id, config.stage)) return notice(menus.modeHint(config.stage, id))
      if (id === 'night') config.flags = []
      else if (config.flags.includes(id)) config.flags = config.flags.filter(key => key !== id)
      else if (modifiers.includes(id)) config.flags.push(id)
      return refresh()
    case 'begin': return start()
    case 'takeover': return takeover()
    case 'pace':
      if (!g.relics.includes('windup')) {
        const mouse = g.sites.find(s => s.id === 'windup')
        if (mouse) g.pin = mouse
        return notice(ui.windupHint)
      }
      g.pace = g.pace === 2 ? 1 : g.pace + .5
      game.hud.update(g)
      if (game.screen === 'pause') show('pause', false)
      return
    case 'pause': return show('pause')
    case 'suspend':
      checkpoint()
      if (save.temporary) return notice(ui.noSave)
      home()
      return notice(g.story ? trek.storyReturn : trip.saved)
    case 'resume': return show('play', false)
    case 'atlas':
      if (!g.relics.includes('chart') && !g.story) {
        const chart = g.sites.find(site => site.id === 'chart')
        if (chart) g.pin = chart
        return notice(trail.chartGate)
      }
      if (!g.dawn) show('atlas')
      return
    case 'pin':
      g.pin = panels.locations(g)[i]
      return show('play', false)
    case 'cash':
      recipient(g).autoCash = 'fish'
      return choose(g.menu.cards.findIndex(item => item.kind === 'fish'))
    case 'stopCash':
      for (const cat of [g, ...g.members]) cat.autoCash = ''
      return show('pause', false)
    case 'stopAuto': for (const cat of [g, ...g.members]) cat.autoLimit = false; return show('pause')
    case 'auto':
      recipient(g).autoLimit = true
      return choose(g.menu.cards.findIndex(item => item.kind === 'limit'))
    case 'banMode': {
      const active = $('overlay').querySelector('[data-act="banMode"]').getAttribute('aria-pressed') === 'true'
      return dialog(panels.decision(g, !active), 'choice')
    }
    case 'roll': case 'skip': case 'ban': return choose(i, act)
    case 'choose': return choose(i)
    case 'decline': return choose(0, 'decline')
    case 'randomSign': return choose(Math.floor(g.rng() * g.menu.cards.length))
    case 'accept': return choose(0)
    case 'trade':
      if (!canTrade(g, id)) {
        show('reward', false)
        return notice(trip.sold)
      }
      if (g.fish < tradePrice(g, id) + Number(g.pledged)) return notice(g.pledged ? book.lastCoin : ui.poor)
      if (!trade(g, id)) return notice(trip.sold)
      show('reward', false)
      audio.play('coin')
      return notice(id === 'pearl' ? trail.pearl[g.lastPearl] : trip.bought)
    case 'leave':
      g.outcome = 'leave'
      return finish()
    case 'retry': return game.demo || !g.story && !openMap(save, g.stage) ? official() : g.story ? beginStory(g.story) : start()
    case 'recruits': {
      const first = game.report.recruits[0]
      official()
      return selectCat('', first)
    }
    case 'nextStage': {
      const stage = game.report.nextMap
      official()
      return press('stage', '', stage)
    }
  }
}

document.addEventListener('click', e => {
  const button = e.target.closest('button[data-act]')
  if (!button || button.disabled || !button.isConnected) return
  const { act, id, index } = button.dataset
  press(act, id, Number(index))
})
document.addEventListener('pointerdown', () => audio.unlock(), { passive: true })
window.addEventListener('keydown', e => {
  if (game.screen === 'loading' || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return
  audio.unlock()
  const { screen, config, run: g } = game
  const code = e.code
  if (code === 'Tab' && screen === 'play') {
    e.preventDefault()
    return press('pace')
  }
  if (e.target.id === 'phrase' && code === 'Enter') {
    e.preventDefault()
    return press('password')
  }
  if (e.target.tagName === 'SELECT' && code !== 'Escape') return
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
  if (code === 'PageUp' || code === 'PageDown') {
    if (e.target.tagName === 'INPUT') return
    const step = code === 'PageUp' ? -1 : 1
    if (screen === 'maps') {
      e.preventDefault()
      return press('mapPage', '', step)
    }
    const button = $('overlay').querySelector(`[data-act="listPage"][data-step="${step}"]`)
    if (button) { e.preventDefault(); return button.click() }
  }
  if (code === 'Escape' || code === 'KeyP' && ['play', 'pause'].includes(screen)) {
    e.preventDefault()
    return press('back')
  }
  if (code === 'KeyM') {
    if (screen === 'atlas') return press('back')
    if (screen === 'play' || screen === 'pause') return press('atlas')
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
        if (list.length) press('hero', keySelect(list, config.hero, change))
      }
      else press('stage', '', keySelect(menus.stageOrder(save), config.stage, change))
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

function updateShop(id) {
  game.walker.shop = id
  $('wares').innerHTML = lodge.sale(save.story, id)
  fill($('wares'))
}

function visit(dt) {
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
  if (id !== m.shop) updateShop(id)
}

function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(.2, Math.max(0, (now - stamp) / 1000))
  stamp = now
  const { run: g, view, hud, pilot } = game
  if (game.screen === 'play') {
    audio.phase = g.boss || g.map.bossMusic && save.settings.musicStage < 0 ? 'boss' : 'battle'
    audio.stage = g.map.track ? musicStages.indexOf(g.stage) : g.region % 4
  }
  audio.update(game.screen === 'settings')
  if (game.screen === 'bazaar' && !document.hidden) return visit(dt)
  if (game.screen !== 'play' || document.hidden) return
  accumulator += dt * g.pace
  while (accumulator >= STEP && !g.outcome && !g.menu) {
    g.step(pilot ? pilot.move(g) : input.read())
    accumulator -= STEP
    view.effects.advance(STEP)
    view.effects.emit(g, save.settings)
    hud.notify(g)
    for (const e of g.events) {
      if (e.kind !== 'lost') audio.play(e.kind, e.weapon, e.crit, (e.x - g.p.x) / view.w)
    }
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
  initHints()
  menus.initHome()
  $('loading').hidden = true
  if (location.hash === '#demo') start(true)
  else home()
  requestAnimationFrame(frame)
}).catch(loadingFailed)
