import { sectorNames, supportText } from './copy.js'
import { lane } from './gates.js'

// Each wave defends a fixed stretch of the bridge.
export const sectors = [
  {name:sectorNames[0], light:[1.08,1,.9], fog:[.62,.53,.42]},
  {name:sectorNames[1], weather:'rain', hazard:'strike', light:[.76,.93,1.13], fog:[.31,.48,.62]},
  {name:sectorNames[2], hazard:'strike', light:[1.15,.79,.67], fog:[.63,.33,.24]},
  {name:sectorNames[3], weather:'rain', hazard:'block', light:[.59,.75,1.04], fog:[.18,.27,.48]},
  {name:sectorNames[4], weather:'ash', hazard:'fire', light:[1.07,.85,.69], fog:[.64,.39,.25]},
  {name:sectorNames[5], weather:'ash', hazard:'fire', light:[1.19,.67,.58], fog:[.69,.26,.18]}
]

export const supports = [
  {id:'charge',...supportText.charge,cost:2,icon:'bolt'},
  {id:'escort',...supportText.escort,cost:4,icon:'drone'},
  {id:'armor',...supportText.armor,cost:6,icon:'shield'}
]

// Leave stretches free of deliveries so the player can work on the statues.
const crossing = {
  length:46.5, drops:[0,26.5,38.5], weapon:6, gates:[3.7,23.5],
  surges:[13.25,33.75], ambushes:[8.1,30,39.6], hunts:[2.1,13.5,36.3],
  hazards:[5.1,17,28.8,37.4,42.7]
}
const opening = {
  length:48.5, drops:[0,28.5,40.5], weapon:7.7, gates:[4.2,24.5],
  surges:[15.3,35.75], ambushes:[11.2,32.1], hunts:[2.1,15.5,38.3]
}
const approach = {
  length:32.5, drops:[0,18], weapon:6, gates:[3.7],
  surges:[13.25], ambushes:[8.1,19], hunts:[2.1,15], hazards:[5.1,17]
}
const detour = {
  length:47.5, drops:[0,26.9,39.3], weapon:12.1, gates:[3.7,23.8],
  surges:[7.4,34.5], ambushes:[11.6,28.2,41.1], hunts:[2.7,13.2,36],
  hazards:[5.2,11.5,30.2,43.3]
}
const routes=[crossing,detour,approach,crossing,detour,approach]
const duel = {
  length:6, drops:[], weapon:0, gates:[], surges:[], ambushes:[], hunts:[]
}
export function plan(g) {
  const index=(g.wave-1)%sectors.length
  const road=g.gauntlet ? duel : g.wave===1 ? opening : routes[index]
  return {
    ...road, index, sector:sectors[index],
    oil:null, hunt:false, claimed:0, missed:false, side:Math.random()<.5 ? 1 : -1,
    surge:0, flank:0, mark:0, hazard:0
  }
}

// Formations leave a flank open, then switch sides. A dense section has
// its own leading oil drum and a short gap behind it to regroup.
function formation(g,rush) {
  const n=g.bunch++, w=g.stage, side=g.route.side
  const size=7+Math.min(4,w)+n%3
  if (rush) {
    const rows=4+Math.min(3,w)
    for (let j=0;j<rows;j++) g.pack(37+j*2.18,size+2+j%2,0,12)
    g.route.oil={x:side*3.7,time:g.waveTime+13/(4.7*g.pace)}
    if (w>=3) g.pack(34,3,0,11,['shield','tank','shield'])
    if (w>=2) g.pack(37,1,0,1,'screamer')
    if (w>=1) g.pack(39,1,side*2.7,1,'bloater')
    g.pack(41,3,-side*3.8,3.4,w>=2?'runner':'crawler')
    g.route.side=-side
    return
  }
  const type=g.horde[1]
  if (n%3===1 && type!=='boss') {
    if (type==='walker') g.pack(44,size,0,11)
    else g.pack(43,type==='runner'?4:2,0,10,type)
  }
  if (w>=1 && n%7===3) g.pack(37,4,0,12,'shield')
  if (w>=1 && n%6===2) g.pack(38,1,side*3.7,1,'bloater')
  if (w>=3 && n%7===5) g.pack(42,1,side*5,1,'spitter')
  const pick=Math.floor(Math.random()*5)
  if (pick===0) {
    g.pack(40,size,0,12)
    g.pack(43,size,0,11)
  } else if (pick===1) {
    g.pack(39,size-1,side*2.6,7,w?['walker','runner','walker']:'walker')
    if (w) g.pack(38,1,-side*3,1,'tank')
    g.route.side=-side
  } else if (pick===2 && w) {
    g.pack(40,size,0,12,w>2?['walker','runner','walker','tank']:['walker','walker','runner'])
  } else if (pick===3) {
    for (const k of [-1,1]) g.pack(40,Math.ceil(size*.4),k*4,3.9,w?['walker','runner']:'walker')
  } else {
    g.pack(41,size,0,12)
    if (w>=3 && n%4===0) g.pack(44,5,0,11,'runner')
  }
}

function ambush(g) {
  const side=g.hero.x<0 ? -1 : 1
  const count=4+g.stage
  for (let i=0;i<count;i++) {
    const x=side*(6.04-i%3*.67)
    g.pack(5.7+Math.floor(i/3)*1.25,1,x,.22,i%4?'walker':'crawler',true)
  }
  g.fx.sound('alert')
}

// A marked heavy breaks from the pack and calls a strike before charging.
// Use the same target, damage, and telegraph rules as the rest of the horde.
function hunter(g) {
  const road=g.route
  const x=(road.mark%2 ? -1:1)*4.1*road.side
  const before=g.targets.length
  g.pack(34,1,x,.2,'tank')
  if (g.targets.length===before) return false
  const m=g.targets[before]
  m.marked=true
  m.hp=m.max=Math.ceil(Math.max(m.hp,g.power*g.baseShots*g.baseRate*1.3))
  m.speed=3.85+.18*g.stage
  g.fx.sound('roar')
  return true
}

function escort(g) {
  const count=g.boss.enraged?9:6
  const side=g.bunch%2 ? -1:1
  g.pack(37,count,-side*4.25,3.9)
  g.pack(40,count,side*4.25,3.9,g.stage>2?['runner','walker']:'walker')
  if (g.bunch%4===1) {
    g.pod(g.bunch%8===1?'heal':'amp',side*4.2,18,Math.ceil(g.supplyHealth*.3))
  }
  g.bunch++
  g.nextSpawn=g.waveTime+Math.max(1.8,(g.boss.enraged?2.25:3.1)-.05*g.overtime)
}

// Keep a safe lane, even on the two-lane collapse. Never stack a road
// hazard on a spitter, a hunter strike, or an existing boss pattern.
function hazard(g) {
  const road=g.route
  const center=lane(g.hero.x)-1
  if (road.sector.hazard==='strike') {
    g.warn(g.hero.x,1.83,1.43,14)
  } else if (road.sector.hazard==='block') {
    g.warn(center*4.1,2.05,1.25,18)
    g.warn((center===0?road.side:0)*4.1,2.05,1.25,18)
  } else {
    const sign=g.hero.x>0?1:-1
    g.warn(sign*2.95,3.34,1.34,21)
    g.warn(-sign*4.1,2.05,2.12,19)
  }
}

export function advanceRoad(g) {
  const road=g.route,t=g.waveTime
  if (g.boss) {
    if (t>=g.nextSpawn) escort(g)
    return
  }
  if (g.gauntlet) return
  if (road.sector.hazard && t>=road.hazards[road.hazard] && !g.danger.length) {
    hazard(g)
    road.hazard++
  }
  if (road.oil && t>=road.oil.time) {
    g.pod('oil',road.oil.x,21,4+g.stage*4,null,3.8)
    road.oil=null
  }
  if (t>=road.drops[g.reward]) g.drop(g.reward)
  if (road.hunt && t>=road.hunts[road.mark] && hunter(g)) road.mark++
  if (t>=road.ambushes[road.flank]) {
    ambush(g)
    road.flank++
  }
  if (t>=road.surges[road.surge]) {
    formation(g,true)
    road.surge++
    g.nextSpawn=t+3.1
  } else if (t>=g.nextSpawn && t<road.length-7) {
    // Suppress the stream before a surge. Let the last group clear the road
    // before a choice screen rather than carrying attacks across the cut.
    if (road.surge===road.surges.length || t<road.surges[road.surge]-2.9) formation(g,false)
    const lighter=t>=road.drops[1]-10 && t<road.drops[1]-4
    g.nextSpawn=t+g.interval*(lighter?1.65:.9+Math.random()*.2)
  }
}
