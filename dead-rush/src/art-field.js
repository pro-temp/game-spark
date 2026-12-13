import { centers,lane } from './gates.js'
import { skillTarget } from './combat-range.js'
import { aim,blast,crossed,crossRoad,impact,lerp,limit,nearby,sweep,tickLine } from './art-paths.js'

function freeze(m,time){
  if(!m.boss)m.stasis=Math.max(m.stasis,time)
}
const ward={
  life:2.2,
  step(a,c){
    if(crossed(c,.27)&&c.full){
      c.protected=16-a.record.guard
      a.record.guard=16
    }
    if(c.age>=.27&&c.age<1.32){
      const z=1+23*limit((c.age-.27)/1.03)
      crossRoad(a,c,0,z,m=>{
        a.hit(m,c.full?13:10.6,9,true)
        if(!m.boss)m.s=Math.min(24,m.s+1.64)
      })
    }
    if(c.full&&crossed(c,1.72)){
      for(const x of centers)blast(a,{x,s:c.s},3.25,4.8,8)
      impact(a,0,c.s,1.85)
    }
  }
}
const pulse={
  life:2.45,
  step(a,c){
    for(let i=0;i<(c.full?3:1);i++){
      const start=.08+.46*i
      if(c.age<start||c.age>start+1.05)continue
      const z=1+23*limit((c.age-start)/1.03)
      crossRoad(a,c,i,z,m=>{
        a.hit(m,c.full?7.7:9.6,7,true)
        if(!m.boss){
          m.s=Math.min(24,m.s+3)
          m.halt=Math.max(m.halt||0,.39)
        }
      })
      if(crossed(c,start+.37))impact(a,0,z,1.41)
    }
  }
}
const ice={
  life:2.55,
  aim(c,list){aim(c,list,c.full?12:6,.12,.06)},
  land(a,c,p){
    nearby(a,p,1.75,m=>{
      freeze(m,1.88-c.age)
      a.hit(m,.36,1.4)
    })
  },
  step(a,c){
    if(!crossed(c,1.78))return
    for(const p of c.marks)nearby(a,p,c.full?4:2.8,m=>{
      if(m.boss)m.weakUntil=a.f.now+(c.full?3.5:2)
      a.hit(m,c.full?1.46:1.15,9,true)
    })
    impact(a,c.x,c.s,1.72)
  }
}
const fuse={
  life:2.8,
  aim(c,list){aim(c,list,c.full?9:5,.52,.18)},
  land(a,c,p,i){
    const last=i===c.marks.length-1
    const radius=last?5.5:c.full?4:3
    a.f.fire('ignite',p,radius)
    blast(a,p,radius,last?(c.full?6.4:3.5):c.full?1.92:1.65,last?14:5)
    impact(a,p.x,p.s,last?2:.86)
  }
}
const well={
  life:2.85,
  step(a,c){
    const f=a.f,r=c.full?8:5.5
    if(c.age<2.04){
      nearby(a,c,r,m=>{
        if(!m.boss)f.g.pull(m,c.x,c.s,5.1)
      })
    }else if(crossed(c,2.04)){
      let n=0
      nearby(a,c,r,m=>{if(!m.boss)n++})
      const factor=1+.08*Math.min(10,n)
      blast(a,c,r,(c.full?15:10.3)*factor,10*factor)
      impact(a,c.x,c.s,2.35)
    }else if(c.full){
      const radius=limit((c.age-2.04)/.63)*25
      sweep(a,c,0,m=>(m.x-c.x)**2+(m.s-c.s)**2<=(radius+m.r)**2,m=>a.hit(m,9.7,7,true))
    }
  }
}
const burn={
  life:3.15,
  aim(c){c.marks.push({x:centers[lane(c.x)],s:24,at:.64});c.next=.16},
  step(a,c){
    if(c.age>=c.next&&c.next<=2.89){
      const reach=Math.min(24,c.next*37.5)
      c.next+=.34
      for(const m of a.f.g.targets){
        if(!skillTarget(m)||m.s>reach||!c.full&&Math.abs(m.x-c.marks[0].x)>2.05+m.r)continue
        const bonus=m.burning===3?1.4:1
        a.hit(m,(c.full?1.82:1.08)*bonus,2.3*bonus)
        if(m.hp>0)m.singed=a.f.now+.43
      }
    }
    if(crossed(c,2.28)){
      if(c.full)for(const m of a.f.g.targets)if(m.burning||m.singed>a.f.now)a.hit(m,5.1,7,true)
      impact(a,c.marks[0].x,13,1.6)
    }
  }
}
const traps={
  life:2.55,
  aim(c){
    for(let i=0;i<(c.full?9:6);i++){
      const x=centers[[0,2,1,1,2,0,0,1,2][i]]
      c.marks.push({x,s:i>=6?21:i%2?16.65:10.9,at:.63+.15*i})
    }
  },
  land(a,c,p,i){
    blast(a,p,c.full?3.7:2.9,c.full?4.2:2.4,6.3)
    impact(a,p.x,p.s,i%3===2?1.08:.68)
  }
}
const rampart={
  life:2.5,
  step(a,c){
    if(crossed(c,.12)){
      for(const m of a.f.g.targets)if(skillTarget(m)&&Math.abs(m.s-c.s)<=2.8)freeze(m,1.29)
    }
    if(crossed(c,1.2)||c.full&&crossed(c,1.88)){
      a.f.fire('shatter',c.s)
      for(const m of a.f.g.targets){
        if(!skillTarget(m))continue
        if(Math.abs(c.s-m.s)<m.r+2.9)a.hit(m,c.full?10.7:9.6,12,true)
        else if(m.s>c.s&&(c.full||Math.abs(m.x-c.x)<(m.s-c.s)*1.64+2))a.hit(m,4,6)
      }
      impact(a,c.x,c.s,2)
    }
  }
}
const fireline={
  life:2.05,
  step(a,c){
    const t=c.age,back=c.prev>=1.15
    if(t<.23||back&&(!c.full||t>1.88))return
    const x=back?6*limit((t-1.15)/.7):6*limit((1.15-t)/.92)
    sweep(a,c,Number(back),m=>Math.abs(Math.abs(m.x)-x)<m.r+.58,
      m=>a.hit(m,c.full?9.2:6.15,6))
    if(crossed(c,1.15)){
      for(const m of a.f.g.targets)if(Math.abs(m.x)<=2+m.r)a.hit(m,c.full?5.3:3.6,9,true)
      impact(a,0,12,1.66)
    }
  }
}
const lotus={
  life:2.85,
  aim(c){
    const n=c.full?18:9
    for(let i=0;i<n;i++){
      const u=i*2.4
      const x=5.3*Math.cos(u),s=18.8+Math.sin(u)*4.5
      c.marks.push({x,s,px:x,ps:s,at:.1+.05*i})
    }
  },
  step(a,c){
    for(let i=0;i<c.marks.length;i++){
      const p=c.marks[i],t=c.age-p.at
      if(t<0||t>1.07)continue
      const k=limit(t/1.05)
      const x=lerp(p.x,a.f.x,k),s=p.s*(1-k)
      tickLine(a,c,i,p.px,p.ps,x,s,.71,1.46,3.5)
      p.px=x;p.ps=s
      if(crossed(c,p.at+1.05))c.heal+=a.f.heal(1)
    }
    if(crossed(c,2.14)){
      c.protected=(c.full?18:8)-a.record.guard
      a.record.guard=c.full?18:8
      impact(a,a.f.x,.74,1.27)
    }
    if(c.full&&c.age>=2.14)crossRoad(a,c,19,24*limit((c.age-2.14)/.65),m=>a.hit(m,6.4,8,true))
  }
}

export const fieldArts={ward,pulse,ice,fuse,well,burn,traps,rampart,fireline,lotus}
