import { talents } from '../data.js'
import { Audio } from '../audio.js'
import { snapshot } from '../checkpoint.js'
import { readSave, persist, switchSlot } from '../progress.js'
import { newLists } from '../browse.js'

export function createGame() {
  const save = readSave()
  return {
    save, audio: new Audio(save.settings), stamp: 0, accumulator: 0,
    lists: newLists(), detail: '',
    screen: 'loading', history: [], tab: 'arms', config: null, query: '',
    albumQuery: '', albumTop: 0, campTab: 'gear', mentor: save.hero, talent: Object.keys(talents)[0], shopTop: 0,
    street: 0, walker: null, run: null, demo: false, pilot: null, report: null, hud: null, view: null
  }
}

// Slot changes replace the complete profile. Screens and actions always
// read game.save at the time of the event, including keyboard shortcuts.
export function selectSlot(game, index) {
  const selected = switchSlot(game.save, index)
  if (selected === game.save) return false
  game.save = selected
  game.audio.settings = selected.settings
  game.audio.apply()
  game.mentor = selected.hero
  game.config = null
  game.lists = newLists()
  game.detail = ''
  game.query = game.albumQuery = ''
  game.albumTop = 0
  return true
}

export function checkpoint(game) {
  const { save } = game
  const g = game.run
  if (!g || game.demo || g.outcome || save.temporary) return
  const owner = g.story ? save.story : save
  owner.active = JSON.stringify(snapshot(g))
  persist(save)
}
