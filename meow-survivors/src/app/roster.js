import { ui, heroes } from '../copy.js'
import { $, fill, hideHint } from '../widgets.js'
import { maps, modifiers } from '../data.js'
import { persist, unlocked, openMode, openMap, recruit } from '../progress.js'
import { offers, canRecruit, pendingPairs } from '../recruitment.js'
import { routesFor } from '../routes.js'
import { clearedBy } from '../nightbook.js'
import { squadFor, cycleTactic } from '../party.js'
import { catPacks, nativeCat } from '../expansions.js'
import * as menus from '../menus.js'
import { show, refresh, notice } from './screens.js'
import { official, back, start } from './session.js'

export function selectCat(game, query, hero) {
  hideHint()
  const { save } = game
  const matches = menus.matchingCats(save, query, false, game.lists.roster.source)
  const keepSelection = (!query || query === game.query) && matches.includes(hero)
  if (matches.length) game.config.hero = keepSelection ? hero : matches[0]
  game.query = query
  $('cat-pages').innerHTML = menus.catPages(matches, game.config.hero)
  const selection = $('cat-selection')
  selection.innerHTML = menus.catSelection(save, matches, game.config.hero)
  fill(selection)
}

export function searchCats(game, e) {
  const { save } = game
  const { id, value } = e.target
  if (e.isComposing) return
  if (id === 'cat-search' && value !== game.query) selectCat(game, value, game.config.hero)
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

export const rosterActions = {
  quick(game) {
    const { save } = game
    if (save.active || !save.relics.includes('shuffle')) return
    const stages = routesFor(save).filter(index => !maps[index].pack && openMap(save, index))
    const pick = list => list[Math.floor(Math.random() * list.length)]
    const missions = pendingPairs(save)
    const unfinished = stages.filter(index => !save.stages[index].wins || maps[index].relics.some(key => !save.relics.includes(key)))
    const duo = missions.length ? pick(missions) : null
    const stage = duo ? duo.stage : pick(unfinished.length ? unfinished : stages)
    const base = save.ownedCats.filter(id => nativeCat(id))
    const cats = base.filter(id => !clearedBy(save, id, stage))
    const hero = duo ? duo.hero : pick(cats.length ? cats : base)
    game.config = { stage, hero, flags: save.flags.filter(id => openMode(save, id, stage)) }
    return start(game)
  },
  hero(game, { id }) {
    const { audio } = game
    audio.play('cat')
    return selectCat(game, game.query, id)
  },
  clearSearch(game) {
    const { config } = game
    if (!game.query && game.lists.roster.source !== 'all') {
      game.lists.roster.source = 'all'
      $('overlay').querySelector('select[data-list="source"]').value = 'all'
    }
    $('cat-search').value = ''
    return selectCat(game, '', config.hero)
  },
  catPage(game, { index }) {
    const { save, config } = game
    const list = menus.matchingCats(save, game.query, false, game.lists.roster.source)
    const size = menus.catsPerPage, pages = Math.ceil(list.length / size)
    if (pages < 2) return
    const page = Math.floor(list.indexOf(config.hero) / size)
    selectCat(game, game.query, list[((page + index + pages) % pages) * size])
  },
  offer(game) {
    const { save, config } = game
    if (!canRecruit(save, config.hero)) return
    if (save.bank < offers.get(config.hero).cost) return notice(ui.poor)
    return show(game, 'offer')
  },
  recruit(game) {
    const { save, config, audio } = game
    if (game.screen !== 'offer') return
    if (!recruit(save, config.hero)) return back(game)
    audio.play('cat')
    back(game)
    return notice(save.temporary ? ui.noSave : ui.catJoined({ name: heroes[config.hero][0] }))
  },
  crew(game) {
    game.lists.crew = { source: 'all', page: 0 }
    return show(game, 'crew')
  },
  tactic(game, { id }) {
    const { save } = game
    if (cycleTactic(save, id)) refresh(game)
  },
  mate(game, { id }) {
    const { save, config } = game
    if (!unlocked(save, id) || id === config.hero || !save.relics.includes('flock')) return
    const team = squadFor(save, config.hero)
    if (team.includes(id)) save.party = team.filter(key => key !== id)
    else if (team.length < 3) save.party = [...team, id]
    return refresh(game)
  },
  solo(game) {
    const { save } = game
    save.party = []
    persist(save)
    return back(game)
  },
  maps(game) {
    const { save, config } = game
    if (unlocked(save, config.hero)) show(game, 'maps')
  },
  stage(game, { index }) {
    const { save, config } = game
    if (!routesFor(save).includes(index)) return
    config.stage = index
    config.flags = config.flags.filter(id => openMode(save, id, index))
    return show(game, 'maps', false)
  },
  mode(game, { id }) {
    const { save, config } = game
    if (id !== 'night' && !config.flags.includes(id) && !openMode(save, id, config.stage)) return notice(menus.modeHint(config.stage, id))
    if (id === 'night') config.flags = []
    else if (config.flags.includes(id)) config.flags = config.flags.filter(key => key !== id)
    else if (modifiers.includes(id)) config.flags.push(id)
    return refresh(game)
  },
  begin: game => start(game),
  journal(game) {
    game.tab = 'arms'
    game.lists.journal = { source: 'base', page: 0 }
    game.albumQuery = ''
    game.albumTop = 0
    return show(game, 'journal')
  },
  albumSelect(game, { id }) {
    const { save } = game
    if (save.active || !(unlocked(save, id) || canRecruit(save, id))) return
    if (game.screen === 'journal') game.albumTop = $('album').scrollTop
    game.config = { hero: id, stage: save.stage, flags: save.flags.slice() }
    game.query = ''
    game.lists.roster.source = catPacks.get(id) || 'all'
    return show(game, 'roster')
  },
  tab(game, { id }) {
    const list = game.lists.journal
    list.source = menus.journalSource(id, list.source)
    list.page = game.albumTop = 0
    game.tab = id
    return show(game, 'journal', false)
  },
  recruits(game) {
    const first = game.report.recruits[0]
    official(game)
    return selectCat(game, '', first)
  }
}
