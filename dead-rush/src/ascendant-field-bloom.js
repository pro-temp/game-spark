import { petal, plate, crystal } from './ascendant-field-mesh.js'
import { bolt } from './divine-magic.js'
import { tau,sin,cos,min,max,abs,sat,ease,rand,frac } from './divine-math.js'

const sides=[-1,1]
const gold=0xe6a83d,ivory=0xffefad,pink=0xff7cad,cream=0xffdfdc
const ruby=0xc50035,scarlet=0xfb123d,rose=0xff86a6,berry=0x881143
const bronze=0x954721,iron=0x332336,orange=0xff6617,lemon=0xffdc47

function bloom(v,x,y,s,r,unfold,angle,k,n,red=false){
  const {p,l}=v
  const spread=r*(.33+.71*unfold),h=r*(1.59-.96*unfold)
  for(let j=0;j<n;j++){
    const a=angle+j*tau/n,c=cos(a),d=sin(a),tip=h*(.92+.14*sin(4*a))
    const X=x+spread*c,S=s+spread*d
    p.span(petal,x+.12*r*c,y,s+.12*r*d,X,y+tip,S,
      r*(red?.52:.72),r*.26,red?(j%2?ruby:scarlet):(j%2?pink:gold),red?rose:ivory,k,a+1.57,j)
    if(!v.low||j%2===0)l.star(X,y+tip,S,r*.26,r*.26,red?rose:ivory,k*.76)
  }
  p.put(crystal,x,y+.43*r,s,.43*r,r,.43*r,red?gold:pink,ivory,k,0,angle)
  l.star(x,y+.83*r,s-.27*r,.82*r,.58*r,red?scarlet:ivory,.92*k)
}
function seed(v,x,s,age,r,k,n){
  const {p,l}=v
  const open=ease(-.57,-.011,age)
  const lift=age>0?min(1,age*5):0
  p.ring(x,.19,s,r,.116,bronze,ivory,k,.01,age*.66)
  bloom(v,x,.19+lift*r,s,r,open,age*.74,k,n)
  l.wave(x,s,r*1.47,pink,k*.76)
  l.light(x,s,r*1.6,r*1.6,gold,k*.39)
}
export function traps(v,c,f){
  const {p,l,x,t,charge:q,full,gain,low}=v
  for(const d of sides){
    const xx=v.side(d,1.16),y=1.46+.16*sin(t*2.76+d)
    p.span(plate,x+d*.57,.84,.58,xx,y,.98,.147,.181,bronze,gold,.98)
    bloom(v,xx,y,.93,.72,.19+.76*q,d*t*.64,.99,low?5:7)
    p.ring(xx,y,.94,.6,.089,bronze,ivory,.91,-.24,t)
    if(full)bloom(v,v.side(d,1.71),.86,.38,.51,.28+.33*q,-t*.77,.93,5)
  }
  p.ring(x,.14,.49,1.64,.07,bronze,gold,.89,0,-t*.62)
  for(const m of f.state.mines)if(!m.expired)seed(v,m.x,m.s,-.53+m.age*.062,.81,.91,5)
  if(!c)return
  const n=low?5:8
  for(let j=0;j<c.marks.length;j++){
    const m=c.marks[j],a=c.age-m.at,X=m.x,S=m.s
    const arrival=ease(.021*j,.38+.021*j,c.age)
    const fade=gain*arrival*(1-ease(.05,.42,a))
    if(fade>.01){
      seed(v,X,S,a,arrival*(c.full?1.77:1.48),fade,n)
      if(!low&&j>0){
        const prev=c.marks[j-1]
        l.line(prev.x,.24,prev.s,X,.24,S,.101,ivory,.7*fade)
      }
    }
    if(a<0||a>.71)continue
    const u=sat(a/.71),k=gain*(1-ease(.3,1,u)),r=(c.full?3.7:2.9)*(1-(1-u)**3)
    l.wave(X,S,r,ivory,k)
    l.wave(X,S,r*.77,pink,k*.79)
    l.trail(X,.26,S,X,3.61*(1-u),S,.58,ivory,k)
    for(let i=0;i<n;i++){
      const angle=j+tau*i/n+u*.71
      const dx=cos(angle)*r,ds=sin(angle)*r
      const y=.4+u*(1-u)*(7.1+rand(j*8+i)*6.4)
      p.put(petal,X+dx,y,S+ds,.74,1.49,.35,i%2?gold:pink,ivory,k,u*6+i,angle,angle+u*4)
      l.trail(X+dx*.41,.64*y,S+ds*.41,X+dx,y,S+ds,.174,i%2?ivory:pink,k)
    }
  }
}

function relay(v,x,y,s,scale,k,dir=1){
  const {p,l,t}=v
  p.put(plate,x,y,s,.52*scale,1.56*scale,.57*scale,iron,orange,k,0,t*.33)
  for(let j=-1;j<=1;j++){
    const h=y+j*.34*scale
    p.ring(x,h,s,.42*scale,.17*scale,bronze,j===0?lemon:orange,k,0,dir*t*3)
    l.wave(x,s,.63*scale,orange,j===0?k*.51:0)
    l.line(x-.21*scale,h,s-.28*scale,x+.21*scale,h,s-.28*scale,.113*scale,lemon,k*.84)
  }
  p.put(crystal,x,y+.96*scale,s,.42*scale,.69*scale,.42*scale,orange,lemon,k,0,t)
  l.star(x,y+1.27*scale,s,.54*scale,.68*scale,lemon,k*.89)
}
export function fireline(v,c,f){
  const {p,l,x,t,charge:q,full,low,gain}=v
  const beat=Math.floor(t*14)
  for(const d of sides){
    const xx=v.side(d,1.33)
    relay(v,xx,1.32,.81,.93,1,d)
    p.span(plate,xx,1.17,.85,x+.6*d,.73,.62,.26,.28,bronze,lemon,.94)
    p.put(plate,xx+d*.42,1.42,.85,.26,1.94,.41,iron,lemon,.93,0,0,-d*.18)
    if(full)relay(v,v.side(d,1.96),.77,.54,.51,.93,d)
    l.trail(xx,.18,.77,xx,1.3+q*1.3,.77,.19,orange,.69)
  }
  bolt(l,v.side(-1,1.33),2.49,.85,v.side(1,1.33),2.49,.85,.093,lemon,beat,.42+.57*q,0,low?7:12)
  for(const mine of f.state.mines)if(!mine.expired){
    relay(v,mine.x,.75,mine.s,.65,.89)
    l.wave(mine.x,mine.s,1.42+.21*sin(6*t),orange,.79)
  }
  if(!c)return
  const a=c.age,back=a>1.15
  const range=back?(c.full?6*sat((a-1.15)/.7):0):6*(1-sat((a-.23)/.92))
  const fade=ease(0,.17,a)*(1-ease(c.full?1.85:1.26,c.full?2.05:1.68,a)),k=fade*gain
  if(k<=0)return
  v.floor(4,0,12.5,6.35,11.5,a,range,.94*fade)
  const count=low?4:7
  for(const d of sides){
    const X=d*range,dx=d*(back?-1:1)
    relay(v,X,1.04,1.24,.95,k,d)
    relay(v,X,1.29,23.7,1.42,k,d)
    l.line(X,.16,1,X,.16,24,.24,lemon,k)
    l.line(X,1.26,1,X,1.26,24,.27,orange,k*.83)
    for(let j=0;j<count;j++){
      const dz=22.4/count,S=1.27+j*dz
      const heave=.14*sin(a*21-j)
      if(j>0&&j%2===0){
        p.put(plate,X+dx*.26,1.13,S,.57,2.37,.64,iron,orange,k,0,t*.64,-dx*.19)
        p.put(crystal,X+dx*.53,2.41,S,.46,1.27,.44,orange,lemon,k,.27,t,-dx*.36)
        l.star(X+dx*.62,2.76,S,.76,.96,lemon,k)
      }
      bolt(l,X,1.31+heave,S,X,1.31-heave,S+dz,.12,lemon,j+beat,k,0,low?4:8)
      for(const side of sides){
        const xx=X+dx*.17
        const h=side*(j%2?-1:1)*.51
        p.span(plate,xx,1.37+h,S,xx,1.37-h,S+dz,.114,.11,bronze,orange,k)
        l.line(xx,1.37+h,S,xx,1.37-h,S+dz,.078,orange,k)
      }
      const u=frac(a*3.41+j*.146)
      p.put(crystal,X,1.21,S+u*dz,.34,.69,.31,orange,ivory,k,.83,t*3,0,j)
      l.trail(X+dx*1.3,1.21,S+u*dz-.56,X,1.24,S+u*dz,.23,lemon,k)
      if(!low){
        l.fire(X+dx*.21,.46,S+.36,.91,1.52,t+j,orange,.59*k)
        for(let i=0;i<3;i++){
          const f=frac(t*2.71+i*.6),z=S+rand(i+j)*dz
          l.trail(X+dx*f,.1+f,z,X+dx*f*2.1,.42+f*2,z+.12,.097,ivory,k*(1-f))
        }
      }
    }
  }
  const spark=1-ease(0,.26,abs(a-1.15))
  if(spark>0)for(let j=0;j<8;j++){
    const z=j*3+1.73
    l.star(0,1.28,z,4.28,2.89,lemon,k*spark)
    l.wave(0,z,(1-spark)*3.5,orange,spark*k)
  }
}

// Each blade has a gently curling trajectory. The last control point tracks
// the live player across the lane so collecting the rose feels continuous.
function returning(v,m,i,dt,k){
  const {p,l,x,low}=v
  const t=sat(dt/1.05),u=sin(t*3.14159),tail=sat(t-.11)
  const a=i*2.4+t*2.27
  const arch=1.18+1.21*rand(i)
  const X=m.x+(x-m.x)*t,Y=.32+u*arch,S=m.s*(1-t)
  const xx=m.x+(x-m.x)*tail
  const yy=.32+sin(tail*3.14159)*arch,ss=m.s*(1-tail)
  p.put(petal,X,Y,S,.74,1.91,.32,i%2?scarlet:ruby,cream,k,.91+.46*sin(a),t*6+i,a)
  l.trail(xx,yy,ss,X,Y,S,.41,scarlet,k)
  l.star(X,Y,S,.64,.55,rose,k)
  if(!low)l.trail(xx+.31*sin(a),yy+.26,ss,X,Y,S,.087,ivory,k)
}
export function lotus(v,c,f){
  const {p,l,x,t,charge:q,full,low,gain}=v
  const n=full?9:6
  for(let i=0;i<n;i++){
    const a=t*.63+i*tau/n,dx=cos(a),ds=sin(a)
    const r=1.22+.46*q
    const y=.31+.67*(1+ds)+q*.26
    p.span(petal,x+.47*dx,.29,.38+ds*.54,x+dx*r,y,.37+r*ds,.64,.29,ruby,rose,.97,a+1.32,i)
    if(q>i/n)l.star(x+dx*r,y,.37+r*ds,.34,.46,rose,.86)
  }
  for(const d of sides)for(let j=0;j<(full?4:3);j++){
    const u=j*.37,xx=v.side(d,.91+u),y=2.86-u+.13*sin(t*2+j)
    p.span(petal,x+d*.36,1.09,.56,xx,y,1.1+u*.51,.46,.31,scarlet,cream,.94,-d*.68)
    if(!low)l.trail(xx,y,1.11,xx+d*.22,y+.31,1.17,.18,rose,.73)
  }
  for(const bloom0 of f.objects)if(bloom0.kind==='flower'&&!bloom0.expired){
    bloom(v,bloom0.x,.13,bloom0.s,.78,1,t,.95,6,true)
  }
  if(!c)return
  const age=c.age
  const emerge=ease(0,.27,age),spread=ease(.14,.83,age),fade=1-ease(.87,1.47,age)
  const radius=(c.full?5.12:4.13)*emerge
  if(fade>0){
    // The returning blades are born on an ellipse. Centre their flower at
    // its far-side origin, even when the nearest target is at the player's feet.
    const S=18.8
    v.floor(5,0,S,radius*1.51,radius*1.51,age,0,.76*fade)
    bloom(v,0,.23,S,radius,spread,t*.48,fade*gain,c.full?12:9,true)
    bloom(v,0,.56,S,radius*.63,spread*.67,-t*.37,fade*gain,7,true)
    l.wave(0,S,radius*1.25,rose,fade*gain)
  }
  for(let j=0;j<c.marks.length;j++){
    const m=c.marks[j],dt=age-m.at
    if(dt<0||dt>1.05)continue
    returning(v,m,j,dt,gain*ease(0,.09,dt))
  }
  const dt=age-2.14
  if(dt<-.19)return
  const flash=gain*(1-ease(.31,.7,dt)),open=ease(-.19,.17,dt)
  const r=(c.full?3.18:2.61)*open
  v.floor(5,x,.46,1.41*r,1.41*r,age,0,flash)
  const blades=c.full?14:10
  for(let j=0;j<blades;j++){
    const a=tau*j/blades-t*.37,dx=cos(a),ds=sin(a)
    const X=x+dx*r,S=.46+ds*r*.87,h=.23+r*(.28+.81*max(0,ds))
    p.span(petal,x+dx*.81,.16,.46+ds*.87,X,h,S,.48*r,.15*r,
      j%2?scarlet:ruby,cream,.88*flash,a+1.57)
    l.star(X,h,S,.31,.48,ivory,.74*flash)
  }
  p.ring(x,.38,.37,.91*r,.113,berry,ivory,flash,.03,t*2)
  l.wave(x,.32,r*1.32,rose,flash)
  if(c.full&&dt>0){
    const S=24*sat(dt/.65),k=gain*(1-ease(.51,.71,dt))
    for(let j=-6;j<=6;j++){
      const X=j*.96,h=.93+.32*cos(t*11+j)
      p.put(petal,X,h,S,.85,2.24,.24,j%2?scarlet:ruby,cream,k,-1.17+.16*cos(j),0,.24*sin(j*2))
      l.trail(X,.21,S-3,X,h,S,.26,scarlet,.91*k)
    }
  }
  for(let j=0;j<(low?7:12);j++){
    const a=t+j*2.4,X=x+cos(a)*r,S=.4+sin(a)*r
    const h=(1.37+2.72*rand(j))*open
    l.trail(X,.17,S,X,h,S,.176,rose,flash*.87)
    l.star(X,h,S,.46,.81,ivory,flash)
  }
}
