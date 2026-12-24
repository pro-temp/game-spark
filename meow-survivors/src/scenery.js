import { images } from './widgets.js'
import { sideTrip } from './routes.js'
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

// All creatures cast the same ellipse. Rasterize once, including a small
// transparent margin so the edge stays smooth at fractional camera positions.
let shade
export function shadow(c, x, y, r) {
  if (!shade) {
    shade = document.createElement('canvas')
    shade.width = 88
    shade.height = 32
    const brush = shade.getContext('2d')
    brush.fillStyle = '#0c092e80'
    brush.ellipse(44, 16, 40, 12, 0, 0, TAU)
    brush.fill()
  }
  c.drawImage(shade, x - r * 1.1, y - r * .4, r * 2.2, r * .8)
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
  if (g.turn) {
    c.save()
    c.scale(-1, -1)
    field(c, g, { left: -view.left - view.w, top: -view.top - view.h, w: view.w, h: view.h, light: view.light }, -g.p.x)
    c.restore()
  } else field(c, g, view, g.p.x)
  if (!g.room && !g.dive) drawWalls(c, g, view)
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

const landmarks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 8, 14, 15]
function drawWalls(c, g, view) {
  const { width, height, walls } = g.bounds
  const { left, top, w, h } = view
  const tint = g.map.color
  function ridge(x, y, span, depth, rail) {
    if (x > left + w || y > top + h || x + span < left || y + depth < top) return
    c.fillStyle = '#100b24a6'
    c.fillRect(x - 4, y + 7, span + 8, depth + 4)
    c.fillStyle = rail ? '#0b103099' : '#21234a'
    c.fillRect(x, y, span, depth)
    c.lineWidth = 2
    c.strokeStyle = tint + 'd8'
    c.strokeRect(x, y, span, depth)
    c.fillStyle = tint + '40'
    c.fillRect(x + 3, y + 3, span - 6, depth - 11)
    c.strokeStyle = '#111430aa'
    const wide = span > depth
    const length = wide ? span : depth
    const steps = Math.max(1, Math.ceil(length / 76))
    for (let i = 0; i < steps; i++) {
      const u = length * (i + .5) / steps
      const cx = x + (wide ? u : span * .5), cy = y + (wide ? depth * .5 : u)
      if (i) {
        c.beginPath()
        const edge = i * length / steps
        c.moveTo(x + (wide ? edge : 1), y + (wide ? 1 : edge))
        c.lineTo(x + (wide ? edge : span - 1), y + (wide ? depth - 1 : edge))
        c.stroke()
      }
      if (rail) {
        if (i % 4 === 0 && g.stage >= 8) sprite(c, 'garden' + landmarks[g.stage - 8], cx, cy - 6, 50)
        else sparkle(c, cx, cy, 7, tint)
      } else if (g.stage < 8) {
        sprite(c, 'prop' + (g.region % 4 * 4 + (i % 2 ? 2 : 1)), cx, cy - 5, Math.min(79, span - 5, depth - 3))
      } else {
        const size = Math.min(107, span * 1.22, depth * 1.22)
        sprite(c, 'garden' + landmarks[g.stage - 8], cx, cy - 5, size)
      }
    }
  }
  for (const b of walls) ridge(b.x - b.w, b.y - b.h, b.w * 2, b.h * 2, false)
  // Draw the outside pavement as a dark precipice and cap each walkable edge.
  for (const sign of [-1, 1]) {
    c.fillStyle = '#0e1134c2'
    if (width) {
      c.fillRect(width * sign, top, sign * w, h)
      ridge(sign > 0 ? width : -width - 38, Math.floor(top / 76) * 76, 38, Math.ceil(h / 76 + 1) * 76, true)
    }
    c.fillStyle = '#0e1134c2'
    if (height) {
      c.fillRect(left, sign * height, w, sign * h)
      ridge(Math.floor(left / 76) * 76, sign > 0 ? height : -height - 38, Math.ceil(w / 76 + 1) * 76, 38, true)
    }
  }
}

function field(c, g, view, playerX) {
  const { left, top, w, h, light } = view
  const stage = g.room || g.dive ? 5 : g.region
  const side = 504
  for (let ix = Math.floor(left / side); ix * side <= left + w; ix++) {
    for (let iy = Math.floor(top / side); iy * side <= top + h; iy++) {
      c.save()
      c.translate((ix + (ix & 1)) * side, (iy + (iy & 1)) * side)
      c.scale(ix & 1 ? -1 : 1, iy & 1 ? -1 : 1)
      c.drawImage(images['tile' + (g.dive ? sideTrip.tile : g.room ? 5 : g.stage)], -.5, -.5, side + 1, side + 1)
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
      const near = (x - playerX) ** 2 + (y - (g.turn ? -g.p.y : g.p.y)) ** 2 < 88 ** 2
      c.globalAlpha = near ? .27 : .82
      shadow(c, x, y + size * .39, size * .47)
      const accent = g.stage >= 8 && !g.dive && !g.room && k !== 2
      const prop = accent ? 'garden' + landmarks[g.stage - 8] : stage === 4 ? ['prop2', 'prop1', 'stall', 'prop7'][k] :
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
