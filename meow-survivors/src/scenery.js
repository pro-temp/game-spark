import { images } from './widgets.js'
import { roomTile, sideTrip } from './routes.js'
import { TAU, clamp } from './data.js'
import { mountainZone, zoneAt, hotSpring, springs, windPhase } from './expansions/cloudPeak/landscape.js'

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

// Cache the outlines used when a crowd of friendly casts overlaps. Stroking
// several dozen intersecting circles every frame is costly on integrated GPUs.
const ripples = new Map()
export function ripple(c, x, y, r, color, pool = false) {
  const key = color + (pool ? 'pool' : '')
  if (!ripples.has(key)) {
    const ring = document.createElement('canvas')
    ring.width = ring.height = 192
    const brush = ring.getContext('2d')
    if (pool) {
      const tint = brush.createRadialGradient(96, 96, 0, 96, 96, 94)
      tint.addColorStop(0, color + '34')
      tint.addColorStop(.82, color + '10')
      tint.addColorStop(1, color + '25')
      circle(brush, 96, 96, 94, tint, color + '60', 1.2)
    } else circle(brush, 96, 96, 94, '', color, 1.7)
    ripples.set(key, ring)
  }
  const size = r * 96 / 94
  c.drawImage(ripples.get(key), x - size, y - size, 2 * size, 2 * size)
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
  if (!g.room && !g.dive) {
    if (g.bonus === 'rail' || g.challenge === 'kiln') tracks(c, g, view)
    drawWalls(c, g, view)
  }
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

function tracks(c, g, view) {
  const sign = g.turn ? -1 : 1
  for (const site of g.sites) {
    if (site.kind !== 'lever' || site.y < view.top - 60 || site.y > view.top + view.h + 60) continue
    const start = Math.max(view.left, site.x - (g.turn ? 1590 : 610))
    const end = Math.min(view.left + view.w, site.x + (g.turn ? 610 : 1590))
    if (start >= end) continue
    c.fillStyle = '#14192e47'
    for (let x = Math.ceil(start / 41) * 41; x < end; x += 41) c.fillRect(x, site.y - 27, 8, 57)
    for (const y of [site.y - 18, site.y + 18]) {
      c.fillStyle = '#0e183877'
      c.fillRect(start, y - 3, end - start, 7)
      c.fillStyle = '#ffc67575'
      c.fillRect(start, y - 3, end - start, 2)
    }
    const fraction = Math.max(0, site.ready - g.tick) / 960
    if (fraction > 0) {
      c.strokeStyle = '#ffb568'
      c.lineWidth = 4
      c.beginPath()
      c.arc(site.x, site.y, 40, -Math.PI / 2, TAU * (.75 - fraction))
      c.stroke()
    } else {
      const run = g.motionTime * 86 % 55
      c.strokeStyle = '#fff2a4a3'
      c.lineWidth = 3
      c.beginPath()
      for (let i = 0; i < 3; i++) {
        const x = site.x + (47 + i * 55 + run) * sign
        c.moveTo(x, site.y - 8)
        c.lineTo(x + sign * 8, site.y)
        c.lineTo(x, site.y + 8)
      }
      c.stroke()
    }
  }
}

// A brass cat tram. The driving wheels rotate with distance so they stop
// with the simulation, including during an upgrade or a checkpoint.
export function drawTrain(c, g, light) {
  const train = g.train
  if (!train) return
  const outline = '#252342'
  c.save()
  c.translate(train.x, train.y)
  c.scale(train.sign, 1)
  const enamel = (top, bottom, bright, base, shade) => {
    const tint = c.createLinearGradient(0, top, 0, bottom)
    tint.addColorStop(0, bright)
    tint.addColorStop(.42, base)
    tint.addColorStop(1, shade)
    return tint
  }
  const stroke = (x, y, endX, endY, color, width) => {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(endX, endY)
    c.stroke()
  }
  const brass = enamel(-57, -45, '#ffed91', '#f7af47', '#993b2f')
  const jade = enamel(-33, 11, '#88ffeb', '#238790', '#165064')
  const amber = enamel(-27, 14, '#fff084', '#ffb23b', '#b54838')
  const pale = '#fff4c9'
  c.lineCap = 'round'
  const panel = (x, y, w, h, radius, fill) => {
    c.fillStyle = fill
    c.strokeStyle = outline
    c.lineWidth = 3
    c.beginPath()
    c.roundRect(x, y, w, h, radius)
    c.fill()
    c.stroke()
  }
  if (!light) {
    glow(c, 60, 0, 116, '#ffb950')
    for (let i = 0; i < 5; i++) {
      const y = 10 - i * 11
      const x = -90 - (train.distance * .7 + i * 29) % 57
      stroke(x, y, -50, y, i % 2 ? '#ffcf7270' : '#adfff876', 2)
    }
    for (let i = 0; i < 7; i++) {
      const t = (train.distance * .0015 + i / 7) % 1
      const x = 17 - t * 207, y = -56 - 61 * t + Math.sin(10 * t) * 6
      c.globalAlpha = .74 * (1 - t)
      circle(c, x, y, 7 + t * 18, '#c8c6d4')
      circle(c, x + 4, y - 4, 5 + t * 15, pale)
      circle(c, x - 4, y - 6, 4 + t * 11, pale)
      sparkle(c, -56 - t * 123, 21 + 8 * Math.sin(17 * t), 5 + 7 * t, '#ffea9a')
    }
    c.globalAlpha = 1
  }
  shadow(c, -8, 28, 76)
  panel(-74, 7, 143, 19, 7, enamel(7, 22, '#ffd174', '#dd7943', '#802f3e'))
  panel(-63, -49, 57, 61, 9, jade)
  panel(-69, -57, 68, 12, 5, brass)
  stroke(-63, -54, -8, -54, pale, 1.8)
  panel(-54, -37, 38, 27, 6, enamel(-37, -10, '#307389', '#afe6ef', '#cfebd2'))
  stroke(-46, -17, -34, -31, '#fffdda99', 5)
  stroke(-37, -15, -26, -29, '#fffdda99', 2)
  stroke(-61, 1, -12, 1, '#ffc858', 3)
  panel(4, -49, 22, 29, 3, amber)
  panel(-1, -57, 32, 12, 4, brass)
  panel(-14, -28, 72, 43, 12, jade)
  stroke(-7, -21, 29, -21, '#b4fff1', 2)
  for (const x of [-2, 19]) {
    stroke(x, -26, x, 10, '#673b37', 6)
    stroke(x, -25, x, 9, amber, 3)
  }
  for (const x of [-57, -21, 8]) circle(c, x, 6, 2, '#ffdf7e', '#87383b', 1)
  const angle = train.distance / 16
  for (const x of [-48, -8, 31]) {
    circle(c, x, 19, 16, outline, '#ffe09b', 3)
    circle(c, x, 19, 11, '#913743', '#db7842')
    for (let i = 0; i < 6; i++) {
      const a = angle + TAU * i / 6
      stroke(x, 19, x + 10 * Math.cos(a), 19 + 10 * Math.sin(a), '#efa752', 2)
    }
  }
  const rx = 5 * Math.cos(angle), ry = 19 + 5 * Math.sin(angle)
  stroke(-48 + rx, ry, 31 + rx, ry, outline, 7)
  stroke(-48 + rx, ry, 31 + rx, ry, '#ffc557', 4)
  for (const x of [-48, -8, 31]) circle(c, x + rx, ry, 4, pale, outline, 1.5)
  c.fillStyle = amber
  c.strokeStyle = outline
  c.lineWidth = 3
  c.beginPath()
  c.moveTo(27, -12)
  c.lineTo(22, -39)
  c.lineTo(44, -28)
  c.lineTo(66, -39)
  c.lineTo(61, -12)
  c.closePath()
  c.fill()
  c.stroke()
  circle(c, 44, -8, 23, amber, outline, 3)
  circle(c, 44, -8, 17, enamel(-26, 9, '#ffd16a', '#fff4bf', '#ffdf98'), '#f8ac4a', 2)
  for (const sign of [-1, 1]) {
    const x = 44 + 7 * sign
    circle(c, x, -11, 3.4, outline)
    circle(c, x - .9, -12.1, 1.1, pale)
    for (const rise of [-2, 3]) stroke(44 + 11 * sign, -5, 44 + 21 * sign, -5 + rise, '#93433a', 1.2)
    c.beginPath()
    c.arc(44 + 2.8 * sign, -4, 2.8, 0, Math.PI)
    c.strokeStyle = '#813433'
    c.lineWidth = 1.5
    c.stroke()
  }
  circle(c, 44, -6, 2.2, '#ab4553')
  sparkle(c, 63, -22, 6, pale)
  c.restore()
}

const districtProps = {
  village: ['riceBags', 'stoneLamp', 'stoneCat', 'villageProp'],
  grove: ['bambooSprig', 'wetRock', 'groveProp', 'bambooSprig'],
  spring: ['snowRock', 'bathSign', 'snowLamp', 'snowPine'],
  temple: ['mapleTree', 'mapleRock', 'templeProp', 'stoneLamp'],
  summit: ['snowLamp', 'snowPine', 'snowRock', 'snowPine'],
  abyss: ['caveSpike', 'abyssProp', 'caveSpike', 'lionStatue']
}
const districtWalls = {
  grove: ['groveProp', 'bambooFence', 'bambooSprig', 'bambooFence'],
  spring: ['snowRock', 'snowLamp', 'snowRock', 'snowPine'],
  temple: ['templePillar', 'shrineFence', 'templeProp', 'shrineFence'],
  summit: ['snowLamp', 'shrineFence', 'shrineFence', 'snowLamp'],
  abyss: ['caveSpike', 'abyssProp', 'caveSpike', 'lionStatue']
}

function drawWalls(c, g, view) {
  const { width, height, walls } = g.bounds
  const { left, top, w, h } = view
  const tint = g.map.color
  function ridge(x, y, span, depth, rail, district) {
    if (x > left + w || y > top + h || x + span < left || y + depth < top) return
    c.fillStyle = '#100b24a6'
    c.fillRect(x - 4, y + 7, span + 8, depth + 4)
    c.fillStyle = rail ? '#0b103099' : district ? '#11193597' : '#21234a'
    c.fillRect(x, y, span, depth)
    c.lineWidth = 2
    c.strokeStyle = tint + (district ? '8c' : 'd8')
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
        if (i % 4 === 0 && !g.map.mixedProps) sprite(c, g.map.prop, cx, cy - 6, 50)
        else sparkle(c, cx, cy, 7, tint)
      } else if (g.map.mixedProps) {
        sprite(c, 'prop' + (g.region % 4 * 4 + (i % 2 ? 2 : 1)), cx, cy - 5, Math.min(79, span - 5, depth - 3))
      } else {
        const size = Math.min(107, span * 1.22, depth * 1.22)
        const prop = district ? districtWalls[district][i % 4] : g.map.prop
        sprite(c, prop, cx, cy - 5, size)
      }
    }
  }
  for (const b of walls) {
    ridge(b.x - b.w, b.y - b.h, b.w * 2, b.h * 2, false, g.peak && zoneAt(g, b))
  }
  if (g.map.layout === 'abyss') {
    c.fillStyle = '#0d0a27de'
    if (top < g.bounds.minY) c.fillRect(left, top, w, g.bounds.minY - top)
    if (top + h > g.bounds.maxY) c.fillRect(left, g.bounds.maxY, w, top + h - g.bounds.maxY)
  }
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

// Blend only at a biome boundary. The repeated floor remains fixed in world
// space while walking, so backtracking retraces the same stones and leaves.
function floors(g, x, y) {
  if (g.map.layout !== 'mountain') return [[images[g.dive ? sideTrip.tile : g.room ? roomTile : g.map.tile], 1]]
  const a = Math.abs(x), b = Math.abs(y)
  const outer = clamp((Math.max(a, b) - 1170) / 500, 0, 1)
  if (!outer) return [[images.villageTile, 1]]
  const side = clamp((a - b + 250) / 500, 0, 1)
  const lateral = x < 0 ? images.groveTile : images.springTile
  const vertical = y < 0 ? images.summitTile : images.templeTile
  const layers = outer < 1 ? [[images.villageTile, 1]] : []
  if (side) layers.push([lateral, outer * side / (1 - outer * (1 - side))])
  if (side < 1) layers.push([vertical, outer * (1 - side)])
  return layers
}

function mountainWeather(c, g, view) {
  const { left, top, w, h, light } = view
  const t = g.motionTime
  const zone = g.peak.zone
  if (zone === 'grove' && top < 174 && top + h > -174) {
    const drift = windPhase(g.tick)
    c.save()
    c.beginPath()
    c.rect(-4530, -165, 3050, 330)
    c.clip()
    c.lineCap = 'round'
    c.lineWidth = 2
    c.strokeStyle = '#acffdf66'
    for (let i = 0; i < 25; i++) {
      const x = left + (i * 103 + 230 * (1 - Math.cos(g.tick * Math.PI / 180))) % w
      const y = -144 + (i * 79) % 284
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x - drift * 26, y + 6, x - drift * 55, y)
      c.stroke()
      if (!light) sparkle(c, x, y, 4, '#dffca1')
    }
    c.restore()
  }
  for (const x of springs) {
    if (x < left - 145 || x > left + w + 145 || top > 145 || top + h < -145) continue
    const warm = hotSpring(g.tick)
    const tint = warm ? '#8effbd' : '#7ed8ff'
    circle(c, x, 0, 132, warm ? '#66efa238' : '#0d5bb34a', tint, 2)
    circle(c, x, 0, 115 + 6 * Math.sin(t * 3), null, tint + '9b')
    glow(c, x, 0, 125, tint)
    sprite(c, 'springProp', x, -91, 92)
    sprite(c, 'bathSign', x + 125, -78, 61)
    if (!light) for (let i = 0; i < 11; i++) {
      const d = (i / 11 + t * .48) % 1
      const bx = x + Math.cos(i * 2.4 + t * .3) * 88
      circle(c, bx, 60 - d * 150, 2 + d * 6, null, tint + 'b8')
    }
    if (warm) sprite(c, 'heart', x, 36 + 5 * Math.sin(4 * t), 25)
  }
  if (zone === 'village' && left < 380 && left + w > -380 && top < 250 && top + h > -350) {
    // A lantern-lined arch anchors the village between the three trails.
    sprite(c, 'summitProp', 0, -225, 154)
    for (const s of [-1, 1]) {
      sprite(c, 'villageProp', s * 209, -210, 142)
      sprite(c, 'stoneCat', s * 86, -180, 53)
      for (const y of [-115, 132]) {
        glow(c, s * 135, y, 71, '#ff9439')
        sprite(c, 'lantern', s * 135, y + 3 * Math.sin(t * 2 + y), 39)
      }
    }
  }
  if (zone === 'summit' && g.peak.seals.length === 3) {
    c.fillStyle = '#4f15794f'
    c.fillRect(left, top, w, h)
    glow(c, 0, -5900, 475, '#d97fff')
  }
  if (zone === 'abyss') {
    for (const y of [-400, -1200, -2000]) {
      if (y < top - 110 || y > top + h + 110) continue
      for (const sign of [-1, 1]) {
        glow(c, sign * 175, y + 56, 102, '#bc67ff')
        turn(c, 'lionStatue', sign * 175, y + 56, 89, 0, sign < 0)
      }
    }
  }
  if (light || zone === 'village' || zone === 'spring' || zone === 'grove') return
  for (let i = 0; i < 37; i++) {
    const x = left + (i * 139 + t * 28) % w
    const y = top + (i * 97 + t * (22 + i % 7)) % h
    if (zone === 'temple') {
      c.beginPath()
      c.ellipse(x + 25 * Math.sin(y / 47), y, 4.5, 2, i + t, 0, TAU)
      c.fillStyle = i % 2 ? '#ffca53b0' : '#ff6544ba'
      c.fill()
    } else sparkle(c, x, y, 3 + Math.sin(i + t * 3), zone === 'summit' ? '#fffaffbf' : '#ae86ffb0')
  }
}

function field(c, g, view, playerX) {
  const { left, top, w, h, light } = view
  const stage = g.room || g.dive ? 5 : g.region
  const playerY = g.turn ? -g.p.y : g.p.y
  const layers = floors(g, playerX, playerY)
  const side = 504
  for (let ix = Math.floor(left / side); ix * side <= left + w; ix++) {
    for (let iy = Math.floor(top / side); iy * side <= top + h; iy++) {
      c.save()
      c.translate((ix + (ix & 1)) * side, (iy + (iy & 1)) * side)
      c.scale(ix & 1 ? -1 : 1, iy & 1 ? -1 : 1)
      for (const [tile, alpha] of layers) {
        c.globalAlpha = alpha
        c.drawImage(tile, -.5, -.5, side + 1, side + 1)
      }
      c.restore()
    }
  }
  c.fillStyle = ['#29387625', '#07304921', '#3b1b3b28', '#211b5b2b', '#3a0c356d', '#07344440'][stage]
  c.fillRect(left, top, w, h)
  if (g.peak) mountainWeather(c, g, view)
  const pitch = 229
  for (let i = Math.floor((left - 110) / pitch); i * pitch <= left + w + 72; i++) {
    for (let j = Math.floor((top - 110) / pitch); j * pitch <= top + h + 80; j++) {
      const bits = hash(i + 73, j + 157)
      const x = i * pitch + (bits >> 3 & 127), y = j * pitch + (bits >> 10 & 127)
      const k = bits & 3, size = 57 + (bits >> 20 & 31)
      if (bits % 6 === 0 || !i && !j) continue
      if (g.peak && (bits % 3 === 0 || Math.abs(x) < 105 || Math.abs(y) < 115 ||
          Math.abs(x) < 315 && Math.abs(y) < 307)) continue
      const near = (x - playerX) ** 2 + (y - (g.turn ? -g.p.y : g.p.y)) ** 2 < 88 ** 2
      c.globalAlpha = near ? .27 : .82
      shadow(c, x, y + size * .39, size * .47)
      const accent = !g.dive && !g.room && (g.map.mixedProps ? k === 0 : k !== 2)
      const prop = g.peak ? districtProps[g.map.layout === 'abyss' ? 'abyss' : mountainZone(x, y)][k] :
        accent ? g.map.prop : stage === 4 ? ['prop2', 'prop1', 'stall', 'prop7'][k] :
        stage === 5 ? ['prop12', 'prop14', 'prop15', 'prop0'][k] : 'prop' + (stage * 4 + k)
      sprite(c, prop, x, y, size)
      if (!light && !g.peak) {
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
