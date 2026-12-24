import { TAU, distance2, offset } from './data.js'
import { flash } from './vfx.js'
import { ui } from './copy.js'
import { glow, circle, sparkle } from './scenery.js'

export function bar(c, x, y, w, percent, color) {
  c.fillStyle = '#12132cf5'
  c.fillRect(x - w / 2 - 2, y - 2, w + 4, 10)
  c.fillStyle = color
  c.fillRect(x - w / 2, y, Math.max(0, w * percent), 6)
}

export function floating(c, value, x, y, color, size) {
  c.font = '1000 ' + size + 'px "Segoe UI",sans-serif'
  c.strokeStyle = '#231435'
  c.lineWidth = size * .2
  c.lineJoin = 'round'
  c.textAlign = 'center'
  c.strokeText(value, x, y)
  c.fillStyle = color
  c.fillText(value, x, y)
}

// Damage labels pulse continuously. Scaling the glyphs avoids rasterizing
// new fonts and outlines for every hit on every frame.
let digits
function damageLabel(c, amount, crit, x, y, size) {
  if (!digits) {
    digits = document.createElement('canvas')
    digits.width = 500
    digits.height = 120
    const brush = digits.getContext('2d')
    for (let d = 0; d < 10; d++) {
      floating(brush, d, d * 50 + 25, 48, '#fffdf0', 48)
      floating(brush, d, d * 50 + 25, 108, '#ffdb45', 48)
    }
  }
  const value = String(amount), advance = size * .65, scale = size / 48
  const left = x - (value.length - 1) * advance / 2 - 25 * scale
  for (let i = 0; i < value.length; i++) {
    c.drawImage(digits, Number(value[i]) * 50, crit ? 60 : 0, 50, 60,
      left + i * advance, y - size, 50 * scale, 60 * scale)
  }
}

export function warning(c, h, fraction) {
  const { x, y, radius: r, length, angle } = h
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.lineWidth = 2.5
  c.strokeStyle = fraction > .76 ? '#ffe6c3' : '#ff556f'
  c.fillStyle = '#ff204736'
  c.beginPath()
  if (length) {
    c.arc(length, 0, r, -Math.PI / 2, Math.PI / 2)
    c.arc(0, 0, r, Math.PI / 2, 1.5 * Math.PI)
    c.closePath()
  } else c.arc(0, 0, r, 0, TAU)
  c.fill()
  c.stroke()
  c.fillStyle = '#ff153c72'
  if (length) {
    c.fillRect(0, -r * fraction, length, 2 * r * fraction)
    c.strokeStyle = '#ffdedfba'
    c.beginPath()
    for (let i = 27; i < length; i += 58) {
      c.moveTo(i - 9, -10)
      c.lineTo(i, 0)
      c.lineTo(i - 9, 10)
    }
    c.stroke()
  } else {
    circle(c, 0, 0, r * fraction, '#ff204971', '#ff796b')
    floating(c, ui.danger, 0, 9, '#fff3d0', 27)
  }
  c.restore()
}

function line(c, x0, y0, x1, y1, color, width) {
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(x1, y1)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

function explosion(c, f, t) {
  const { x, y, color, weapon, r } = f
  const alpha = 1 - t, expand = 1 - alpha ** 3
  const radius = r * (.23 + .8 * expand)
  c.globalAlpha = alpha * (f.soft ? .5 : .85)
  switch (weapon) {
    case 'jelly':
    case 'tideShell':
    case 'puff':
      flash(c, 'swirl', x, y, radius * 1.2, .8, -.72 * t)
      circle(c, x, y, radius, '#5dfce41c', '#abfff4ae', 2.8)
      break
    case 'emberLamp':
    case 'candle':
    case 'sunbird':
      flash(c, 'fire', x, y, radius * 1.16, .79, t * 1.4)
      circle(c, x, y, radius * .92, '', '#ffb36276', 2.1)
      break
    case 'shuttle':
      flash(c, 'breeze', x, y, radius * 1.36, .84, t * 1.7)
      circle(c, x, y, radius, '', color + '99', 1.6)
      break
    case 'tea':
      circle(c, x, y, radius, '', '#e4fe9d77', 1.7)
      break
    case 'bell':
      flash(c, 'soundwave', x, y, radius * 1.19, 1, t * .23)
      circle(c, x, y, radius * .8, '', '#ffeb8da1', 1.9)
      circle(c, x, y, radius * .62, '', '#ffe27252', 1.7)
      break
    case 'star': flash(c, 'starlight', x, y, radius * 1.57, 1, t * .32); break
    case 'ice': flash(c, 'shatter', x, y, radius * 1.12, .83); break
    case 'rocket': case 'yarn': case 'crane': case 'paw':
      flash(c, 'blast', x, y, radius * 1.19, weapon === 'rocket' ? 1 : .61, Math.sin(x) * .64)
      break
    case 'bolt':
      flash(c, 'glint', x, y, radius * 1.54, .98, t)
      break
    default:
      flash(c, 'soundwave', x, y, radius * 1.18, .78, .76 * t)
      circle(c, x, y, radius, color + '14', color + '99', 3)
      break
  }
}

function lightning(c, f, t) {
  const dx = f.toX - f.x, dy = f.toY - f.y
  const d = Math.sqrt(dx * dx + dy * dy), sections = Math.max(3, Math.ceil(d / 21))
  c.save()
  c.translate(f.x, f.y)
  c.rotate(Math.atan2(dy, dx))
  c.beginPath()
  c.moveTo(0, 0)
  for (let i = 1; i < sections; i++) {
    const phase = f.x * .74 + i * 3.79 + Math.floor(t * 3)
    const x = d * i / sections, y = Math.sin(phase) * 13
    c.lineTo(x, y)
    if (i % 3 === 1) {
      c.lineTo(x + 5, y + (y < 0 ? -13 : 13))
      c.lineTo(x + 19, y * 2)
      c.moveTo(x, y)
    }
  }
  c.lineTo(d, 0)
  c.lineJoin = 'round'
  c.strokeStyle = f.color + '36'
  c.lineWidth = 12
  c.stroke()
  c.lineWidth = 4.7
  c.strokeStyle = f.color
  c.stroke()
  c.lineWidth = 2.3
  c.strokeStyle = '#fffff6'
  c.stroke()
  flash(c, 'glint', d, 0, 56, .88, t)
  c.restore()
}

function ward(c, f, t) {
  const { x, y } = f.anchor || f
  const bubble = f.ward === 'foamWard'
  const bell = f.ward === 'bellWard'
  const r = bubble ? f.r * (.98 + .035 * Math.sin(25 * t)) : f.r * (1 - (1 - t) ** 3)
  const color = bell ? '#ffd17a' : bubble ? '#92eaff' : '#50ffc7'
  c.save()
  c.translate(x, y)
  c.rotate((bell ? -1 : 1) * t * 1.4)
  circle(c, 0, 0, r, bubble ? '#74dfff2b' : color + '10', color + 'a8', 2.2)
  if (bubble) {
    circle(c, 0, 0, r * .91, '', '#f3fdffa1', 1)
    c.beginPath()
    c.arc(0, 0, r * .84, 3.66 - 1.4 * t, 4.33 - 1.4 * t)
    c.lineWidth = 3.1
    c.strokeStyle = '#fffee8e6'
    c.stroke()
  } else {
    flash(c, bell ? 'soundwave' : 'swirl', 0, 0, r * 1.12, f.soft ? .3 : .67, .4 * t)
    if (!f.soft) circle(c, 0, 0, r * .74, '', color + '77', 1.5)
  }
  if (!f.soft) for (let i = 0; i < 8; i++) {
    c.rotate(TAU / 8)
    sparkle(c, r, 0, (i % 2 ? 4 : 8) * (1 - t * .4), '#fff6c9')
  }
  c.restore()
}

function tide(c, f, t) {
  const r = 36 + 100 * (1 - (1 - t) ** 2)
  c.save()
  c.translate(f.x, f.y)
  c.rotate(t * 2.2)
  flash(c, 'swirl', 0, 0, r * 1.11, .61)
  if (!f.soft) for (let i = 0; i < 6; i++) {
    c.rotate(TAU / 6)
    c.beginPath()
    c.moveTo(0, -r)
    c.bezierCurveTo(r * .33, -r * .9, r * .68, -r * .44, r * .56, 0)
    c.quadraticCurveTo(r * .49, -r * .68, 0, -r)
    c.fillStyle = i % 2 ? '#83faff98' : '#a9fff873'
    c.fill()
    circle(c, 0, -r, 2 + 4 * (1 - t), '#a1edff4d', '#d5fcffac', 1.2)
    if (f.crowned) sparkle(c, 0, -r * .82, 8 - t * 4, '#ffe78f')
  }
  c.restore()
}

function effect(c, f) {
  const { kind, color, x, y, r } = f
  const t = f.age / f.life, alpha = 1 - t, eased = 1 - alpha * alpha
  c.globalAlpha = Math.min(1, alpha * 1.8)
  switch (kind) {
    case 'ward': ward(c, f, t); break
    case 'tide': tide(c, f, t); break
    case 'ricochet':
      flash(c, 'glint', x, y, r * (1 + eased), .8, f.angle)
      if (!f.soft) for (const side of [-1, 1]) {
        const a = f.angle + side * .49
        const inner = offset(f, a, eased * 26), outer = offset(f, a, eased * 64)
        line(c, inner.x, inner.y, outer.x, outer.y, color, 3 * alpha)
        sparkle(c, outer.x, outer.y, 6 * alpha, '#fff8c8')
      }
      break
    case 'meow':
      floating(c, ui.meow, x + 30, y - 48 - eased * 33, '#9fffec', 25)
      break
    case 'growth':
      floating(c, ui.bigger({ hp: f.hp }), x, y - 70 - eased * 25, '#ffdf78', 21)
      break
    case 'hit':
    case 'heal':
    case 'hurt': {
      const size = (f.crit || kind !== 'hit' ? 26 : 18) * (1 + .22 * Math.sin(t * TAU))
      const dx = x + f.shift * eased, dy = y - 23 - eased * 43
      if (kind === 'hit') damageLabel(c, f.amount, f.crit, dx, dy, size)
      else if (kind === 'heal') floating(c, ui.plus({ n: f.amount }), dx, dy, '#83ffbd', size)
      else floating(c, ui.minus({ n: f.amount }), dx, dy, '#ff7479', size)
      break
    }
    case 'impact':
      flash(c, f.image, x, y - 4, f.size * (1 + eased), alpha * .84, f.direction + t * .38)
      break
    case 'cast':
      if (f.weapon === 'paw') {
        flash(c, 'slash', x + Math.cos(f.angle) * 46, y + Math.sin(f.angle) * 46, 66 * eased, alpha, f.angle + .94)
      } else if (f.weapon === 'bell') {
        flash(c, 'soundwave', x, y, 110 * eased, alpha, -t)
      } else if (f.weapon === 'feather') {
        flash(c, 'breeze', x, y, 85 * eased, alpha, f.angle)
      }
      break
    case 'burst':
      explosion(c, f, t)
      break
    case 'spark':
      line(c, x + f.vx * (eased - .21), y + f.vy * (eased - .21) + t * t * 31,
        x + f.vx * eased, y + f.vy * eased + t * t * 31, color, 3 * alpha + .2)
      break
    case 'beam': {
      c.save()
      c.translate(x, y)
      c.rotate(f.angle)
      c.globalCompositeOperation = 'screen'
      const width = r * alpha
      for (const [size, tint] of [[1.18, color + '38'], [.48, color + 'ca'], [.13, '#fffce3']]) {
        const v = size * width
        c.beginPath()
        c.moveTo(-v, 0)
        c.bezierCurveTo(0, -v, f.reach * .68, -v * .86, f.reach, 0)
        c.bezierCurveTo(f.reach * .68, v * .86, 0, v, -v, 0)
        c.fillStyle = tint
        c.fill()
      }
      if (!f.soft) {
        if (f.evolved) flash(c, 'starlight', f.reach, 0, r * 1.63, .75 * alpha, t)
        flash(c, 'glint', f.reach * eased, 0, r * 1.07, alpha, 0, 2.5)
        for (const side of [-1, 1]) {
          const tail = width * side
          c.beginPath()
          c.moveTo(0, 0)
          c.quadraticCurveTo(f.reach * .44, tail * (1.3 + t), f.reach, 0)
          c.strokeStyle = color + 'ca'
          c.lineWidth = 1.8
          c.stroke()
        }
      }
      c.restore()
      for (let i = 0; i < (f.soft ? 1 : 4); i++) {
        const d = f.reach * ((t + i * .2) % 1)
        const pt = offset(f, f.angle, d)
        flash(c, 'starlight', pt.x, pt.y, .83 * r, .75, f.angle, 2.2)
      }
      break
    }
    case 'arc': lightning(c, f, t); break
    case 'danger': {
      const h = f.h
      const tint = h.kind === 'tide' ? '#74dfef' : '#ff664c'
      if (h.length) {
        const end = offset(h, h.angle, h.length)
        line(c, x, y, end.x, end.y, tint + '9e', h.radius * 2 * alpha)
        line(c, x, y, end.x, end.y, '#fffbdc', 11 * alpha)
      } else {
        glow(c, x, y, h.radius * 1.5, tint)
        circle(c, x, y, h.radius * (.72 + .33 * eased), tint + '70', '#ffde73', 5 * alpha)
        sparkle(c, x, y, h.radius * alpha, '#fffbc1')
      }
      break
    }
  }
}

const lifetimes = { ward: .61, tide: .57, ricochet: .22, hit: .48, heal: .7, hurt: .7, meow: .72, growth: 1, burst: .42, beam: .36, arc: .25, danger: .35, cast: .19, impact: .19 }

export class Effects {
  particles = []
  shake = 0
  damage = 0

  emit(g, settings) {
    const list = this.particles
    const max = settings.light ? 65 : 224
    for (const e of g.events) {
      // Multiple projectiles often land on the same boss in a single tick.
      // Add their damage to the current label and share the hit flash.
      if (e.kind === 'hit') {
        const label = list.find(f => f.kind === 'hit' && f.unit === e.unit && f.age < .11)
        if (label) {
          label.amount += e.amount
          label.crit = label.crit || e.crit
          continue
        }
      }
      if (e.kind === 'burst' && list.some(f => f.kind === 'burst' && f.weapon === e.weapon &&
          f.age < .13 && distance2(f, e) < (e.r * .45) ** 2)) continue
      if (e.kind === 'hurt') {
        this.damage = .4
        if (settings.shake) this.shake = .22
      }
      if (e.kind === 'fall' && settings.shake) this.shake = .28
      if ((e.kind === 'hit' || e.kind === 'burst') && list.length < max &&
          distance2(e, g.p) < 680 ** 2 && (!settings.light || e.fatal)) {
        if (e.kind === 'hit') {
          const image = e.weapon === 'ice' ? 'shatter' : e.weapon === 'star' || e.weapon === 'moon' ? 'starlight' : 'glint'
          list.push({ kind: 'impact', x: e.x, y: e.y, image, direction: e.direction,
            size: (e.crit ? 2.2 : 1.35) * Math.min(e.size, 25), age: 0, life: .19 })
        }
        const count = settings.light ? 1 : e.fatal ? 4 : 2
        for (let i = 0; i < count; i++) {
          const dir = e.kind === 'hit' ? e.direction + i * .83 - 1.25 : g.time * 35 + i * 2.38
          const length = 27 + 26 * Math.cos(i * 5 + e.y) ** 2
          list.push({ kind: 'spark', x: e.x, y: e.y, vx: Math.cos(dir) * length,
            vy: Math.sin(dir) * length - 22, color: i % 2 ? '#fff3a2' : '#ffbc6b', age: 0, life: .33 })
        }
      }
      if (!lifetimes[e.kind]) continue
      if (e.kind === 'cast' && (settings.light || !['bell', 'paw', 'feather'].includes(e.weapon))) continue
      if (e.kind === 'hit' && (!settings.numbers || list.length > max || settings.light && !e.crit)) continue
      // Leave space between simultaneous hits. A dense wave shouldn't make
      // three adjacent values look like a single ten-digit damage number.
      if (e.kind === 'hit' && list.some(f => f.kind === 'hit' && f.age < .25 &&
        Math.abs(f.x - e.x) < (f.crit || e.crit ? 68 : 52) && Math.abs(f.y - e.y) < 28)) continue
      if (e.kind === 'burst' && list.length > max && e.r < 180) continue
      if (e.kind === 'ricochet' && list.length >= max) continue
      const life = e.ward === 'foamWard' ? e.duration || 1.5 : lifetimes[e.kind]
      list.push({ ...e, soft: settings.light || list.length > 82,
        shift: Math.sin(e.x + g.tick) * 11, age: 0, life })
    }
  }

  advance(dt) {
    this.damage = Math.max(0, this.damage - dt)
    this.shake = Math.max(0, this.shake - dt)
    let n = 0
    for (const f of this.particles) {
      f.age += dt
      if (f.age < f.life) this.particles[n++] = f
    }
    this.particles.length = n
  }

  draw(c, view) {
    for (const f of this.particles) {
      if (f.kind === 'hit' && Math.abs(f.x - view.left - view.w / 2) < 90 / view.scale &&
          f.y - view.top < 140 / view.scale) continue
      effect(c, f)
    }
    c.globalAlpha = 1
  }
}
