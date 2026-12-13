import { shadowX, eclipseX, eclipseS } from './champion-skills.js'

const sides=[-1,1]
const lime=0xa5ff08, violet=0x9120ff
function lightning(l,x,y,s,tx,ty,ts,n,phase,width,heat,fork) {
  let px=x,py=y,pz=s
  for(let j=1;j<=n;j++) {
    const k=j/n
    const r=Math.sin(k*3.14159)*width*1.43
    const ex=x+(tx-x)*k+r*Math.sin(j*22+phase)
    const ey=y+(ty-y)*k+r*Math.sin(j*4+phase*7)*.74
    const ez=s+(ts-s)*k+r*Math.cos(j*8+phase)
    l.line(px,py,pz,ex,ey,ez,width,lime,heat)
    if(fork) {
      l.line(px,py,pz,ex,ey,ez,width*.33,0x24ffaa,heat*.95)
      if(j%4===2) {
        const dx=Math.cos(phase+j*16)*1.54,dz=Math.sin(phase-j)*1.29
        l.trail(px+dx,py-.77,pz+dz,px,py,pz,.21,0x52ff38,heat)
        l.trail(px+dx*1.77,py-2,pz+dz*.72,px+dx,py-.77,pz+dz,.154,lime,heat)
      }
    }
    px=ex;py=ey;pz=ez
  }
}

function tempest(g,fx,b,l,t,fade) {
  const x=g.hero.x
  const phase=Math.floor(g.time*25)
  l.light(x,.23,3,3,0x72ef00,.35*fade)
  l.wave(x,0,1.91+Math.sin(t*9)*.19,lime,.75*fade)
  let px,py,ps
  for(let j=0;j<=5;j++) {
    const a=t*3.34+j*1.25664
    const xx=x+Math.cos(a)*1.64,y=2.17+.53*Math.sin(a*2+t*3),z=Math.sin(a)*1.41
    if(j>0)lightning(l,px,py,ps,xx,y,z,5,phase+j,.11,fade*.82,false)
    if(j!==5) {
      b.add(11,xx,y,z,.33,.88,Math.sin(a)*.53,lime,fade)
      l.star(xx,y,z,.64,.72,lime,fade)
    }
    px=xx;py=y;ps=z
  }
  if(!fx.low) {
    for(let j=0;j<12;j++) {
      const a=t*1.7+j*.5236
      const r=2.22
      l.trail(x+Math.cos(a)*r,.08,Math.sin(a)*r,x+Math.cos(a+.072)*1.74,.08,Math.sin(a+.072)*1.74,.097,lime,fade)
    }
  }
}

function sunbird(g,fx,b,l,t,fade) {
  const x=g.hero.x
  const tilt=.28*Math.sin(t*7.45)
  for(const side of sides) {
    for(let j=0;j<9;j++){
      const k=j/9,u=side*(.39+.93*k)
      const tx=x+side*(.76+k*1.76)
      const ty=1.71+tilt*k+.68*Math.sin(k*3)+1.74*k*k
      const z=.59*k
      const w=.6+.4*Math.cos(t*8+k*4)
      b.add(11,tx,ty,z,.25,.71+.64*k,side*(.57-k*.23),0xff5503,fade*.75)
      l.trail(tx+side*.39,ty+.47,z,tx-side*.62,ty-1.16,z-.46,.31,0xff2a06,.73*fade)
      l.trail(tx+u*.3,ty+.53,z,x+.42*side,1.96,.12,.24,0xff4808,.61*fade)
      l.star(tx,ty,z,.18+w*.35,.67*w+.42,0xff650f,.44*fade,-side*.38)
      l.trail(tx-side*.49,ty-.22,z,tx+.11*side,ty+.29,z,.088,0xffb606,.89*fade)
    }
  }
  l.light(x,0,3.2,2.77,0xff5000,.45*fade)
  l.wave(x,0,1.97,0xff9d00,fade*.94)
  if(!g.flight)return
  const a=g.flight,heat=a.fade
  l.star(a.x,2.02,a.s+.65,1.86,.74,0xff880b,heat*.91)
  l.light(a.x,a.s,a.w*1.24,3.61,0xff4100,heat*.55)
  for(let j=-6;j<=6;j++){
    const u=j/6,xx=a.x+u*a.w*.94, y=1.5+Math.abs(u)*.55
    const z=a.s-.7+Math.abs(u)*.98
    l.trail(xx+.41*u,y*.58,z-2.96,xx,y,z,.39,0xff4406,.75*heat)
    if(!fx.low && j%2===0)l.fire(xx,y,z-.55,.72,.77,t+j,0xff3204,.43*heat)
  }
}

function blackSun(g,fx,b,l,t,fade) {
  const x=eclipseX(g.hero.x),z=eclipseS
  const r=(1.04+.11*Math.sin(t*5.34))*Math.sqrt(fade)
  const y=2.51+.21*Math.sin(t*3)
  b.add(15,x,y,z,5*r,5.92*r,t*.73,violet,fade)
  l.wave(x,z,4.68+.27*Math.cos(t*5),0x9700ff,fade*.66)
  l.wave(x,z,7.1,0xa942ff,.45*fade,eclipseS*1.1)
  l.light(x,z,5.5,eclipseS,violet,.44*fade)
  l.wave(g.hero.x,0,2.12,violet,fade*.87)
  const n=fx.low?20:34
  for(let j=0;j<(fx.low?2:3);j++) {
    const spin=t*(j%2?2:-2.1)+j*1.9, radius=(1.96+j*.49)*r
    let px,py,ps
    for(let i=0;i<=n;i++) {
      const a=spin+i*6.28319/n
      const dx=radius*Math.cos(a),dz=radius*Math.sin(a)
      const xx=x+dx,yy=y+dx*(j-1)*.55+dz*.24,ss=z+dz
      // Leave the black core opaque when the rear arc passes behind it.
      if(i>0 && (dz<0 || Math.abs(dx)>1.31*r)) {
        const s=Math.sin(i*3.14159/n)
        l.line(px,py,ps,xx,yy,ss,.069+.14*s,j%2?violet:0xfa13ff,(.25+s*.66)*fade)
        if(i===n/2)l.star(xx,yy,ss,1.61,.44,0xff33ee,fade,j-.9)
      }
      px=xx;py=yy;ps=ss
    }
  }
  for(let j=0;j<(fx.low?11:33);j++) {
    const q=(t*1.26+j*.619)%1,d=1.32+q*4
    const a=j*2.42-q*1.76
    const xx=x+Math.cos(a)*d,ss=z+Math.sin(a)*(1.32+q*(eclipseS-1.32))
    const yy=y-q*(1.66+Math.cos(j))
    const c=j%2?0x8f24ff:0xf292ff
    b.add(11,xx,yy,ss,.14,.43,a,c,fade)
    l.trail(xx+.45*Math.sin(a),yy,ss-.45*Math.cos(a),xx,yy,ss,.119,c,fade)
  }
}

export function championLight(g,fx,b,l) {
  const t=g.skillDuration-g.skillLeft
  const fade=Math.max(0,Math.min(1,t*5,g.skillLeft*4))
  if(g.activeSkill==='volt')tempest(g,fx,b,l,t,fade)
  if(g.activeSkill==='phoenix')sunbird(g,fx,b,l,t,fade)
  if(g.activeSkill==='eclipse')blackSun(g,fx,b,l,t,fade)
  if(g.operator==='eclipse') {
    for(const side of sides) {
      const x=shadowX(g.hero.x,side)
      l.light(x,1,1.32,1.21,violet,.37)
      l.wave(x,1,1.14,0xe748ff,.79)
      l.star(x,1.37,1.32,.64,.18,0xee1bff,.78)
    }
  }
  for(const arc of fx.channels) {
    const k=arc.t/arc.duration
    if(arc.shadow) {
      l.line(arc.x,1.51,1.7,arc.tx,arc.ty,arc.ts,.26,0x9c0aff,k*.88)
      l.star(arc.tx,arc.ty,arc.ts,1.36,.61,0xfe2edd,k,arc.t*5)
    } else {
      const phase=Math.floor(arc.t*28)+arc.x*11
      lightning(l,arc.x,arc.y,arc.s,arc.tx,arc.ty,arc.ts,arc.bolt?19:6,phase,
        arc.bolt?.54:.2,Math.min(1,k*1.45),arc.bolt&&!fx.low)
      l.star(arc.tx,arc.ty,arc.ts,arc.bolt?3.4:.88,arc.bolt?.91:.73,lime,k)
      if(arc.bolt) {
        l.wave(arc.tx,arc.ts,3.41*(1-k),lime,k)
        l.light(arc.tx,arc.ts,3,3,lime,k*.56)
      }
    }
  }
  if(fx.revival>0) {
    const k=fx.revival
    for(let j=0;j<16;j++) {
      const a=j*.3927+k*3.2,r=1.03+k*1.1
      const x=g.hero.x+Math.sin(a)*r,s=Math.cos(a)*r
      l.trail(x,5-k*3,s,x,.1,s,.3,j%2?0xff6a02:0xffb113,k*.63)
    }
  }
}
