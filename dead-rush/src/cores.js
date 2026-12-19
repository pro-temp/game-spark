import { statueText, common } from './copy.js'
import { associated, draw, pick } from './campaign.js'
import { ringDepth, ringOffset, ringWidth } from './combat-range.js'
import { highSeconds, pulseRelic, tickRituals } from './relics.js'

// The two statues are independent. Progress belongs to the run, so a
// survivor can leave a lane or clear a wave without losing a single hit.
const monumentX=9.7
export const cores={
  overload: { ...statueText.overload, art: 'warden', color: '#ffab35' },
  tempest: { ...statueText.tempest, art: 'warden', color: '#82c5ff' },
  rebirth: { ...statueText.rebirth, art: 'reaper', color: '#60ffbd' },
  cell: { ...statueText.cell, art: 'reaper', color: '#ee96ff' },
  lion: { ...statueText.lion, color: '#ffb95b' },
  gale: { ...statueText.gale, color: '#65ffdf' },
  glacier: { ...statueText.glacier, color: '#89e9ff' },
  jackal: { ...statueText.jackal, color: '#80ffad' },
  raven: { ...statueText.raven, color: '#c1f669' },
  eye: { ...statueText.eye, color: '#ff6e56' },
  sun: { ...statueText.sun, high: true, color: '#ffbf43' },
  abyss: { ...statueText.abyss, high: true, color: '#ce94ff' },
  dragon: { ...statueText.dragon, high: true, color: '#4aeaff' },
  seraph: { ...statueText.seraph, high: true, color: '#ff759a' },
  hive: { ...statueText.hive, color: '#ffe473' },
  furnace: { ...statueText.furnace, color: '#ff7341' },
  twins: { ...statueText.twins, color: '#ffbc9a' },
  flower: { ...statueText.flower, color: '#ff9cce' },
  titan: { ...statueText.titan, high: true, color: '#ffdf80' },
  rainbow: { ...statueText.rainbow, high: true, color: '#8efffa' }
}
export const coreKeys=Object.keys(cores)
const tierPools=[false,true].map(high=>coreKeys.filter(k=>!!cores[k].high===high))
const timed=coreKeys.filter(k=>k!=='cell'&&k!=='rebirth')
export const seconds=key=>cores[key].high?highSeconds:20

export class Statues {
  constructor(run=null) {
    for(const k of timed)this[k]=0
    this.rebirth=this.cell=false
    this.pulse=this.pass=this.blocks=this.leech=0
    this.smites=[]
    this.trial=null
    this.decks=[[],[]]
    this.nextHigh=(run?draw(run):Math.random())<.5?1:2
    this.previous=[null,null]
    this.slots=[null,null]
    this.slotsHidden=false
    this.rituals=[]
    this.collected=0
    this.shards=[]
    this.falling=[null,null]
  }
  drawType(g,i) {
    // Draw rewards without replacement. Two powers may share a sculpture,
    // but never put the same reward on both sides of the road.
    const tier=this.nextHigh===0?1:0
    const bag=this.decks[tier]
    const available=k=>!this.slots.some(m=>m&&m.type===k)&&!this[k]
    if(!bag.some(available)){
      bag.length=0
      bag.push(...tierPools[tier].filter(available))
    }
    const choices=bag.filter(available),fresh=choices.filter(k=>k!==this.previous[i])
    const pool=fresh.length?fresh:choices
    const plan=associated(g)
    const key=g.run?pick(g.run,pool,plan&&plan.relic,1.65):pool[Math.floor(Math.random()*pool.length)]
    bag.splice(bag.indexOf(key),1)
    this.previous[i]=key
    this.nextHigh=tier?2:this.nextHigh-1
    return key
  }
  create(type,slot,count) {
    return {type,slot,pod:true,core:true,x:slot?ringOffset:-ringOffset,s:ringDepth,
      r:1.56,hp:count,max:count,age:0,flash:0,fractures:0}
  }
  deploy(g) {
    // A wide volley only puts its centre through the outer lane. The quota is
    // fixed at construction, never increased as the player collects upgrades.
    this.slotsHidden=false
    this.falling.fill(null)
    this.shards.length=0
    const stream=Math.min(g.baseShots,5)+Math.max(0,g.baseShots-5)*.23
    const count=Math.max(800,Math.round(g.baseRate*stream*32/50)*50)
    for (let i=0;i<2;i++) {
      if (!this.slots[i]&&(!g.run||g.run.leg%3===1)) {
        const type=this.drawType(g,i)
        const quota=cores[type].high?Math.round(count*1.35/10)*10:count
        this.slots[i]=this.create(type,i,g.run?quota*3:quota)
      }
      if(this.slots[i])g.targets.push(this.slots[i])
    }
  }
  cross(g,x) {
    if(this.slotsHidden)return
    const m=this.slots[x<0?0:1]
    if(m&&Math.abs(x-m.x)<=ringWidth)this.strike(g,m)
  }
  shatter(m,count) {
    const side=m.slot?1:-1
    for(let i=0;i<count;i++) {
      const x=side*monumentX+Math.sin(i*2.4)*1.35
      this.shards.push({x,y:1.4+4.4*((i*71)%101)/101,s:m.s,age:0,
        vx:Math.cos(i*1.41)*4,vy:1.5+Math.sin(i*7)*2.2,vs:Math.sin(i*3.7)*3.2})
    }
  }
  strike(g,m) {
    const meta=cores[m.type]
    if (m.flash<.55) {
      g.fx.sparks(m.x,1.38,m.s-.5,meta.color,5,3.8)
      g.fx.sound('clang',1+m.fractures*.2)
      m.flash=1
    }
    m.hp--
    if (m.hp>0) {
      if (m.max-m.hp>=m.max*(m.fractures+1)/3) {
        m.fractures++
        this.shatter(m,9)
        g.fx.sparks(m.x,4.3,m.s,meta.color,24,6)
        g.fx.ring(m.x,m.s,3.2,meta.color,.46)
        g.fx.sound('stoneCrack',m.fractures===1?1.14:.77)
      }
      return
    }
    this.slots[m.slot]=null
    this.falling[m.slot]={type:m.type,elapsed:0}
    this.shatter(m,36)
    this.collected++
    g.flow.stamp(m.type)
    this.activate(g,m.type)
    g.score+=meta.high?10000:4000
    g.fx.sound(meta.high?'divineRuin':'stoneRuin')
    g.fx.ring(m.x,m.s,4.5,meta.color,.6)
    g.fx.sparks(m.x,3.3,m.s,meta.color,65,9)
    g.fx.shake(.55)
    const time=this[m.type]===true?common.reserved:common.seconds(seconds(m.type))
    const name=g.flow.statueName(m.type,meta.name)
    g.fx.banner(meta.high?common.gold(name):name,meta.brief+' · '+time,meta.color)
  }
  activate(g,key) {
    if (key==='cell') {this.cell=true;g.charge=100;return}
    if (key==='rebirth') {this.rebirth=true;return}
    this[key]=seconds(key)
    if (key==='tempest')this.pulse=0
    if (key==='jackal')this.blocks=3
    if (key==='raven') {
      this.leech=0
      g.hero.hp=Math.min(100,g.hero.hp+15)
    }
  }
  step(g,dt) {
    for (let i=0;i<2;i++) {
      const debris=this.falling[i]
      if (debris && (debris.elapsed+=dt)>=1.15) this.falling[i]=null
    }
    let live=0
    for (const p of this.shards) {
      p.x+=dt*p.vx
      p.s+=dt*p.vs
      p.vy-=dt*23
      p.y+=dt*p.vy
      p.age+=dt
      if (p.y>0) this.shards[live++]=p
    }
    this.shards.length=live
    if (g.finishing) return
    for (const key of timed) {
      if(this[key]<=0)continue
      const t=seconds(key)-this[key]
      pulseRelic(g,key,t,dt)
      this[key]=this[key]<=dt+.000001?0:this[key]-dt
      if(g.finishing)return
    }
    if(this.rituals.length)tickRituals(g,dt)
    if (!this.tempest||g.finishing) return
    this.pulse-=dt
    if (this.pulse>0) return
    this.pulse+=1
    const targets=[]
    if (g.boss) targets.push(g.boss)
    for (const m of g.targets) {
      if (m.hp<=0 || m.pod || m.boss || m.emerge || m.s<=0 || m.s>23) continue
      let i=targets.length
      while (i && !targets[i-1].boss && targets[i-1].s>m.s) i--
      if (i<4) {
        targets.splice(i,0,m)
        if (targets.length>4) targets.pop()
      }
    }
    if (!targets.length) return
    const damage=Math.max(12*g.scale,20*g.power)
    g.fx.sound('thunder')
    for (const m of targets) {
      if (m.hp<=0) continue
      g.fx.arc({x:m.x+.6,s:m.s+1.3},m,true,10)
      g.fx.ring(m.x,m.s,2.6,cores.tempest.color,.36)
      g.hit(m,m.boss?damage*4:damage,false)
    }
  }
}
