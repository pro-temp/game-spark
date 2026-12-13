import { aim,blast,crossed,impact,lerp,limit,sweep,tickLine } from './art-paths.js'

const blood={
  life:2.15,
  aim(c,list){aim(c,list,c.full?12:6,.25,.085)},
  land(a,c,p){
    const m=a.f.live(p.target)?p.target:a.f.target(p.x)
    if(!m)return
    a.hit(m,c.full?1.22:.96,3)
    const n=a.f.heal(2),r=a.record
    const shield=Math.min((c.full?18:8)-r.guard,2-n)
    r.guard+=Math.max(0,shield)
    c.heal+=n;c.protected+=Math.max(0,shield)
    impact(a,p.x,p.s,.52)
  },
  step(a,c){
    if(crossed(c,1.54)){
      blast(a,c,c.full?6:4,c.full?8:4.1,c.full?12:7)
      impact(a,c.x,c.s,1.7)
    }
  }
}
const rage={
  life:1.85,
  step(a,c){
    const t=c.age
    if(t<.12||t>1.6)return
    const back=t>.85
    const k=limit((t-.12)/1.46)
    const x=back?lerp(c.x,a.f.x,2*k-1):lerp(c.ox,c.x,2*k)
    const z=1+46*Math.min(k,1-k)
    const offset=3.8*Math.sin(Math.PI*k)
    const low=a.f.g.hero.hp<40
    const bonus=low?(c.full?2:1.55):1
    sweep(a,c,Number(back),m=>{
      const dx=Math.abs(m.x-x)
      return Math.abs(m.s-z)<m.r+1.41&&(Math.abs(dx-1.36)<=m.r+1.46||
        c.full&&Math.abs(dx-offset)<=m.r+1.56)
    },m=>a.hit(m,(c.full?8.4:4.55)*bonus,7*bonus,true))
    if(crossed(c,.85))impact(a,c.x,23,1.14)
    if(c.full&&crossed(c,1.58)){
      blast(a,{x:a.f.x,s:1},7.2,4*bonus,10*bonus)
      impact(a,a.f.x,1,1.46)
    }
  }
}
const surge={
  life:2.5,
  aim(c,list){aim(c,list,c.full?7:4,.4,.22)},
  land(a,c,p){
    blast(a,p,2.58,c.full?2.16:1.88,6.6)
    impact(a,p.x,p.s,.81)
    a.refund(c.full?8:7)
  },
  step(a,c){
    if(c.full&&crossed(c,2.02)){
      sweep(a,c,0,m=>Math.abs(m.x-c.x)<m.r+2.7||Math.abs(m.s-c.s)<m.r+2.7,m=>a.hit(m,6.3,14,true))
      impact(a,c.x,c.s,2)
    }
  }
}
const sentry={
  life:3.1,
  aim(c,list){
    const count=c.full?4:2
    for(let i=0;i<6*count;i++){
      const target=list[i%list.length]
      const at=.24+Math.floor(i/count)*.44+(i%count)*.05
      c.marks.push({x:target.x,s:target.s,at,target})
    }
  },
  land(a,c,p){
    const m=a.f.live(p.target)?p.target:a.f.target(p.x)
    if(!m)return
    a.hit(m,c.full?.72:.62,3.6)
    if(m.hp<=0&&Math.abs(m.x)<=2.05)a.f.state.count++
    impact(a,p.x,p.s,.66)
  }
}
const seeker={
  life:2.45,
  aim(c,list){aim(c,list,c.full?22:10,.55,.06)},
  land(a,c,p,i){
    blast(a,p,c.full?2.4:1.7,c.full?.945:.855,4.2)
    impact(a,p.x,p.s,i%5?.49:1)
  }
}

const hangar={
  life:2.8,
  aim(c){
    const count=c.full?5:3
    for(let i=0;i<count;i++)c.marks.push({x:-4.8+i*9.6/(count-1),s:24,at:1.08+.13*i,px:c.ox,z:1})
  },
  step(a,c){
    for(const [i,p] of c.marks.entries()){
      const t=c.age-p.at
      if(t<-.98||t>1.02)continue
      const back=t>=0
      const k=back?limit(t):limit(1+t/.98)
      const x=back?lerp(p.x,a.f.x,k):lerp(c.ox,p.x,k)
      const z=back?24-23*k:1+23*k
      tickLine(a,c,i*2+Number(back),p.px,p.z,x,z,.93,
        c.full?2.6:1.95,4.8)
      p.px=x;p.z=z
      if(c.full&&crossed(c,p.at+1))a.refund(5)
    }
  }
}

export const escortArts={blood,rage,surge,sentry,seeker,hangar}
