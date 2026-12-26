import { TAU, distance2, clamp } from '../../geometry.js'
import { arms, peakText } from '../../copy.js'
import { mountainZone, zoneAt, hotSpring, springs, windPhase } from './landscape.js'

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

export const peakScenery = {
  weather: mountainWeather,
  walls: (g, b) => districtWalls[zoneAt(g, b)],
  prop(g, x, y, k, bits) {
    if (bits % 3 === 0 || Math.abs(x) < 105 || Math.abs(y) < 115 ||
        Math.abs(x) < 315 && Math.abs(y) < 307) return ''
    return districtProps[g.map.layout === 'abyss' ? 'abyss' : mountainZone(x, y)][k]
  }
}

// Blend only at a biome boundary. The repeated floor remains fixed in world
// space while walking, so backtracking retraces the same stones and leaves.
export function mountainFloors(x, y, images) {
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

function mountainWeather(c, g, view, { sprite, turn, glow, circle, sparkle }) {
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

export function drawPad(c, site, g, { glow, sprite, sparkle }) {
  const { x, y } = site
  const time = g.time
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
}

export function drawBarrier(c, site, g, { glow, sprite, shadow, circle, sparkle, rays, bob, floating }) {
  const { x, y, kind } = site
  const time = g.time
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
}
