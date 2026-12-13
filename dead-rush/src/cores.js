import { associated, draw, pick } from './campaign.js'
import { ringDepth, ringOffset, ringWidth } from './combat-range.js'
import { highSeconds, pulseRelic, tickRituals } from './relics.js'

// The two statues are independent. Progress belongs to the run, so a
// survivor can leave a lane or clear a wave without losing a single hit.
const monumentX=9.7
export const cores={
  overload:{art:'warden',name:'超载弹幕',color:'#ffab35',brief:'双倍威力 · 穿透 +2',description:'20 秒内威力翻倍，常规子弹额外穿透 2 次。'},
  tempest:{art:'warden',name:'雷暴信标',color:'#82c5ff',brief:'每秒至多 4 道雷击',description:'持续 20 秒，每秒轰击最多 4 个目标，优先打击首领。'},
  rebirth:{art:'reaper',name:'再生舱',color:'#60ffbd',brief:'致命伤时满血复活',description:'受到致命伤时自动消耗，恢复全部生命并无敌 3 秒。赤鸾优先使用自身涅槃。'},
  cell:{art:'reaper',name:'聚能电池',color:'#ee96ff',brief:'充满技能 · 再送一次',description:'立即充满技能，下次技能结束时自动消耗电池，再充满一次。'},
  lion:{name:'狮王震吼',color:'#ffb95b',brief:'震伤并击退近敌',description:'每 2.5 秒震击前方 14 米，击退普通敌人，重创首领。'},
  gale:{name:'疾风女神',color:'#65ffdf',brief:'射速提高 55%',description:'所有常规齐射提速 55%，可与技能和精准闪避叠加。'},
  glacier:{name:'冰川神谕',color:'#89e9ff',brief:'周期冰封 19 米',description:'每 4 秒降下寒潮，冻结前方 19 米内普通敌人 1.55 秒。'},
  jackal:{name:'冥卫壁垒',color:'#80ffad',brief:'三次格挡 · 反震',description:'自动抵挡三次伤害，每次反震并获得 2 秒无敌。'},
  raven:{name:'鸦医汲魂',color:'#c1f669',brief:'每 5 击杀回血 2',description:'每击杀 5 名敌人回复 2 生命，激活时立即回复 15。'},
  eye:{name:'独眼猎杀',color:'#ff6e56',brief:'弹丸必定暴击',description:'弹丸命中敌人必定暴击，叠加致命一击时造成三倍伤害。'},
  sun:{high:true,name:'日冕神皇',color:'#ffbf43',brief:'焚天光柱横扫三道',description:'召唤烈阳，在三条车道间来回扫射贯穿尸群的太阳光柱。'},
  abyss:{high:true,name:'虚空女皇',color:'#ce94ff',brief:'聚怪 · 周期坍塌',description:'旋涡持续牵引尸群，每 4 秒坍塌一次，额外削掉范围内首领 2.5% 最大生命。'},
  dragon:{high:true,name:'苍龙天尊',color:'#4aeaff',brief:'双龙交错贯穿',description:'每 2 秒放出两条雷龙交错扫过桥面，对首领造成重击。'},
  seraph:{high:true,name:'绯翼圣裁',color:'#ff759a',brief:'绯翼降刃 · 治愈',description:'每 1.2 秒向各车道敌人降下光刃，优先锁定首领。命中时回复 3 生命。'},
  hive:{name:'蜂巢母皇',color:'#ffe473',brief:'六弹追踪侧翼',description:'每 2 秒放出 6 枚追踪弹，优先拦截侧翼，再追击首领。'},
  furnace:{name:'熔炉炎魔',color:'#ff7341',brief:'灼烧最密车道',description:'每 3 秒点燃敌人最多的车道，火带持续 2 秒。'},
  twins:{name:'双面剑圣',color:'#ffbc9a',brief:'双侧交叉斩',description:'每 2 秒在左右两道各落一记交叉斩，无目标时转向首领。'},
  flower:{name:'千瓣莲母',color:'#ff9cce',brief:'三道布雷 · 空位再生',description:'在三道各布一枚莲雷，触敌开花。每 4 秒补齐空位。'},
  titan:{high:true,name:'铸星泰坦',color:'#ffdf80',brief:'落星 · 延迟复爆',description:'每 3 秒向生命最高的目标落下一颗星核，1 秒后在原处复爆。'},
  rainbow:{high:true,name:'虹冠先知',color:'#8efffa',brief:'七色光扫过全场',description:'每 3 秒从一侧扫出七色光束，下次由另一侧扫回。'}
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
    const time=this[m.type]===true?'已储备':seconds(m.type)+' 秒'
    g.fx.banner((meta.high?'高位 · ':'')+ (g.flow.title(m.type)||meta.name),meta.brief+' · '+time,meta.color)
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
