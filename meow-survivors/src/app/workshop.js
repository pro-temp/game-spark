import { ui, heroes, camp, trail } from '../copy.js'
import { $, fill } from '../widgets.js'
import { talents } from '../data.js'
import { buy, refund, invested, unlocked } from '../progress.js'
import { modeOptions } from '../routes.js'
import { maxSlots, refine, removePearls, train, resetTraining, toggleExclusion, hasOath, password, secrets, outfitOpen } from '../collection.js'
import { expansions, togglePack } from '../expansions.js'
import * as lodge from '../camp.js'
import * as menus from '../menus.js'
import { show, refresh, notice } from './screens.js'
import { back } from './session.js'

function workshop(game, tab) {
  game.campTab = tab
  game.lists.camp = lodge.firstGearList(game.screen === 'journal' ? game.lists.journal.source : 'base')
  game.mentor = tab === 'gear' ? game.save.hero : game.config.hero
  show(game, 'camp')
}

export const workshopActions = {
  camp: game => workshop(game, 'gear'),
  mentor: game => workshop(game, 'training'),
  deck: game => workshop(game, 'oaths'),
  showExcluded(game, { id }) {
    const { save } = game
    game.campTab = 'gear'
    game.lists.camp = lodge.gearListFor(id)
    game.mentor = save.hero
    show(game, 'camp')
    $('overlay').querySelector(`[data-act="exclude"][data-id="${id}"]`).focus()
  },
  campTab(game, { id }) {
    game.campTab = id
    game.lists.camp.page = 0
    return show(game, 'camp', false)
  },
  packs(game) {
    if (!expansions.length) return
    game.detail = expansions[0].id
    return show(game, 'packs')
  },
  packDetail(game, { id }) {
    game.detail = game.detail === id ? '' : id
    return show(game, 'packs', false)
  },
  packGear(game, { id }) {
    const { save } = game
    game.campTab = 'gear'
    game.lists.camp = lodge.firstGearList(id)
    game.mentor = save.hero
    if (game.history[game.history.length - 1] === 'camp') return back(game)
    return show(game, 'camp')
  },
  togglePack(game, { id }) {
    const { save } = game
    if (game.screen !== 'packs' || !togglePack(save, id)) return
    refresh(game)
    $('overlay').querySelector(`button[data-act="togglePack"][data-id="${id}"]`).focus({ preventScroll: true })
  },
  recipes: game => $('overlay').querySelector('#forge-heading').scrollIntoView({ block: 'start' }),
  exclude(game, { id }) {
    const { save } = game
    if (!toggleExclusion(save, game.campTab, id)) return notice(camp.retain)
    return refresh(game)
  },
  restorePool(game) {
    const { save } = game
    save.excluded[game.campTab] = []
    return refresh(game)
  },
  train(game, { id }) {
    const { save } = game
    if (train(save, game.mentor, id)) refresh(game)
  },
  refine(game) {
    const { save } = game
    const pearl = refine(save, game.mentor)
    if (!pearl) return
    refresh(game)
    return notice(trail.pearl[pearl])
  },
  removePearls(game) {
    const { save } = game
    removePearls(save, game.mentor)
    return refresh(game)
  },
  untrain(game) {
    const { save } = game
    resetTraining(save, game.mentor)
    return refresh(game)
  },
  dress(game, { id }) {
    const { save } = game
    if (!unlocked(save, game.mentor) || !outfitOpen(save, id)) return
    save.outfits[game.mentor] = id
    return refresh(game)
  },
  oath(game, { id }) {
    const { save } = game
    if (!hasOath(save, id)) return
    save.oath = save.oath === id ? '' : id
    return refresh(game)
  },
  password(game) {
    const { save } = game
    const key = password(save, $('phrase').value)
    if (!key) return notice(camp.invalid)
    refresh(game)
    return notice(secrets[key] ? camp.secret({ name: heroes[secrets[key].hero][0] }) : trail.spell[key])
  },
  prepare: game => show(game, 'prepare'),
  preference(game, { id }) {
    const { save } = game
    const relic = modeOptions[id]
    if (id === 'randomCard' && !save.options.cards) return notice(trail.disabled)
    if (!save.relics.includes(relic)) return notice(menus.modeUnlock(relic))
    save.options[id] = !save.options[id]
    return refresh(game)
  },
  option(game, { id }) {
    const { save } = game
    const slots = Number(id)
    if (save.relics.includes('compass') && Number.isInteger(slots) && slots >= 0 && slots <= maxSlots(save.relics)) {
      save.limitSlots = slots
      refresh(game)
    }
  },
  shop(game) {
    game.shopTop = 0
    game.talent = Object.keys(talents)[0]
    return show(game, 'shop')
  },
  talent(game, { id }) {
    const { save } = game
    game.talent = id
    for (const tile of $('overlay').querySelectorAll('.talent')) tile.setAttribute('aria-pressed', tile.dataset.id === id)
    const detail = $('overlay').querySelector('.talent-detail')
    detail.innerHTML = menus.talentDetail(save, id)
    fill(detail)
  },
  refund(game) {
    game.shopTop = $('overlay').querySelector('.sheet').scrollTop
    return show(game, 'refund')
  },
  buy(game, { id }) {
    const { save, audio } = game
    if (!buy(save, id)) return notice(ui.poor)
    game.shopTop = $('overlay').querySelector('.sheet').scrollTop
    audio.play('coin')
    return show(game, 'shop')
  },
  reset(game) {
    const { save } = game
    const n = invested(save)
    refund(save)
    back(game)
    return notice(ui.refunded({ n }))
  }
}
