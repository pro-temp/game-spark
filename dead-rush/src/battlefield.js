import { common, nodeText, fieldText } from './copy.js'
import { chapters, rivals } from './atlas.js'
import { draw, sight } from './campaign.js'
import { lane, centers } from './gates.js'

const climates=[
  {light:[1.05,.94,.84],fog:[.6,.47,.38]},
  {light:[.68,.98,1.03],fog:[.1,.32,.36],weather:'mist'},
  {light:[1.12,.75,.52],fog:[.44,.18,.08],weather:'ash'},
  {light:[.87,.84,1.16],fog:[.28,.23,.49],weather:'snow'},
  {light:[.98,.86,.78],fog:[.23,.29,.36],weather:'embers'}
]
const tricks=['winch','pump','coolant','pin']
const mobRadius=[
  [.48,.42,.53,.75,.66,.53],
  [.54,.49,.59,.52,.61,.44],
  [.78,.46,.53,.67,.59,.52],
  [.61,.53,.46,.62,.58,.48]
]
export const fieldChapter=g=>g.run?g.run.arena:g.lab
export const fieldHorde=g=>[g.route.desc[0],g.bossWave?'boss':'wave']
export function fieldRoute(g) {
  const r=g.run, i=fieldChapter(g), last=i===4
  const leg=r?r.leg:6
  const zone=last?null:chapters[i]
  const desc=last?[common.well,rivals[r?r.finalist:g.labFinal].strategy,common.final]:zone.waves[leg-1]
  const quick=leg%3===0, opening=g.wave===1
  return {
    index:i,leg,sector:{...climates[i],name:last?desc[0]:zone.name},desc,
    length:last?0:opening?48.5:quick?32.5:leg%3===2?47.5:46.5,
    drops:last?[]:quick?[0,18]:[0,26.5,38.5],
    weapon:!last&&leg%3===1?(opening?7.7:7):Infinity,
    gates:last?[0,26,52,78]:quick?[3.7]:[opening?4.2:3.7,23.8],
    surges:last?[]:(quick?[13.25]:[leg%3===2?8.3:14.8,33.7]).map(t=>r&&r.mutator===0?t-3:t),
    ambushes:quick?[8.1,19]:[11.6,28.2,40.1],
    hunts:leg===5?[2.1,14.3,34]:[],allowed:last?[]:zone.units.slice(0,6).filter(u=>u.from<=leg).map(u=>u.id),
    hunt:false,claimed:0,missed:false,side:r&&draw(r,'field')<.5?-1:1,surge:0,flank:0,mark:0,
    nodes:[],zones:[],events:[],power:[0,0,0],switches:[0,0,0],nodeId:0,nextNode:!r?3.5:opening?18:10,
    shotLane:[0,0,0],heard:[0,0,0],sounds:[],row:0,stars:[null,null,null],reader:null,
    winch:-1,flankX:0,clang:0,
    hazard:0,transit:-10,ambient:leg===1?12:6.5,nextFire:9,interference:0
  }
}
const bounded=x=>Math.max(-5.94,Math.min(5.94,x))
export function fieldUnit(g,index,x,s,marked=false,row=0) {
  if(g.targets.length>=304)return
  const chapter=fieldChapter(g),meta=chapters[chapter].units[index]
  const heavy=meta.hp>=1.7
  const hp=Math.ceil(4*meta.hp*g.scale*g.difficulty.hp)
  const r=mobRadius[chapter][index]
  const v=g.run?draw(g.run,'field'):Math.random()
  const m={type:meta.id,index,chapter,x:bounded(x),s,r,heavy,marked,
    hp,max:hp,damage:Math.round((heavy?15:meta.seconds<=7?9:11)*g.threat*(g.wave<=2?.72:1)),
    worth:marked?800:heavy?290:index?160:100,phase:v*6.28,speed:24/meta.seconds*(.93+v*.14)*g.pace,
    flash:0,age:0,slow:0,stasis:0,boost:0,armor:0,armorMax:0,fuse:0,emerge:0,howl:0,
    cycle:v*2,action:0,lock:0,turn:x<0?1:-1,altitude:0,stage:0,origin:x,air:0,trail:0,
    row,device:0,halt:0,brittle:0,cover:0}
  if(m.type==='crab'||m.type==='wheel'||m.type==='rhino'||m.type==='magnet')m.armor=m.armorMax=hp*.5
  if(m.type==='stevedore'){m.foot=Math.floor(m.phase/Math.PI);m.steps=0}
  if(m.type==='crab')m.cycle=v*1.48
  if(m.type==='binary')m.shells=2
  if(marked){
    m.max=m.hp=Math.ceil(Math.max(hp,g.power*g.baseShots*g.baseRate*1.25))
    m.speed=3.38
    g.fx.sound('roar')
  }
  g.targets.push(m)
  if(g.run)sight(g,m.type)
  return m
}
function formation(g,rush) {
  const road=g.route, r=g.run,group=road.allowed,side=road.side
  const pick=n=>Math.floor(draw(r,'field')*n)
  const mix=group.length
  const feature=road.leg-1
  const num=(rush?5+Math.min(2,r.chapter):1)
  const size=6+Math.min(5,Math.floor(g.wave/3))+pick(3)
  for(let k=0;k<num;k++) {
    const count=size+(rush?2:0),row=++road.row
    const shift=(!rush&&g.bunch%3===2)?side*2:0
    for(let j=0;j<count;j++){
      const x=shift+((j+.5)/count-.5)*(shift?8:11.9)
      const v=draw(r,'field')
      const idx=v<.55?0:v<.73&&feature<mix?feature:pick(mix)
      fieldUnit(g,idx,x,37+2.41*k+draw(r,'field')*1.35,false,row)
    }
  }
  if(rush){
    // Send the vanguard ahead of the main pack, inside skill range.
    for(let i=0;i<g.difficulty.raiders;i++){
      const x=(i?-side:side)*4.1
      const m=fieldUnit(g,0,x,23.5)
      if(!m)break
      m.vanguard=true
      m.max=m.hp*=4
      m.speed*=1.58
      m.worth*=3
      g.fx.ring(x,m.s,1.9,0xff6d33,.64)
    }
    // In the early surge variant the rack or supply drums can still be up.
    // Keep the explosive barrel on that flank, clear of their firing line.
    const busy=occupied(g,side*3.9)
    g.pod('oil',side*(busy?5.58:3.9),busy?12.9:18,Math.ceil(g.power*g.baseShots*1.5),null,6)
    road.side=-side
    g.fx.sound('horde')
  }
  g.bunch++
}
export function openingPack(g) {
  const n=g.wave===1?3:4
  const count=7+Math.min(4,g.stage)
  for(let j=0;j<n;j++){
    const row=++g.route.row
    for(let k=0;k<count;k++){
      const idx=k%4===0?g.route.allowed.length-1:0
      fieldUnit(g,idx,(k+.5)/count*11.7-5.85,36.2+j*3.22+draw(g.run,'field'),false,row)
    }
  }
}

export function node(g,x,s,key,sec,kind='field',weight=1) {
  const count=Math.max(3,Math.ceil(g.baseRate*Math.min(4,g.baseShots)*.31*weight))
  const n={x,s,key,name:nodeText[key],kind,life:sec,max:count,hp:count,age:0,flash:0,id:++g.route.nodeId}
  g.route.nodes.push(n)
  return n
}
export function zone(g,x,s,r,life,kind,color,other={}) {
  const list=g.route.zones
  if(list.length>=28)list.shift()
  list.push({x,s,r,life,total:life,kind,color,...other})
}
export function fieldBonus(g,x,title){
  const list=g.fx.pickups
  if(list.length>=3)list.shift()
  list.push({x,s:4.2,t:1.13,title,color:'#83ffcf'})
}
export function fieldCharge(g,x,amount,title){
  const before=g.charge
  g.gain(amount)
  const gain=Math.floor(g.charge)-Math.floor(before)
  if(gain>0)fieldBonus(g,x,title+' +'+gain)
}

// Entrants get the remaining part of the pulse once. A moving enemy can
// intersect a lane with its landing point or either half of a casting.
export function intercept(g,m) {
  const q=g.route
  if(m.s>24||m.hp<=0||m.pod||m.boss)return
  let k=lane(m.x)
  if(!q.power[k]&&m.type==='eels'&&m.stage===1)k=lane(m.target)
  if(!q.power[k]&&m.type==='stag'&&m.path&&m.stage<3)k=lane(m.path[m.stage].x)
  if(!q.power[k]&&m.type==='mold'&&m.stage)k=q.power[lane(m.x-.72)]?lane(m.x-.72):lane(m.x+.72)
  const time=q.power[k]
  if(!time||m.device===q.switches[k])return
  m.device=q.switches[k]
  if(q.index===1) {
    m.halt=Math.max(m.halt,.77)
    m.air=0
    if(m.type==='reflection')m.ghost=false
    if(m.type==='luggage'&&!m.stage){
      m.stage=1;m.brittle=1.38
      g.fx.ring(m.x,m.s,1.12,0x71dfed)
    }
    if(m.type==='eels') {
      m.stage=2;m.action=0;m.altitude=0
      for(let i=g.danger.length-1;i>=0;i--)if(g.danger[i].origin===m)g.danger.splice(i,1)
      g.fx.ring(m.x,m.s,1.12,0x71dfed)
    }
  }else if(q.index===2){
    const armored=m.armor>0
    m.armor=0
    if(m.type==='bucket')m.cold=true
    if(m.type==='rhino'){m.stage=2;m.action=0}
    const extra=armored&&g.run&&g.run.support===0?2:0
    m.brittle=Math.max(m.brittle,time+extra)
    if(armored)g.fx.sparks(m.x,.86,m.s,0xbaf3ff,6,3)
  }else m.halt=Math.max(m.halt,time)
}
function activate(g,n) {
  const r=g.route,i=r.index,k=lane(n.x),boost=g.run&&g.run.support===0
  const time=[boost?4.5:3,boost?6:4,2,boost?3:2][i]
  r.power[k]=time
  r.switches[k]=n.id
  if(i===0)r.winch=r.surge
  g.fx.ring(n.x,n.s,4.1,0x74faff,.49)
  if(i===2){
    const before=r.zones.length
    r.zones=r.zones.filter(z=>lane(z.x)!==k||(z.kind!=='melt'&&z.kind!=='trough'))
    if(before!==r.zones.length&&g.run&&g.run.support===1){
      fieldCharge(g,n.x,15,chapters[2].support[1].title)
    }
    g.danger=g.danger.filter(a=>!a.melt||lane(a.x)!==k)
  }
  zone(g,centers[k],12,2,time,'road',0x54f3dc)
  for(const m of g.targets)intercept(g,m)
}
export function crossNodes(g,b,from,to) {
  for(const n of g.route.nodes){
    if(n.hp<=0||from>=n.s||to<n.s)continue
    const x=b.x+(n.s-from)*b.slope
    if(Math.abs(x-n.x)>1.45)continue
    if(n.flash<=0)g.fx.sparks(n.x,1.1,n.s,0xffd486,3,3)
    n.flash=.08
    if(--n.hp)continue
    if(n.kind==='field')activate(g,n)
    else if(g.boss)g.boss.broken.push(n)
    g.fx.ring(n.x,n.s,2.53,0x6fffbe,.3)
    g.fx.sound('reflect',1.14)
  }
  if(g.route.index!==3)return
  for(const m of g.route.stars){
    if(!m||m.hp<=0||m.pins>=2||from>=m.landing||to<m.landing)continue
    const x=b.x+(m.landing-from)*b.slope
    if(Math.abs(x-m.target)>.92)continue
    m.pins++
    g.fx.sparks(m.target,.21,m.landing,0xffe19c,4,2)
  }
}

// Volley counters are written by Game.volley. Expire each contribution
// exactly one second later rather than letting a previous lane echo forever.
function listen(q,t){
  for(let k=0;k<3;k++){
    const count=q.shotLane[k]-q.heard[k]
    if(count){
      q.sounds.push({k,count,end:t+1})
      q.heard[k]+=count
    }
  }
  while(q.sounds.length&&q.sounds[0].end<=t){
    const {k,count}=q.sounds.shift()
    q.shotLane[k]-=count;q.heard[k]-=count
  }
}

const occupied=(g,x)=>g.targets.some(m=>m.pod&&!m.core&&m.hp>0&&lane(m.x)===lane(x))
function device(g) {
  const q=g.route, t=g.waveTime
  if(t<q.nextNode||g.boss||g.finishing)return
  // A winch can arrest only one flank per surge. Keep it on the outside.
  if(!q.index&&g.run&&q.winch===q.surge)return
  const side=q.flankX||-g.hero.x
  const x=q.index===0 ? (side<0?-4.1:4.1) : centers[(g.wave+q.nodeId)%3]
  // A broken beacon can drop a battery on either flank during these seven
  // seconds. Reserve its space before the player commits to the winch.
  const beacon=q.index===0&&!q.beacon&&q.allowed.includes('pelican')
  const surge=q.surges[q.surge]<t+7&&lane(3.9*q.side)===lane(x)
  const busy=!g.run||occupied(g,x)||beacon||surge||q.drops[g.reward]<t+7
  node(g,x,busy?6.17:13.8,tricks[q.index],7)
  q.nextNode=t+17
}

export function animateField(g,dt) {
  const q=g.route
  for(let i=0;i<3;i++)q.power[i]=Math.max(0,q.power[i]-dt)
  if(q.index===1)listen(q,g.time)
  if(q.index===3){
    q.stars.fill(null)
    if(q.reader&&(g.boss||q.reader.hp<=0))q.reader=null
  }
  if(!g.run&&g.exercise&&g.exercise.type==='enemy'&&g.exercise.index<6)device(g)
  // Secondary impacts are settled after the triggering hit, never while
  // the original recipient is still inside resolveHit.
  if(q.events.length){
    const events=q.events.splice(0)
    for(const e of events){
      if(e.target.hp>0&&!g.finishing&&(!g.boss||g.targets.includes(e.target)))g.hit(e.target,e.damage,false)
    }
  }
  for(const list of [q.nodes,q.zones]) {
    let count=0
    for(const n of list) {
      if(n.hp===0||n.owner&&n.owner.hp<=0)continue
      // Each saved position keeps its full warning until that meteor is sent.
      if(!n.owner||n.owner.stage>=n.order+2&&!n.owner.frozen&&n.owner.halt<=0)n.life-=dt
      if(n.life<=0)continue
      if(n.kind==='field'||n.kind==='weak') {
        n.age+=dt
        n.flash=Math.max(0,n.flash-dt)
      } else if(n.kind==='slag'&&n.life<=n.check) {
        n.check=n.life-.12
        for(const m of g.targets)if(!m.pod&&!m.boss&&m.hp>0&&(m.x-n.x)**2+(m.s-n.s)**2<n.r*n.r)
          m.slow=Math.max(m.slow,.64)
      }
      list[count++]=n
    }
    list.length=count
  }
  if(q.interference>0)q.interference=Math.max(0,q.interference-dt)
  if(g.gates.s)for(const gate of g.gates.row){
    if(gate.cut>0){
      gate.cut=Math.max(0,gate.cut-dt)
      if(!gate.cut)gate.reopen=.86
    }else if(gate.reopen>0)gate.reopen-=dt
  }
}
export function fieldWarning(g,x,r,time,damage,description,color,source) {
  if(g.danger.length||g.finishing||g.boss||g.route.interference>0)return
  const a=g.warn(x,r,time,Math.round(damage*g.threat))
  Object.assign(a,{description,color,origin:source})
  g.route.interference=time+1.43
  return a
}
function ambush(g){
  const i=g.run.arena,q=g.route,x=q.flankX
  const variant=[[1,2],[0,3],[1,2],[0,1]][i]
  const type=q.leg>=4?variant[1]:variant[0]
  const s=i===0&&type===1?13:15
  const a=fieldUnit(g,type,x,s)
  if(a){
    a.flank=true
    intercept(g,a)
    g.fx.ring(x,s,1.9,0xffbc49,.8)
  }
  q.flankX=0
}
export function advanceField(g){
  const q=g.route,t=g.waveTime,r=g.run
  if(g.boss||r.final)return
  if(t>=q.drops[g.reward])g.drop(g.reward)
  if(q.hunt&&t>=q.hunts[q.mark]){
    const index=[3,4,0,4][r.arena]
    if(fieldUnit(g,index,q.mark%2?-4.1:4.1,24,true))q.mark++
  }
  if(!q.flankX&&t>=q.ambushes[q.flank]-1.35)q.flankX=g.hero.x>0?-4.93:4.93
  if(t>=q.ambushes[q.flank]){ambush(g);q.flank++}
  device(g)
  if(r.difficulty==='hell'&&g.mode==='story'&&t>=q.nextFire&&!g.danger.length&&q.interference<=0){
    const fire=fieldWarning(g,centers[lane(g.hero.x)],2.04,1.36,16,common.inferno,0xff5134)
    fire.inferno=true
    q.nextFire=t+9
  }
  if(t>=q.ambient&&!g.danger.length&&q.interference<=0){
    const x=centers[lane(g.hero.x)]
    const desc=fieldText.hazards[r.arena]
    if(!q.power[lane(x)]){
      q.transit=t
      const a=fieldWarning(g,x,2,1.65,12,desc,chapters[r.arena].palette)
      if(a&&r.arena===2){
        a.melt=true
        zone(g,x,12,2,8,'trough',0xff7224)
      }
    }
    q.ambient=t+13.5
  }
  if(t>=q.surges[q.surge]){
    formation(g,true)
    q.surge++
    g.nextSpawn=t+3.2
  } else if(t>=g.nextSpawn&&t<q.length-8){
    if(q.surge===q.surges.length||t<q.surges[q.surge]-3.1)formation(g,false)
    g.nextSpawn=t+g.interval*(.92+draw(r,'field')*.18)
  }
}
