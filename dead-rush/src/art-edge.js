import { centers,lane } from './gates.js'
import { skillTarget } from './combat-range.js'
import { aim,blast,crossed,crossRoad,impact,lerp,limit,nearby,onLine,sweep,tickLine } from './art-paths.js'

const elements={
  life:2.38,
  aim(c,list){
    const n=c.full?3:2
    for(let j=0;j<3;j++)for(let i=0;i<n;i++){
      const target=list[(i+j)%list.length]
      c.marks.push({x:target.x,s:target.s,at:[.24,.82,1.4][j],target})
    }
  },
  land(a,c,p,i){
    const element=Math.floor(i/(c.full?3:2))
    nearby(a,p,3.5,m=>{
      if(element===1&&!m.boss)m.stasis=Math.max(m.stasis,1.06)
      a.f.fire('enchant',m,element)
      a.hit(m,(c.full?1.91:1.58)*[1,.68,1.32][element],element===2?8:3.7)
    })
    impact(a,p.x,p.s,i%(c.full?3:2)?.46:1.16)
  },
  step(a,c){
    if(c.full&&crossed(c,1.88)){
      blast(a,c,6.5,6.4,14)
      impact(a,c.x,c.s,2)
    }
  }
}
const hunt={
  life:1.85,
  aim(c,list){aim(c,list,c.full?3:1,.64,.24)},
  land(a,c,p){
    for(const m of a.f.g.targets){
      if(!skillTarget(m))continue
      const primary=m===p.target
      if(primary&&!m.boss&&!m.marked)a.hit(m,0,m.hp/a.f.unit*3,true)
      else if(primary||onLine(m,c.ox,.8,p.x,p.s,.92))
        a.hit(m,c.full?7.9:10.4,primary?15:7,true)
    }
    impact(a,p.x,p.s,2)
  }
}
const dash={
  life:2.6,
  aim(c,list){aim(c,list,c.full?24:12,.15,.088)},
  land(a,c,p){
    const m=a.f.live(p.target)?p.target:a.f.target(p.x)
    if(m)a.hit(m,c.full?.887:.691,2.34)
    if(c.full)nearby(a,p,1.72,t=>{if(t!==m)a.hit(t,.36,1.97)})
    impact(a,p.x,p.s,.46)
  }
}
const cut={
  life:1.91,
  aim(c,list){aim(c,list,c.full?10:5,.13,.11)},
  land(a,c,p,i){
    const side=i%2?1:-1
    tickLine(a,c,i,p.x-3.65,p.s+3.65*side,p.x+3.65,p.s-3.65*side,.86,c.full?1.2:1.03,4.3)
    impact(a,p.x,p.s,.78)
  },
  step(a,c){
    if(!crossed(c,1.46))return
    for(const m of a.f.g.targets){
      if(!skillTarget(m))continue
      const dx=Math.abs(m.x-c.x),ds=Math.abs(m.s-c.s)
      if(Math.abs(dx-ds)<m.r+1.33)a.hit(m,5.72,10,true)
      if(c.full&&Math.min(dx,ds)<m.r+1.56)a.hit(m,6.74,10,true)
    }
    impact(a,c.x,c.s,2.1)
  }
}
const charge={
  life:2.12,
  aim(c,list,f){
    const target=f.inLane(f.lane,true)||list[0]
    c.x=target.x;c.s=target.s;c.next=.75
  },
  step(a,c){
    if(c.age>=c.next&&c.next<1.57){
      c.next+=.145
      const r=c.full?4.2:2.05
      for(const m of a.f.g.targets)if(Math.abs(m.x-c.x)<=r+m.r)a.hit(m,c.full?2.78:1.29,4.6)
    }
    if(crossed(c,.75))impact(a,c.ox,2,1.5)
    if(crossed(c,1.63)){
      blast(a,c,c.full?6:4,c.full?8.9:4.7,13)
      impact(a,c.x,c.s,2.14)
    }
  }
}
const rail={
  life:1.85,
  step(a,c){
    const back=crossed(c,1.08)
    if(!back&&!crossed(c,.27))return
    for(const m of a.f.g.targets){
      if(!skillTarget(m))continue
      const d=Math.abs(m.x-centers[lane(m.x)])
      if(d<m.r+(c.full?1.78:1.18))a.hit(m,c.full?(back?14:10):(back?5:6),9,true)
    }
    impact(a,0,back?4:19,1.4)
  }
}
const volley={
  life:2.48,
  step(a,c){
    const n=c.full?21:13
    for(let j=0;j<(c.full?5:3);j++){
      const t=(c.age-.1-.32*j)/.7
      if(t<0||t>1.026)continue
      const start=limit(t-1/42),end=limit(t)
      for(let i=0;i<n;i++){
        const x=c.ox+((i+j)%2?1:-1)*1.3,tx=lerp(-6.2,6.2,i/(n-1))
        tickLine(a,c,j*n+i,lerp(x,tx,start),2+22*start,lerp(x,tx,end),2+22*end,.15,
          c.full?.272:.345,2.46)
      }
    }
  }
}

const prism={
  life:2.35,
  aim(c){
    const n=c.full?8:4
    for(let i=0;i<n;i++)c.marks.push({x:i%2?5.35:-5.35,s:6.2+i*16/(n-1),at:.19+.13*i})
    c.next=.44
  },
  step(a,c){
    if(c.age<c.next||c.next>1.95)return
    c.next+=.25
    for(const m of a.f.g.targets){
      if(!skillTarget(m))continue
      let hits=0
      for(let i=1;i<c.index;i++){
        const p=c.marks[i]
        for(let j=c.full?0:i-1;j<i;j++){
          const q=c.marks[j]
          if(onLine(m,p.x,p.s,q.x,q.s,.86))hits++
        }
      }
      if(hits)a.hit(m,c.full?.667*Math.min(hits,8):1.05*Math.min(hits,2),1.76*Math.min(5,hits))
    }
  }
}
const circuit={
  life:2.75,
  step(a,c){
    const back=c.age>=1.33
    if(c.age<.28||c.age>2.41)return
    const k=limit((c.age-(back?1.33:.28))/1.05)
    const z=back?1+18.2*k:19.2-18.2*k
    crossRoad(a,c,Number(back),z,m=>{
      if(!back&&c.full&&!m.boss)m.stasis=Math.max(m.stasis,1.62)
      a.hit(m,c.full?15.7:7.9,9,true)
    })
    if(crossed(c,1.33))impact(a,0,1,1.38)
  }
}
const rhythm={
  life:2.53,
  aim(c){
    const k=lane(c.ox)
    for(let i=0;i<3;i++)c.marks.push({x:centers[(i+k)%3],s:13,at:.42+.66*i})
  },
  land(a,c,p){
    for(const m of a.f.g.targets)if(Math.abs(p.x-m.x)<=m.r+2.05)a.hit(m,c.full?6.5:5.22,10,true)
    impact(a,p.x,10,1.15)
  },
  step(a,c){
    if(c.full&&crossed(c,2.1)){
      for(const m of a.f.g.targets)a.hit(m,10.4,11,true)
      impact(a,0,12,2)
    }
  }
}

export const edgeArts={elements,hunt,dash,cut,charge,rail,volley,prism,circuit,rhythm}
