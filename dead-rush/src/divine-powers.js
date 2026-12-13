import {sat,ease,env,rand,tau,mix,cos,sin,abs,exp,bump,floor} from './divine-math.js'
import {arc,wheel,bolt,burst,sides} from './divine-magic.js'
const amber=0xffb532
// The live cast owns the target positions. Rendering consumes aiming points
// already chosen by the fixed-step simulation and never rolls a new target.
export function pulse(i,c){
 const t=c.age
 const times=i===0?c.arcs.map(v=>v[0]):i===1?c.rocks.map(v=>v[0]):i===2?[.69,2.78]:i===3?[.55,1.57,2.59,3.61]:i===4?c.tides:[1.1,1.68,2.26,3.49]
 return times.reduce((a,t0)=>a+exp(-abs(t-t0)*17)*(t0>2.82?.86:.48),0)
}
function thunder(p,l,b,t,m,k,h,c){
 const storms=c.arcs
 const r=3.3+sin(t*3)*.22
 for(let j=0;j<3;j++){
   const a=t*1.24+j*tau/3
   arc(l,h,1.34,.3,1.88,a,.093,m.hot,.83*k,.68*cos(2*t),17,1.75)
   const xx=h+cos(a)*2.06,s=sin(a)*2
   p.star.put(xx,2+.5*cos(a*2),s,.18,.49,.18,0x75ddff,t*3,a,j+.5*t)
   bolt(l,xx,2+.5*cos(a*2),s,h,2.65,0,.12,m.color,j+floor(t*9),k,0,7)
 }
 wheel(p,l,0,7.27,15.2,r*1.3,t*.53,m.hot,k,false,false)
 for(let j=0;j<30;j++){
    const a=j*2.4+t*.54
    const dx=3.2+2.57*rand(j+.5)
    b.add(8,cos(a)*dx,7.9+sin(a*3.41)*.43,16+3.5*sin(a),4.44,2.6,a,0x132344,k*.71)
 }
 for(let j=0;j<storms.length;j++){
    const [time,x,s]=storms[j],age=t-time
    if(age<-.38||age>1.1)continue
    if(age<0){
      const q=(age+.38)/.38
      l.wave(x,s,2.87-1.5*q,m.hot,q*k)
      l.light(x,s,3,3,m.color,q*.73*k)
      l.star(x,7.7,s,2.32,.75,m.hot,q*k)
      continue
    }
    const z=env(age+.038,.04,.17,.42)*k
    const dx=1.7*sin(j*272)
    const deep=time>3?1.36:1
    const seed=31*j+floor(age*13)*8.4
    if(z>0){
      l.light(x,s,4,4.5,m.color,z)
      l.line(x,.24,s,x+dx,11,s+1.2,1.04*deep,m.color,z*.45)
      bolt(l,x+dx,13,s+2.25,x,.14,s,.52*deep,0x207cff,seed,z,2,18)
      bolt(l,x-dx*.62,9,s-1,x,.14,s,.31*deep,0x73efff,seed+29,z*.81,1)
      l.star(x,1.27,s,4.75,1.01,m.hot,z)
      for(let q=0;q<5;q++){
        const a=q*tau/5+j
        bolt(l,x,.21,s,x+cos(a)*4.5,.37,s+sin(a)*4.5,.18,0x35baff,seed+q,z,0,7)
      }
    }
    if(j%3<2&&t>=storms[j+1][0]){
       const next=storms[j+1]
       bolt(l,x,.95,s,next[1],1.21,next[2],.27,0x379fff,floor(age*16)+j*61,env(age,.15,.71,.27),1)
    }
    burst(p,l,b,x,s,age,m.color,3.32*deep,false,21)
 }
}
function meteor(p,l,b,t,m,k,h,c){
 const rocks=c.rocks
 for(let j=0;j<rocks.length;j++){
    const [at,x,s,r]=rocks[j],a=t-at
    const duration=r>1?.96:.68
    if(a<-duration-.28||a>3.03)continue
    const sign=j%2?1:-1
    if(a<0){
       const f=sat(1+a/duration)
       l.wave(x,s,(1.5+1.8*(1-f))*r,m.hot,f*.86)
       l.light(x,s,3*r,3*r,m.color,f*.75)
       if(f===0)continue
       const sample=v=>[x+sign*(1-v)*(j===5?6:9.5),.48+13*(1-v*v),s-9*(1-v)]
       const [xx,y,u]=sample(f)
       p.cinder.put(xx,y,u,r,r,r,m.color,t*2,t*7,j)
       l.star(xx,y,u,2.6*r,.38*r,m.color,.82)
       for(let z=0;z<18;z++){
          const v=f-z*.015,[tx,ty,ts]=sample(v),q=1-z/18
          const dx=r*.62*sin(j*7+z*1.6+t*10)
          b.add(8,tx+dx,ty,ts,r*(2.8-q),r*(3.97-q),v*7,0x321e19,q*.89)
          l.fire(tx+dx,ty,ts,r*(1.45+z*.027),r*(1.41+z*.046),v+z,0xff3500,q*.87)
          if(z%2)l.trail(tx-dx,ty,ts,xx,y,u,.14*r,0xff6712,q)
       }
    }else{
       const fade=1-ease(1.36,3,a)
       const d=1-exp(-a*12)
       b.add(0,x,.09,s,r*6.55*d,r*5.2*d,1,0x100804,.83*fade)
       l.light(x,s,4.87*r*d,4.87*r*d,0xd21a04,.78*fade)
       for(let n=0;n<9;n++){
         const ang=n*tau/9+j
         let px=x,ps=s
         for(let z=1;z<=8;z++){
           const theta=ang+(rand(z+13*n)-.5)*.35
           const r0=z*r*.61*d
           const tx=x+r0*cos(theta),ts=s+r0*sin(theta)
           l.line(px,.096,ps,tx,.097,ts,.31*(1.12-z/9),z%2?0xff2405:0xff7e12,fade*.85)
           if(z===5&&n%2)l.fire(tx,.52,ts,1.18,1.75,t+n,m.color,fade*.88)
           px=tx;ps=ts
         }
       }
       burst(p,l,b,x,s,a,m.color,3.71*r,true,46)
    }
 }
 for(let j=0;j<17;j++){
   const a=t*1.4+j*tau/17
   const x=h+cos(a)*2.05,y=1.1+.84*sin(a*3),s=sin(a)*1.74
   p.rock.put(x,y,s,.12,.26,.12,j%3?0x682211:0xff5c09,a+t,t,a)
   l.fire(x,y,s,.43,.67,t*1.21+j,m.color,.62*k)
 }
}
function chronos(p,l,b,t,m,k,h){
 const held=ease(.44,.74,t)*(1-ease(2.67,2.91,t))
 const turn=(1-held)*t*.2-.42*ease(1.65,2.83,t)
 const z=10.87,r=k*6.18
 wheel(p,l,0,.21,z,r,turn,amber,k,false,true)
 arc(l,0,.22,z,r*.74,-turn,.087,m.hot,k,.0)
 arc(l,0,.22,z,r*.52,turn,.032,m.color,k*.83,.0)
 l.light(0,z,r*1.33,r*1.62,0x00ebbc,.61*k)
 for(let j=0;j<12;j++){
    const a=j*tau/12
    const x=cos(a)*r,s=z+sin(a)*r
    const y=(.44+1.8*held)*k
    p.star.put(x,y,s,.26*k,.68*k,.26*k,j%3?0x00d3b3:0xffcf72,0,t,-.06)
    l.trail(x,.1,s,x,y,s,.21,m.color,k)
    l.star(x,y,s,.5,.7,m.hot,k*.76)
 }
 const swing=ease(0,.75,t)*tau*.97-ease(2.08,2.89,t)*tau*1.24+ease(3.14,4.25,t)*tau*.49
 for(let i=0;i<2;i++){
   const a=swing*(i?.161:1)+Math.PI*.54+i*1.79,rad=r*(i?.62:1)
   const x=cos(a)*rad,s=z+sin(a)*rad
   p.tile.put(x*.43,.47,z+(s-z)*.43,rad*1.13,.092,i?.23:.13,0xeeab2c,0,a)
   l.line(0,.57,z,x,.57,s,.16,0xffda68,k)
   l.star(x,.62,s,1.29,.43,0xffd361,k)
 }
 for(let j=0;j<11;j++){
    const a=j*2.4+.43, rr=4.3+1.8*sin(j*14)
    const x=cos(a)*rr,s=11.22+sin(a)*rr,y=3.2+.6*sin(j)
    const w=.204*held
    if(held>.04)for(const d of sides) {
       l.line(x-w,y+w*d,s,x+w,y+w*d,s,.047,amber,held)
       l.line(x-w,y+w*d,s,x+w,y-w*d,s,.062,0xffdd92,held)
    }
 }
 const air=ease(.32,.88,t)*(1-ease(2.67,3.14,t))
 if(air>.01){
   wheel(p,l,0,4.83,15.9,3.86*air,-turn*.7,m.color,k,true,true)
   for(let n=0;n<2;n++){
      const a=swing*(n?1:.57)+1.76+n
      const x=cos(a)*(n?3:2.1)*air,y=sin(a)*(n?3:2.1)*air
      p.tile.put(x*.45,4.83+y*.45,15.7,Math.hypot(x,y)*1.11,.13,.065,0xffc051,0,0,a)
      l.line(0,4.83,15.6,x,4.83+y,15.6,.16,m.hot,k)
   }
   arc(l,0,4.83,15.74,3.17*air,turn,.063,m.hot,k*.92,Math.PI/2,60)
   l.star(0,4.83,15.56,1.54,1.33,m.hot,.91)
 }
 for(let i=0;i<95;i++){
    const f=rand(10.3*i),a=3*i+.62*turn
    const u=held*(.58+f)
    const xx=cos(a)*(4.41+f*2),y=1.6+sin(a*5+turn)*1.44,s=10.1+sin(a)*(5.71+3*f)
    p.star.put(xx,y,s,.07*u,.36*u,.08*u,i%2?0x42dabc:0xffbf61,a*2,a,a)
    if(i%2===0)l.star(xx,y,s,.42,.32,i%4?m.color:m.hot,u*.68,a)
 }
 const blast=t-2.79
 if(blast>0){
   burst(p,l,b,0,11.2,blast,m.color,9.1,false,72)
   for(let j=0;j<3;j++){
      const f=sat((blast-j*.093)/.73)
      l.wave(0,10,13.21*(1-(1-f)**3),j===1?amber:m.color,1-f,18*(1-(1-f)**3))
   }
 }
}
function mirrors(p,l,b,t,m,k,h,c){
 const colors=[0x9a56ff,0x02dfff,0xf244ff,0xff9cd1,0x6b49ff]
 for(const d of sides){
   const x=h*.6+d*3.73,y=2.6+.23*sin(t*3.81+d),z=2.87+.57*sin(t*2+d)
   for(let j=0;j<3;j++){
     const r=k*(1.38+j*.23)
     arc(l,x,y,z+.1*j,r,.005,.136-j*.026,colors[j],.99*k,Math.PI/2,4,tau,1.42)
   }
   p.star.put(x,y,z,1.37*k,2.01*k,.22*k,0x36156c,0,.59*sin(t*2+d))
   for(let j=0;j<14;j++){
     const a=j*tau/14+t*.75
     const u=x+cos(a)*2*k,v=y+sin(a)*2.13*k,s=z+.72*sin(a*2)
     p.star.put(u,v,s,.148*k,.51*k,.096*k,colors[j%5],.36,a,a-1.57)
     l.star(u,v,s,.31,.39,colors[j%5],.71*k)
   }
   l.light(x,z,3.06,3.61,m.color,k*.61)
   l.star(x,y,z-.4,.38,2.47,m.hot,k*.74)
 }
 for(let j=0;j<10;j++){
    const at=.55+j*.34,a=t-at
    if(a<-.31||a>.96)continue
    const pair=c.rays[j]
    const fade=env(a+.29,.24,.38,.28)
    const heat=ease(-.31,.02,a)
    if(fade>0)for(const d of sides){
      const x=h*.6+d*3.73,z=2.87+.57*sin(t*2+d)
      const victim=pair&&pair[d===1?1:0]
      const ix=5.97*d,iz=7.23+.64*sin(j)
      const r=ease(0,.45,heat),u=ease(.43,1,heat)
      l.line(x,2.61,z,mix(x,ix,r),2.79,mix(z,iz,r),.26,colors[j%5],fade)
      if(u>0&&victim){
       const tx=victim.x,ts=victim.s
       for(let q=-1;q<=1;q++){
        l.line(ix+q*.13,2.79+q*.23,iz,mix(ix,tx,u),mix(2.79,1.32,u),mix(iz,ts,u),q?.14:.35,colors[(j+q+3)%5],.78*fade)
       }
       l.star(ix,2.79,iz,1.57,.8,m.hot,fade)
       if(a>0)burst(p,l,b,tx,ts,a,colors[j%5],2.3,false,10)
      }
    }
 }
 for(let j=0;j<32;j++){
   const a=j*2.4+t*.77
   const r=3.56+rand(j)*3.7,x=r*cos(a),s=13+r*sin(a),y=2.3+2.12*sin(j*7+t*1.47)
   p.star.put(x,y,s,.26*k,.74*k,.1*k,colors[j%5],a,2.44*t+j*.78,a)
   l.star(x,y,s,.5,.4,colors[j%5],.74*k,a)
 }
}
function sanctuary(p,l,b,t,m,k,h,c){
 const x=h
 let hit=0
 for(const at of c.tides){
   const a=t-at
   hit+=bump(a-.06,.137)
   if(a>-.44&&a<.52){
       const d=sin(at*11)>0?1:-1,r=ease(-.44,0,a),q=(1-ease(.05,.42,a))
       const u=x+d*2.31,v=2.32,s=3.64
       l.trail(d*6.52,6.3,15.3,mix(d*6.52,u,r),mix(6.3,v,r),mix(15.3,s,r),.58,0xff2c12,q)
       if(a>=0){
        l.star(u,v,s,3.31,3.2,m.hot,q)
        arc(l,u,v,s,3.32*ease(0,.42,a),t,.16,0xffb124,q,1.24,32)
       }
   }
   if(a>0&&a<.84){
      const rad=1-(1-a/.84)**3
      l.wave(x,2,14*rad,0xffbc3a,(1-a/.84)*1.16,24*rad)
      l.wave(x,2,12*rad,0xc5ffda,(1-a/.84)*.85,21*rad)
      for(let i=0;i<21;i++){
         const xx=x+6.35*(i/10-1)*rad, s=1.12+19*rad-2.3*abs(i/10-1)
         l.trail(xx,.15,s-2.11,xx,1.2+sin(i*4)*.64,s,.21,amber,1-a/.84)
      }
   }
 }
 const r=(4.31+.14*sin(t*4)+hit*.22)*k
 p.dome.visible=k>.01
 p.dome.position.set(x,.11,-.91)
 p.dome.scale.set(r,r*.95,r)
 p.s.fade.value=k*.74;p.s.time.value=t;p.s.hit.value=hit
 wheel(p,l,x,.16,.91,r,t*.26,amber,k,false,false)
 arc(l,x,3.61,.4,1.06,t,.085,amber,k,.08)
 l.light(x,.8,5,5,0x16ecae,k*.52)
 for(let side=0;side<2;side++){
   const d=sides[side]
   for(let j=0;j<49;j++){
    const layer=j<26?0:j<40?1:2
    const f=layer===0?j/25:layer===1?(j-26)/13:(j-40)/8
    const u=1-f,beat=sin(t*3.9+f*1.76)*.37+.49*hit
    const baseX=.49+(1-layer*.29)*u*1.26,dY=.19+u*(1.12-.34*layer)
    const tipX=(1.83+4.18*u**.61+.93*sin(f*3.14))*(1-.23*layer)+beat*.61
    const tipY=1.36+5.83*u**1.53*(1-.22*layer)+beat+.12*cos(j*4)
    const dx=(tipX-baseX)*k,dy=(tipY-(2+dY))*k
    const len=Math.hypot(dx,dy)
    const z=.4+.71*u-layer*.31+.57*beat
    const yaw=-d*Math.atan2(dx,dy)
    p.feathers[side].put(x+d*baseX,2+dY,z,(.72-.103*layer)*k,len,1,layer===1?0xffce83:0xfff5d3,0,0,yaw)
    if(!layer&&j%2===0){
       l.trail(x+d*(baseX+dx),2+dY+dy,z-.19,x+d*baseX,2+dY,z-.2,.176,0xffb827,k*.64)
       l.star(x+d*(baseX+dx),2+dY+dy,z-.29,.38,.76,m.hot,k*.74,yaw)
    }
   }
 }
 for(let i=0;i<62;i++){
   const F=(i*.62+t*.47)%1,a=i*2.47+t*.53
   const s=F*24,xx=6.3*cos(a)+h
   const y=.8+sin(i+t*2)**2*2.4
   p.feathers[i%2].put(xx,y,s,.22*k,.84*k,.6,0xffe07d,t+jitter(i),a,a*.47)
   l.star(xx,y,s,.24,.32,m.hot,k*.75,a)
 }
}
const jitter=i=>rand(i*1.14)*tau
function sword(p,l,x,y,s,ang,size,c,heat){
 const dx=-sin(ang),dy=cos(ang)
 const shaft=(d,w,h,b,clr)=>p.tile.put(x+dx*d*size,y+dy*d*size,s,w*size,h*size,b*size,clr,0,0,ang)
 p.blade.put(x,y,s,size,size,size,c,0,0,ang)
 shaft(.994,.48,.073,.084,0xf5ac32)
 shaft(1.16,.083,.36,.08,0xb88035)
 if(size>3.2){
    for(let n=0;n<8;n++)shaft(1.05+.032*n,.099,.009,.094,0x522033)
    for(let z=0;z<3;z++){
       const c=z===0?0xffe98e:z===1?0x340d22:0xff2b42
       const f=z===0?1:z===1?.8:.56
       p.star.put(x,y+.988*size,s-size*(.054+.026*z),.126*size*f,.164*size*f,.04*size,c)
    }
    p.star.put(x,y+1.324*size,s,.112*size,.108*size,.1*size,0xffaa32)
    p.star.put(x,y+1.324*size,s-.067*size,.071*size,.076*size,.066*size,0x9a1c3f)
    for(const d of sides){
       for(let j=0;j<4;j++){
          const u=.23+j*.042,v=.98-.048*j+.012*j*j
          p.star.put(x+d*u*size,y+v*size,s-.014*size,.052*size,(.157-.028*j)*size,.06*size,j%2?0xe4982b:0xfac574,0,0,1.12*d)
       }
    }
    l.star(x,y+.968*size,s-.13*size,.92,.76,0xffaa22,heat)
    const radius=1.1*size/6.4
    arc(l,x,y+1.031*size,s+.47,radius,0,.068,amber,heat*.98,Math.PI/2,44)
    for(const d of sides)l.line(x+.01,y+.965*size,s-.15*size,x+d*.312*size,y+.93*size,s-.12*size,size*.014,0xffe282,.81*heat)
 }
 if(size<=3.2)shaft(1.335,.124,.11,.1,0xffce70)
 for(const sign of sides){
   p.star.put(x+dx*1.015*size+sign*dy*.223*size,y+dy*1.015*size-sign*dx*.223*size,s,.061*size,.11*size,.065*size,0xf6bd55,0,0,ang-sign*.61)
   l.line(x,y,s,x+dx*.914*size+sign*dy*.08*size,y+dy*.914*size-sign*dx*.08*size,s,.021*size,0xff3151,.91*heat)
 }
 l.line(x,y,s-size*.05,x+dx*size,y+dy*size,s-size*.05,size*.046,0xff1212,heat*.84)
 l.star(x+dx*size,y+dy*size,s-size*.11,size*.33,size*.07,amber,heat,ang)
}
function swords(p,l,b,t,m,k,h,c){
 const cx=0,z=13.67
 const a0=ease(0,1.32,t)*.6+ease(1.32,3.24,t)*1.05
 const open=k*(1-ease(3.14,3.66,t))
 const rr=2.9*open
 if(open>.01){
   wheel(p,l,cx,4.67,z+1,rr,a0,amber,open,true,true)
   for(let j=0;j<24;j++){
     const a=j*tau/24+a0
     const x=cx+cos(a)*rr*1.57,y=4.67+sin(a)*rr*1.16
     const len=(1.24+(j%3===0?.44:.02))*open
     sword(p,l,x,y,z,-a+Math.PI*.5,len,0x931f34,1)
   }
   l.star(0,4.67,z,3.14,3.11,m.color,open*.69)
 }
 for(let i=0;i<15;i++){
   const delta=t-(1.1+i*.108)
   if(!c.blades[i])continue
   const {x,s}=c.blades[i]
   if(delta<-.48||delta>1.11)continue
   const u=ease(-.46,0,delta),grow=1-ease(.33,1.1,delta)
   const dx=cos(i*5.37)*3.8
   const y=12.1*(1-u)-.12,xx=x+dx*(1-u)
   sword(p,l,xx,y,s,.084*sin(i*37),2.52*grow,0x912437,grow)
   l.trail(x+dx,11.1,s,xx,y,s,.34,m.color,(1-ease(.08,.33,delta))*.92)
   if(delta>0)burst(p,l,b,x,s,delta,m.color,2,false,10)
   else l.wave(x,s,1.24,0xffb534,u*.83)
 }
 const a=t-3.49
 if(a>-.93&&a<1.1&&c.giant){
    const {x,s}=c.giant
    const drop=ease(-.42,0,a),y=2.7+5.92*(1-drop)-2.72*drop
    const size=6.42*ease(-.93,-.41,a)
    const grow=1-ease(.39,.89,a)
    sword(p,l,x,y,s,0,size*grow,0x91243b,grow)
    l.star(x,y,s,4.1,2.3,m.hot,grow)
    l.light(x,s,6.8,6.8,m.color,drop)
    if(a>=0){
      burst(p,l,b,x,s,a,0xff3038,7.72,true,58)
      for(const sign of sides){
        l.trail(x,.22,s,x+sign*13*ease(0,.38,a),1.4,s,.5,m.color,grow)
        l.trail(x,.27,s,x+2.13,.38,s+sign*13*ease(0,.38,a),.55,amber,grow)
      }
    }
 }
}
const powers=[thunder,meteor,chronos,mirrors,sanctuary,swords]
export function invoke(i,p,l,b,c,m,h){
 const t=c.age
 p.dome.visible=false
 const duration=[4.45,6.51,4.31,4.35,8.03,4.58][i]
 const k=ease(-.11,.48,t)*(1-ease(duration-.64,duration,t))
 if(k>.001)powers[i](p,l,b,t,m,k,h,c)
}
