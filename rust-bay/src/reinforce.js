import { GATE_X, GATE_COUNT, GATE_SPACING, STEP } from './harbor.js'

// A spent pane leaves a moving gap. It only becomes a new gate at the back
// of the conveyor, so standing in the lane works without double-counting.
const increments = [1,2,0,4,0,8,0,12,3,0,6,0,15,0,0,9]
const multipliers = [2,2,2,3,3,5,5,3,2,3,2,5,3,2,3,5]
const start = 0.64
const circuit = GATE_COUNT*GATE_SPACING

function reroll(g,gate) {
  const n = (gate.serial + gate.offset) % increments.length
  gate.taken = false
  gate.burst = 0
  gate.multiply = !increments[n]
  if (gate.multiply) {
    const surge = (gate.serial+gate.offset)%16 === 14
    gate.value = BigInt(surge ? (10+g.wave*5)*(g.sector.landmark?10:1) : multipliers[n]+Math.floor(g.wave/2))
  } else {
    gate.value = BigInt(increments[n])*g.unit*g.sector.volunteers
  }
}

export function conveyors(g) {
  return g.sector.lanes.flatMap((side,lane) =>
    Array.from({length:GATE_COUNT},(_,i) => {
      const gate = {x:side*GATE_X,z:1.05+i*GATE_SPACING,serial:i,offset:lane*5,travel:lane?1.135:1}
      reroll(g,gate)
      return gate
    })
  )
}

export function stepGates(g) {
  const p = g.player
  for (const gate of g.gates) {
    gate.z -= STEP*g.sector.gateSpeed*gate.travel
    if (gate.z < start) {
      gate.z += circuit
      gate.serial += GATE_COUNT
      reroll(g,gate)
    }
    gate.burst = Math.max(0,gate.burst-STEP)
    if (gate.taken || Math.abs(gate.x-p.x)>1.105 || Math.abs(gate.z-p.z)>0.26) continue
    gate.taken = true
    gate.burst = 0.21
    const count = gate.multiply ? g.troops*gate.value : g.troops+gate.value
    g.setStrength(count)
    g.gateCount++
    g.events.push({type:'gate', x:gate.x,z:gate.z,multiply:gate.multiply,value:gate.value})
    p.shield = Math.max(p.shield,0.29)
  }
}

export function nextWave(g) {
  if (g.wave>=g.sector.beats || g.time < 10*(g.wave+1)) return
  g.wave++
  g.unit *= 32n
  g.bounty *= 10n
  g.signal('wave',g.player,g.wave+1)
  // Active gates visibly step up in place. A new wave never revives taken panes.
  for (const gate of g.gates) if (!gate.taken) reroll(g,gate)
}
