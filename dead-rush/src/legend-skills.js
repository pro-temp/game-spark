import { skillReach, skillTarget } from './combat-range.js'
import { centers } from './gates.js'

const unit=g=>Math.max(g.scale,g.power*(1+.42*g.level.split))
export const wheelTime=.7, wheelTravel=.64
export const wheelCount=c=>Math.min(3,Math.floor((c.still+1e-6)/wheelTime))
export const wheelX=(w,i)=>{
  const spread=Math.min(1,w.age*4)
  const dest=w.count===3?centers[i]:w.count===2?(i?2.55:-2.55):w.x
  return w.x+(dest-w.x)*spread
}

export function newClock(){
  return {still:0,x:0,wave:null,seal:null,rewind:-2}
}

// A bank of wheels leaves the last stationary position as a single front.
// Its travel time is shorter than the time needed to earn another wheel.
export function clockStep(g,dt){
  const c=g.chrono,h=g.hero
  const count=wheelCount(c)
  if(Math.abs(h.strafe)<.75){
    c.x=h.x
    c.still=Math.min(3*wheelTime,c.still+dt)
    if(wheelCount(c)>count)g.fx.sound('ratchet',1+count*.22)
  }else{
    if(count&&!g.finishing){
      c.wave={x:c.x,count,age:0}
      g.fx.sound('gearSweep')
    }
    c.still=0
  }
  const w=c.wave
  if(!w)return
  w.age+=dt
  const front=w.age*skillReach/wheelTravel
  for(const m of g.targets){
    if(!skillTarget(m)||m.wheel===w||Math.abs(m.s-front)>m.r+.69)continue
    for(let i=0;i<w.count;i++){
      if(Math.abs(m.x-wheelX(w,i))>m.r+1.76)continue
      m.wheel=w
      g.skillHit(m,unit(g)*5*w.count*(m.boss?5:1))
      break
    }
  }
  if(w.age>=wheelTravel)c.wave=null
}

export function rememberShot(g,m,damage){
  const seal=g.chrono.seal
  if(m.timeSeal!==seal){
    m.timeSeal=seal
    m.debt=0
  }
  m.debt+=damage*.8
  seal.total+=damage*.8
}

export function clockTick(g,closing){
  const c=g.chrono,seal=c.seal
  if(closing){
    g.hero.hp=Math.max(g.hero.hp,seal.hp)
    c.rewind=g.time
    g.fx.sound('turnBack')
    g.fx.shake(.85)
    g.fx.ring(0,12,7.4,0xffce56,.68,14)
    g.fx.sparks(g.hero.x,1.2,0,0x83caff,22,5)
    // The debt already includes armour, crits and vulnerability. Pay it
    // once as fixed damage, never amplify it or feed it back into the bank.
    for(const m of g.targets){
      const debt=m.timeSeal===seal?m.debt:0
      g.skillHit(m,unit(g)*(m.boss?48:14),debt,'ultimate')
    }
    c.seal=null
  }else if(g.skillDuration-g.skillLeft+1e-6>=g.nextCast){
    g.nextCast++
    g.fx.sound('clockBell',1+g.nextCast*.045)
    g.fx.ring(0,12,7.4,0x518fff,.65,14)
    for(const m of g.targets)g.skillHit(m,unit(g)*(m.boss?38:8),0,'ultimate')
  }
}

export function newFox(trial){
  return {souls:trial?9:0,kills:0,hits:0,spent:0,next:0,ready:0,moon:-2,arcs:[]}
}
export const canBurn=g=>g.activeSkill==='fox'&&g.fox.souls>0&&g.fox.spent<9&&
  g.time+1e-6>=g.fox.ready&&!g.finishing

export function soul(g,kind){
  const f=g.fox
  if(f.souls===9)return
  if(++f[kind]<(kind==='kills'?6:4))return
  f[kind]=0
  f.souls++
  if(f.souls%3===0)g.fx.sound('soulChime',.85+f.souls*.055)
}

function chase(g,count,active){
  const f=g.fox
  for(let i=0;i<count;i++){
    let target=null
    for(const m of g.targets){
      if(!skillTarget(m))continue
      if(m.boss){target=m;break}
      if(!target||m.s<target.s)target=m
    }
    if(!target)break
    f.arcs.push({at:g.time,from:g.hero.x,side:(i%2?1:-1)*(1+i*.56),
      x:target.x,s:target.s,y:target.boss?2.9:1.16,active})
    const damage=unit(g)*(active?11:2.6)*(target.boss?4:1)
    g.skillHit(target,damage,0,active?'ultimate':'skill')
  }
}

export function foxStep(g){
  const f=g.fox
  while(f.arcs.length&&g.time-f.arcs[0].at>=.37)f.arcs.shift()
  if(f.souls<3||g.time<f.next||g.finishing)return
  f.next=g.time+1
  chase(g,Math.floor(f.souls/3),false)
}

// Consume in threes. The per-cast cap prevents a crowd from refunding
// enough souls to detonate the same moon twice.
export function burn(g){
  const f=g.fox,n=Math.min(3,f.souls,9-f.spent)
  f.souls-=n
  f.spent+=n
  f.ready=g.time+.55
  g.recover(3*n)
  g.fx.sound('foxLeap',.94+f.spent*.046)
  g.fx.ring(g.hero.x,1.1,3.1,0xff457e,.37)
  chase(g,n,true)
  if(f.spent===9){
    f.moon=g.time
    g.fx.shake(1.08)
    g.fx.sound('redMoon')
    g.fx.ring(0,12,8.4,0xff2157,.79,14)
    g.fx.sparks(0,1,12,0xff64a0,56,9)
    for(const m of g.targets)g.skillHit(m,unit(g)*32,m.boss?m.max*.15:0,'ultimate')
  }
}

export function foxTick(g,closing){
  if(closing||g.skillDuration-g.skillLeft+1e-6<g.nextCast)return
  g.nextCast+=.5
  const x=centers[Math.round(g.nextCast*2)%3]
  g.fx.ring(x,12,3.1,0xff3883,.42,13)
  for(const m of g.targets)g.skillHit(m,unit(g)*(m.boss?21:5),0,'ultimate')
}
