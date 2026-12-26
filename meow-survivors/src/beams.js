import { expansionTable } from './expansions.js'
import { images } from './widgets.js'
import { clamp } from './data.js'
import { sparkle } from './scenery.js'
import { flash } from './vfx.js'
import { sweep, fleck } from './trails.js'

// All the damage is resolved at once. Paint the whole stroke on the first
// frame, then carry the bright crest to the very end as the stroke fades.
const brushes = {
  moon: 'lunar', sunMirror: 'solar', scope: 'solar', anchor: 'surf', brush: 'ink',
  pinwheel: 'plume', blossomFan: 'petals', broom: 'leaves', helm: 'rake', fork: 'plume'
}

function tentacle(c, length, width, t) {
  // The broad base stays attached to the caster. The curled end flicks
  // within the original hit radius and leaves a burst of bubbles.
  const flick = Math.sin(t * 7) * width * .42
  const height = width * 3.34
  c.rotate(Math.atan2(flick, length))
  c.globalAlpha *= .84
  c.drawImage(images.tentacle, -5, -height * .5, length + 10, height)
  if (t > .22) {
    const d = (t - .22) * width
    fleck(c, 'bubble', length - d, -d, 5 - 3 * t, 0)
    fleck(c, 'bubble', length - d * 1.83, d, 7 - 5 * t, 0)
  }
}

function ripples(c, length, width, t, evolved) {
  for (let i = 0; i < 5; i++) {
    const u = (i * .2 + t * .61) % 1
    const r = width * (.6 + .42 * Math.sin(u * Math.PI))
    const x = length * u
    c.fillStyle = evolved ? '#97fbff' : '#ffe49b'
    c.beginPath()
    c.moveTo(x - r * .34, -r)
    c.quadraticCurveTo(x + r * .61, 0, x - r * .34, r)
    c.quadraticCurveTo(x + r * .27, 0, x - r * .34, -r)
    c.fill()
  }
}

function lunar(c, x, width, t, sun) {
  if (sun) {
    flash(c, 'corona', x, 0, width * 1.5, .92, t)
    return
  }
  c.beginPath()
  c.moveTo(x - width * .32, -width)
  c.bezierCurveTo(x + width, -width * .56, x + width, width * .56, x - width * .32, width)
  c.bezierCurveTo(x + width * .39, width * .47, x + width * .39, -width * .47, x - width * .32, -width)
  c.fillStyle = '#fff7fc'
  c.fill()
  sparkle(c, x - 2, -width * .29, width * .33, '#ffdfea')
}

function scattering(c, material, length, width, t) {
  for (let i = 0; i < 6; i++) {
    const seed = i * 2.41
    const u = ((i + 1) / 8) * (1 - t) + t
    const y = Math.sin(seed + t * 3) * width * (.45 + t)
    fleck(c, material, u * length, y, 4.5 + 3 * Math.sin(seed) ** 2, seed + t * 5)
  }
}

export function beam(c, f, t, dense) {
  const { weapon, reach, r, soft, evolved } = f
  if (weapon === 'eel') {
    lightning(c, f, t, reach, f.angle)
    return
  }
  const width = Math.max(7, r * (1.08 - .65 * t))
  const front = reach * (1 - .78 * (1 - t) ** 3)
  const sun = f.solar || weapon === 'sunMirror'
  const fan = weapon === 'blossomFan'
  const texture = sun ? 'solar' : fan && evolved ? 'flame' : brushes[weapon] || 'rake'
  c.save()
  c.translate(f.x, f.y)
  c.rotate(f.angle)
  c.globalAlpha *= (1 - .45 * t) * (soft ? .62 : .91)
  if (weapon === 'octo') {
    tentacle(c, reach, width, t)
    c.restore()
    return
  }
  // A low-contrast footprint shows which targets the instantaneous strike
  // could hit even when its crest has not passed them yet.
  c.beginPath()
  c.moveTo(0, -width * .27)
  c.bezierCurveTo(.22 * reach, -width, .88 * reach, -width, reach, 0)
  c.bezierCurveTo(.88 * reach, width, .22 * reach, width, 0, width * .27)
  c.fillStyle = f.color + '36'
  c.fill()
  if (dense) {
    c.fillStyle = f.color
    c.fillRect(0, -1.5, reach, 3)
    sparkle(c, front, 0, Math.min(width, 13), '#fff8d5')
    c.restore()
    return
  }
  sweep(c, texture, reach * .94, 0, 0, reach, width * 2.33, .56)
  const length = Math.min(front, 105 + 3.1 * width)
  sweep(c, texture, front, 0, 0, length, width * 2.84, .82)
  if (weapon === 'moon' || sun) {
    lunar(c, front, width, t, sun)
    if (!soft) scattering(c, sun ? 'spark' : 'glint', reach, width, t)
  } else if (weapon === 'fork') {
    ripples(c, reach, width, t, evolved)
  } else if (weapon === 'scope') {
    flash(c, 'glint', front, 0, width * 2.49, .93, 0, 1.72)
    if (!soft) ripples(c, reach, width * .64, t, false)
  } else if (!soft) {
    const material = weapon === 'brush' ? 'ink' : weapon === 'broom' ? 'leaf' :
      weapon === 'anchor' ? 'bubble' : (fan || weapon === 'pinwheel') ? 'petal' : 'ember'
    scattering(c, material, reach, width, t)
  }
  c.restore()
}

const arcs = expansionTable(pack => pack.effects.arcs)

export function lightning(c, f, t, length, angle) {
  c.save()
  c.translate(f.x, f.y)
  c.rotate(angle)
  if (arcs[f.weapon] === 'cord') {
    sweep(c, 'silk', length, 0, 0, length, 25, .83)
    const sag = Math.sin(t * Math.PI) * 9
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(length / 2, sag * 2, length, 0)
    c.strokeStyle = f.color
    c.lineWidth = 4 * (1 - t)
    c.stroke()
    sparkle(c, length, 0, 12, '#fff1a3')
    c.restore()
    return
  }
  if (f.weapon === 'yarn') {
    sweep(c, 'silk', length, 0, 0, length, 38, .84)
    c.restore()
    return
  }
  const steps = Math.max(3, Math.ceil(length / 18))
  const amplitude = clamp(length * .091, 2, 14)
  const strength = 1 - .64 * t
  const seed = f.x * .47 + f.y * .21 + Math.floor(t * 3)
  if (!f.soft) sweep(c, 'volts', length, 0, 0, length, amplitude * 4.7, .53 * strength)
  c.beginPath()
  c.moveTo(0, 0)
  for (let i = 1; i < steps; i++) {
    const x = length * i / steps
    const y = Math.sin(seed + i * 3.79) * amplitude
    c.lineTo(x, y)
    if (i % 3 === 1) {
      c.lineTo(x + 3, y + Math.sign(y) * amplitude * .85)
      c.lineTo(Math.min(length, x + 19), y * 2.4)
      c.moveTo(x, y)
    }
  }
  c.lineTo(length, 0)
  c.lineJoin = 'round'
  c.strokeStyle = f.color + '47'
  c.lineWidth = 11 * strength
  c.stroke()
  c.strokeStyle = f.color
  c.lineWidth = 4.2 * strength
  c.stroke()
  c.lineWidth = 1.85 * strength
  c.strokeStyle = '#fffff6'
  c.stroke()
  flash(c, 'glint', length, 0, 36 * strength, .9, t)
  c.restore()
}
