import { clamp, shotReach, skillTarget, ringDepth, bossDepth } from './combat-range.js'
import { crossNodes } from './battlefield.js'
import { sealDepth } from './divine.js'
import { blocksArmor } from './horde.js'
import { recoilHit } from './encounters.js'
import { draw } from './random.js'

// World distances run from the hero (0) towards the far side of the bridge (+s).
// Each spatial cell stores a linked list of targets. Fast shots query the full
// segment travelled during a fixed step, including both sides of a cell border.
const COLS = 10, ROWS = 30
const col = x => clamp(Math.floor((x + 10) * .5), 0, COLS - 1)
const row = s => clamp(Math.floor((s + 4) * .5), 0, ROWS - 1)

export function createGrid() {
  return Array(COLS * ROWS).fill(null)
}

export function indexTarget(grid,m) {
  const cell = row(m.s) * COLS + col(m.x)
  m.next = grid[cell]
  grid[cell] = m
}

export function clearProjectiles(g) {
  g.grid.fill(null)
  for (const b of g.bullets) {
    b.seen.length = 0
    g.unused.push(b)
  }
  g.bullets.length = g.contacts.length = 0
}

export function fireProjectile(g,x,s,slope,damage,kind,pierce,drone) {
  const b = g.unused.pop() || {seen:[]}
  b.x=x; b.s=s; b.slope=slope; b.damage=damage; b.kind=kind
  b.pierce=pierce
  b.drone=drone
  b.muzzle=drone?x:g.hero.x+.28
  b.start=s
  b.weapon=g.mount
  b.chill=g.operator==='frost' && g.shot%5===4 && kind!==4
  b.split=false
  b.rail=false;b.lastPoint=b.first=b.marked=null;b.copy=false
  b.passed=0
  b.original=kind!==5&&!drone
  b.lead=false
  b.edge=0
  b.forkX=null
  b.volley=g.salvo
  g.bullets.push(b)
  return b
}

export function advanceProjectiles(g,dt) {
  for (let i=g.bullets.length-1; i>=0; i--) {
    const b=g.bullets[i]
    if (!collide(g,b,dt*36)) continue
    if(b.rail)g.flow.fire('spent',b)
    b.seen.length=0
    g.unused.push(b)
    const tail=g.bullets.pop()
    if (i<g.bullets.length) g.bullets[i]=tail
  }
}

function collide(g,b,ds) {
  const s=g.gates.s
  if (b.s<s && b.s+ds>=s) {
    const distance=s-b.s
    if (travel(g,b,distance)) return true
    g.gates.cross(g,b,b.x)
    ds-=distance
  }
  return ds>0 && travel(g,b,ds)
}

const front=(m,entry)=>m.boss?entry:m.s-m.r
// A wide split can pass through a corner of the torso and be outside
// again by the end of a single step. Intersect both slabs of the body.
function bossEntry(b,s1,boss){
  let s=Math.max(b.s,boss.s-bossDepth)
  const end=Math.min(s1,boss.s)
  if(s>end)return Infinity
  const dx=b.x+(s-b.s)*b.slope-boss.x
  if(Math.abs(dx)>boss.r){
    if(dx*b.slope>=0)return Infinity
    s+=(Math.abs(dx)-boss.r)/Math.abs(b.slope)
  }
  return s<=end?s:Infinity
}

function travel(g,b,ds) {
  if(b.s>=shotReach)return true
  const s1=Math.min(shotReach,b.s+ds)
  ds=s1-b.s
  const x1=b.x+ds*b.slope
  const start = col(Math.min(b.x,x1)-1.7), end = col(Math.max(b.x,x1)+1.7)
  const from = row(b.s-1.2)*COLS, to = row(s1+1.6)*COLS
  // A piercing shot can overlap several targets for several ticks. Collect
  // contacts in travel order and remember every target until shot recycling.
  const contacts=g.contacts
  contacts.length=0
  const boss=g.boss
  const entry=boss&&!b.seen.includes(boss)?bossEntry(b,s1,boss):Infinity
  if(entry<=s1)contacts.push(boss)
  for (let r=from; r<=to; r+=COLS) {
    for (let c=start; c<=end; c++) {
      for (let m=g.grid[r+c]; m; m=m.next) {
        if (m.hp<=0 || m.s<b.s-.16 || m.s>s1+m.r) continue
        if (Math.abs(m.x-b.x-b.slope*clamp(m.s-b.s,0,ds)) > m.r+.11 || b.seen.includes(m)) continue
        let i=contacts.length
        while (i && front(contacts[i-1],entry)>front(m,entry)) {contacts[i]=contacts[i-1];i--}
        contacts[i]=m
      }
    }
  }
  for(const m of contacts){
    if(m.hp<=0)continue
    followShot(g,b,Math.min(front(m,entry),s1))
    if(m.hp>0&&impact(g,b,m))return true
  }
  followShot(g,b,s1)
  return b.s>=shotReach || Math.abs(x1)>8.25
}

// Split each step at solid contacts. A ring is a plane, not a target
// with a forward radius. Only the flown segments can charge it.
function followShot(g,b,tip){
  if(tip<=b.s)return
  if(g.run||g.lab>=0)crossNodes(g,b,b.s,tip)
  if(b.s<sealDepth&&tip>=sealDepth&&Math.abs(b.x+(sealDepth-b.s)*b.slope)<=6.15)g.divine.contact(g)
  if(b.s<ringDepth&&tip>=ringDepth)g.cores.cross(g,b.x+(ringDepth-b.s)*b.slope)
  if(g.flow.id==='circuit'||!g.gates.s&&g.flow.id==='rhythm')g.flow.fire('travel',b,tip)
  b.x+=(tip-b.s)*b.slope
  b.s=tip
}

function impact(g,b,m) {
  if(m.mount&&g.armory.lock)return false
  const sharp=g.build.has('crit')
  const crit = !m.pod && (g.flow.fire('critical',m,b)||g.cores.eye>0 ||
    (g.measure&&!g.measure.done?draw(g.measure,'crit'):Math.random()) < (sharp ? .3 : .12))
  const amount=b.damage * (crit ? sharp ? 3 : 2 : 1) * (m.slow>0 ? 2 : 1)
  const frontal=Math.abs(b.slope)<.25
  const counter=m.boss&&m.loaded&&!b.drone?recoilHit(g,m):0
  g.hit(m,amount,crit,frontal,counter,'shot',b)
  if(!m.pod&&!g.finishing){
    if(!g.gates.s)g.flow.through(b,b.x,false)
    g.flow.direct(m,b,crit)
    b.passed++
  }
  if (frontal && blocksArmor(g,m) && b.kind!==5) return true
  if (!m.pod) {
    if (!m.boss) {
      if (g.build.has('frost')) m.slow=1.3
      else if (b.chill) m.slow=Math.max(m.slow,.82)
    }
    if (b.kind===3) {
      b.kind=0
      const hot=g.build.has('flame')
      g.fx.explode(m.x,m.s,hot ? 2.55 : 1.7,true)
      g.boom(m.x,m.s,hot ? 2.55 : 1.7,b.damage*(hot ? 1.7 : .85))
    }
    if (g.build.has('arc') && g.arcTime<=0) chain(g,m)
  }
  if (!b.pierce) return true
  b.pierce--
  if (g.build.has('rail')) b.damage=Math.min(g.power*6,b.damage*1.4)
  b.seen.push(m)
  return false
}

function chain(g,start) {
  g.arcTime=.14
  let from=start
  const visited=[start]
  for (let i=0; i<3; i++) {
    let near, best=25
    for (const to of g.targets) {
      if (!skillTarget(to) || visited.includes(to)) continue
      const d=(to.s-from.s)**2+(to.x-from.x)**2
      if (d<best) {near=to; best=d}
    }
    if (!near) break
    if (g.build.has('frost') && !near.boss) near.slow=Math.max(near.slow,1.3)
    g.fx.arc(from,near)
    g.hit(near,g.power*1.25,false)
    from=near
    visited.push(near)
  }
}
