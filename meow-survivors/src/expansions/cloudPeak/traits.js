// Carried traits and cards work outside their home map as well.
export function damageBonus(g, e, running) {
  const t = g.trait
  let bonus = 0
  if (t.bambooRun && running(g)) bonus += t.bambooRun
  if (t.frenzy && g.tick < g.frenzyUntil) bonus += 55
  if (t.eclipse && e.boss) bonus += t.eclipse
  if (t.pilgrimage) {
    const team = g.member ? g.leader : g
    bonus += t.pilgrimage * (team.peak ? team.peak.seals.length : team.seals)
  }
  if (g.signs.includes('twinPaws')) {
    const team = g.member ? g.leader : g
    if (team.members.length || team.allies.length) bonus += 18
  }
  if (e.boss && g.map.layout === 'abyss' && g.relics.includes('abyssEmber')) bonus += 20
  return bonus
}

export function pulse(g, burst) {
  if (g.signs.includes('risingSun') && g.tick % 720 === 0) {
    for (const cat of [g, ...g.members]) {
      if (!cat.outcome) cat.p.invuln = Math.max(cat.p.invuln, 1.5)
    }
    burst(g, g.p, 235 * g.s.area, 78 + 4 * g.level, null, '#ffd887', 202, 0, 'sunMirror')
  }
}
