import { arsenal } from './arsenal.js'
import { clamp } from './game.js'

export const trailColors=[0xff9015,0x08caff,0xde2aff,0xff4310,0x9863ff,0xffb711]
const sides=[-1,1]

// Blend toward the simulation path over the first few metres, sampling both
// endpoints from the same launch position even after the player has strafed.
function tracer(b,light,dense,low) {
  const fury=b.kind===2, blast=b.kind===3
  const color=b.chill ? 0x59efff : b.weapon && b.kind<2 ? arsenal[b.weapon].color : trailColors[b.kind]
  const back=Math.min(b.s-b.start,blast?1.96:fury?3.22:2.69)
  const from=b.s-back
  const lead=b.drone ? 1 : clamp((b.s-b.start)/4.75,0,1)
  const tail=b.drone ? 1 : clamp((from-b.start)/4.75,0,1)
  const x=b.muzzle+(b.x-b.muzzle)*lead
  const y=b.drone ? 1.49 : 2.15-.97*lead
  const s=b.s+(b.drone ? 0 : 1.44-1.58*lead)
  const x0=b.muzzle+(b.x-back*b.slope-b.muzzle)*tail
  const y0=b.drone ? 1.49 : 2.15-.97*tail
  const s0=from+(b.drone ? 0 : 1.44-1.58*tail)
  const w=(blast?.44:fury?.315:.247)*dense
  const intensity=(.52+dense*.52)*(.44+.56*lead)
  light.trail(x0,y0,s0,x,y,s,w,color,intensity)
  if(!low || blast) {
    light.star(x,y,s,w*.89,w*1.19,color,intensity)
    if (blast) light.light(x,s,1.05,1.56,color,.18)
  }
  if(fury && !low) light.trail(x0-.062,y0,s0,x-.04,y,s,.072,0xffa116,intensity*.67)
}

function lightning(a,l,low) {
  const n=a.pulse?13:7, flicker=a.offset+Math.floor(a.t*31)
  const radius=a.pulse?.31:.17, power=Math.min(1,a.t*9)
  let x=a.x,y=a.y,s=a.s
  for(let j=1;j<=n;j++) {
    const f=j/n
    const jitter=Math.sin(f*3.14159)*(a.pulse?.47:.26)
    const ex=a.x+(a.x2-a.x)*f+Math.sin(j*14+flicker)*jitter
    const ey=a.y+(a.y2-a.y)*f+Math.cos(j*17+flicker)*jitter
    const es=a.s+(a.s2-a.s)*f+Math.sin(j*11+flicker)*jitter*.66
    l.line(x,y,s,ex,ey,es,radius,a.pulse?0x4c51ff:0x00aaff,power)
    if(!low && a.pulse) {
      l.line(x,y,s,ex,ey,es,radius*.38,0x64edff,power*.95)
      if (j%4===0) {
        const dx=Math.cos(flicker+j)*.75,dy=Math.sin(flicker-j)*.57
        l.trail(x+dx,y+dy,s+.34,x,y,s,.135,0x418bff,power)
        l.trail(x+dx*1.48,y+dy*2,s+.22,x+dx,y+dy,s+.34,.091,0x795bff,power)
      }
    }
    x=ex;y=ey;s=es
  }
  l.star(x,y,s,1.19,1.11,0x5d74ff,power)
  if(a.pulse)l.light(x,s,2,1.8,0x4147ff,power*.32)
}

function beam(a,l,time,low) {
  const c=a.returning?0xff5705:a.prism?0x00baff:0x156cff
  const fade=Math.min(1,a.t*7),w=(a.prism?.95:1.47)*Math.sqrt(fade)
  const end=a.returning?a.end:26
  const x=a.x+.28, y=a.returning?1.43:2.13, s=a.returning?.2:2
  const tx=a.x+a.slope*end,ty=a.returning?3.28:1.27
  l.line(x,y,s,tx,ty,end,w,c,fade*.92)
  if(low)return
  for(const dir of sides) {
    const edge=a.returning?0xffaf14:dir===1?0x1960ff:0x00ffec
    const d=w*.42*dir
    l.line(x+d*.41,y,s,tx+d,ty,end,.116,edge,fade*.75)
  }
  if(a.returning) {
    l.star(tx,ty,end,4,1.24,0xffbf17,fade*1.48)
    l.light(tx,end,3.85,3.85,c,fade*.69)
  }
  for(let j=0;j<6;j++) {
    const t=(j+time*6%1)/6
    l.star(x+(tx-x)*t,y+(ty-y)*t,s+(end-s)*t,w*1.13,w*.48,c,fade*.79,.11)
  }
}

function singularity(a,b,l,low) {
  const angle=a.age*6.91
  const charge=Math.min(1,a.age*4)
  b.add(9,a.x,1.31,a.s,4.14,4.37,0,0x7800ef,1)
  l.light(a.x,a.s,4.1,4.1,0x6400ff,.48)
  // The luminous disc sweeps behind the black centre and in front of it.
  const strands=low?2:4
  for(let arm=0;arm<strands;arm++) {
    let x=a.x,y=1.3,s=a.s
    for(let j=0;j<=18;j++) {
      const p=j/18,theta=arm*6.283/strands+angle+p*3.8
      const r=.91+charge*p*p*3.54
      const xx=a.x+Math.sin(theta)*r,ss=a.s+Math.cos(theta)*r
      const yy=1.34+.21*(xx-a.x)+Math.sin(theta*2)*p*.18
      if(j>0) l.line(x,y,s,xx,yy,ss,.055+.31*(1-p),arm%2?0xff21ba:0x6718ff,1.05-p*.96)
      x=xx;y=yy;s=ss
    }
  }
}

function collect(f,h,l) {
  const c=arsenal[f.type].color
  let x=f.x,y=f.y,s=f.s
  for (let j=1;j<=9;j++) {
    const t=Math.max(0,f.t-j*.032),u=t*t*(3-2*t)
    const xx=f.x0+(h.x+.385-f.x0)*u,ss=f.s0+(1.05-f.s0)*u,yy=1.5+.62*u+11.6*t*(1-t)
    l.line(x,y,s,xx,yy,ss,.42-j*.034,c,1-j*.092)
    x=xx;y=yy;s=ss
    if(!t)break
  }
  l.star(f.x,f.y,f.s+.3,2.61,1.26,c,.84)
  l.light(f.x,f.s,1.7,2.3,c,.29)
}

export function gunfire(g,fx,b,l) {
  const h=g.hero, t=g.time
  const dense=clamp(1.18-g.bullets.length*.006,.52,1)
  const compact=fx.low || g.bullets.length>155
  for(const shot of g.bullets)tracer(shot,l,dense,compact)
  if(fx.flare>0) {
    const k=Math.min(1,fx.flare*16)
    const x=h.x+.29,y=2.19,s=2.04
    const c=g.raging?0xff9a14:fx.hue
    const r=1.31*k+.22
    l.star(x,y,s,r,r*.71,c,.9*k,g.shot*1.73)
    l.star(x,y,s,r*1.56,.135,c,k)
    l.trail(x+.08,y+.14,s+1.39*k,x,y,s,.35,c,k)
    l.light(x,s,2.04,3.23,c,.35*k)
    if (!fx.low) {
      for (let j=0;j<5;j++) {
        const a=g.shot*5.51+j*1.257
        l.trail(x+Math.cos(a)*r*.59,y+Math.sin(a)*r*.51,s+.31,x,y,s,.102,c,k*.8)
      }
    }
  }
  if (g.armory.flight)collect(g.armory.flight,h,l)
  for(const a of fx.beams)beam(a,l,t,fx.low)
  for(const a of fx.arcs)lightning(a,l,fx.low)
  for(const orb of g.armory.orbs) {
    if (orb.void)singularity(orb,b,l,fx.low)
    else {
      const {x,s,age}=orb
      l.trail(x,1.63,Math.max(2.05,s-4.6),x,1.46,s,1.24,0xff3500,.89)
      l.fire(x,1.49,s,1.06,1.25,age,0xff2604)
      l.star(x,1.49,s,2.27,.77,0xff7610,.89,age*5)
      l.light(x,s,2.41,3.2,0xff4003,.53)
    }
  }
}

function wings(x,t,fade,light,low) {
  // Sweep blades of light out of the backpack like two fanned wings.
  const beat=Math.sin(t*7.2)*.19
  for(const side of sides) {
    for(let j=0;j<6;j++) {
      const k=j/5
      const span=(2.27-k*.87+beat)*fade
      const ax=x+(.42+k*.24)*side,ay=2.24-k*.46
      const bx=x+span*side, by=3.75-k*2.5+beat
      const z=.74-k*.87
      const center=j%2?0xff6604:0xbe0aff
      light.trail(bx,by,z,ax,ay,-.28,.345-k*.091,center,fade*.83)
      if(!low) {
        light.trail(bx+side*.14,by+.08,z,ax,ay+.16,-.25,.115,0xff9204,fade*.63)
        const f=(t*2.1+j*.318)%1
        light.star(ax+(bx-ax)*f,ay+(by-ay)*f,-.28+(z+.28)*f,.23,.16,
          0xff9b26,(1-f)*fade,.62*side)
      }
    }
    light.star(x+side*.54,2.05,-.21,.94,.88,0x981aff,.61*fade)
  }
  light.light(x,.23,3.2,2.66,0xaa06ff,.37*fade)
  light.wave(x,0,1.83+beat,0xff4ba2,fade*.64)
}

function blizzard(x,t,fade,b,light,low) {
  const blue=0x16caff
  light.light(x,.1,2.65,2.52,0x008fff,fade*.49)
  light.wave(x,0,1.67,blue,fade*.8)
  const count=low?16:44
  for(let j=0;j<count;j++) {
    const xx=Math.cos(33.9*j+t*.29)*6.41
    const y=3.57-(t*2.58+j*.62)%3.44
    const z=(j*4.61)%10
    b.add(11,xx,y,z,.102,.28,j+t*2,0xd4fbff,fade)
    if(j%2)light.star(xx,y,z,.33,.31,blue,fade*.6,j+t)
  }
  for(const side of sides) {
    for(let j=0;j<5;j++) {
      const a=t*1.89+j*1.257+side*1.57
      const xx=x+Math.sin(a)*1.42
      const z=Math.cos(a)*1.11
      const y=1.56+side*.64+Math.sin(a*2)*.31
      const h=.62+.32*Math.sin(a)
      b.add(11,xx,y,z,.19,h,.41*side,0x58dcff,fade)
      light.star(xx,y,z,.32,h*.77,0x028fff,fade,.41*side)
    }
    for(let i=0;i<4;i++) {
      const z=1.85+i*2.33, xx=6.24*side
      const size=(1.43+.6*Math.sin(i*4.1))*fade
      b.add(14,xx,size*.43,z,1.77,size*1.46,-side*.19,0x49cafa,.86)
      light.star(xx,.21,z,1.23,.62,blue,fade*.81)
    }
  }
}

function bastion(x,t,pulse,fade,light) {
  light.light(x,0,3.17,2.91,0xff5104,(.38+pulse*.4)*fade)
  light.wave(x,0,2.23+pulse*.33,0xff7200,fade*.72)
  for(let j=0;j<6;j++) {
    const a=j*1.0472+t*1.27
    const k=j%2?1:-1
    const xx=Math.cos(a)*1.95, z=Math.sin(a)*1.95
    const y=.44+.24*Math.sin(t*3+j)
    light.line(x+xx,y,z,x+xx*.96,y+.52+pulse,z*.96,.103,0xffb015,fade*.76)
    light.star(x+xx,y,z,.42,.39,0xff4d03,fade*.77,k*.785)
    if(pulse>.05)light.trail(x+xx*3,.42,z*3,x+xx*1.14,.29,z*1.14,.189,0xff7806,pulse*fade)
  }
}

export function skillLight(g,b,light,low) {
  const x=g.hero.x
  const t=g.skillDuration-g.skillLeft
  const fade=Math.min(1,t*5,g.skillLeft*3.5)
  if (g.raging)wings(x,t,fade,light,low)
  else if(g.activeSkill==='frost')blizzard(x,t,fade,b,light,low)
  else if(g.activeSkill==='guard')bastion(x,t,g.pulseLock/.4,fade,light)
  if(!low && t<.68) {
    const c=g.raging?0xc42aff:g.activeSkill==='frost'?0x54e5ff:0xff8304
    for(let j=0;j<23;j++) {
      const a=j*2.4+t*2, speed=1.61+.47*Math.sin(j*9)
      const r=.31+t*speed*2
      const xx=x+Math.sin(a)*r, z=Math.cos(a)*r
      const y=(t*.86+.12)*speed*3.4
      light.trail(xx-.34*Math.cos(a),y-.88,z,xx,y,z,.14,c,1-t/.68)
    }
  }
}
