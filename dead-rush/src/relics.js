import { lane, centers } from './gates.js'

// Fixed-step relic abilities. Distances and phases are also used to draw
// the sweep, the vortex and the dragon precisely where they deal damage.
export const highSeconds=24
export const sunX=t=>5.15*Math.sin(t*2.18)
export const wellX=t=>1.85*Math.sin(t*1.18)
export const wellS=10.8
export const dragonX=(s,side)=>side*4.35*Math.sin(.38*s-.61)
export const dragonS=t=>((t+.000001)%2)*16
const valid=m=>m.hp>0 && !m.pod && !m.emerge && m.s>0 && m.s<24

// Fire on the first tick of an interval, including the activation tick.
function beat(t,dt,period) {
  return Math.floor((t+.000001)/period)>Math.floor((t-dt+.000001)/period)
}

export function pulseRelic(g,key,t,dt) {
  const c=g.cores, fx=g.fx
  const strength=Math.max(g.power*7,g.scale*5)
  switch(key) {
    case 'titan':case 'furnace':case 'rainbow':return invocation(g,key,t,dt,3,strength)
    case 'hive':case 'twins':return invocation(g,key,t,dt,2,strength)
    case 'flower':return invocation(g,key,t,dt,4,strength)
    case 'lion':
      if(!beat(t,dt,2.5))return
      fx.ring(g.hero.x,1,13,0xffb441,.62)
      fx.sound('roar',.86)
      for(const m of g.targets) {
        if(!valid(m)||m.s>14)continue
        if(!m.boss&&!m.fuse)m.s+=3.2
        g.hit(m,strength*(m.boss?4:1),false)
      }
      return
    case 'glacier':
      if(!beat(t,dt,4))return
      fx.ring(0,9,10,0x56eaff,.58)
      fx.sound('whiteout')
      for(const m of g.targets) {
        if(!valid(m)||m.s>19)continue
        if(!m.boss)m.stasis=1.55
        g.hit(m,strength,false)
      }
      return
    case 'sun': {
      if(!beat(t,dt,.13))return
      const x=sunX(t)
      for(const m of g.targets) {
        if(valid(m)&&Math.abs(m.x-x)<m.r+1.36)g.hit(m,strength*(m.boss?2.3:.72),false)
      }
      return
    }
    case 'abyss': {
      const x=wellX(t), phase=(t+.000001)%4
      const implode=beat(t+.5,dt,4)
      if(phase>=3.5 && !implode)return
      if(implode) {
        fx.detonate(x,wellS,6.4,true)
        fx.sound('blackSun')
      }
      const tick=beat(t,dt,.34)
      for(const m of g.targets) {
        if(!valid(m))continue
        const dx=x-m.x, ds=wellS-m.s
        if(dx*dx+ds*ds>81)continue
        if(!m.boss && !m.fuse && !m.frozen) {
          g.pull(m,x,wellS,2.28)
          m.slow=Math.max(m.slow,.28)
        }
        if(implode)g.hit(m,strength*5,false,false,m.boss?m.max*.025:0)
        else if(tick)g.hit(m,strength*.39,false)
      }
      return
    }
    case 'dragon': {
      const s=dragonS(t)
      if(beat(t,dt,2)) {
        c.pass++
        fx.sound('soar',.85)
      }
      if(s>26)return
      const x=dragonX(s,1)
      for(const m of g.targets) {
        if(!valid(m)||m.dragonPass===c.pass||Math.abs(s-m.s)>m.r+1.15)continue
        if(Math.abs(Math.abs(m.x)-Math.abs(x))>m.r+2.15)continue
        m.dragonPass=c.pass
        g.hit(m,strength*(m.boss?13:3.4),false)
      }
      return
    }
    case 'seraph': {
      if(!beat(t,dt,1.2))return
      const lanes=[null,null,null]
      for(const m of g.targets) {
        if(!valid(m))continue
        const i=lane(m.x)
        const other=lanes[i]
        if(!other||m.boss||(!other.boss&&m.s<other.s))lanes[i]=m
      }
      c.smites.length=0
      for(const m of lanes) {
        if (!m || m.hp<=0)continue
        c.smites.push({x:m.x,s:m.s})
        fx.ring(m.x,m.s,3.1,0xff487c,.5)
        for(const victim of g.targets) {
          if(valid(victim)&&(victim.x-m.x)**2+(victim.s-m.s)**2<10)
            g.hit(victim,strength*(victim.boss?5:1.75),false)
        }
      }
      if(c.smites.length) {
        g.hero.hp=Math.min(100,g.hero.hp+3)
        fx.sound('prism',.88)
      }
    }
  }
}

// These apparitions are part of the run. Keep positions, clocks and strength
// as plain numbers so a pending second impact survives the chapter save.
const colors=[0xff3273,0xff8e14,0xffea3f,0x57ffab,0x4cf4ff,0xa181ff,0xff7cef]
export function rainbowX(age,direction){return (age/1.16*14-7)*direction}
function invocation(g,key,t,dt,period,strength){
  if(!beat(t,dt,period))return
  const c=g.cores, fx=g.fx,foes=g.targets.filter(valid).sort((a,b)=>a.s-b.s)
  const paths=[[],[],[]]
  for(const m of foes)paths[lane(m.x)].push(m)
  const add=(x,s,total,fields={})=>c.rituals.push({key,x,s,total,age:0,next:0,strength,...fields})
  switch(key){
    case 'hive':{
      const list=foes.filter(m=>!m.boss&&lane(m.x)!==1)
      if(validBoss(g))list.push(g.boss)
      if(!list.length)list.push(...foes)
      if(!list.length)return
      for(let i=0;i<6;i++){
        const m=list[i%list.length]
        add(m.x,m.s,.39+i*.067,{origin:g.hero.x,side:i%2?1:-1})
      }
      fx.sound('swarm',.84)
      break
    }
    case 'furnace':{
      const k=paths.reduce((a,b,i)=>paths[a].length>=b.length?a:i,1)
      add(centers[k],12,2)
      fx.sound('solar',.79)
      break
    }
    case 'twins':
      for(const k of [0,2]){
        const m=paths[k][0]||g.boss
        if(m)add(m.x,m.s,.62,{side:k-1})
      }
      fx.sound('saw',.92)
      break
    case 'flower':
      for(const x of centers){
        if(!c.rituals.some(a=>a.key===key&&a.x===x))add(x,15,20-t)
      }
      break
    case 'titan':{
      const p=foes.reduce((a,b)=>!a||a.hp<b.hp?b:a,null)
      if(p){add(p.x,p.s,2.04);fx.sound('star',.6)}
      break
    }
    case 'rainbow':
      add(0,12,1.16,{side:Math.round(t/3)%2?-1:1})
      fx.sound('prism',.8)
  }
}
function validBoss(g){return g.boss&&valid(g.boss)}
function ritualArea(g,a,r,power,color){
  for(const m of g.targets){
    if(valid(m)&&(m.x-a.x)**2+(m.s-a.s)**2<(m.r+r)**2)g.skillHit(m,a.strength*power)
  }
  g.fx.ring(a.x,a.s,r,color,.49)
}
export function tickRituals(g,dt){
  const list=g.cores.rituals,fx=g.fx
  let live=0
  for(const a of list){
    a.age+=dt
    const {x,s,key,age,total,strength}=a
    if(key==='hive'&&age>=total){
      ritualArea(g,a,1.8,1.5,0xffd930)
      fx.sparks(x,.85,s,0xffb749,7,3.3)
    }else if(key==='furnace'&&age>=a.next&&a.next<2){
      a.next+=.4
      for(const m of g.targets)if(valid(m)&&lane(m.x)===lane(x))g.skillHit(m,strength*.84)
    }else if(key==='flower'){
      if(g.targets.some(m=>valid(m)&&(m.x-x)**2+(m.s-s)**2<(1.31+m.r)**2)){
        ritualArea(g,a,3.5,3,0xff61bf)
        fx.sound('prism',1.19)
        continue
      }
    }else if(key==='twins'&&!a.next&&age>=.2){
      a.next=1
      for(const m of g.targets){
        if(!valid(m)||Math.abs(Math.abs(m.x-x)-Math.abs(m.s-s))>m.r+1.15||(m.x-x)**2+(m.s-s)**2>24)continue
        g.skillHit(m,strength*2.6)
      }
      fx.sparks(x,1,s,0xffecd0,12,5)
    }else if(key==='titan'&&a.next<2&&age>=a.next+.49){
      a.next++
      ritualArea(g,a,4.3,5.65,0xffd887)
      fx.explode(x,s,4.3)
      fx.shake(.48)
    }else if(key==='rainbow'&&age>=a.next){
      a.next+=.1
      a.x=rainbowX(age,a.side)
      for(const m of g.targets)if(valid(m)&&Math.abs(m.x-a.x)<m.r+1.27)g.skillHit(m,strength*2.3)
      fx.sparks(a.x,.78,10,colors[Math.floor(age*16)%7],5,6)
    }
    if(age<total)list[live++]=a
  }
  list.length=live
}
