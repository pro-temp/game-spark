import { sectorText, atlas, menu } from './copy.js'
import { armIds, turretIds } from './arsenal.js'

// Distances are metres on the XZ plane. The breach is on z = 0.
export const STEP = 1 / 60
export const HALF_WIDTH = 10.6
export const BACK = 10.6
export const FRONT = -13
export const BREACH = 2.46
// These limits describe drawing and audio work, never the number of recruits.
export const FORMATION = 49
export const FIRE_TEAMS = 16
export const GATE_X = 5.97
export const GATE_COUNT = 8
export const GATE_SPACING = 1.45
export const MAX_MOB = 340
export const COIN_LIFE = 22
export const PAD_X = 3.69
export const PAD_Z = 1.44
export const TEAM_SPEED = 4.76
export const CRUSH_RADIUS = 1.43
export const TAU = Math.PI * 2

export const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export const length2 = (x, z) => x * x + z * z
export const dist2 = (a, b) => length2(a.x - b.x, a.z - b.z)
export const angle = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export const lerp = (a, b, t) => a + (b - a) * t
export function turn(a, b, rate) {
  const d = b - a
  return a + clamp(Math.atan2(Math.sin(d), Math.cos(d)), -rate, rate)
}

export function randomStream(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// The same sector generates the same operation on every visit. Nothing here
// depends on earlier victories, inventory, play time, FPS or saved high scores.
export const theaters = ['pier','dock','port','floe','dunes','delta','caldera','carrier']
const strongholds=['railway','rig','solar','skyline']
const offensives=['railSweep','undertow','radiance','crosslight']
export const firstEncounter=area=>area<theaters.length?area+1:(area-theaters.length+1)*10
export const elites = ['shield','demolition','spitter','surgeon','hound','hive','sniper','leaper','howler','warden','mule','sapper','phase','carrion','glider']
export const directives = ['landing','furnace','squall','whiteout','sandstorm','miasma','eruption','bombardment',
  'rush','hoard','siege','brood','crossfire','reinforcements','hail','blackout']

const colors = [0xef5c24,0xff4525,0x629eff,0x5ccdff,0xff9238,0x80db53,0xff6226,0x9e8bff,0xff9e2f,0x4df7ff,0xffdb52,0xea69fe]
const lengths = [39,46,53,49,51,54,56,58]
const earlyGuns = [
  ['carbine','rotary','rockets','frost'],
  ['repeater','scatter','napalm','cluster'],
  ['carbine','voltaic','rail','saw'],
  ['scatter','frost','marksman','voltaic'],
  ['repeater','rockets','cluster','rail'],
  ['rotary','saw','voltaic','plasma'],
  ['carbine','napalm','scatter','rotary'],
  ['repeater','plasma','rail','rockets']
]
const earlyTowers = [['bastion','viper'],['hammer','bastion'],['lance','storm'],
  ['polar','lance'],['viper','hammer'],['storm','bastion'],['hammer','polar'],['lance','viper']]
const earlyThreats = [
  ['shield','demolition'], ['demolition','spitter','hound'], ['surgeon','sniper','shield'],
  ['leaper','hound','warden'], ['sniper','howler','demolition'], ['hive','spitter','surgeon'],
  ['demolition','shield','leaper','howler'], ['warden','sniper','surgeon','hive']
]

function drawDeck(ids,rng) {
  const a = ids.slice()
  for (let i=a.length-1; i>0; --i) {
    const j = Math.floor(rng()*(i+1))
    const swap = a[i]
    a[i] = a[j]
    a[j] = swap
  }
  return a
}

// The second tour introduces the new kit in a predictable order so players
// can try every mechanic without having to roll the right random seed.
const fieldTrials=[
  ['gravity','eclipse','mule'],['shard','howitzer','sapper'],['rebound','bastion','phase'],
  ['mortar','viper','carrion'],['lancer','lance','glider'],['etcher','polar','sapper'],
  ['rockets','storm','phase'],['plasma','hammer','mule']
]
function include(deck,id){
  const index=deck.indexOf(id)
  if(index>=0)deck[index]=deck[0]
  deck[0]=id
}

export function sectorAt(index) {
  const chapter = Math.floor(index/8)
  const number = index+1
  const seed = Math.imul(number,0x4f637bd1) ^ Math.floor(number/0x100000000)
  const rng = randomStream(seed)
  const choose = values => values[Math.floor(rng()*values.length)]
  const landmark=number%10===0
  const station=landmark?(number/10-1)%strongholds.length:-1
  const region=landmark?strongholds[station]:chapter?drawDeck(theaters,randomStream(chapter*971+281))[index%8]:theaters[index]
  const area=landmark?theaters.length+station:theaters.indexOf(region)
  const side = chapter ? choose(sides) : index%2===1 ? 1 : -1
  const condition=chapter?choose(directives.slice(1)):directives[index]
  const rule=landmark?offensives[station]:condition
  const second=landmark?condition:''
  const time = chapter ? choose([42,47,51,55,59,63]) + (landmark ? 8 : 0) : lengths[index]
  const advanced = chapter>0
  const motif = sectorText[region]
  const threats = advanced ? drawDeck(elites,rng).slice(0,4+Math.min(4,Math.floor(Math.log2(chapter+1)))) : earlyThreats[index]
  const guns = advanced ? drawDeck(armIds.slice(1),rng).slice(0,landmark ? 6 : 5) : earlyGuns[index]
  const towers = advanced ? drawDeck(turretIds,rng).slice(0,2) : earlyTowers[index]
  if(chapter===1){
    const [gun,tower,enemy]=fieldTrials[index%8]
    include(guns,gun)
    include(towers,tower)
    include(threats,enemy)
  }
  const difficulty = Math.min(1,Math.log2(number)/6)
  const wind = rule==='rush'||second==='rush'
  // Extra digits belong to the battlefield, not the save. The introductory 7
  // shots and all pre-gate enemies stay within reach of one soldier.
  const order = Math.floor(Math.log2(number)**2 / 3)
  const unit = BigInt(number)*10n**BigInt(order)
  const denomination = 10n**BigInt(Math.floor(order/2))
  const value = t => unit * 32n**BigInt(t)
  const beats = Math.floor((time-2)/10)
  const health = value(beats) * BigInt(landmark ? 246000000 : 111000+Math.floor(difficulty*65000))
  const offsets = advanced ? [rng()*1.63 - 0.81,rng()*1.27-0.635] : [0,0]
  const caches = [
    {x:side*(3.82+offsets[0]),z:-5.96+offsets[1],hp:value(1)*BigInt(advanced?670:377),gun:guns[2],walker:true},
    {x:-side*(3.9-offsets[1]),z:-5.19-offsets[0],hp:value(2)*BigInt(advanced?1100:540),gun:guns[3],walker:false}
  ]
  const drops = [{at:8,x:-side*4.15,z:5.63,hp:unit*BigInt(advanced ? 4096 : 2560),gun:guns[1]}]
  if(guns.length>=5) drops.push({at:24,x:side*2.7,z:5.97,hp:value(2)*(landmark?61130n:6113n),gun:guns[4]})
  if(guns.length>=6) drops.push({at:39,x:-side*2.71,z:5.86,hp:value(3)*7002400n,gun:guns[5]})
  const secondLane = landmark || number>=4 && (number%3!==2 || rule==='reinforcements' || second==='reinforcements')
  return {
    index,number,seed,area,region,side,rule,second,landmark,unit,denomination,difficulty,beats,
    volunteers:rule==='reinforcements'||second==='reinforcements'?3n:1n,
    name:advanced && !landmark ? atlas.operation(motif.name,choose(atlas.locations)) : motif.name,
    briefing:advanced ? menu.brief(atlas.missions[rule][1],second && atlas.missions[second][1]) : motif.briefing, boss:motif.boss, hue:colors[area], time, health,
    speed:1+difficulty*0.24+(wind?0.09:0), pressure:1+difficulty*0.46+(landmark?0.19:0),
    cost: BigInt(45+Math.min(85,index*5))*denomination,
    gateSpeed: (2.27+difficulty*0.91)*(wind?1.25:1),
    lanes:secondLane?[side,-side]:[side], caches, drops, guns, towers, threats,
    sun:advanced ? Math.floor(rng()*4) : 0,
    field:advanced ? Math.floor(rng()*4) : 0
  }
}
export const sides = [-1,1]

export function applies(g,rule) {
  return g.sector.rule===rule || g.sector.second===rule
}

// Keep movement and tap navigation on the same side of each solid wall segment.
export function confine(body, radius, previousZ) {
  body.x = clamp(body.x, -HALF_WIDTH, HALF_WIDTH)
  body.z = clamp(body.z, FRONT, BACK)
  const wall = radius + 0.24
  const edge = BREACH - radius
  if (Math.abs(body.z) < wall && Math.abs(body.x) > edge) {
    if (Math.abs(previousZ) >= wall - 0.001) body.z = Math.sign(previousZ) * wall
    else body.x = Math.sign(body.x) * edge
  }
}

export function avoidBody(body, obstacle, margin) {
  if (!obstacle.hp || obstacle.falling>0) return
  const r = obstacle.radius + margin
  if (dist2(obstacle, body) >= r * r) return
  const a = angle(obstacle, body)
  body.x = obstacle.x + Math.sin(a) * r
  body.z = obstacle.z + Math.cos(a) * r
}

export function blocked(a, b) {
  if (a.z * b.z >= 0) return false
  const intersection = lerp(a.x, b.x, a.z / (a.z - b.z))
  return Math.abs(intersection) >= BREACH
}

export function pathPoint(from, to, radius) {
  const edge = BREACH - radius - 0.12
  const wall = radius + 0.3
  if (from.z * to.z > 0) return to
  if (Math.abs(from.x) > edge) return { x: Math.sign(from.x) * (edge - 0.25), z: Math.sign(from.z) * wall }
  if (Math.abs(to.x) > edge) return { x: Math.sign(to.x) * (edge - 0.25), z: Math.sign(to.z) * (wall + 0.3) }
  return to
}

export { jobs } from './copy.js'

export function objectives(game) {
  return [game.outcome === 'won', game.pads.every(p => p.level > 0), game.caches.every(c => c.hp <= 0)]
}
