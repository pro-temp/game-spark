import { TAU, distance2, offset, weapons } from './data.js'

// The lobby demonstration uses the same movement, drops and draft as a run.
// It cannot grant fish or change the player's save.
export class Pilot {
  input = { x: 0, y: 0 }

  pick(g) {
    let best = -1, index = 0
    const { cards } = g.menu
    for (const [i, card] of cards.entries()) {
      let score = 1
      if (card.kind === 'arm') {
        score = card.rank === 1 ? 3 : 5
        if (['bell', 'bolt', 'paw', 'yarn'].includes(card.id)) score += 2
        if (g.charms[weapons[card.id].charm]) score += 1
      } else if (card.kind === 'charm') {
        score = g.arms.some(w => weapons[w.id].charm === card.id) ? 4 : 2
        if (['magnet', 'steak', 'clock', 'guard'].includes(card.id)) score++
      } else if (card.kind === 'perk') score = ['milk', 'nova', 'echo'].includes(card.id) ? 3 : 1
      else if (card.kind === 'heal' && g.p.hp < g.s.hp * .45) score = 5
      else if (card.kind === 'limit') score = 4
      if (score > best) { best = score; index = i }
    }
    return index
  }

  move(g) {
    if (g.tick % 6) return this.input
    const p = g.p
    let goal = g.boss, best = Infinity
    for (const b of g.boxes) {
      if (distance2(b, p) < best) { goal = b; best = distance2(p, b) }
    }
    for (const d of g.drops) {
      const dist = distance2(p, d)
      if (d.pull) continue
      if (d.id === 'chest' || d.id === 'can' && p.hp < g.s.hp * .52) {
        goal = d
        break
      }
      const weight = d.id === 'xp' ? d.value : 4
      if (dist / weight < best && !g.boss && !g.boxes.length) {
        goal = d
        best = dist / weight
      }
    }
    if (!goal) goal = offset(p, g.time * .42, 154)
    const near = g.enemies.filter(e => distance2(p, e) < 188 ** 2 && e.hp > 0)
    const bullets = g.hostile.filter(b => distance2(p, b) < 145 ** 2)
    let low = Infinity
    for (let i = 0; i <= 16; i++) {
      const x = i === 16 ? 0 : Math.cos(i * TAU / 16)
      const y = i === 16 ? 0 : Math.sin(i * TAU / 16)
      const at = { x: p.x + x * 54, y: p.y + y * 54 }
      let score = Math.sqrt(distance2(at, goal))
      if (goal.boss) score = Math.abs(score - 145)
      if (i === 16 && score > 55) score += 48
      for (const e of near) {
        const dist = Math.sqrt(distance2(e, at)) - e.r
        score += Math.max(0, 64 - dist) * 1.96
      }
      for (const b of bullets) if (distance2(at, b) < 35 ** 2) score += 68
      for (const h of g.hazards) {
        if (h.time < .68 && distance2(at, h) < (h.radius + 20) ** 2) score += 70
      }
      if (score < low) {
        low = score
        this.input = { x, y }
      }
    }
    return this.input
  }
}
