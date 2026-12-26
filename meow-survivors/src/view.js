import { TAU, clamp, distance2, REAPER, KEEPER, dropIcon } from './data.js'
import { $, catFrame } from './widgets.js'
import { drawTrain, terrain, sprite, turn, glow, rays, shadow, circle, sparkle } from './scenery.js'
import { Effects, warning, bar, floating } from './effects.js'
import { beside, resting, running, zooming } from './traits.js'
import { ui, arms, peakText } from './copy.js'
import { peakGuide } from './expansions/cloudPeak/landscape.js'
import { peakTypes } from './expansions/cloudPeak/catalog.js'
import { satellites } from './attacks.js'
import { placeIcon } from './hud.js'
import { visibleSite } from './exploration.js'

import { area, projectile, satellite, fields } from './vfx.js'
import { knots } from './trails.js'

const bob = t => Math.sin(t * 3.8) * 4

function treasure(c, d, t, light) {
  const { id, x, y } = d
  const chest = ['chest', 'choice', 'evoBox', 'creel', 'charmBox'].includes(id)
  if (id === 'xp' || id === 'coin') {
    const size = id === 'coin' ? 24 : d.value > 5 ? 26 : d.value > 1 ? 19 : 14
    if (d.packed) {
      glow(c, x, y, 47, '#ff598e')
      circle(c, x, y, 17 + bob(t) * .4, '#ff598e55', '#ffb99c', 2)
      if (!light) rays(c, x, y, 31, t, '#f791b868')
    } else if (d.value > 5) glow(c, x, y, size * 1.2, '#66c9ff')
    sprite(c, id, x, y, size)
    return
  }
  const tint = id === 'choice' ? '#e186ff' : d.source === 'elite' ? '#a8d9ff' :
    chest || id === 'fever' ? '#ffcb49' : id === 'can' ? '#ff94af' : '#70ffe0'
  shadow(c, x, y + 15, 21)
  if (!light) {
    if (chest) rays(c, x, y, 58, t, tint + '40')
    glow(c, x, y, 64, tint)
  }
  if (chest) circle(c, x, y, 28, tint + '24', tint, 2)
  sprite(c, dropIcon(d), x, y - 7 + bob(t + x), chest ? 50 : 40)
  if (id === 'fever' || id === 'choice') {
    for (let i = 0; i < 3; i++) {
      const a = t * 2 + i * TAU / 3
      sprite(c, id === 'fever' ? 'coin' : ['star', 'feather', 'paw'][i], x + 26 * Math.cos(a), y - 6 + 22 * Math.sin(a), 18)
    }
  }
  sparkle(c, x + 22, y - 18, 8 + bob(t), '#fff4cc')
}

function box(c, cat, time, ticks) {
  const { x, y } = cat
  circle(c, x, y, 82, '#48fcd916', '#9afedcbd', 2)
  if (cat.saved > 0) {
    c.beginPath()
    c.arc(x, y, 82, -Math.PI / 2, cat.saved / ticks * TAU - Math.PI / 2)
    c.strokeStyle = '#8affbc'
    c.lineWidth = 8
    c.stroke()
  }
  glow(c, x, y - 10, 92, '#ffda75')
  shadow(c, x, y + 26, 32)
  sprite(c, cat.id, x - 6, y - 25 + bob(time), 61)
  sprite(c, 'box', x, y + 6, 68)
  sparkle(c, x + 28, y - 40, 10, '#ffdd66')
}

function landmark(c, site, g) {
  const { x, y, kind } = site
  const time = g.time
  if (!visibleSite(g, site)) return
  if (kind === 'cloudPad') {
    const tint = site.id === 'jadePad' ? '#7df9c4' : site.id === 'mistPad' ? '#89dcff' : '#ffc06b'
    glow(c, x, y, 111, tint)
    sprite(c, site.id, x, y, 119)
    if (distance2(g.p, site) < 43 ** 2 && !g.p.moving) {
      c.beginPath()
      c.arc(x, y, 52, -Math.PI / 2, -Math.PI / 2 + Math.min(1, g.motionTicks / 24) * TAU)
      c.strokeStyle = '#fff5a7'
      c.lineWidth = 4
      c.stroke()
    }
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + time * .63
      sparkle(c, x + Math.cos(a) * 46, y + Math.sin(a) * 28 - 9, 4 + Math.sin(a * 3), '#fffcd2')
    }
    return
  }
  if (kind === 'cloudSeal' || kind === 'abyssGate' || kind === 'altar') {
    if (site.done) return
    const seal = kind === 'cloudSeal'
    const active = seal ? [g, ...g.members].some(cat => !cat.outcome && cat.arms.some(w => w.id === site.weapon && w.evolved)) :
      kind === 'altar' ? g.peak.seals.length === 3 : site.index === g.abyssGates
    const tint = active ? '#ffe480' : '#ccaaff'
    const size = kind === 'altar' ? 171 : 123
    circle(c, x, y, size * .67, tint + '20', tint, 2.4)
    glow(c, x, y, size * 1.25, tint)
    if (active) rays(c, x, y, size, g.motionTime * .7, '#ffdd604a')
    for (let i = 0; i < 9; i++) {
      const a = g.motionTime * .52 + TAU * i / 9
      sparkle(c, x + size * .67 * Math.cos(a), y + size * .67 * Math.sin(a), 7, tint)
    }
    shadow(c, x, y + 36, 55)
    sprite(c, site.id, x, y - 14 + bob(time), size)
    if (seal) {
      circle(c, x, y - 95, 25, '#142142eb', tint, 2)
      sprite(c, 'evo-' + site.weapon, x, y - 95, 42)
      floating(c, arms[site.weapon][2], x, y + 69, tint, 16)
    } else if (kind === 'altar') floating(c, active ? peakText.summon : peakText.core, x, y + 92, tint, 17)
    return
  }
  if (kind === 'beacon' || kind === 'spark' || kind === 'mark') {
    const active = kind === 'mark' ? site.index === g.tokens : kind === 'beacon' ? site.index === g.beacons && g.elapsed >= site.at : site.index === g.room.lit
    const tint = site.done ? '#9affe2' : active ? '#ffb453' : '#b4bbde'
    circle(c, x, y, 46, tint + '25', tint, 2.2)
    if (active) rays(c, x, y, 79, time * .38, '#ffdf6938')
    glow(c, x, y, active ? 106 : 42, tint)
    if (!active && !site.done) c.globalAlpha = .38
    sprite(c, site.done ? 'lit' : placeIcon(site), x, y - 12 + bob(time), 62)
    c.globalAlpha = 1
    floating(c, String(site.index + 1), x, y + 29, '#fff1b8', 19)
    return
  }
  const tower = kind === 'tower', relic = kind === 'relic'
  if (site.done && !tower) return
  const tint = site.done ? '#73ffdb' : tower ? '#ff775e' : relic ? '#ffdd69' : '#95fafd'
  const r = tower ? 62 : kind === 'shop' ? 56 : 39
  if (kind === 'passage' || kind === 'exit' || kind === 'gate') {
    rays(c, x, y, 85, time * .35, '#cd7cff60')
    circle(c, x, y, 52 + bob(time), '#170e30bf', '#db8fff', 3)
  }
  circle(c, x, y, r, tint + '19', tint, 2)
  glow(c, x, y - 18, r * 1.7, tint)
  if (relic) rays(c, x, y - 16, 68, time, '#fff47a57')
  shadow(c, x, y + r / 2, r * .64)
  sprite(c, placeIcon(site), x, y - 14 + (tower ? 0 : bob(time)), r * 1.68)
  if (!tower) sparkle(c, x + r * .6, y - r, 9 + bob(time), '#fff8bc')
}

// The same small creatures can appear hundreds of times in one frame.
// Cache their walk and shadow together, leaving wind-ups, launches, bosses
// and combat overlays on their original, continuously animated paths.
const walkFrames = 13
function gaitSheet(type, r, air, scale) {
  const sheet = document.createElement('canvas')
  const w = 2 * Math.ceil((1.61 * r + 2) * scale)
  const lift = Math.ceil((air ? 12 : .2 * r) * scale)
  const h = w + lift
  sheet.width = w * walkFrames
  sheet.height = 2 * h
  const brush = sheet.getContext('2d')
  for (let i = 0; i < walkFrames; i++) {
    const phase = 2 * i / (walkFrames - 1) - 1
    const step = air ? 7 + phase * 5 : Math.abs(phase) * r * .2
    for (let j = 0; j < 2; j++) {
      brush.setTransform(scale, 0, 0, scale, (i + .5) * w, j * h + w / 2 + lift)
      shadow(brush, 0, r * .85, r * 1.05)
      turn(brush, 'foe' + type, 0, -step, r * 2.84, phase * .073, j === 1)
    }
  }
  return { sheet, w, h, width: w / scale, height: h / scale, center: (w / 2 + lift) / scale }
}

function opponent(c, e, g, light, crowd) {
  const { x, y, r, type, angle } = e
  if (e.lantern) {
    shadow(c, x, y + 19, 16)
    glow(c, x, y, 58 + bob(g.time), '#ffae31')
    turn(c, 'lantern', x, y - 5 + bob(g.time + x), 48, Math.sin(g.time * 2 + x) * .16)
    sparkle(c, x + 17, y - 18, 5 + bob(g.time), '#fff6bc')
    return
  }
  const walk = g.freeze > 0 ? .5 : Math.sin(g.time * (8 + e.speed * .042) + angle)
  const air = type === 1 || type === 6 || type === 8 || type === 15 ||
    type === peakTypes.lantern || type === peakTypes.owl || type === peakTypes.bat
  const airborne = e.lifted && g.tick - e.lifted < 27
  const jump = airborne ? 38 * Math.sin(Math.PI * (g.tick - e.lifted) / 27) :
    air ? 7 + walk * 5 : Math.abs(walk) * r * .2
  const size = r * (e.boss ? 2.95 : 2.84)
  if (e.elite || e.boss) {
    circle(c, x, y, r + 6, '#ff555525', e.elite ? '#ffbb48' : '#fd6964', 3)
    glow(c, x, y, size, e.elite ? '#ffbf46' : '#ff4646')
  }
  const rushing = e.wind > 0 || e.rush > 0
  const flip = rushing ? Math.cos(e.heading) > 0 : x < g.p.x
  if (crowd && !e.boss && type !== KEEPER && !e.elite && !e.scout && !rushing && !airborne && !e.pacified) {
    if (!crowd.sheets[type]) crowd.sheets[type] = gaitSheet(type, r, air, crowd.scale)
    const { sheet, w, h, width, height, center } = crowd.sheets[type]
    const pose = Math.round((walk + 1) * (walkFrames - 1) * .5)
    c.drawImage(sheet, pose * w, flip ? h : 0, w, h, x - width / 2, y - center, width, height)
  } else {
    if (!light) shadow(c, x, y + r * .85, r * 1.05)
    const art = type === REAPER && e.phase > 0 ? 'rage' : type === 20 && e.phase === 2 ? 'lionDawn' : 'foe' + type
    if (e.pacified) c.globalAlpha = .58
    turn(c, art, x, y - jump, size, e.wind > 0 ? -.21 : walk * .073, flip)
    if (e.pacified) {
      c.globalAlpha = 1
      if (!light) sprite(c, 'mercy', x + r * .85, y - jump - r, 13)
    }
  }
  if (e.flash || g.freeze > 0 || e.slow > 0) {
    if (e.flash > .02) sparkle(c, x + (flip ? 1 : -1) * r * .64, y + r * .26, Math.min(14, r), '#fff9cae0')
    else circle(c, x, y - 5, r * 1.31, '#74ddff3e', '#b2f6ff92', 1.8)
  }
  if (e.shield > 0) {
    circle(c, x, y - 8, r * 1.61, '#98cfff7a', '#7af8ff', 4)
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + g.time * 2
      sparkle(c, x + Math.cos(a) * r * 1.6, y - 8 + Math.sin(a) * r * 1.6, 10, '#ffffff')
    }
  }
  if (e.elite || type === KEEPER) {
    sprite(c, 'trophy', x, y - r * 1.95 - jump, 21)
    bar(c, x, y + r * 1.26, 53, e.hp / e.max, '#ffb942')
  }
}

function cat(c, g) {
  const p = g.p
  const stride = p.stride * 1.06
  for (const [i, ally] of g.allies.entries()) {
    const frame = Math.floor(stride + g.time * 3.4 + i) % 4
    shadow(c, ally.x, ally.y + 12, 15)
    turn(c, ally.id + frame, ally.x, ally.y - 3, 44, 0, p.facing < 0)
    if (g.neighbors && beside(g, ally)) {
      sprite(c, 'heart', ally.x, ally.y - 30 + bob(g.time + i), 16)
    }
  }
  const frame = p.moving ? Math.floor(stride) % 4 : 3
  const size = ((g.form ? 96 : g.trait.radius ? 70 : 79) + g.meals * 3) * (g.member ? .77 : 1)
  const y = p.y - 9 - g.meals + (p.moving ? 1.4 * Math.cos(stride * Math.PI) : bob(g.time) * .35)
  shadow(c, p.x, p.y + 20, size * .34)
  glow(c, p.x, p.y, 69, g.tick < g.angryUntil ? '#ff5942' : g.surge ? '#ff9a27' : '#ffe379')
  if (p.invuln > 0) circle(c, p.x, p.y - 3, 44, '#a7edff31', '#fff5beea', 2.8)
  if (g.trait.run && running(g) || zooming(g) && p.moving) {
    for (let i = 0; i < 3; i++) {
      const d = 29 + (g.time * 96 + i * 12) % 35
      sparkle(c, p.x - d * p.dx + (i - 1) * 13 * p.dy, p.y - d * p.dy + 9 - (i - 1) * 13 * p.dx,
        10 - d / 9, '#ffed9f')
    }
  }
  const hidden = g.trait.shadow && resting(g)
  if (g.form) {
    const tint = { tiger: '#ff894b', lynx: '#9defff', leopard: '#ce8aff' }[g.form]
    glow(c, p.x, y, 80, tint)
    for (let i = 0; i < 7; i++) {
      const a = g.time * 1.8 + i * TAU / 7
      sparkle(c, p.x + Math.cos(a) * size * .48, y + Math.sin(a) * 36, 6, tint)
    }
  }
  if (hidden) c.globalAlpha = .37
  const frenzy = g.trait.frenzy && g.tick < g.frenzyUntil
  if (frenzy) {
    glow(c, p.x, y, 96, '#ff4b26')
    rays(c, p.x, y, 75, g.motionTime * 1.5, '#ffb43580')
  }
  const spriteId = catFrame(g.hero, frenzy ? 'tiger' : g.form, frame)
  turn(c, spriteId, p.x, y, size, 0, p.facing < 0)
  if (g.outfit !== 'plain') {
    const bow = g.outfit === 'bow'
    turn(c, g.outfit, p.x + p.facing * size * (bow ? .07 : .215), y + size * (bow ? .12 : -.34),
      size * (bow ? .28 : .42), Math.sin(stride) * .08, p.facing < 0)
  }
  if (hidden) {
    c.globalAlpha = 1
    c.save()
    c.beginPath()
    c.ellipse(p.x + p.facing * size * .27, y - size * .15, 14, 6, 0, 0, TAU)
    c.clip()
    turn(c, spriteId, p.x, y, size, 0, p.facing < 0)
    c.restore()
  }
  if (g.trait.nap && resting(g)) {
    for (let i = 0; i < 2; i++) {
      const t = (g.time * .7 + i * .5) % 1
      floating(c, ui.sleeping, p.x + p.facing * (22 + t * 15), y - 27 - t * 22, '#cdeaff', 12 + 8 * t)
    }
  }
  if (g.ward) sprite(c, g.ward, p.x + 23, p.y - 18 + bob(g.motionTime), 18)
  bar(c, p.x, p.y + 32, 51, g.healthRatio, g.pledged ? '#ffd366' : g.healthRatio > .26 ? '#80f5a9' : '#ff696c')
}

function marker(c, pos, id, hue, view) {
  const { left, top, w, h, scale } = view
  const dx = pos.x - left - w / 2, dy = pos.y - top - h / 2
  const r = clamp(18 / scale, 18, 28)
  const xbound = w / 2 - r * 1.8
  const ybound = h / 2 - clamp(106 / scale, 91, h * .29)
  if (Math.abs(dx) < w / 2 - 26 && Math.abs(dy) < h / 2 - 54 / scale) return
  const t = Math.min(xbound / Math.abs(dx), ybound / Math.abs(dy))
  const x = left + w / 2 + dx * t, y = top + h / 2 + dy * t
  c.save()
  c.translate(x, y)
  c.rotate(Math.atan2(dy, dx))
  c.fillStyle = hue
  c.beginPath()
  c.moveTo(r * .74, -r * .7)
  c.lineTo(r * 1.56, 0)
  c.lineTo(r * .74, r * .7)
  c.fill()
  c.restore()
  circle(c, x, y, r, '#15162edf', hue, 2.5)
  sprite(c, id, x, y, r * 1.62)
}

function markers(c, g, view) {
  let nearest, help, loot, elite
  for (const d of g.drops) {
    if (d.id === 'chest' || d.id === 'choice') {
      if (!loot || distance2(d, g.p) < distance2(loot, g.p)) loot = d
    } else if ((d.id === 'can' && g.healthRatio < .55) || d.id === 'gift') {
      if (!help || distance2(d, g.p) < distance2(help, g.p)) help = d
    }
  }
  for (const box of g.boxes) if (!nearest || distance2(box, g.p) < distance2(nearest, g.p)) nearest = box
  for (const e of g.enemies) if (e.elite && (!elite || distance2(e, g.p) < distance2(elite, g.p))) elite = e
  if (g.dawn) {
    if (g.boss) marker(c, g.boss, 'foe16', '#ff4c64', view)
    return
  }
  if (g.room) {
    const target = g.pin || g.sites.find(s => g.room.lit === 3 ? s.kind === 'exit' : s.kind === 'spark' && s.index === g.room.lit)
    marker(c, target, placeIcon(target), '#ffdc67', view)
    return
  }
  if (help && !g.pin) marker(c, help, help.id, '#8aeac3', view)
  if (nearest && !g.pin) marker(c, nearest, nearest.id, '#71ffda', view)
  if (elite) marker(c, elite, 'foe' + elite.type, '#ff7e6a', view)
  if (loot) marker(c, loot, placeIcon(loot), loot.id === 'choice' ? '#ee8cfa' : loot.source === 'elite' ? '#b3dbff' : '#ffe15b', view)
  if (!g.pin) {
    const relic = g.peak && peakGuide(g) || g.sites.find(s => s.kind === 'mark' && s.index === g.tokens && !s.done) ||
      g.sites.find(s => ['relic', 'beacon', 'passage'].includes(s.kind) && !s.done)
    if (relic) marker(c, relic, placeIcon(relic), '#ffdc67', view)
  } else marker(c, g.pin, placeIcon(g.pin), '#85fcff', view)
  if (g.boss) marker(c, g.boss, 'foe' + g.boss.type, '#ff6e65', view)
}

export class View {
  effects = new Effects()
  constructor(canvas, settings) {
    this.canvas = canvas
    this.c = canvas.getContext('2d', { alpha: false })
    this.settings = settings
    this.resize()
  }

  resize() {
    const width = innerWidth, height = innerHeight
    this.scale = Math.min(width / 578, height / 590, Math.max(width / 1190, height / 891))
    this.w = width / this.scale
    this.h = height / this.scale
    this.light = this.settings.light
    this.ratio = Math.min(devicePixelRatio, this.light ? 1 : 2, Math.sqrt((this.light ? 1100000 : 2800000) / (width * height)))
    this.crowd = this.light ? null : { scale: clamp(this.scale * this.ratio * 1.3, 1.5, 2), sheets: [] }
    const canvas = this.canvas
    canvas.width = Math.round(width * this.ratio)
    canvas.height = Math.round(height * this.ratio)
    this.vignette = this.c.createRadialGradient(canvas.width / 2, canvas.height / 2, 0,
      canvas.width / 2, canvas.height / 2, Math.hypot(canvas.width, canvas.height) / 2)
    this.vignette.addColorStop(.32, '#07082500')
    this.vignette.addColorStop(1, '#080c3384')
  }

  visible(obj, padding = 60) {
    return obj.x > this.left - padding && obj.y > this.top - padding &&
      obj.x < this.left + this.w + padding && obj.y < this.top + this.h + padding
  }

  draw(g) {
    const { c, effects, w, h, scale, ratio, light } = this
    const cam = ratio * scale
    this.left = g.p.x - w * .5 + effects.shake * Math.cos(g.time * 158) * 23
    this.top = g.p.y - h * .5 + effects.shake * Math.sin(g.time * 193) * 23
    c.setTransform(cam, 0, 0, cam, -this.left * cam, -this.top * cam)
    c.lineCap = 'round'
    terrain(c, g, this)
    // Endgame crews can have hundreds of shots and dozens of overlapping
    // pools. Keep enemy attacks, warnings and the HUD at full detail.
    const count = g.members.reduce((n, m) => n + m.shots.length, g.shots.length)
    const dense = count > (light ? 54 : 96)
    const pools = []
    const drawZone = (z, soft) => {
      if (!this.visible(z, z.r + 140)) return
      if (z.wait <= 0 && (z.kind === 'pool' || z.kind === 'tea')) pools.push(z)
      else area(c, z, soft)
    }
    const behind = b => this.settings.background && b.r >= 32
    for (const b of g.shots) if (behind(b) && this.visible(b, 155)) projectile(c, b, light, dense)
    for (const w of g.arms) if (w.laid && w.laid.length) knots(c, g, w, light)
    for (const m of g.members) if (!m.outcome) {
      for (const b of m.shots) if (this.visible(b, 155)) projectile(c, b, true, dense)
      for (const z of m.zones) drawZone(z, true)
      for (const w of m.arms) if (w.id === 'ice' || w.id === 'crane') {
        for (const pt of satellites(m, w)) satellite(c, pt, w, m, true)
      }
    }
    for (const z of g.zones) drawZone(z, light)
    fields(c, pools, light)
    if (!g.dawn) {
      for (const d of g.drops) if (this.visible(d)) treasure(c, d, g.time, light)
      for (const site of g.sites) if (this.visible(site, 125)) landmark(c, site, g)
      for (const b of g.boxes) if (this.visible(b, 105)) box(c, b, g.time, g.rescueTicks)
    }
    const crowd = g.enemies.length >= 120 ? this.crowd : null
    for (const e of g.enemies) {
      if (!e.boss && this.visible(e, 97)) opponent(c, e, g, light, crowd)
    }
    for (const b of g.shots) if (!behind(b) && this.visible(b, 155)) projectile(c, b, light, dense)
    for (const w of g.arms) {
      if (w.id !== 'ice' && w.id !== 'crane') continue
      for (const pt of satellites(g, w)) satellite(c, pt, w, g, light)
    }
    effects.draw(c, this)
    for (const h of g.hazards) warning(c, h, 1 - h.time / h.wind)
    for (const e of g.enemies) {
      if (e.wind > 0) warning(c, { x: e.x, y: e.y, angle: e.heading, length: e.range, radius: e.r }, 1 - e.wind / e.prepare)
    }
    for (const e of g.enemies) if (e.boss && this.visible(e, 145)) opponent(c, e, g, light)
    if (g.train) drawTrain(c, g, light)
    for (const m of g.members) if (!m.outcome) cat(c, m)
    cat(c, g)
    for (const b of g.hostile) {
      if (!this.visible(b, 14)) continue
      circle(c, b.x, b.y, b.r + 2.6, '#fa345e', '#581244', 2)
      circle(c, b.x, b.y, b.r - 2, '#ffd4a8')
    }
    c.resetTransform()
    c.fillStyle = this.vignette
    c.fillRect(0, 0, this.canvas.width, this.canvas.height)
    c.setTransform(cam, 0, 0, cam, -this.left * cam, -this.top * cam)
    if (!g.dive) markers(c, g, this)
    if (g.ending) {
      c.fillStyle = 'rgba(255,247,207,' + (1 - g.ending / 135) + ')'
      c.fillRect(this.left, this.top, this.w, this.h)
    }
    $('ouch').style.opacity = effects.damage * 2
  }
}
