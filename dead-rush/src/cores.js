import { associated, draw, pick } from './campaign.js'
import { ringDepth, ringOffset, ringWidth } from './combat-range.js'
import { highSeconds, pulseRelic, tickRituals } from './relics.js'

// The two statues are independent. Progress belongs to the run, so a
// survivor can leave a lane or clear a wave without losing a single hit.
const monumentX=9.7
export const cores={
  overload:{art:'warden',name:'超载弹幕',color:'#ffab35',brief:'伤害翻倍 · 穿透 +2',description:'20 秒内伤害翻倍，常规子弹额外穿透 2 次。'},
  tempest:{art:'warden',name:'雷暴信标',color:'#82c5ff',brief:'每秒劈 4 道雷',description:'持续 20 秒，每秒雷击最多 4 名敌人，优先劈首领。'},
  rebirth:{art:'reaper',name:'复活核心',color:'#60ffbd',brief:'致命伤满血复活',description:'储备道具：受致命伤时自动消耗，满血复活并无敌 3 秒（赤鸾优先用自身复活）。'},
  cell:{art:'reaper',name:'充能电池',color:'#ee96ff',brief:'满能 · 再送一次大招',description:'立即充满大招；下次大招结束时自动消耗，再充满一次。'},
  lion:{name:'狮王战像',color:'#ffb95b',brief:'震伤并击退近敌',description:'每 2.5 秒震击前方中近距，击退普通敌人、重创首领。'},
  gale:{name:'疾风战像',color:'#65ffdf',brief:'射速 +55%',description:'常规射击射速提升 55%，可与技能、精准闪避叠加。'},
  glacier:{name:'冰川战像',color:'#89e9ff',brief:'定时大范围冰封',description:'每 4 秒释放寒潮，冻结前方大范围普通敌人 1.55 秒。'},
  jackal:{name:'护卫壁垒',color:'#80ffad',brief:'格挡 3 次并反震',description:'自动抵挡 3 次伤害，每次反震并获 2 秒无敌。'},
  raven:{name:'鸦医战像',color:'#c1f669',brief:'立刻回 15 · 5 杀回 2',description:'激活立刻回 15 生命，此后每击杀 5 名敌人回复 2 生命。'},
  eye:{name:'必暴之眼',color:'#ff6e56',brief:'子弹必定暴击',description:'所有子弹必定暴击，搭配「致命暴击」可打 3 倍暴伤。'},
  sun:{high:true,name:'烈阳神皇',color:'#ffbf43',brief:'太阳光柱横扫三路',description:'召唤烈阳，在三路间来回扫射贯穿尸群的太阳光柱。'},
  abyss:{high:true,name:'黑洞女皇',color:'#ce94ff',brief:'聚怪 · 定时坍缩',description:'旋涡持续聚怪，每 4 秒坍缩一次，额外削去首领 2.5% 最大生命。'},
  dragon:{high:true,name:'双龙战尊',color:'#4aeaff',brief:'双龙交错横扫',description:'每 2 秒放出两条雷龙交错扫过全场，重创首领。'},
  seraph:{high:true,name:'绯翼天使',color:'#ff759a',brief:'降刃攻击 · 回血',description:'每 1.2 秒向各路降下光刃（优先锁首领），命中回复 3 生命。'},
  hive:{name:'蜂巢战像',color:'#ffe473',brief:'6 枚导弹护两翼',description:'每 2 秒放出 6 枚追踪导弹，优先拦截两翼，再追首领。'},
  furnace:{name:'烈焰熔炉',color:'#ff7341',brief:'灼烧最挤一路',description:'每 3 秒点燃敌人最多的一路，持续灼烧 2 秒。'},
  twins:{name:'双刃剑圣',color:'#ffbc9a',brief:'左右两路交叉斩',description:'每 2 秒在左右两路各落一记交叉斩，无侧敌时转向首领。'},
  flower:{name:'莲雷母像',color:'#ff9cce',brief:'三路自动埋雷',description:'在三路各埋 1 枚莲雷，触敌爆炸，每 4 秒补齐空位。'},
  titan:{high:true,name:'陨星泰坦',color:'#ffdf80',brief:'轰最高血 · 二次爆',description:'每 3 秒向血量最高目标砸落星核，1 秒后原地复爆。'},
  rainbow:{high:true,name:'彩虹先知',color:'#8efffa',brief:'七彩激光横扫全场',description:'每 3 秒从一侧横扫七彩光束，下次从另一侧扫回。'}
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
    g.fx.banner((meta.high?'黄金雕像 · ':'')+ (g.flow.title(m.type)||meta.name),meta.brief+' · '+time,meta.color)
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
