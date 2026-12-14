import { skillReach, skillTarget } from './combat-range.js'
import { whaleTick } from './star-tide.js'
import { clockTick, foxTick } from './legend-skills.js'

export const shadowX=(x,side)=>x*.8+side*1.85
export const eclipseX=x=>x*.54
export const eclipseS=skillReach*.5
const flightSeconds=.9
const sides=[-1,1]

function nearest(g,x,s,excluded) {
  let best=Infinity, target=null
  for(const m of g.targets) {
    if(!skillTarget(m))continue
    const dist=(m.x-x)**2+(m.s-s)**2
    if(dist>=best || excluded.includes(m))continue
    best=dist
    target=m
  }
  return target
}

function thunder(g,ultimate) {
  const first=ultimate && g.boss && skillTarget(g.boss) ? g.boss : nearest(g,g.hero.x,1.25,[])
  if(!first)return
  const damage=ultimate ? Math.max(g.scale*5.8,g.power*(4+g.level.split*2.2))
    : Math.max(g.scale*.72,g.power*1.75)
  const targets=[first], limit=ultimate?8:4
  for(let i=1;i<limit;i++) {
    const prev=targets[i-1]
    const next=nearest(g,prev.x,prev.s,targets)
    if(!next)break
    targets.push(next)
  }
  g.fx.thunder(g.hero.x,targets,ultimate)
  for(const m of targets) {
    g.skillHit(m,damage*(m.boss&&ultimate?5:1),0,ultimate?'ultimate':'skill')
  }
}

function echoes(g) {
  for(const side of sides) {
    const x=shadowX(g.hero.x,side)
    const m=nearest(g,x,1,[])
    if(!m)continue
    const damage=Math.max(g.scale*.93,g.power*(1.78+g.level.split*.54))
    g.fx.shadowRay(x,m)
    g.skillHit(m,damage*(m.boss?3:1),0,g.activeSkill?'ultimate':'skill')
  }
}

export function companionVolley(g) {
  if(g.operator==='volt' && g.shot%6===0 && !g.activeSkill)thunder(g,false)
  if(g.operator==='eclipse' && g.shot%(g.activeSkill?2:4)===0)echoes(g)
}

function phoenix(g,t) {
  // A front can cross a tank for several ticks. A per-flight serial makes
  // contact count once per enemy, even when a knockback reverses its motion.
  const front=g.flight
  // Reach the far rank before the fade. Spread by distance, not time, so
  // a cast from either rail still opens across the bridge at the same spot.
  const distance=(skillReach-.75)*Math.min(1,t/(flightSeconds-.1))
  front.age=t
  front.fade=Math.max(0,Math.min(1,t*12,(flightSeconds-t)*8))
  front.s=.75+distance
  front.x=front.origin*Math.max(0,1-distance/7.6)
  front.w=Math.min(7.2,1.94+distance*1.125)
  const damage=Math.max(7*g.scale,g.power*(5.3+2.76*g.level.split))
  for(const m of g.targets) {
    if(!skillTarget(m) || m.flight===front.id || Math.abs(m.s-front.s)>m.r+.47 ||
      Math.abs(m.x-front.x)>m.r+front.w)continue
    m.flight=front.id
    g.skillHit(m,damage*(m.boss?7:1),0,'ultimate')
  }
}

function eclipse(g,dt,closing,pulse) {
  const x=eclipseX(g.hero.x)
  const damage=Math.max(1.25*g.scale,g.power*(.86+.49*g.level.split))
  for(const m of g.targets) {
    if(!skillTarget(m))continue
    if(closing) {
      g.skillHit(m,damage*16,m.boss?m.max*.08:0,'ultimate')
    } else {
      const dx=x-m.x, ds=eclipseS-m.s
      if(!m.boss && !m.fuse) {
        m.slow=Math.max(m.slow,.39)
        g.pull(m,x,eclipseS,2.9)
      }
      // Stretch the pulse down the road, preserving its lateral falloff.
      if(pulse && dx*dx+(ds*6/eclipseS)**2<=(6.9+m.r)**2)
        g.skillHit(m,damage*(m.boss?5:1),0,'ultimate')
    }
  }
  if(closing)g.fx.collapse(x,eclipseS)
}

export function championTick(g,dt,closing) {
  const id=g.activeSkill
  const elapsed=g.skillDuration-g.skillLeft
  if(id==='volt') {
    if(elapsed+.00001>=g.nextCast && g.skillLeft>.01) {
      g.nextCast+=.4
      thunder(g,true)
    }
  } else if(id==='phoenix') {
    if(elapsed+.00001>=g.nextCast && g.skillLeft>.01) {
      g.flight={origin:g.hero.x,id:++g.flightId,start:g.nextCast}
      g.hero.hp=Math.min(100,g.hero.hp+5)
      g.fx.flareWings(g.hero.x)
      g.nextCast++
    }
    if (g.flight) {
      const age=elapsed-g.flight.start
      if(age>=flightSeconds || closing)g.flight=null
      else phoenix(g,age)
    }
  } else if(id==='chrono') {
    clockTick(g,closing)
  } else if(id==='fox') {
    foxTick(g,closing)
  } else if(id==='tide') {
    whaleTick(g,closing)
  } else if(id==='eclipse') {
    const pulse=elapsed+.00001>=g.nextCast
    if(pulse)g.nextCast+=.38
    eclipse(g,dt,closing,pulse)
  }
}
