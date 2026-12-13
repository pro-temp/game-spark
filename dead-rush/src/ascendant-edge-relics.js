import { sin, cos, tau, max, min, abs, floor, sat, ease, env, bump } from './divine-math.js'
import { bolt } from './divine-magic.js'
import { centers } from './gates.js'
import { add, between, polar, sides, brass, pale, dark, steel } from './ascendant-edge-geometry.js'

const colors=[0x69ffff,0x6687ff,0xba5bff,0xff53c2,0xff7341,0xffdf60,0x64ffa0,0x20dbea]
const cyan=0x2deeff,violet=0x9c65ff,gold=0xffc548,bronze=0x693d20

function spectrometer(e){
  const p=[e.x,2.95,1.27],r=.73+e.power*.24
  const angle=tau/4+.13*sin(e.t*2.3)
  for(let i=0;i<3;i++){
    const a=polar(p,r,angle+tau*i/3,1.18)
    const b=polar(p,r,angle+tau*(i+1)/3,1.18)
    e.bar(a,b,.065,.066,0x1b3259)
    e.line(a,b,.108,colors[i*2],.82)
    e.ray(a,b,.062,colors[i*2],.84)
    e.gem(between(p,a,.79),between(p,a,1.23),.144,colors[(i+1)*2],0xffffff)
  }
  e.gem(add(p,0,-.33,0),add(p,0,.47,0),.229,0x5450ee,0xfff2fc,.37,e.t*1.54)
  for(let i=0;i<7;i++){
    const a=(i-3)*.063
    const tail=add(p,-1.65,.39,0),tip=add(p,e.full?2:1.56,.29+a*2.57,0)
    if(i===0)e.line(tail,p,.067,0xcfefff,.63)
    e.line(p,tip,.055,colors[i],.75)
    if(e.full)e.flash(tip,.17,.12,colors[i],.78)
  }
}
function spire(e,m,i,t,k,c){
  const p=[m.x,.08,m.s],h=(2.7+.5*sin(i*2.7))*k
  const tip=add(p,0,h,0),base=add(p,0,h*.55,0)
  const a=t*.82+i*2.3
  e.gem(p,tip,.48*k,c,0xfbffff,.39,a,.82)
  for(let j=0;j<3;j++){
    const u=a+j*tau/3,v=polar(base,.61*k,u)
    const a1=add(v,0,-.53*k,0),a2=add(v,0,.81*k,0)
    e.veil.tri(a1,a2,tip,c,.86,.63*e.intensity,0xffffff)
    e.line(a1,a2,.084,c,.62*k)
    e.gem(add(a2,0,-.25*k,0),add(a2,0,.27*k,0),.091*k,c,0xffffff)
  }
  e.band(p,.94*k,.067*k,c,0,a,tau,12,.97)
  e.flash(tip,.82,.54,c,k)
  e.l.light(m.x,m.s,1.8,1.8,c,e.intensity*.77*k)
  return base
}
export function prism(e,c){
  spectrometer(e)
  if(!c)return
  const t=c.age,fade=1-ease(1.95,2.33,t)
  const nodes=[]
  for(const [i,m] of c.marks.entries()){
    if(t<m.at-.17)break
    const col=colors[i%8],dt=t-m.at
    const p=spire(e,m,i,t,ease(-.17,.065,dt)*fade,col)
    if(dt<0)continue
    nodes.push(p)
    e.shock(m.x,m.s,2.15,dt,col)
    if(t>1.95)e.sparks(p,col,t-1.95,.87,i)
    for(let j=0;j<i;j++){
      const adjacent=j===i-1
      if(!adjacent&&!c.full)continue
      const a=nodes[j]
      const v=fade*(adjacent?.84:.41)
      const other=colors[(i+j+1)%8]
      e.veil.quad(a,p,add(p,0,.29,0),add(a,0,.29,0),col,1,.94*v*e.intensity,other,0)
      e.line(a,p,adjacent?.165:.093,other,v)
      if(adjacent||!e.low){
        const u=(t*(e.quiet?.45:1.67)+i*.39+j*.12)%1
        e.streak(between(a,p,max(0,u-.19)),between(a,p,u),.22,col,v)
      }
    }
  }
}

function dynamo(e,p,d,k,hot){
  const col=d<0?cyan:violet
  const end=add(p,0,k*3,0)
  e.bar(p,end,.23*k,.25*k,dark,.65,.77)
  for(let i=0;i<5;i++){
    const q=between(p,end,.09+i*.155)
    e.band(q,(.63-.055*i)*k,.165*k,brass,.12,.16*i,tau,12,.31)
    e.line(add(q,-.33*k,.17*k,-.2*k),add(q,.33*k,.17*k,-.2*k),.16*k,col,.81)
  }
  e.gem(add(end,0,-.79*k,0),add(end,0,.46*k,0),.5*k,steel,col,.49,e.t*d*2)
  const symbol=add(end,0,.06*k,-.51*k)
  e.line(add(symbol,-.36*k,0,0),add(symbol,.36*k,0,0),.153*k,col,.86)
  if(d>0)e.line(add(symbol,0,-.36*k,0),add(symbol,0,.36*k,0),.154*k,col,.86)
  e.flash(end,.92*k,1.13*k,col,hot)
  return end
}
function sweep(e,c,z,k,extra){
  const h=(extra?1.1:2.15)*k*(.55+.45*ease(1,5,z))
  const width=5.93
  const seed=e.quiet?3:floor(c.age*14)
  const n=e.low?9:14
  for(let j=0;j<n;j++){
    const x=-width+2*width*j/n,dx=width/n
    const col=j<n/2?cyan:violet
    const a=[x,h*.52,z],b=[x+dx,h,z],p=[x+2*dx,h*.52,z],q=[x+dx,.11,z]
    const power=(.4+.4*sin(j*.72-c.age*(e.quiet?1:6)))*k
    e.veil.quad(a,b,p,q,col,1,e.intensity*power*.28,0x1b1a46,.035*k)
    e.line(a,b,.065,col,k*.57);e.line(b,p,.065,col,k*.57)
    if(!extra){
      e.line(a,q,.065,col,k*.57);e.line(q,p,.065,col,k*.57)
    }
    if(j%3===1)e.flash(q,.66,.31,col,k)
  }
  for(const d of sides){
    const col=d<0?cyan:violet,x=d*width
    const a=[x,h,z],b=[0,h,z]
    bolt(e.l,...a,...b,.19,col,seed+3*d,k*e.intensity,0,e.low?6:12)
    e.ray(a,b,.19,col,k*.48)
    e.line([x,.19,z],[0,.19,z],.21,col,.75*k)
    if(!extra){
      const head=dynamo(e,[x,.12,z],d,.83*k,k)
      if(c.full){
        const origin=[d*5.48,3.37,19.2]
        bolt(e.l,...head,...origin,.17,col,seed+d,k*e.intensity,0,9)
      }
      e.streak(add(head,0,-1.6,c.age>1.33?-3:3),head,.77,col,.87*k)
    }
  }
  e.l.light(0,z,8,.81,cyan,.44*k*e.intensity)
}
export function circuit(e,c){
  const k=c?env(c.age,.18,2.31,.38):0
  for(const d of sides){
    const col=d<0?cyan:violet
    const p=[5.48*d,.21,19.2],r=1.13+.38*e.power
    const head=dynamo(e,p,d,.67+.34*k,.47+.39*k)
    e.band(p,r,.083,col,.07,e.t*d,5.15,21,.97)
    const coil=dynamo(e,[e.x+1.12*d,1.18,1.05],d,.53,.37+e.power*.42)
    if(e.full||e.power>.61){
      const seed=e.quiet?0:floor(e.t*9)
      bolt(e.l,...coil,...add(coil,-d*.64,.42,.51),.082,col,seed+d,.66*e.intensity,0,6)
    }
    if(c&&e.full)e.flash(head,1.87,.37,col,k)
  }
  if(!c||!k)return
  const z=1+18.2*min(1,abs(c.age-1.33)/1.05)
  sweep(e,c,z,k,false)
  if(c.full)sweep(e,c,z+1.05,k,true)
  const turn=c.age-1.33
  if(turn>=0)e.shock(0,1,4.57,turn,cyan)
}

function gear(e,p,r,angle,n){
  const tilt=1.07
  e.band(p,r,.31*r,brass,tilt,angle,tau,20,.24)
  e.band(p,r*.71,.06*r,pale,tilt,angle,tau,16,.73)
  for(let j=0;j<n;j++){
    const u=angle+j*tau/n
    e.bar(polar(p,r*.9,u,tilt),polar(p,r*1.17,u,tilt),r*.117,r*.09,brass)
    if(j%3===0)e.bar(p,polar(p,r*.82,u,tilt),.067*r,.071*r,bronze)
  }
  e.gem(add(p,0,-.2*r,0),add(p,0,.2*r,0),r*.21,gold,pale)
}
const glyphs=[
  [[-.14,.09],[-.035,-.09],[-.14,-.09],[-.035,.09],[.033,-.09],[.033,.09],[.113,-.09],[.113,.09]],
  [[-.083,-.09],[-.083,.09],[0,-.09],[0,.09],[.083,-.09],[.083,.09]],
  [[-.131,.09],[-.065,-.09],[-.065,-.09],[0,.09],[.088,-.09],[.088,.09]],
  [[-.094,-.09],[-.094,.09],[-.03,.09],[.103,-.09],[-.03,-.09],[.103,.09]]
]
function hours(e,p,r,tilt){
  for(let j=0;j<4;j++){
    const q=polar(p,r*.578,(1-j)*tau/4,tilt)
    const place=([x,y])=>add(q,r*x,r*y*sin(tilt),r*y*cos(tilt))
    const glyph=glyphs[j]
    for(let i=0;i<glyph.length;i+=2){
      const a=place(glyph[i]),b=place(glyph[i+1])
      e.bar(a,b,r*.013,r*.014,pale,0,1,.88)
      e.ray(a,b,.08,gold,.78)
    }
  }
}
function face(e,p,r,time,rich){
  const tilt=1.07
  if(r<.04)return
  const count=rich?36:16
  let a=polar(p,r,0,tilt)
  for(let j=1;j<=count;j++){
    const b=polar(p,r,j*tau/count,tilt)
    e.veil.tri(p,a,b,0x140c15,1,rich?(e.boss?.24:.29):.46,0x29130c,0)
    a=b
  }
  if(rich)hours(e,p,r,tilt)
  e.band(p,r,.17*r,0x382517,tilt,0,tau,48,.15)
  e.band(p,r*.985,(rich?.031:.07)*r,gold,tilt,0,tau,48,.77)
  e.band(p,r*.83,.022*r,pale,tilt,0,tau,42,.93)
  const n=rich?60:12
  for(let i=0;i<n;i++){
    const u=tau*i/n,big=i%(n/12)===0
    const tip=polar(p,r*(big?.71:.85),u,tilt),edge=polar(p,r*.95,u,tilt)
    if(big){
      e.bar(edge,tip,r*.026,r*.021,brass,0,.71,.57)
      e.line(edge,tip,.026*r,pale,.68)
    }else e.line(edge,tip,r*.014,gold,.68)
  }
  for(const d of sides){
    const u=1.57+time*(d<0?-.34:1.95)+(rich||d<0?0:1.31)
    const tip=polar(p,(d<0?.69:.46)*r,u,tilt)
    const a=polar(p,-r*.16,u,tilt)
    e.gem(a,tip,r*.047,brass,pale,.28)
    e.line(a,tip,r*.044,pale,.82)
    e.ray(a,tip,r*.041,pale,.91)
  }
  e.gem(add(p,0,-r*.14,0),add(p,0,r*.14,0),r*.13,bronze,gold)
  e.flash(p,r*.31,r*.31,gold,.71)
}
function chime(e,x,dt){
  if(dt<-.28||dt>.64)return
  const k=env(dt+.28,.19,.29,.61),hit=dt>=0?1-ease(.13,.56,dt):0
  const w=.62+1.48*max(0,hit)
  for(const d of sides){
    const dx=d*w
    const a=[x+dx,.12,1],b=[x+dx,.12,24]
    e.line(a,b,.13,gold,.77*k)
    if(hit){
      e.veil.quad(a,b,add(b,-dx,0,0),add(a,-dx,0,0),gold,.86,.33*hit*e.intensity,pale,.04)
      const p=[x+dx*sat(dt*5),.21,13]
      e.streak(add(p,0,7,0),p,.54,gold,hit)
    }
  }
  if(hit){
    e.line([x,.71,1],[x,.71,24],.62,gold,.95*hit)
    e.streak([x,9,13],[x,.2,13],1.18,pale,hit*.84)
    e.flash([x,.82,13],2.66,1.34,gold,hit)
    e.sparks([x,.4,13],gold,dt,.95)
  }
}
export function rhythm(e,c){
  const stem=[e.x-1.04,2.84,1.13]
  const pendulum=polar(stem,1.24,-1.57+.32*sin(e.t*3),1.15)
  e.bar(stem,pendulum,.031,.047,brass)
  e.band(pendulum,.225,.064,brass,1.07,0,tau,16)
  e.gem(add(pendulum,0,-.26,0),add(pendulum,0,.26,0),.15,gold,pale)
  e.flash(add(pendulum,0,0,-.14),.29,.32,gold,.57)
  face(e,stem,.53+.16*e.power,e.t,false)
  if(e.full)gear(e,add(stem,.53,-.38,-.13),.29,-e.t,9)
  if(!c)return
  const t=c.age,v=env(t,.23,2.11,.42)
  if(v<=0)return
  const p=[0,3.05,13],r=3.37*v
  let spin=e.quiet?.11*t:.38*t
  if(!e.quiet)for(const m of c.marks)spin+=.51*ease(m.at-.096,m.at+.047,t)
  const final=c.full?bump(t-2.13,.19):0
  if(c.full)for(const d of sides){
    const q=add(p,d*(3.46+final*.77),-.91,.48)
    gear(e,q,1.06*v,-d*spin*2.3,e.low?9:12)
    e.flash(q,1.53,1.43,gold,final)
  }
  face(e,p,r+.41*final,spin*2.3,true)
  for(const m of c.marks)chime(e,m.x,t-m.at)
  if(c.full&&t>=2.1)for(const x of centers)chime(e,x,t-2.1)
}
