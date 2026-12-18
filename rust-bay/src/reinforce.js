import { GATE_X, GATE_COUNT, GATE_SPACING, GATE_START, GATE_END, GATE_GAIN, STEP } from './harbor.js'

export function conveyors(g) {
  return g.sector.lanes.flatMap((side,lane) =>
    Array.from({length:GATE_COUNT},(_,i) => ({
      x:side*GATE_X, z:1.05+i*GATE_SPACING, travel:lane ? 1.1 : 1,
      value:GATE_GAIN, taken:false, burst:0
    }))
  )
}

export function stepGates(g) {
  const p = g.player
  for (const gate of g.gates) {
    // Travel from the fence towards the rear. A spent gate keeps its place
    // until it passes the back edge, including across wave changes.
    gate.z += STEP*g.sector.gateSpeed*gate.travel
    if (gate.z >= GATE_END) {
      gate.z -= GATE_END-GATE_START
      gate.taken = false
    }
    gate.burst = Math.max(0,gate.burst-STEP)
    if (gate.taken || Math.abs(gate.x-p.x)>1.105 || Math.abs(gate.z-p.z)>0.26) continue
    gate.taken = true
    gate.burst = 0.21
    g.setStrength(g.troops+gate.value)
    g.gateCount++
    g.signal('gate',gate,gate.value)
    p.shield = Math.max(p.shield,0.29)
  }
}

export function nextWave(g) {
  if (g.wave>=g.sector.beats || g.time < 10*(g.wave+1)) return
  g.wave++
  g.signal('wave',g.player,g.wave+1)
}
