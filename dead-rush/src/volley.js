import { clamp, skillTarget, skillReach } from './combat-range.js'
import { companionVolley } from './champion-skills.js'
import { heroes } from './heroes.js'

export function advanceWeapons(g,dt,ending) {
  g.gunTime-=dt
  g.droneTime-=dt
  // A stacked gale and overdrive can exceed one volley per fixed step.
  while (g.gunTime<=0) {
    if (!ending) volley(g)
    g.gunTime+=1/g.rate
  }
  if (g.droneTime<=0) {
    if (!ending) drones(g)
    g.droneTime+=.165
  }
}

function volley(g) {
  g.salvo={lanes:0,index:g.shot}
  const h = g.hero, l = g.level, fury = g.raging
  h.recoil=1
  const wings = (g.shots-1)/2
  const flow=g.flow
  if(g.run||g.lab>=0)g.route.shotLane[Math.round(h.x/4.1)+1]++
  flow.fire('volley',g.salvo)
  const echo = g.build.has('echo') && g.shot%4===3
  const spread = fury ? Math.min(.057,.392/wings) : Math.min(.041, (.093 + Math.max(0,wings-4)*.031)/Math.max(1,wings))
  const burst = l.blast && (g.shot % (5-l.blast) === 0)
  const kind = fury ? 2 : burst ? 3 : l.pierce ? 1 : 0
  let aim = 0, best = 100
  for (const m of g.targets) {
    if (m.hp<=0 || m.s<.5 || m.s>skillReach || m.emerge) continue
    const dx = m.x - h.x
    const cost = m.s + Math.abs(dx)*3
    if (cost<best && Math.abs(dx)<m.r+.44) {
      best=cost
      aim = clamp(dx / Math.max(3,m.s),-.105,.105)
    }
  }
  for (let j=-wings; j<=wings; j++) {
    const edge = g.build.has('fan') && Math.abs(j)===wings
    const damage=g.power*(edge ? 2 : 1)
    const pierce=l.pierce+(g.cores.overload>0 ? 2 : 0)+(fury ? 2 : 0)+(edge && g.build.has('rail') ? 2 : 0)
    const b=g.fire(h.x+j*.163,.64,Math.abs(j)<1 ? aim+j*spread : spread*j,damage,kind,pierce)
    b.edge=Math.abs(j)===wings?Math.sign(j):0
    b.lead=j===0
    if(flow.id)flow.fire('fired',b,j,wings)
    if (echo) g.fire(h.x+j*.163,1.34,Math.abs(j)<1 ? aim+j*spread : spread*j,damage,5,Infinity)
  }
  g.shot++
  if(heroes[g.operator].unlock)companionVolley(g)
  g.armory.volley()
  if (g.build.has('beam') && g.shot%15===0) {
    flow.fire('beam')
    beam(g,h.x,12)
    if (g.build.has('wing')) {
      for(let i=0;i<l.drone;i++) beam(g,h.x+(i===0?-1:1)*1.57,6)
    }
  }
  g.fx.fire(h.x,kind,g.mount)
}

function beam(g,x,multiplier) {
  g.fx.beam(x)
  for (const m of g.targets) {
    if(m.hp<=0||m.s<=0||m.s>skillReach||m.pod||Math.abs(m.x-x)>=m.r+.55)continue
    g.flow.fire('beamHit',m)
    g.skillHit(m,g.power*multiplier)
  }
  g.flow.fire('beamEnd',x)
}

function drones(g) {
  if (!g.level.drone) return
  g.salvo={lanes:0,index:g.shot}
  for (let i=0; i<g.level.drone; i++) {
    const x = g.hero.x+(i===0 ? -1 : 1)*1.57
    let aim = 0, best = Infinity
    for (const m of g.targets) {
      if (m.hp<=0 || m.pod || m.s<1 || m.s>skillReach) continue
      const dx=m.x-x
      const cost = m.s + Math.abs(dx)*.8
      if (cost < best) {
        best=cost
        aim=clamp(dx / (m.s*.9),-.7,.7)
      }
    }
    const override=g.flow.fire('droneTarget',i)
    if(override&&skillTarget(override))aim=clamp((override.x-x)/Math.max(.1,override.s-.8),-.7,.7)
    const link=g.build.has('wing')
    g.fire(x,.8,aim,g.power*1.35,link && g.level.blast ? 3 : 4,1+(link ? g.level.pierce : 0),true)
  }
}
