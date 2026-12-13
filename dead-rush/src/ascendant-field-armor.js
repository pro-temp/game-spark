import { crystal, mirror, plate, cinder, basalt } from './ascendant-field-mesh.js'
import { cos,sin,sat,ease,rand,max,min,abs,tau } from './divine-math.js'

const sides=[-1,1]
const bronze=0xbd7523,brass=0xe4ae50,honey=0xffdd87,ivory=0xfff5cd
const royal=0x1347bf,aqua=0x50eaff,steel=0x20374b,white=0xe2fbff
const blue=0x5598d9,cold=0xa2eaff,ore=0x572314,amber=0xff8e11

function shield(v,x,y,s,w,h,k,yaw,rich){
  const {p,l}=v
  const co=cos(yaw),si=sin(yaw),d=.18*w
  p.put(mirror,x,y,s,w,h,d*2,royal,honey,k,0,yaw)
  const xx=x+d*si,ss=s-d*co
  p.put(crystal,xx,y+.04*h,ss,w*.29,h*.46,d*.71,aqua,white,k,.08,yaw,0,1.74)
  l.star(xx,y+.11*h,ss-.15,.34*w,.23*h,white,.71*k)
  if(!rich)return
  for(const dir of sides){
    const a=dir*w*.408
    const X=x+co*a+.34*d*si,S=s+si*a-.34*d*co
    p.span(plate,X,y-.16*h,S,X,y+.26*h,S,.061*w,.11*w,brass,ivory,k,yaw)
    p.span(crystal,X,y+.26*h,S,X+dir*.081*w,y+.54*h,S,.125*w,.087*w,honey,ivory,k,yaw)
    l.line(X,y+.23*h,S-.051,xx,y-.16*h,ss-.043,.044*w,honey,k*.79)
  }
}

// Faceted mirrors fold together over the road. Each panel has its own
// gimbal so the highlights lead the outward face of the moving barrier.
export function ward(v,c,f){
  const {p,l,t,x,charge:q,full,low,gain}=v
  const health=f.state.shield?1:.68
  const k=1+.19*q,h=1.84*k
  for(const d of sides){
    const xx=v.side(d,1.12+.062*sin(t*2))
    shield(v,xx,1.41+.087*sin(2.4*t+d),.69,1.07*k,h,health,-d*.33,true)
    if(full)shield(v,v.side(d,1.74),1.98+.117*cos(t*2+d),1.22,.58*k,1.48*k,
      .92,-d*.53,false)
    if(!low){
      for(let j=0;j<4;j++){
        const u=(j*.25+t*.55)%1
        l.star(xx+d*.49,1.26+u*1.3,.63,.15,.29,aqua,.67*sin(u*3.14))
      }
    }
  }
  p.ring(x,.21,.29,1.57+.21*q,.08,royal,brass,.82,0,t*.66)
  const orbs=full?9:5
  for(let j=0;j<orbs;j++){
    const a=(j-(orbs-1)*.5)*2.46/orbs
    const xx=x+1.47*sin(a),y=2.16+.79*cos(a)
    const lit=(j+.5)/orbs<q
    p.put(crystal,xx,y,1.14,.21,lit?.54:.33,.17,lit?honey:royal,lit?ivory:aqua,.94,.11,t,-a)
    if(lit)l.star(xx,y,1.03,.22,.55,honey,.76)
  }
  if(!c)return
  const age=c.age,travel=sat((age-.27)/1.03),s=1+23*travel
  const power=ease(0,.27,age)*(1-ease(1.3,1.53,age))*gain
  if(power>.01){
    const rise=ease(0,.25,age)
    const height=c.full?4.75:3.76
    for(let j=-3;j<=3;j++){
      const xx=j*1.78,z=s-.097*j*j
      const h=(height-.43*abs(j)+.25*cos(t*7+j))*rise
      shield(v,xx,h*.5+.07,z,2.01,h,power,-.095*j,!low||j===0)
      l.trail(xx,.27,max(.2,z-4),xx,.39,z,.39,aqua,power)
      l.light(xx,z,1.87,2.3,royal,.53*power)
      l.star(xx,h+.14,z,.98,.51,honey,.89*power)
      if(!low)for(let n=0;n<3;n++){
        const u=(age*3.6+n/3+rand(j))%1
        const X=xx+.68*sin(6*j+n)
        l.trail(X,.15+u*.52,z-u*4,X,.19+u*.87,z+.34-u*4,.094,honey,power*(1-u))
      }
    }
    l.line(-6.02,.31,s-.8,6.02,.31,s-.8,.29,honey,power*.85)
    if(!low)l.line(c.ox,1.16,.57,0,2.61,s,.111,aqua,power)
  }
  if(!c.full)return
  const d=age-1.72
  if(d<-.42)return
  const f0=sat(-d/.42),fade=gain*(1-ease(.11,.46,d))
  for(const xx of [-4.1,0,4.1]){
    const h=1.87+f0*f0*7.3
    shield(v,xx,h,c.s,3.44,3.78,fade,.23*sin(t*5+xx),true)
    l.trail(xx,h+2.71,c.s,xx,h,c.s,.83,aqua,fade)
    l.wave(xx,c.s,1.83+.44*f0,honey,fade)
    if(d<0)continue
    l.wave(xx,c.s,1.33+7*d,aqua,fade)
    for(let i=0;i<8;i++){
      const angle=tau*i/8,r=.37+6.4*d
      const X=xx+cos(angle)*r,S=c.s+sin(angle)*r
      l.trail(xx,.14,c.s,X,.24+3.54*d,S,.145,honey,fade)
    }
  }
}

// A pair of flywheels drives opposed pistons. Their teeth fill in as the
// pressure builds, and the plates of road behind the shock front heave up.
function resonator(v,dir){
  const {p,l,t,charge:q,full}=v
  const xx=v.side(dir,1.16),y=1.32+.12*sin(t*3.4),s=.51
  const r=full?.71:.593
  p.ring(xx,y,s,r,.22,bronze,honey,1,1.24,t*dir*2.5)
  p.put(cinder,xx,y,s,.83,.83,.83,ore,amber,1,t*.6,t*dir)
  l.star(xx,y,s-.41,.77,.6,amber,.51+q*.46)
  for(let j=-2;j<=2;j++){
    const u=j*.56+dir*.44
    const hot=(j+2.5)/5<=q,h=.37+(hot?.26:.08)*(1+sin(t*6+j))
    const X=xx+sin(u)*r,Y=y+cos(u)*r
    p.put(plate,X,Y,s+.16,.264,h,.33,hot?bronze:steel,honey,1,0,0,-u)
    if(hot)l.star(X,Y,s-.06,.18,.48,amber,.85,-u)
  }
  if(full){
    const X=v.side(dir,1.83)
    p.put(plate,X,1.07,.81,.58,1.61,.62,steel,brass,.94,.23,0,-dir*.14)
    for(let j=0;j<3;j++)l.line(X-.21,.63+j*.38,.44,X+.21,.63+j*.38,.44,.106,amber,.95)
  }
}
export function pulse(v,c){
  const {p,l,x,t,charge:q,full,low,gain}=v
  for(const d of sides)resonator(v,d)
  for(let j=0;j<(full?3:2);j++){
    const u=(t*.82+j*.39)%1
    l.wave(x,.39,1.02+u*1.39,amber,(1-u)*(.46+.52*q),.86+u*.63)
  }
  if(!c)return
  const age=c.age
  v.floor(1,0,12.18,6.27,11.92,age,0,.93,Number(c.full))
  for(let i=0;i<(c.full?3:1);i++){
    const elapsed=age-.08-.46*i,f=elapsed/1.03
    if(f<0||f>1.34)continue
    const s=1+23*min(1,f),fade=gain*ease(0,.1,f)*(1-ease(1,1.31,f))
    const count=low?11:17
    for(let j=0;j<count;j++){
      const n=j+19*i,u=rand(n)
      const X=12.2*((j+.5)/count-.5),S=s-.49*cos(j*2.3)-.041*X*X
      const h=.6+1.27*abs(sin(11*f+j*1.34))+u*.59
      p.put(basalt,X,h*.46,S,17/count,h,1.72,0x4d3930,amber,fade,.34+u*.74,.67*cos(n),.47*sin(f*13+j),n)
      p.put(cinder,X+.34*u,h+.3,S+.52,1.01*u+.2,.62+u*.49,.86,ore,honey,fade,j,f*9+n,n)
      l.star(X,h+.16,S-.42,.86,.65,amber,.8*fade)
      l.trail(X,.16,S-2.22,X,.55,S,.36,honey,fade)
      if(j){
        const xx=X-12.2/count
        l.line(xx,1,S-.53,X,1.07,S-.43,.34,amber,.92*fade)
      }
      if(!low){
        const drift=(u+elapsed*2.18)%1
        const z=S-5*drift,dy=7*drift*(1-drift)
        p.put(basalt,X+sin(j)*.32,dy+.32,z,.41,.68,.4,ore,amber,fade*(1-drift),8*f,n)
        l.trail(X,dy+.1,z-.71,X,dy+.37,z,.11,honey,fade*(1-drift))
        v.b.add(8,X,.16+.54*drift,z,1.56,1.09,f+n,0x613216,.51*fade*(1-drift))
      }
    }
    l.light(0,s,7.6,4.1,amber,.53*fade)
    for(const d of sides){
      l.trail(d*6.14,.11,s-6,d*6.14,.19,s,.63,amber,.85*fade)
      l.star(d*6.14,.23,s,1.39,2.13,honey,.93*fade)
    }
  }
}

function hammer(v,x,y,s,size,angle,k,rich){
  const {p,l}=v,co=cos(angle),si=sin(angle)
  const block=(kind,u,z,w,h,d,col,trim,offset=0)=>{
    p.put(kind,x+size*(u*co-z*si),y+size*(u*si+z*co),s-size*offset,
      w*size,h*size,d*size,col,trim,k,0,0,angle)
  }
  block(plate,0,1.83,.32,3.16,.31,steel,brass)
  block(crystal,0,3.57,.54,.76,.47,cold,white)
  block(plate,0,.12,2.84,1.39,1.13,steel,blue)
  block(mirror,0,.08,1.14,1.69,.35,blue,honey,.53)
  block(crystal,0,.18,.38,.86,.35,cold,white,.69)
  for(const d of sides){
    block(plate,d*1.32,.07,.62,1.88,1.45,blue,white)
    block(plate,d*.94,.06,.21,1.66,1.27,brass,cold)
    block(crystal,d*1.32,-.84,.61,1.2,.73,blue,white)
    if(rich)block(crystal,d*1.32,1,.41,.85,.52,cold,white)
  }
  if(rich){
    for(let i=0;i<4;i++)block(plate,0,1.4+i*.46,.55,.1,.54,brass,honey)
    for(const d of sides)for(const e of sides){
      const U=d*.51*size,V=e*.41*size
      const X=x+co*U-si*V,Y=y+si*U+co*V
      l.line(X,Y,s-.61*size,x+d*.86*co*size,y+d*.86*si*size,s-.61*size,.061*size,cold,.91*k)
      l.line(X,Y,s-.61*size,x,y,s-.88*size,.079*size,white,.87*k)
    }
  }
  l.star(x,y,s-.88*size,1.7*size,.98*size,cold,k*.81)
}
function impact(v,c,age,side){
  if(age<-.78||age>.72)return
  const {p,l,low,gain}=v,x=c.x,s=c.s
  const lead=v.boss&&abs(c.s-v.boss.s)<1.74?2.41:0
  const h=sat(-age/.75),smash=h*h
  const angle=side*(.13+.94*smash),X=x-side*4*smash
  const y=1.56+.49*lead+smash*7.68+.41*sin(12*max(0,age))
  const fade=ease(-.78,-.54,age)*(1-ease(.13,.55,age))*gain
  hammer(v,X,y,s-lead,c.full?1.51:1.32,angle,fade,true)
  if(age<0){
    l.trail(X-side*1.7,y+2.41,s-lead,X,y,s-lead,.98,cold,.74*fade)
    l.wave(x,s,1.92+h,white,fade)
    return
  }
  const k=(1-ease(.3,.72,age))*gain
  const n=low?13:29
  for(let j=0;j<n;j++){
    const a=(j/(n-1)-.5)*2.79
    const z=4.1*age*(1-age)*(.22+rand(j*5)*2.45)
    const r=age*(12+rand(j)*13)+.42,u=sin(a)*r,w=cos(a)*r
    const xx=x+u,ss=s+w-1.4*age
    p.span(crystal,x+u*.69,z+.23,s+w*.69,xx,z+.38,ss,
      .21+.43*rand(j),.42,blue,white,k,j+age*8)
    l.trail(x+u*.29,.12,s+w*.29,xx,z+.18,ss,.24,cold,.79*k)
    if(!low)l.star(xx,z+.21,ss,.37,.54,white,.64*k)
  }
  l.wave(x,s,1.08+age*11,white,k)
  l.light(x,s,4.6,3.51,cold,k*.74)
}
export function rampart(v,c,f){
  const {p,l,x,t,low,gain,charge:q,full}=v
  const held=f.until('primed')
  for(const d of sides){
    if(full||d<0)hammer(v,v.side(d,1.18),1.77+.14*cos(t*2.8),.83,.427+.065*q,-d*.49,.98,false)
    else p.put(plate,v.side(d,1.07),1.18,.52,.84,1.39,.58,steel,cold,1,0,-.31)
    for(let j=0;j<3;j++){
      const X=v.side(d,.86+j*.35),h=1.26-j*.34+.52*q
      p.put(crystal,X,h*.5,.17,.52,h,.46,held?cold:blue,white,.91,0,t,-d*.24)
    }
  }
  if(held)l.wave(x,.66,2.23,white,.92)
  if(!c)return
  const age=c.age,s=c.s,rise=ease(0,.36,age),shatter=sat((age-1.2)/.62)
  const fade=gain*(1-ease(1.23,1.83,age))
  v.floor(6,c.x,s,7,5,age,.23+.65*shatter,.83*ease(0,.27,age)*(1-ease(1.74,c.life,age)))
  if(fade>.01){
    const columns=low?9:13
    for(let j=0;j<columns;j++){
      const width=12.3/columns,X=(j-(columns-1)*.5)*width,delta=X-c.x
      const h=rise*(1.41+.73*rand(j)+.88*(j%3===0))
      const z=shatter*(1-shatter)*14*rand(j+53)
      const xx=X+shatter*delta*.67,ss=s+.26*cos(j*2.3)+shatter*3.86*rand(j)-(v.boss?1.63:0)
      p.put(plate,xx,z+h*.5,ss,width*.98,h,.94,steel,cold,fade,.09+shatter*8,.07*j,shatter*delta)
      p.put(plate,xx,z+h,ss,width*1.03,.26,1.23,blue,white,fade,shatter*3,.09,shatter*delta)
      p.put(crystal,xx,z+h+.29,ss,width*.93,1.3*rise,.81,cold,white,fade,0,4*j,shatter*6)
      l.line(xx,z+.1,ss-.56,xx,z+h,ss-.56,.127,cold,fade)
      if(!low)l.star(xx,z+h+.71,ss,.66,.79,white,fade)
    }
  }
  impact(v,c,age-1.2,1)
  if(c.full)impact(v,c,age-1.88,-1)
}
