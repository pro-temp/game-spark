import { images } from './widgets.js'
import { TAU } from './data.js'

export function sprite(c, id, x, y, size) {
  const image = images[id]
  const scale = size / Math.max(image.width, image.height)
  const w = image.width * scale, h = image.height * scale
  c.drawImage(image, x - w / 2, y - h / 2, w, h)
}

export function turn(c, id, x, y, size, radians, flip = false) {
  c.save()
  c.translate(x, y)
  if (flip) c.scale(-1, 1)
  if (radians) c.rotate(radians)
  sprite(c, id, 0, 0, size)
  c.restore()
}

export function circle(c, x, y, r, fill, line, width = 2) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  if (fill) { c.fillStyle = fill; c.fill() }
  if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke() }
}

export function shadow(c, x, y, r) {
  c.fillStyle = '#0c092e80'
  c.beginPath()
  c.ellipse(x, y, r, r * .3, 0, 0, TAU)
  c.fill()
}

export function sparkle(c, x, y, size, color) {
  c.fillStyle = color
  c.beginPath()
  c.moveTo(x, y - size)
  c.lineTo(x + size * .26, y - size * .22)
  c.lineTo(x + size * .84, y)
  c.lineTo(x + size * .26, y + size * .22)
  c.lineTo(x, y + size)
  c.lineTo(x - size * .26, y + size * .22)
  c.lineTo(x - size * .84, y)
  c.lineTo(x - size * .26, y - size * .22)
  c.fill()
}

const lights = new Map()
export function glow(c, x, y, r, color) {
  if (!lights.has(color)) {
    const dot = document.createElement('canvas')
    dot.width = dot.height = 128
    const brush = dot.getContext('2d')
    const gradient = brush.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, color + 'a6')
    gradient.addColorStop(.44, color + '42')
    gradient.addColorStop(1, color + '00')
    brush.fillStyle = gradient
    brush.fillRect(0, 0, 128, 128)
    lights.set(color, dot)
  }
  c.drawImage(lights.get(color), x - r, y - r, 2 * r, 2 * r)
}

export function rays(c, x, y, r, spin, color) {
  c.save()
  c.translate(x, y)
  c.rotate(spin)
  c.fillStyle = color
  for (let i = 0; i < 11; i++) {
    c.rotate(TAU / 11)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(-r * .09, r)
    c.lineTo(r * .09, r)
    c.fill()
  }
  c.restore()
}

function hash(x, y) {
  let h = Math.imul(x, 7541639) ^ Math.imul(y, 298357)
  h = Math.imul(h ^ h >>> 13, 0x5bd1e995)
  return (h ^ h >>> 15) >>> 0
}

// Keep the camera free to roam and the scenery stable when backtracking.
// Mirrored edges give the painted pavement continuous seams in both axes.
export function terrain(c, g, view) {
  if (g.flags.includes('mirror')) {
    c.save()
    c.scale(-1, 1)
    field(c, g, { left: -view.left - view.w, top: view.top, w: view.w, h: view.h, light: view.light }, -g.p.x)
    c.restore()
  } else field(c, g, view, g.p.x)
  if (g.room) {
    const { x, y } = g.room
    c.fillStyle = '#100e37aa'
    c.fillRect(view.left, view.top, view.w, view.h)
    glow(c, x, y, 490, '#5843a2')
    circle(c, x, y, 435, '#30215775', '#a9e4fb', 5)
    circle(c, x, y, 411, null, '#aeccff7e')
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36 + g.time * .024
      sparkle(c, x + Math.cos(a) * 423, y + Math.sin(a) * 423, i % 3 === 0 ? 12 : 4, '#fff6cd')
    }
  }
}

function field(c, g, view, playerX) {
  const { left, top, w, h, light } = view
  const stage = g.room ? 5 : g.region
  const side = 504
  for (let ix = Math.floor(left / side); ix * side <= left + w; ix++) {
    for (let iy = Math.floor(top / side); iy * side <= top + h; iy++) {
      c.save()
      c.translate((ix + (ix & 1)) * side, (iy + (iy & 1)) * side)
      c.scale(ix & 1 ? -1 : 1, iy & 1 ? -1 : 1)
      c.drawImage(images['tile' + (g.room ? 5 : g.stage)], -.5, -.5, side + 1, side + 1)
      c.restore()
    }
  }
  c.fillStyle = ['#29387625', '#07304921', '#3b1b3b28', '#211b5b2b', '#3a0c356d', '#07344440'][stage]
  c.fillRect(left, top, w, h)
  const pitch = 229
  for (let i = Math.floor((left - 110) / pitch); i * pitch <= left + w + 72; i++) {
    for (let j = Math.floor((top - 110) / pitch); j * pitch <= top + h + 80; j++) {
      const bits = hash(i + 73, j + 157)
      const x = i * pitch + (bits >> 3 & 127), y = j * pitch + (bits >> 10 & 127)
      const k = bits & 3, size = 57 + (bits >> 20 & 31)
      if (bits % 6 === 0 || !i && !j) continue
      const near = (x - playerX) ** 2 + (y - g.p.y) ** 2 < 88 ** 2
      c.globalAlpha = near ? .27 : .82
      shadow(c, x, y + size * .39, size * .47)
      const prop = stage === 4 ? ['prop2', 'prop1', 'stall', 'prop7'][k] :
        stage === 5 ? ['prop12', 'prop14', 'prop15', 'prop0'][k] : 'prop' + (stage * 4 + k)
      sprite(c, prop, x, y, size)
      if (!light) {
        if (stage === 0 && (k === 0 || k === 2) || stage === 2 && k === 3) {
          glow(c, x + (k === 2 ? size * .23 : 0), y, 92 + 6 * Math.sin(g.time * 2 + x), '#ff9045')
        }
        if (stage === 3 && (k === 0 || k === 3)) glow(c, x, y, size * 1.32, '#a584ff')
      }
      c.globalAlpha = 1
    }
  }
  if (light) return
  if (g.dawn) {
    c.fillStyle = '#610e396b'
    c.fillRect(left, top, w, h)
  }
  const duration = [33, 495, 47, 14, 75, 21][stage]
  const count = stage === 1 ? 105 : 35
  c.save()
  c.translate(left, top)
  c.fillStyle = stage === 2 ? '#ff9348' : '#ffb3c7'
  c.strokeStyle = '#a7deff4a'
  c.lineWidth = 1.2
  c.beginPath()
  for (let i = 0; i < count; i++) {
    const x = ((i * 743 - left * .57 - g.time * duration * .37) % w + w) % w
    const y = ((i * 313 - top * .57 + g.time * duration) % h + h) % h
    if (stage === 1) { c.moveTo(x, y); c.lineTo(x - 6, y + 18) }
    else {
      const a = g.time * 1.8 + i
      c.globalAlpha = .45 + .3 * Math.sin(a)
      if (stage === 3 || stage === 5) sparkle(c, x, y, 5, '#fff7d2')
      else {
        c.beginPath()
        c.ellipse(x + 8 * Math.sin(a), y, 4.2, 1.7, a, 0, TAU)
        c.fill()
      }
    }
  }
  if (stage === 1) c.stroke()
  c.restore()
}
