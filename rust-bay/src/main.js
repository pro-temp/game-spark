import { STEP } from './harbor.js'
import { Game } from './game.js'
import { Sound } from './audio.js'
import { load, save, record, unlocked } from './log.js'
import { View } from './view.js'
import { Overlay } from './overlay.js'
import { Controls } from './controls.js'
import { Hud } from './interface.js'
import { Demonstration } from './demo.js'

const log = load()
const sound = new Sound(log.sound)
const canvas = document.getElementById('world')
const loading = document.getElementById('loading')
const take = document.getElementById('take')
let demo = location.hash === '#demo' ? new Demonstration() : null
let practice = !!demo
let needsGesture = practice && log.sound
let game = new Game(demo ? 0 : log.index)
let mode = demo ? 'play' : 'ready'
let previous = performance.now(), accumulator = 0, endTime = 0
const hud = new Hud(log, command)
const ink = new Overlay(document.getElementById('ink'))
let view, controls

function start(index, ready, preview = false) {
  hud.close()
  controls.clear()
  ink.labels.length = 0
  ink.rewards.length = 0
  ink.lastPickup = -1
  sound.silence()
  if (mode !== 'ready' || game.index !== index) {
    game = new Game(index)
    view.reset(game)
  }
  demo = preview ? new Demonstration() : null
  needsGesture = false
  hud.sound()
  practice = preview
  take.hidden = !demo
  if (!practice && location.hash === '#demo') history.replaceState(null, '', location.href.split('#')[0])
  if (!practice && log.index !== index) {
    log.index = index
    save(log)
  }
  mode = ready ? 'ready' : 'play'
  hud.mode(mode, game)
  hud.update(game)
  previous = performance.now()
  accumulator = 0
  endTime = 0
  view.frame.follow(game, ready, 1, 0)
}

function takeOver() {
  if (!demo) return
  demo = null
  take.hidden = true
  needsGesture = false
  hud.sound()
  sound.unlock()
}

function pause() {
  if (mode !== 'play' || hud.panel.open) return
  controls.clear()
  sound.silence()
  hud.paused(game)
}

function command(id) {
  if (id === 'sound') {
    log.sound = needsGesture || !log.sound
    sound.enabled = log.sound
    if (!log.sound) sound.silence()
    hud.sound()
    save(log)
  }
  if (needsGesture) {
    needsGesture = false
    hud.sound()
  }
  if (id === 'motion') {
    log.motion = !log.motion
    save(log)
  }
  sound.unlock()
  if (id !== 'pause') sound.play('ui', 0.48)
  switch (id) {
    case 'take': takeOver(); break
    case 'demo': start(0, false, true); break
    case 'sound': case 'motion':
      if (hud.current === 'pause') hud.paused(game)
      if (hud.current === 'guide') hud.guide(game)
      break
    case 'guide': hud.guide(game); break
    case 'sectors': hud.sectors(game); break
    case 'pause': pause(); break
    case 'start': case 'restart': start(game.index, false); break
    case 'home': start(practice ? log.index : game.index, true); break
    case 'next':
      if (game.index < unlocked(log)) start(game.index + 1, true)
      break
    case 'resume':
      hud.close()
      previous = performance.now()
      break
    case 'close':
      if (hud.current === 'guide' && mode === 'play') hud.paused(game)
      else if (hud.current === 'sectors' && mode === 'end') hud.result(game, practice)
      else if (hud.current === 'result') start(practice ? log.index : game.index, true)
      else {
        hud.close()
        previous = performance.now()
      }
      break
    default:
      if (id.startsWith('sector-')) {
        const index = Number(id.slice(7))
        if (index >= 0 && index <= unlocked(log)) start(index, true)
      }
  }
}

function render(dt) {
  view.draw(game, mode === 'ready', dt, log.motion, controls.goal)
  ink.draw(game, view, controls, dt, mode === 'ready', log.motion)
  game.events.length = 0
}

function frame(now) {
  const dt = Math.min(0.1, Math.max(0, (now - previous) / 1000))
  // Conserve power on the animated start screen. Combat still renders every frame.
  if (mode === 'ready' && dt < 0.032) {
    requestAnimationFrame(frame)
    return
  }
  previous = now
  if (!hud.panel.open && !document.hidden) {
    if (mode === 'play') {
      accumulator += dt
      const before = game.tick
      while (accumulator >= STEP && !game.outcome) {
        if (demo) demo.step(game)
        else game.step(controls)
        accumulator -= STEP
      }
      if (before !== game.tick) hud.update(game)
      sound.events(game)
      if (game.outcome) {
        controls.clear()
        mode = 'end'
        if (game.outcome === 'won' && !practice) record(game, log)
        take.hidden = true
        hud.mode(mode, game)
      }
    }
    render(dt)
    if (mode === 'end') {
      endTime += dt
      if (endTime > 1.2) hud.result(game, practice)
    }
  }
  requestAnimationFrame(frame)
}

function init() {
  if (!canvas.getContext('webgl2', {antialias: true, powerPreference: 'high-performance'})) {
    document.getElementById('stage').inert = true
    loading.textContent = '锈湾防线需要支持 WebGL 2 的浏览器，请开启硬件加速后刷新。'
    return
  }
  view = new View(canvas, game)
  controls = new Controls(canvas, view, {
    modal: () => hud.panel.open, playing: () => mode === 'play', ready: () => mode === 'ready',
    game: () => game, command, take: takeOver
  })
  window.addEventListener('resize', () => {
    controls.clear()
    view.resize()
    ink.resize()
    render(0)
  })
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
    previous = performance.now()
  })
  canvas.addEventListener('webglcontextlost', pause)
  hud.mode(mode, game)
  take.hidden = !demo
  hud.sound(!needsGesture && log.sound)
  hud.update(game)
  view.frame.follow(game, !demo, 1, 0)
  render(0)
  loading.hidden = true
  requestAnimationFrame(frame)
}

init()
