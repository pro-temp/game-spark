import { arsenal } from './arsenal.js'
import { skillTarget as valid,skillReach } from './combat-range.js'
import { gateDepth } from './gates.js'

const tau=Math.PI*2
const sweepAngle=f=>(f-.5)*1.73
const palette=[0xff285a,0xff8125,0xffeb22,0x33ffc2,0x44b9ff,0x8759ff,0xff76fe]
const span=skillReach-1
const distance=(m,x,s)=>(m.x-x)**2+(m.s-s)**2
const near=(m,x,s,r)=>distance(m,x,s)<(r+m.r)**2
function target(g,x,heavy=false,exclude=[]) {
  let best=Infinity,choice=null
  for(const m of g.targets) {
    if(!valid(m)||exclude.includes(m)) continue
    const score=heavy ? -m.hp : distance(m,x,0)
    if(score<best){best=score;choice=m}
  }
  return choice
}
function launch(type,x,s,damage,total,props) {
  return {type,x,s,damage,total,t:0,next:0,seen:new Set(),color:arsenal[type].color,...props}
}

export function cast(g,list,type,x,damage) {
  const flow=g.flow,own=flow.weapon
  const fire=(x,s,total,props)=>list.push(launch(type,x,s,damage,total,props))
  if(type==='swarm' || type==='meteor') {
    const swarm=type==='swarm', count=swarm?6:3, used=[]
    for(let i=0;i<count;i++) {
      const tx=Math.max(-5,Math.min(5,x+(i%2?-1:1)*(1+i*.6)))
      const marked=own&&!swarm&&!i&&flow.id==='fuse'&&flow.state.fuse
      const aim=marked&&valid(marked)?marked:target(g,tx,false,used)||
        (swarm&&own&&flow.id==='seeker'?g.targets.find(m=>valid(m)&&(m.boss||m.heavy||m.marked)):null)
      if(aim) used.push(aim)
      const destX=aim?aim.x:tx, destS=aim?aim.s:10
      fire(destX,destS,(swarm?.34:.51)+i*.067,{from:x,aim,i})
    }
    return
  }
  const prey=own&&flow.id==='hunt'&&flow.state.mark
  const focus=prey&&valid(prey)?prey:target(g,x,type==='mark')
  const tx=focus?focus.x:x, ts=focus?focus.s:9
  switch(type) {
    case 'frost':fire(x,1,.61);break
    case 'saw':fire(x,1,1.05,{origin:x,startBuff:flow.damage,peak:flow.damage});break
    case 'solar':fire(x,1,.71);flow.secondary('solar');break
    case 'tide':fire(0,1,.74);break
    case 'helix':
      for(const dir of [-1,1])fire(x,1,.76,{origin:x,dir})
      break
    case 'venom':fire(tx,Math.max(4,ts-1.3),1.74);break
    case 'orbit':fire(x,1,1.72);break
    case 'bounce':fire(x,2,.83,{vx:x>0?-38:38});break
    case 'turret':
      for (const i of [-1,1]) fire(i*4.8,2.72,2.07,{i,last:null})
      break
    case 'cross':fire(tx,ts,.4);break
    case 'lotus':fire(x,1,.97,{r:0,stop:Math.min(18,Math.max(7,ts))});break
    case 'mark':fire(tx,ts,.61,{aim:focus,from:x});break
    case 'sky':
      for(let j=-2;j<=2;j++) fire(j*2.45,Math.max(3,ts-1),.35+(.18*(j+2))*(own&&flow.id==='surge'&&g.skillLeft?.75:1),{fired:false})
      break
    case 'spectrum':fire(x,1,1.19,{angle:sweepAngle(0)});break
  }
}

// Every field owns its tick rate. Visual particles never participate in damage.
export function advance(g,list,dt) {
  let live=0
  for (const a of list) {
    a.t+=dt
    const f=Math.min(1,a.t/a.total)
    const fx=g.fx
    const tick=a.t>=a.next
    let multi=1, test
    switch(a.type) {
      case 'meteor': case 'swarm': {
        const swarm=a.type==='swarm'
        if (a.aim && a.aim.hp>0 && (swarm||f<.41)) {a.x=a.aim.x;a.s=a.aim.s}
        if (f===1) {
          const r=swarm?1.41:2.61
          fx.explode(a.x,a.s,r,true)
          fx.ring(a.x,a.s,r,a.color)
          if(!swarm){fx.shake(.29);g.flow.secondary('meteor',a.aim)}
          g.boom(a.x,a.s,r,a.damage*(swarm?1.35:2.96))
        }
        break
      }
      case 'frost':
        a.s=1+f*span
        test=m=>Math.abs(m.s-a.s)<m.r+.64&&Math.abs(m.x-a.x)<1.25+a.s*.365
        multi=1.91
        break
      case 'saw':
        a.s=1+span*Math.sin(Math.PI*f)
        a.x=a.origin+Math.sin(tau*f)*2.36
        if(f>.5&&!a.back){a.back=true;a.seen.clear()}
        test=m=>near(m,a.x,a.s,1.18)
        multi=2.31
        if(g.flow.weapon&&g.flow.id==='rage'){
          a.peak=Math.max(a.peak,g.flow.damage)
          if(a.back)multi*=a.peak/a.startBuff*(g.hero.hp<40?1.15:1)
        }
        break
      case 'solar':
        a.x=g.hero.x
        if(!tick)break
        a.next+=.147
        a.seen.clear()
        test=m=>Math.abs(m.x-a.x)<.57+m.s*.176
        multi=.88
        break
      case 'tide':
        a.s=1+span*f
        test=m=>Math.abs(m.s-a.s)<.74
        multi=1.21
        break
      case 'helix':
        a.s=1+f*span
        if(a.dir===1&&g.flow.weapon&&g.flow.id==='volley'&&f>=(1+(a.slices||0))/2.8){
          a.slices=(a.slices||0)+1
          for(const side of [-1,1])g.flow.strip(a,{x:a.x+side*3.2,s:a.s},.7,1.6,0x4bffb9)
        }
        a.x=a.origin+a.dir*2.1*Math.sin(f*tau*1.4)
        test=m=>near(m,a.x,a.s,.67)
        multi=1.67
        break
      case 'venom':
        if(!tick) break
        a.next+=.23
        a.seen.clear()
        test=m=>near(m,a.x,a.s,3.17)
        multi=.86
        break
      case 'orbit':
        a.x=g.hero.x;a.s=1.5
        if(!tick) break
        a.next+=.156
        a.seen.clear()
        test=m=>near(m,a.x,a.s,3.18)
        multi=1.53
        break
      case 'bounce':
        a.x+=dt*a.vx;a.s=1+span*f
        if(Math.abs(a.x)>5.94) {
          a.vx=-a.vx
          g.flow.secondary('bounce',a)
          a.x=Math.sign(a.x)*5.94
          fx.sparks(a.x,1.1,a.s,a.color,8,4)
          a.seen.clear()
        }
        test=m=>near(m,a.x,a.s,.77)
        multi=1.59
        break
      case 'turret':
        if (tick) {
          a.next+=.243
          const posts=g.flow.weapon&&g.flow.id==='sentry'&&g.flow.state.posts
          const lead=posts&&posts.find(p=>p.target&&valid(p.target))
          const m=lead?lead.target:target(g,a.x)
          if(m) {
            a.last={x:m.x,s:m.s,t:a.t}
            g.skillHit(m,a.damage*1.48*(lead?1.2:1))
          }
        }
        break
      case 'cross':
        if(f<.25) break
        test=m=>Math.abs(Math.abs(m.x-a.x)-Math.abs(m.s-a.s))<1.33 && near(m,a.x,a.s,4.1)
        multi=3.4
        break
      case 'lotus':
        a.s=Math.min(a.stop,1+a.t*54)
        if(f>=.31&&!a.bloom){a.bloom=true;g.flow.secondary('blossom',a.x)}
        a.r=Math.max(0,f-.31)*8.21
        test=m=>Math.abs(Math.hypot(m.x-a.x,m.s-a.s)-a.r)<.93
        multi=2.75
        break
      case 'mark':
        if(f<.63) {
          if(a.aim && a.aim.hp>0){a.x=a.aim.x;a.s=a.aim.s}
        } else if(!a.fired) {
          a.fired=true
          fx.shake(.45)
          if(a.aim&&valid(a.aim)&&near(a.aim,a.x,a.s,1.16))g.flow.secondary('mark',a.aim)
          fx.sparks(a.x,1.31,a.s,a.color,21,6)
          g.boom(a.x,a.s,1.16,a.damage*14)
        }
        break
      case 'sky':
        if(a.total-a.t<.25 && !a.fired) {
          a.fired=true
          fx.ring(a.x,a.s,1.89,a.color,.32)
          g.boom(a.x,a.s,1.88,a.damage*3.27)
        }
        break
      case 'spectrum':
        a.angle=sweepAngle(f)
        a.x=g.hero.x
        if(g.gates.s&&Math.abs(a.x+Math.tan(a.angle)*gateDepth)<=6.15)g.flow.secondary('spectrum',a)
        test=m=>Math.abs(m.x-a.x-Math.tan(a.angle)*m.s)<.64+m.r
        multi=2.34
        break
    }
    if (test) for (const m of g.targets) {
      if (!valid(m) || a.seen.has(m) || !test(m)) continue
      a.seen.add(m)
      if(a.type==='cross')g.flow.secondary('crossBlade',m,a)
      else if(a.type==='spectrum')g.flow.secondary('spectrum',a)
      else if(a.type==='venom'||a.type==='orbit'||a.type==='tide'||a.type==='frost')g.flow.secondary(a.type,m,a)
      if(a.type==='frost' && !m.boss) m.slow=Math.max(m.slow,1.67)
      if(a.type==='tide' && !m.boss) m.s+=1.46
      g.skillHit(m,a.damage*multi)
    }
    if(f<1) list[live++]=a
  }
  list.length=live
}

// Draw the same curves used by the field simulation, sampling the last
// fraction of a second to connect each moving head to its trail.
function missile(a,f,light) {
  let x,y,s
  for(let j=0;j<=8;j++) {
    const k=Math.max(0,f-j*.033)
    const lift=Math.sin(k*Math.PI)
    const xx=a.from+(a.x-a.from)*k+(a.i%2?-1:1)*lift*(1+a.i*.35)
    const yy=1.48+lift*2.51
    const zz=1+(a.s-1)*k
    if(j===0)light.star(xx,yy,zz,.64,.55,a.color,1)
    else light.line(x,y,s,xx,yy,zz,.28-j*.021,j<=2?0xffdf42:0xff4700,1-j*.1)
    x=xx;y=yy;s=zz
    if(k===0)break
  }
}

function blades(a,f,b,light) {
  const {x,s,t,color}=a
  if(a.type==='saw') {
    let px=x,ps=s
    for(let j=1;j<=7;j++) {
      const k=Math.max(0,f-j*.025)
      const xx=a.origin+Math.sin(tau*k)*2.36
      const zz=1+Math.sin(k*Math.PI)*span
      light.line(px,1,ps,xx,1,zz,1.16-j*.077,0xff3a06,.63-j*.084)
      px=xx;ps=zz
    }
    b.add(12,x,1,s,3.04,3.04,t*12,color)
    light.star(x,1.09,s,1.86,1.24,0xff4107,.76,t*3)
    for(let j=0;j<6;j++) {
      const u=t*12+j*1.0472
      light.trail(x+Math.cos(u-.59)*1.47,1,s+Math.sin(u-.59)*1.47,
        x+Math.cos(u)*1.29,1,s+Math.sin(u)*1.29,.147,color)
    }
  } else {
    for(let j=0;j<4;j++){
      const theta=j*1.571+t*6
      let xx=x+Math.cos(theta)*2.86,zz=s+Math.sin(theta)*2.86
      b.add(12,xx,1.1,zz,1.37,1.37,-t*9,color)
      light.star(xx,1.14,zz,1.14,.89,color,.77,t)
      for(let k=1;k<=6;k++) {
        const angle=theta-k*.18
        const nextX=x+Math.cos(angle)*2.86,nextS=s+Math.sin(angle)*2.86
        light.line(xx,1.1,zz,nextX,1.1,nextS,.46-k*.055,color,1-.14*k)
        xx=nextX;zz=nextS
      }
    }
  }
}

function plasma(a,f,l) {
  let x=a.x,y=1.25+.6*a.dir*Math.cos(f*tau*1.4),s=a.s
  const c=a.dir>0?0x00ff72:0x00dede
  l.star(x,y,s,1.24,1.13,c)
  for(let j=1;j<=18;j++) {
    const k=Math.max(0,f-j*.024)
    const xx=a.origin+a.dir*2.1*Math.sin(k*tau*1.4)
    const yy=1.25+.6*a.dir*Math.cos(k*tau*1.4)
    const ss=1+k*span
    l.line(x,y,s,xx,yy,ss,.59-j*.025,c,1-j*.046)
    l.line(x,y-.14,s,xx,yy-.14,ss,.11,0x38ff92,.87-j*.042)
    x=xx;y=yy;s=ss
    if(k===0)break
  }
}

export function display(list,b,l,low) {
  for(const a of list) {
    const {x,s,color:c,t}=a,f=t/a.total,end=1-f
    switch(a.type) {
      case 'swarm':
        missile(a,f,l)
        break
      case 'meteor': {
        const y=.89+end*11
        l.wave(x,s,2.52,c,.93)
        l.light(x,s,3.1,3.1,0xff4400,f*.6)
        l.trail(x,y+6,s,x,y,s,1.67,0xff3206,.94)
        l.fire(x,y,s,1.31,1.86,t,0xff3600)
        l.star(x,y,s,1.41,.87,0xffb021,.9,t*4)
        for(let i=0;i<6;i++) {
          const k=i*1.047+t*4.2
          l.trail(x+1.54*Math.cos(k),y+2.8,s+Math.sin(k)*1.4,
            x+Math.cos(k),y-.08,s+Math.sin(k),.17,0xff680d,.9)
        }
        break
      }
      case 'frost':
        for(let j=-5;j<=5;j++){
          const dx=j*(.15+s*.064),xx=x+dx
          const size=1.42+.67*Math.cos(j*1.78)
          b.add(11,xx,1.16,s,.44,size,j*.116,0xa6fcff,Math.min(1,end*4))
          l.trail(xx-j*.29,.31,s-3.73,xx,1.13,s,.39,0x1bbdff,.87)
          l.star(xx,1.18,s,.61,size*.66,0x26ceff,.74,j*.116)
        }
        break
      case 'saw':case 'orbit':
        blades(a,f,b,l)
        break
      case 'solar': {
        const fade=Math.min(1,end*6,f*9)
        l.light(x,10.8,3.24,11.5,0xff4300,.58*fade)
        for(let j=-3;j<=3;j++) {
          const slope=j*.058
          l.trail(x+slope*skillReach,.76,skillReach,x+.28,2.09,2.05,.73,0xff4d06,.34*fade)
          for(let k=0;k<(low?2:3);k++){
            const len=1.8+((t*33+j*13+k*7.45)%22+22)%22
            const xx=x+slope*len, y=1.07+Math.cos(j*11+t*21)*.42
            const r=.59+len*.047
            b.add(8,xx,y,len,r*1.56,2.22,t*3+j,0x6f220c,.51*fade)
            l.fire(xx,y,len,r,r*1.4,.23*j+t,0xff2606,(.82-len*.024)*fade)
          }
        }
        break
      }
      case 'tide': {
        let y=.88, z=s
        for(let j=-12;j<=12;j++) {
          const xx=j*.54,yy=.97+.44*Math.sin(j*2.63+t*19),zz=s+.24*Math.cos(j*4+t*26)
          if(j>-12)l.line(xx-.54,y,z,xx,yy,zz,.49,0x04acff,.9)
          l.trail(xx,.05,zz-3.25,xx,yy,zz,.54,0x047aff,.82)
          if(j%2===0)l.star(xx,yy,zz,.72,1.26,c,.63,j)
          y=yy;z=zz
        }
        break
      }
      case 'helix':
        plasma(a,f,l)
        break
      case 'venom':
        b.add(10,x,.14,s,7.33,7.33,t,c,.54)
        l.light(x,s,3.27,3.27,0x79fa06,Math.min(.54,end*2))
        l.wave(x,s,3.14+.19*Math.sin(t*11),0x73ff00,.68)
        for(let j=0;j<18;j++){
          const d=(j*1.72+t)%3
          const xx=x+Math.cos(j*2.4)*d,zz=s+Math.sin(j*2.4)*d
          const y=.39+(t*2+j*.25)%1.56
          b.add(8,xx,y,zz,1.68,1.5,t,0x74c31e,end*.52)
          l.star(xx,y,zz,.24,.31,c,.84)
          if(j%2===0)l.trail(xx,.12,zz,xx,y,zz,.1,0xb7ff00,.9)
        }
        break
      case 'bounce': {
        const d=Math.min(t,.105,(5.94+Math.sign(a.vx)*x)/38)
        l.trail(x-a.vx*d,1.1,s-d*span/.83,x,1.1,s,.59,0xff1491)
        l.star(x,1.1,s,1.46,1.25,0xff399b,1,t*7)
        l.light(x,s,1.93,1.68,c,.53)
        break
      }
      case 'turret':
        b.add(9,x,1.8,s,1.72,1.72,0,c)
        l.star(x,1.81,s,.71,.61,0x32ff79,.65)
        l.wave(x,s,1.11,0x68ff42,.68)
        l.line(x,.11,s,x,1.67,s,.36,c,.43)
        if(a.last && t-a.last.t<.151) {
          const fade=1-(t-a.last.t)*6.6
          l.line(x,1.74,s,a.last.x,1.26,a.last.s,.265,0x1aff58,fade)
          l.star(a.last.x,1.26,a.last.s,1.22,.61,c,fade)
        }
        break
      case 'cross': {
        const w=f<.25?.091:1.44*end
        for(const dir of [-1,1]) {
          l.line(x-dir*3.26,.76,s-3.26,x+dir*3.26,1.74,s+3.26,w,0xff32aa,.94)
          if(f>=.25) {
            l.line(x-dir*3.7,1.04,s-3.7,x+dir*3.7,2.01,s+3.7,.105,0x7f1bff,end)
            l.star(x,1.27,s,end*3.21,end*.94,c,end,dir*.64)
          }
        }
        break
      }
      case 'lotus':
        l.star(x,1.31,s,2.41*end,1.94*end,0xff1974,.88,t)
        if(a.r===0)break
        for(let j=0;j<16;j++) {
          const angle=j*tau/16+f*.95
          const r=a.r*(j%2?.82:1)
          const xx=x+Math.sin(angle)*r,zz=s+Math.cos(angle)*r
          const yy=1.22+.26*Math.cos(angle*4)
          l.trail(x+Math.sin(angle-.41)*r*.46,1.2,s+Math.cos(angle-.41)*r*.46,
            xx,yy,zz,.39,j%2?0xff0c6d:0xff42c8,.9)
          l.star(xx,yy,zz,.48,.68,c,.81,angle)
        }
        break
      case 'mark':
        l.wave(x,s,1.42,c,.87)
        b.add(10,x,1.41,s,3.34,3.34,-t*5,0xff2505,.84)
        l.line(a.from+.28,2.09,2,x,1.33,s,a.fired?.91:.078,0xff0700,.85)
        if(a.fired){
          l.star(x,1.79,s,3.1,1.7,0xff1600,.94,t)
          l.star(x,1.79,s,.39,4.17,c,.98,-t)
        }
        break
      case 'sky':
        l.wave(x,s,1.91,c,.91)
        if(a.fired) {
          const fade=Math.min(1,(a.total-t)*8)
          l.light(x,s,2.51,2.57,0xff9700,fade*.55)
          l.line(x,0,s,x,12,s,1.11,0xffbf17,fade)
          l.star(x,.32,s,2.39,.71,c,fade)
          for(let j=0;j<6;j++) {
            const xx=x+Math.cos(j*1.047+t*4)*.92
            const zz=s+Math.sin(j*1.047+t*4)*.89
            l.trail(xx,5.6,zz,xx,.47,zz,.109,0xffd52e,fade)
          }
        }
        break
      case 'spectrum':
        for(let i=-3;i<=3;i++) {
          const angle=a.angle+i*.043
          const dx=Math.sin(angle),ds=Math.cos(angle), c=palette[i+3]
          l.line(x+.28+i*.087,2.1,1.96,x+dx*skillReach/ds,1.07,skillReach,.29,c,.73)
          const r=2.5+(t*21+3.4*(i+3))%21
          l.star(x+dx*r,1.52,r*ds,.61,.52,c,.81,t*5)
        }
        break
    }
  }
}
