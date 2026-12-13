import { crystal, cinder, core, petal, flame } from './ascendant-field-mesh.js'
import { cos,sin,sat,ease,rand,max,min,abs,tau,frac } from './divine-math.js'

const sides=[-1,1]
const iceBlue=0x42ddff,frost=0xc9ffff,cobalt=0x2357c9
const steel=0x3c2940,black=0x190d23,peach=0xffc372,bronzeLight=0xb97e54
const rose=0xff4b4b,ash=0x5a1522,coal=0x350c14,flare=0xff6714,sun=0xffed99
const lilac=0xe9b0ff,violet=0x9936ff,voidInk=0x110620,gold=0xffbb5c

function flake(v,x,y,s,r,a,k){
  const {p,l,low}=v
  for(let j=0;j<6;j++){
    const u=a+j*tau/6,dx=r*cos(u),dy=r*sin(u)
    p.span(crystal,x,y,s,x+dx,y+dy,s,r*.22,r*.15,cobalt,frost,k,u)
    l.star(x+dx,y+dy,s,.17*r,.33*r,iceBlue,k,u)
    if(!low)for(const d of sides){
      l.line(x+dx*.58,y+dy*.58,s,x+dx*.81+dy*.194*d,y+dy*.81-dx*.194*d,s,.061*r,iceBlue,k)
    }
  }
}
export function ice(v,c){
  const {p,l,b,x,t,charge:q,full,gain,low}=v
  flake(v,x,2.29,1.27,1.08+.28*q,t*.43,.95)
  for(const d of sides){
    const n=full?5:3
    for(let j=0;j<n;j++){
      const X=v.side(d,.86+j*.219),Y=1.34+.28*j+.11*sin(t*3+j)
      const h=.74+.35*q+.11*j,lit=q>=j/n
      p.put(crystal,X,Y,.47+j*.21,.25+.046*j,h,.38,lit?iceBlue:cobalt,frost,.98,-.24,t,-d*(.67-.081*j))
      if(lit)l.star(X,Y+.54*h,.33+j*.21,.27,.57,frost,.78)
    }
    for(let j=0;j<4;j++){
      const u=frac(j*.463+.42*t)
      l.star(x+d*(1.31+.3*sin(j+u*4.)),2.64*u,1.3-j*.41,.16,.22,frost,.63*sin(u*3.14))
    }
  }
  if(!c)return
  const age=c.age,shatter=age-1.78,release=1-ease(1.78,2.13,age)
  v.floor(6,c.x,c.s,6.41,7.71,age,sat(shatter*1.61),.68*ease(0,.46,age)*(1-ease(1.98,2.51,age)))
  for(let j=0;j<c.marks.length;j++){
    const m=c.marks[j],dt=age-m.at
    // Multiple hits on a lone giant wrap around its lower body instead
    // of disappearing inside one another at the rig's centre.
    const big=v.boss&&abs(m.s-v.boss.s)<1.48&&abs(m.x-v.boss.x)<1
    const orbit=big?min(v.boss.r*1.17,3.46):0
    const X=m.x+orbit*cos(j*2.4),S=m.s+orbit*sin(j*2.4)
    const a=j*2.4,dx=cos(a),ds=sin(a),seed=rand(j)
    const h=(c.full?4.53:3.84)*(.63+seed*.51)*min(1,.63+S*.078)*(big?.82:1)
    if(dt<0){
      if(dt>-.41)l.wave(X,S,1.23-dt*1.2,iceBlue,.91*gain)
      continue
    }
    const thrust=ease(0,.18,dt)
    if(release>0){
      const k=gain*release
      const height=h*thrust*(1+.13*sin(min(1,dt*4.1)*3.14))
      const tilt=thrust*(.57+seed*.47)
      p.span(crystal,X,.01,S,X+dx*tilt,height,S+ds*tilt,1.02+seed*.45,.96,cobalt,frost,.93*k,a+age*.29)
      for(const d of sides){
        const u=a+d*.93,x1=X+cos(u)*1.31,s1=S+sin(u)*1.31
        p.span(crystal,X,.06,S,x1,height*.55,s1,.81,.62,iceBlue,frost,.82*k,u)
      }
      l.wave(X,S,.45+thrust*1.19,iceBlue,.74*k)
      l.light(X,S,2.11,2.08,iceBlue,.57*k)
      l.star(X+dx*tilt,height,S+ds*tilt,.76,.77,frost,k*.76)
      if(!low){
        b.add(8,X,.36,S,2.87,1.54,a+age*.39,0x99ddff,.47*k)
        l.line(X,.21,S-.53,X+dx*tilt,height,S+ds*tilt,.077,frost,.64*k)
      }
    }
    if(shatter<0)continue
    const u=sat(shatter/.75),k=(1-ease(.18,1,u))*gain
    l.wave(X,S,1.17+u*3.91,frost,k)
    for(let i=0;i<(low?3:7);i++){
      const angle=a+2.37*i,z=rand(12*j+i),r=(1+3.84*z)*u
      const xx=X+cos(angle)*r,ss=S+sin(angle)*r
      const y=max(.11,h*(.19+.53*z)+u*(4.3-8.1*u))
      p.put(crystal,xx,y,ss,.21+z*.21,.38+.8*z,.28,cobalt,frost,k,angle+u*6,age,angle-u*9)
      l.trail(X+cos(angle)*r*.57,y-.16,S+sin(angle)*r*.57,xx,y,ss,.11,iceBlue,k)
    }
  }
  if(shatter>=0){
    const k=(1-ease(.18,.66,shatter))*gain
    flake(v,c.x,1.26+2.31*shatter,c.s,1.4+shatter*6.2,t*.46,k)
  }
}

function meteor(v,x,s,dt,i,last,radius){
  const {p,l,b,gain,low}=v
  const dir=i%2?-1:1,size=last?2.94:1.27+.52*rand(i)
  const lead=last?.59:.47
  if(dt<-lead||dt>.72)return
  if(dt<0){
    const f=sat(-dt/lead),height=.29+(1-(1-f)**2)*5+f*6.72
    const xx=x+dir*(f*3.45+f*f),ss=s+2.41*f
    const k=gain*ease(1,.68,f)
    p.put(cinder,xx,height,ss,size,size*.97,size,coal,flare,k,dt*4,i+dt*3,1.17,i)
    l.trail(xx+dir*2.31,height+5,ss+1.39,xx,height,ss,1.17*size,flare,k*.74)
    l.star(xx,height-size*.43,ss-size*.43,size*1.24,size*.69,sun,k*.74)
    l.wave(x,s,radius*(.45+.51*f),peach,k*.89)
    b.add(0,x,.046,s,radius*1.6,radius*1.84,0,0x27101a,k*.9)
    for(let j=0;j<(low?3:7);j++){
      const u=j/7,y=height+size*(.31+u*2.24)
      const X=xx+dir*(.26+1.18*u)*size+.34*sin(i+19*u)
      b.add(8,X+dir*u*.77,y,ss+u,1.73*size,1.94*size,i+dt+u,black,k*(.89-.48*u))
      l.fire(X,y,ss+u-.62,size*(.71-u*.47),size*(.87-u*.31),dt*2.4+j,rose,k*(1-u)*.59)
    }
    return
  }
  const u=sat(dt/.71),k=gain*(1-ease(.27,1,u)),r=radius*(1-(1-u)**4)
  l.wave(x,s,r,peach,k)
  l.light(x,s,radius*1.31,radius*1.28,rose,k*.49)
  l.star(x,.55,s,radius*1.15,1.3,sun,.71*k*(1-u))
  const n=low?5:last?17:10
  for(let j=0;j<n;j++){
    const a=tau*j/n+i,z=rand(i*26+j),d=r*(.32+.97*z)
    const X=x+cos(a)*d,S=s+sin(a)*d
    const h=.31+(1.3+z*2.2)*size*3.2*u*(.8-u)
    if(h>0){
      const w=(.14+.149*z)*size
      p.put(cinder,X,h,S,w*1.27,w,w,coal,flare,k,a+u*8,8*u+j,j)
      l.trail(x+d*cos(a)*.66,h*.61,s+d*sin(a)*.66,X,h,S,.14,peach,k)
    }
    if(j%2===0){
      const cloud=(1.36+u*1.64)*size
      b.add(8,x+.68*d*cos(a),.67+2.3*u*size,s+.68*d*sin(a),cloud,cloud*.87,a+u,0x2e2028,k*.78)
      l.fire(X*.47+x*.53,.51+.42*u,S*.47+s*.53,.73*size,1.31*size*(1-u),dt*2.4+j,flare,k*.54)
    }
  }
}
export function fuse(v,c,f){
  const {p,l,b,t,full,charge:q,low}=v
  const n=full?5:3
  for(let j=0;j<n;j++){
    const a=(j-(n-1)*.5)*3.01/n
    const X=v.side(Math.sign(a),1.47*abs(sin(a))),y=1.83+1.31*cos(a)+.11*sin(t*3+j),s=.64+abs(a)*.29
    const loaded=q*n>=j,w=.43+.21*Number(loaded)
    p.put(cinder,X,y,s,w,w,w,loaded?coal:steel,loaded?flare:bronzeLight,1,t*.74,j*2+t,0,j*.83)
    p.ring(X,y,s,w*.65,.069,steel,peach,.93,.83,-t*1.47+j,a)
    if(loaded){
      l.fire(X,y+.39,s,.68,1.16,j+t*1.27,rose,.93)
      if(!low)b.add(8,X,y+.47,s,.74,.98,t+j,steel,.46)
    }
  }
  if(f.state.fuse&&f.state.fuse.hp>0){
    const m=f.state.fuse
    for(const d of sides)l.line(m.x+.96*d,1.43,m.s-.55,m.x+1.25*d,1.87,m.s-.55,.14,peach,.83)
  }
  if(!c)return
  for(let i=0;i<c.marks.length;i++){
    const m=c.marks[i],last=i===c.marks.length-1,dt=c.age-m.at
    const r=last?5.5:c.full?4:3
    meteor(v,m.x,m.s,dt,i,last,r)
    if(last&&dt>0)v.floor(7,m.x,m.s,r,r,dt,sat(dt*2.16),1-ease(.32,.8,dt))
  }
}
function horizon(v,x,y,s,r,pitch,t,k,rich){
  const {p,l}=v
  p.put(core,x,y,s,r*2,r*2,r*2,voidInk,violet,k)
  p.ring(x,y,s,r*1.53,r*.084,0x482074,lilac,k,pitch,t*.57,-.33)
  p.ring(x,y,s,r*1.19,r*.048,0x822fa8,gold,k,-.45,t*.82,.31)
  l.light(x,s,r*2.44,r*2.27,violet,.62*k)
  if(rich){
    p.ring(x,y,s,r*1.98,r*.047,0x351b58,peach,k,.24,t*1.24,.26)
    if(r>1)for(const d of sides){
      const n=v.low?11:22
      let xx,yy,ss
      for(let j=0;j<=n;j++){
        const u=j/n,a=d*1.57+3*t+4.6*u,R=r*(1.07+1.26*u)
        const X=x+R*cos(a),Y=y+.31*R*cos(a)+.24*R*sin(a),S=s+R*sin(a)
        if(j)l.trail(xx,yy,ss,X,Y,S,r*(.11+.13*u),d>0?lilac:gold,.79*k*sin(u*3.14))
        xx=X;yy=Y;ss=S
      }
    }
    for(let j=0;j<9;j++){
      const a=t*1.4+j*tau/9,dy=sin(a)*r*.49
      const xx=x+cos(a)*r*1.76,S=s+sin(a)*r*1.91
      p.put(crystal,xx,y+dy,S,.19*r,.42*r,.19*r,0x8c48ff,lilac,k,-.34,t,a)
      l.star(xx,y+dy,S,.31*r,.31*r,lilac,k)
    }
  }
}
export function well(v,c){
  const {p,l,x,t,full,low,charge:q,gain}=v
  const orbit=Math.PI*ease(1.91,4.73,x)
  horizon(v,x+cos(orbit)*1.32,2.13+.17*sin(t*2)+1.44*sin(orbit),.65,.52+.23*q,.31,t,1,full)
  const r=.89+.43*q
  for(let j=0;j<(full?6:3);j++){
    const a=t*2.3+j*2.4,X=x+1.59*sin(a),s=.51+r*cos(a)
    const y=.97+.57*cos(a)
    l.trail(X-.44*cos(a),y+.25,s+.33*sin(a),X,y,s,.22,violet,.92)
    l.star(X,y,s,.39,.39,lilac,.93)
  }
  if(!c)return
  const age=c.age,dt=age-2.04,S=c.s,X=c.x
  const grow=ease(0,.36,age),size=grow*(1-ease(1.72,2.04,age))
  const R=(c.full?8:5.5)*size
  if(size>.015){
    v.floor(2,X,S,R,R,age,0,.96*grow)
    const advance=v.boss&&abs(S-v.boss.s)<2?1.91:0
    const lifted=1-ease(1.65,5.1,S)
    const height=1.91+.31*sin(age*3)+.33*advance+2.46*lifted
    horizon(v,X,height,S-advance,size*(c.full?2.18:1.67)*(1-.31*lifted),.31,t*1.4,gain,true)
    if(lifted)l.trail(X,.16,S,X,height,S,.38,lilac,lifted*gain)
    const n=low?13:28
    for(let j=0;j<n;j++){
      const u=frac(age*(.56+.3*rand(j))+j*.786)
      const angle=j*2.4+u*3.75+age*2.73,r=(1-u*u)*R
      const xx=X+cos(angle)*r,ss=S+sin(angle)*r
      const y=.27+(1.43+.75*rand(j+1))*u+sin(angle)*r*.149
      const intensity=sin(u*3.14)*gain
      if(j%2===0)p.put(cinder,xx,y,ss,.28+.26*u,.42,.41,voidInk,violet,intensity,t,j,angle)
      l.trail(X+1.08*r*cos(angle-.42),y-.26,S+1.08*r*sin(angle-.42),xx,y,ss,.107+.18*u,
        j%3?violet:peach,intensity)
    }
  }
  if(dt<0)return
  const u=sat(dt/.78),k=(1-ease(.26,1,u))*gain,R2=25*sat(dt/.63)
  l.star(X,1.39,S,9.7*(1-u),3.11,lilac,k)
  l.wave(X,S,R2,lilac,k)
  l.line(X,0,S,X,9.16*(1-u),S,1.48,violet,k)
  if(c.full)for(let j=0;j<(low?12:24);j++){
    const a=tau*j/(low?12:24),d=R2
    const dx=cos(a)*d,dz=sin(a)*d
    if(abs(X+dx)>8.8||S+dz<-.7||S+dz>26)continue
    const y=.44+sin(j*13)*u+1.43*(1-u)
    p.span(crystal,X+dx*.64,y,S+dz*.64,X+dx,y,S+dz,.59,.54,0x642ab6,lilac,k,t)
    l.trail(X,1.41,S,X+dx,y,S+dz,.23,j%2?violet:lilac,k)
  }
}

function tongue(v,x,y,s,size,seed,k){
  const {p,l,t}=v
  const drift=sin(seed+t*4.3)
  p.span(flame,x,y,s,x+drift*size*.21,y+size,s+.29*size,
    .38*size,.24*size,ash,flare,k,.51*drift,seed)
  l.fire(x,y+.52*size,s-.22,size*.39,size*.77,t*1.76+seed,flare,k*.51)
  l.trail(x,y+.26*size,s-.12,x+drift*.24*size,y+.94*size,s+.34*size,.084*size,sun,.69*k)
}
export function burn(v,c){
  const {p,l,t,x,full,charge:q,gain,low}=v
  for(const d of sides){
    const n=full?6:4
    for(let j=0;j<n;j++){
      const f=(j+1)/n,reach=full?1.7:1.26
      const X=v.side(d,.72+f*reach),s=.4+f*.49
      const y=(.85+1.66*f+.48*sin(f*2.2+t*3))*(.87+.22*q)
      p.span(petal,x+d*.58,1.43-.85*f,.64,X,y,s,.51,.22,ash,j%2?peach:flare,.97,-d*.52)
      tongue(v,X,y-.13,s,.48+.39*f+.32*q,j+d,.74)
      const u=frac(t*.84+j*.37)
      l.star(X+sin(5*u+j)*.28,y+.77*u,s,.19,.32,sun,.86*(1-u))
    }
  }
  if(!c)return
  const a=c.age,fade=ease(0,.122,a)*(1-ease(2.88,3.15,a)),k=fade*gain
  const s=24*sat(a/.64),cx=c.full?0:c.marks[0].x,w=c.full?6.15:2.05
  const eruption=1-ease(0,.63,abs(a-2.28))
  v.floor(3,cx,12,w,12,a,s,fade,eruption)
  const n=c.full?(low?9:17):(low?4:7)
  if(a<1){
    const hot=k*(1-ease(.64,.95,a))
    for(let i=0;i<n;i++){
      const X=cx+w*((i+.5)*2/n-1)
      const z=s+.32*cos(i*6.78)
      const h=1.84+1.63*rand(i)+.47*cos(a*9+i)
      tongue(v,X,.17,z,h,i,hot)
      if(!low)l.fire(X,.92,z-1.25,.72,1.54,t*2.1+i,rose,hot*.52)
    }
    l.light(cx,s,w+1,2.41,flare,.63*hot)
  }
  for(const d of sides){
    const xx=cx+d*(w-.21)
    l.line(xx,.111,.52,xx,.117,s,.108,sun,.72*k)
    for(let j=0;j<(low?5:11);j++){
      const z=j*2.1+1.1
      if(z>s)continue
      l.fire(xx,.29,z,.72+.31*rand(j),.89+.51*rand(j+1),t*1.46+j,flare,.66*k)
    }
  }
  const sparks=(low?14:26)*(c.full?2:1)
  for(let j=0;j<sparks;j++){
    const z=1.1+rand(3*j)*22
    if(z>s)continue
    const X=cx+(rand(j+31)*2-1)*w,u=frac(rand(j)*5+t*.93)
    const h=(.77+2.08*rand(j+15)+1.29*eruption)*u
    l.trail(X,.64*h,z,X+.19*sin(j),h,z+.13,.093,sun,k*(1-u))
    if(j%3===0)l.fire(X,.29+u*.5,z,.87,1.18+u,t*1.61+j*.771,rose,.52*k)
  }
  const dt=a-2.28
  if(dt<-.24)return
  for(let j=0;j<(c.full?9:4);j++){
    const lane=c.full?j%3-1:0
    const X=cx+lane*4.1+1.06*sin(j*19.43),z=c.full?4.1+Math.floor(j/3)*7.36:4.3+j*4.57
    const peak=3.28+rand(j)*2.87
    const h=peak*ease(-.23,.044,dt)*(1-ease(.083,.69,dt))
    tongue(v,X,.06,z,h,j,.85*k)
    if(!low&&h>.4)for(const d of sides){
      const reach=d*(.47+.28*sin(t*6+j))
      p.span(flame,X,.12,z,X+reach*1.53,h*(.51+.17*cos(t*7+d+j)),z+.41*d,
        h*.17,h*.14,coal,flare,k*.68,.31*d,j+d)
    }
    if(dt<0)continue
    l.wave(X,z,.38+dt*5,peach,eruption*k)
    const m=low?2:4
    for(let i=0;i<m;i++){
      const u=rand(6*j+i),xx=X+cos(i*2.37)*dt*4
      const y=.24+dt*(13+u*9-26*dt),S=z+sin(i*2.37)*dt*4
      if(y<0)continue
      p.put(cinder,xx,y,S,.36,.52,.36,coal,flare,k,t*4,i,j)
      l.trail(X,.11,z,xx,y,S,.16,flare,eruption*k)
    }
  }
}
