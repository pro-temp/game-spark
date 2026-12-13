import { arc, bolt, sides } from './divine-magic.js'
import { centers, gateDepth } from './gates.js'
import { rainbowX } from './relics.js'
import { cores } from './cores.js'

const tau=Math.PI*2,gold=0xffcf67,rose=0xff5a7e,ice=0x8bfcff
const hues=[0xff285a,0xff8125,0xffeb22,0x33ffc2,0x44b9ff,0x8759ff,0xff76fe]
const {sin,cos,min,max,abs}=Math
function flower(l,b,x,s,r,t,c,fade){
  l.wave(x,s,r,c,fade)
  for(let i=0;i<6;i++){
    const u=t*1.24+tau*i/6
    const xx=x+cos(u)*r*.68,z=s+sin(u)*r*.68
    b.add(11,xx,.44,z,.31,.82,u,c,fade)
    l.trail(xx,.57,z,x,.17,s,.18,c,.9*fade)
  }
  l.star(x,.69,s,.62,.82,c,fade,t)
}
function missile(l,x,s,fromX,u,c,side){
  const v=max(0,u-.21)
  const dx=f=>fromX+(x-fromX)*f+side*sin(f*3.14)*1.51
  const dy=f=>1.19+2.45*sin(f*3.14)
  const z=f=>1+(s-1)*f
  l.trail(dx(v),dy(v),z(v),dx(u),dy(u),z(u),.33,c,.86)
  l.star(dx(u),dy(u),z(u),.61,.54,c,.88,u)
}
function blaze(l,x,t,c,fade){
  l.light(x,12,2.04,14,c,.57*fade)
  for(let j=0;j<13;j++){
    const x0=x+sin(t*3+j*5.17)*1.51
    l.fire(x0,.52,j*1.84+.4,.97,1.91,t+j,c,.74*fade)
    l.trail(x0,.12,j*1.84,x0+.21*sin(t+j),1.55,j*1.84,.08,gold,fade)
  }
}
export function rituals(g,b,l){
  const t=g.time
  for(const a of g.cores.rituals){
    const {key,x,s,age,total}=a,c=cores[key].color,k=age/total
    const fade=min(1,(total-age)*4)
    if(key==='titan'){
      const dt=age-(age>1.07?1.49:.49)
      const p=max(0,-dt*2.19)
      const r=dt<0?3.9:4.23*(1-Math.exp(-dt*8))
      if(dt<0){
        l.trail(x,10.4,s,x,11*p,s,1.32,c,.8)
        l.star(x,11*p,s,3.3,2.56,c,1,age*7)
        b.add(7,x,11*p,s,2.89,2.89,-t*7,c,1)
      }
      for(let i=0;i<8;i++){
        const v=i*tau/8+t*.86,h=dt>0?max(0,3-dt*6):.54
        const xx=x+cos(v)*r,ss=s+sin(v)*r
        l.line(xx,.1,ss,xx,h,ss,.18,gold,fade)
        l.star(xx,h,ss,.62,.79,c,.91*fade,v)
      }
      l.wave(x,s,r,c,.87*fade)
      l.light(x,s,4.77,4.77,0xff4d11,.52*fade)
    }else if(key==='rainbow'){
      const cx=rainbowX(age,a.side)
      for(let j=-3;j<=3;j++){
        const X=cx+j*.38
        l.line(X,.17,.2,X,1.57,24,.51,hues[j+3],fade)
        l.light(X,12,.88,14,hues[j+3],.28*fade)
        l.star(X,.2+(2*t+j*4+13)%3,23*((3*k+j+14)%1),.57,.85,hues[j+3],fade)
        l.trail(X,9,20,X,1.56,24,.43,hues[j+3],fade)
      }
      b.add(10,cx,2,23,5.1,5.1,t,0xffdfad,fade)
    }else if(key==='hive')missile(l,x,s,a.origin,k,c,a.side)
    else if(key==='flower')flower(l,b,x,s,1.44,t,c,fade)
    else if(key==='twins'){
      for(const d of sides){
        const r=min(1,age*5)*3.16
        l.line(x-r,2.7,s-d*r,x+r,.19,s+d*r,age<.2?.17:1.18*fade,c,fade)
        l.star(x,1.46,s,1.34,.34,c,fade,t*4)
      }
    }else if(key==='furnace')blaze(l,x,t,c,fade)
  }
}
function line(l,a){
  const {x,s,tx,ts,kind,color:c}=a
  const k=a.age/a.life,fade=min(1,2-2*k)
  if(kind==='seek'){
    missile(l,tx,ts,x,k,c,x<tx?-1:1)
  }else if(kind==='arc')bolt(l,x,1.13,s,tx,1.27,ts,.15,c,Math.round(k*6),fade,1,8)
  else if(kind==='sky'){
    l.trail(tx,11,ts,tx,.17,ts,1.48,c,.87*fade)
    l.star(tx,.31,ts,3.65,1.12,c,fade)
  }else if(kind==='blade'){
    const u=min(1,k*4)
    l.line(x,.97,s,x+(tx-x)*u,1.22,s+(ts-s)*u,.53*fade,c,fade)
    l.line(x,1.08,s,x+(tx-x)*u,1.28,s+(ts-s)*u,.11,0xffe2ac,fade)
  }else{
    l.line(x,1.7,s,tx,1.4,ts,.18,c,fade*.82)
    l.star(tx,1.38,ts,.73,.49,c,.71*fade)
  }
}

function object(f,l,b,a,low){
  const {x,s,r,age,life,kind,color:c}=a
  const fade=min(1,(life-age)*5),t=f.now
  switch(kind){
    case 'flower':case 'lotus':
      flower(l,b,x,s,r,t,c,fade)
      break
    case 'light':
      l.wave(x,s,r,c,fade)
      l.light(x,s,r*1.4,r*1.4,c,.5*fade)
      break
    case 'net':
      for(let j=0;j<4;j++)bolt(l,-6,.29+j*.54,s,6,.29+j*.54,s,.11,c,Math.floor(t*12)+j,fade,0,11)
      for(let j=-6;j<=6;j++)l.line(j,.16,s,j+.27,2.02,s,.061,0x8cfffc,.72*fade)
      break
    case 'track':case 'current':case 'firetrail':
      if(kind==='firetrail')blaze(l,x,t,c,.72*fade)
      for(const d of sides)l.trail(x+r*d,.19,.84,x+r*d,.28,24,.22,c,fade)
      l.light(x,s,r,13,c,.36*fade)
      break
    case 'charge':
      l.wave(x,s,r,c,fade*.75)
      b.add(10,x,1.6,s,1.89,1.89,-t*4,c,fade)
      l.star(x,1.63,s,.52,.65,0xffac51,fade,t*4)
      break
    case 'fire':
      l.light(x,s,r,r,c,.53*fade)
      for(let j=0;j<(low?3:7);j++)l.fire(x+cos(j*2.4)*r*.77,.49,s+sin(j*2.4)*r*.66,.81,1.52,t+j,c,.57*fade)
      break
    case 'wall':case 'rime':{
      const wall=kind==='wall'
      for(let j=-4;j<=4;j++){
        const xx=x+(wall?j*.46:.47*sin(j)),ss=s+(wall?.3*cos(j):j*.73)
        const height=wall?(1.7+sin(j*5)*.56)*min(1,age*8):.57
        b.add(11,xx,height*.57,ss,wall?.93:.54,height*1.54,j*.09,ice,.93*fade)
        l.star(xx,.36,ss,.6,height,0x36caff,.66*fade)
      }
      break
    }
    case 'runner':
      l.trail(x,.6,s-(age>.5?-3:3),x,1.19,s,.41,c,.74)
      l.star(x,1.19,s,1.23,1.22,c,.92)
      break
    case 'saws':
      for(const d of sides){
        b.add(12,x+d*r,1,s,2.26,2.26,d*age*18,c,1)
        l.star(x+d*r,1,s,2.68,.64,c,fade)
      }
      if(f.path===1)bolt(l,x-r,1.12,s,x+r,1.12,s,.19,ice,Math.floor(14*t),fade,1,12)
      break
    case 'well':
      b.add(10,x,.27,s,7.78,7.78,-age*4,c,.74*fade)
      b.add(5,x,1.21,s,3.04,2.31,age*7,c,.78*fade)
      l.wave(x,s,4-.5*sin(t*7),c,.74*fade)
      for(let j=0;j<21;j++){
        const u=j*2.41+t*4,R=4*((t+j*.37)%1)
        l.trail(x+cos(u)*R,.23,s+sin(u)*R,x+cos(u-.63)*R*.66,1.34,s+sin(u-.63)*R*.66,.112,c,.77*fade)
      }
      break
    case 'wake':
      for(let j=-8;j<=8;j++){
        const xx=j*.76,y=.65+sin(t*4+j)*.34
        l.trail(xx,.12,s-1.97,xx,y,s,.45,c,.86)
        if(j>-8)l.line(xx-.76,.65+sin(t*4+j-1)*.34,s,xx,y,s,.31,c,.78)
      }
      break
  }
}
function mark(b,l,m,t,c){
  if(!m||m.hp<=0)return
  const h=m.boss?3.44:1.72
  b.add(10,m.x,h,m.s-m.r*.48,2.37,2.37,t*2,c,.91)
  l.wave(m.x,m.s,m.r+.56,c,.61)
  l.star(m.x,h,m.s-m.r*.64,.62,.71,c,.54)
}
export function flowLight(g,b,l,low){
  const f=g.flow,s=f.state,t=f.now,x=f.x
  if(!f.id)return
  for(const a of f.objects)object(f,l,b,a,low)
  for(const a of f.lines)line(l,a)
  if(f.id==='ward'&&s.shield||f.shield>0){
    const c=s.shield?ice:rose
    l.wave(x,.5,1.64,c,.82)
    arc(l,x,1.43,.21,1.63,t,.081,c,.74,1.2,25)
  }
  if(f.id==='hunt')mark(b,l,s.mark,t,rose)
  if(f.id==='fuse')mark(b,l,s.fuse,t,0xff6c16)
  if(f.id==='seeker'&&f.until('priority'))mark(b,l,s.elite,t,0xa3ff76)
  if(f.id==='charge'&&s.heat>0){
    const k=s.heat/(f.seal?1.35:1.6)
    arc(l,x,1.99,1.56,.62,t,.073,gold,.85,1.2,21,k*tau)
    l.star(x+.29,2.1,1.97,k*.86,k*.83,gold,.53)
  }
  if(f.id==='prism'||f.id==='surge'){
    const n=f.id==='prism'?s.charges:s.orbs
    for(let j=0;j<n;j++){
      const u=t*2+j*tau/n
      l.star(x+cos(u)*1.41,1.61+.43*sin(u),.36+sin(u),.26,.41,f.id==='prism'?hues[j]:gold,.84,u)
    }
  }
  if(f.id==='blood'&&f.bank)for(let j=0;j<f.bank;j++){
    const u=t+j*tau/f.bank
    l.trail(x+cos(u)*1.48,.48,.41+sin(u),x+cos(u+.54)*1.48,.83,.41+sin(u+.54),.16,rose,.91)
  }
  if(f.id==='rage'&&f.damage>1)for(const d of sides)l.fire(x+d*.71,.61,.1,.72,1.64,t+d,0xff3231,.51)
  if(f.id==='dash'&&f.until('dash'))for(let j=0;j<6;j++)l.trail(x+.33*j-.78,.99,-1,x+.56*sin(t*3+j),1.43,.54,.13,0x54ffe3,.86)
  if(f.id==='rhythm'&&s.lit>=0){
    const X=centers[s.lit],z=g.gates.s||gateDepth
    const beat=f.now>=s.onset
    l.wave(X,z,1.98,gold,beat?1:.59)
    for(const d of sides)l.line(X+d*1.9,.1,z,X+d*1.9,beat?3:1.8,z,.19,gold,.94)
    l.star(X,2.47,z,beat?1.97:.57,beat?1.74:.74,gold,.83)
  }
  if(f.id==='cut'&&s.start&&f.until('slash'))b.add(10,s.start.x,.24,s.start.s,1.87,1.87,t,rose,.77)
}
