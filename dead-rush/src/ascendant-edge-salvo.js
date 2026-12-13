import { sin, cos, tau, max, sat, mix, ease, env, bump, rand } from './divine-math.js'
import { centers } from './gates.js'
import { add, between, polar, sides, pale, brass, dark, steel } from './ascendant-edge-geometry.js'

const copper=0xad4727,ember=0xff4a16,coal=0x341619
const plasma=0x41f6ff,ion=0x2866ff,mint=0x3bffad,jade=0x087869

function chassis(e,x,k,t){
  for(const d of sides){
    const a=[x+d*(.78+.24*k),1.55,.21],top=add(a,.28*d,1.22+k*.19,.75)
    e.bar([x+d*.38,2.06,.37],add(top,0,-.41,0),.135,.145,steel,.24*d)
    e.bar(a,top,.21,.24,coal,.18*d,.72)
    e.gem(add(top,-d*.3,-.46,0),add(top,d*.28,.35,.19),.22,copper,brass)
    const cells=e.full?5:3
    for(let j=0;j<cells;j++){
      const p=add(a,d*(j*.053+.06),j*.2+.13,j*.095-.15)
      e.bar(p,add(p,d*(.34+.39*k),.37,.2),.07,.16,copper,0,.87)
      const v=sat(t*cells-j)
      const start=add(p,-d*.185,.035,-.193),end=add(p,d*(.31+.39*k),.38,-.047)
      e.bar(start,end,.049,.042,0x391a14,0,.72)
      e.ray(start,end,.062,ember,.34+.55*v)
      e.line(start,between(start,end,.11+.89*v),.114,ember,.42+.69*v)
    }
    const power=add(top,0,-.22,-.27)
    e.band(power,.185,.046,brass,1.08,0,tau,10)
    e.gem(add(power,0,-.143,0),add(power,0,.143,0),.114,ember,pale)
    e.flash(add(power,0,0,-.11),.33,.62,ember,.57+t*.48)
  }
}
function barrel(e,c,k,heat){
  const z=4.58-1.04*bump(c.age-.81,.095)
  const start=[c.ox+.21,2.68,1.23],end=[c.x,2.35,z]
  const width=(c.full?1.2:.86)*k
  e.drum(start,end,width*.61,dark,12,1.21)
  const n=c.full?8:5
  for(let j=0;j<n;j++){
    const angle=tau*j/n
    const a=polar(start,width*.61,angle,1.57)
    const b=polar(end,width*.96,angle,1.57)
    const q=between(a,b,.53)
    e.bar(a,b,.14*width,.161*width,copper,angle,.53)
    e.bar(q,b,.16*width,.14*width,coal,angle,1.33)
    e.line(a,b,.105*width,ember,.32+heat*.74)
    if(c.age<.75){
      const h=sat(c.age/.75)
      const from=polar(end,3.3-2.44*h,angle+1.1*h,1.05)
      e.streak(from,end,.27,ember,.8*h)
    }
  }
  for(let j=1;j<=4;j++){
    const p=between(start,end,j*.23)
    const q=between(start,end,j*.23+.044)
    const r=width*(.71+.097*j)
    e.drum(p,q,r,j%2?steel:coal)
    e.band(p,r*1.027,.062*width,j===4?ember:brass,1.57,0,tau,16,.69)
  }
  // Recessed rear iris faces the player even on an oblique shot.
  const back=add(start,0,0,-.17)
  e.drum(back,start,.72*width,0x6f3d2c,14)
  e.band(back,.64*width,.079*width,brass,1.57)
  e.band(add(back,0,0,-.014),.51*width,.086*width,ember,1.57)
  for(let j=0;j<8;j++){
    const u=j*tau/8+heat*.72
    const p=polar(back,.68*width,u,1.57),q=polar(back,.43*width,u,1.57)
    e.bar(p,q,.095*width,.062*width,steel,u,.73)
    e.flash(add(q,0,0,-.095),.154,.137,ember,heat)
  }
  e.flash(add(back,0,0,-.08),.68*width,.59*width,ember,.39+.59*heat)
  e.flash(end,1.82*width,1.3*width,ember,heat)
  return end
}
function fusion(e,c,origin,v){
  const width=c.full?4.2:2.05
  const finish=[c.x,1.53,24]
  const angle=(e.quiet?1:6)*c.age
  const k=e.intensity*v
  e.l.light(c.x,13,width*1.9,16,ember,k*.76)
  for(const d of sides){
    const a=add(origin,.32*d,0,0),b=add(finish,d*width,0,0)
    e.veil.quad(origin,finish,b,add(origin,d*width,.14,1.21),0xffa23b,1,.65*k,0xff1f0a,0)
    e.line(a,b,.21,ember,.75*v)
    e.line([c.x+d*width,.19,4.1],[c.x+d*width,.16,24],.128,0xff821e,v*.76)
    let prev=a
    for(let i=1;i<=24;i++){
      const t=i/24,u=t*10.87-angle
      const p=add(between(origin,finish,t),d*width*.47*cos(u),d*.78*sin(u),0)
      e.line(prev,p,.31,ember,.75*v)
      prev=p
    }
  }
  e.line(origin,finish,1.19,ember,.76*v)
  e.line(origin,finish,.36,pale,.94*v)
  e.flash(origin,3.94,1.17,0xff660b,v)
  for(let i=0;i<6;i++){
    const u=(i/6+c.age*(e.quiet?.74:2.27))%1
    const p=between(origin,finish,u)
    const r=(.55+u*.45)*width
    e.band(p,r,.12*v,i%2?ember:pale,1.56,angle+i,3.76,24,.98)
    if(!e.low)e.l.fire(p[0],p[1],p[2],1.36,1.57,c.age+i,ember,k*.46)
  }
}
export function charge(e,c){
  const t=c?c.age:0,k=c?env(t,.26,1.56,.39):0
  const heat=c?ease(0,.74,t)*(1-ease(1.56,1.86,t)):e.power
  chassis(e,c?mix(e.x,c.ox,k):e.x,k,heat)
  if(!c)return
  const end=barrel(e,c,k,heat)
  const v=env(t-.74,.045,.81,.1)
  if(v>0)fusion(e,c,end,v)
  const dt=t-1.63
  if(dt<0)return
  const r=c.full?6:4,p=[c.x,.27,c.s],fade=1-ease(.24,.49,dt)
  e.shock(c.x,c.s,r,dt,ember)
  e.shock(c.x,c.s,r*.82,dt,pale)
  e.flash(p,r,3,0xff9136,fade)
  e.sparks(p,ember,dt,2)
  for(let j=0;j<(e.low?7:14);j++){
    const q=polar(p,r*ease(0,.48,dt)*(.31+.58*rand(j)),j*2.41)
    const h=(2+rand(j+8)*4)*sin(dt*5.8)
    e.l.fire(q[0],.6+h*.54,q[2],1.39,h*.69+.29,dt+j,ember,.63*fade*e.intensity)
    e.gem(add(q,0,h-.58,0),add(q,.21,h+.15,.13),.33*fade,coal,copper,.42,j+dt*9)
  }
}

function accelerator(e,p,r,power,spin){
  for(let j=0;j<4;j++){
    const u=spin+j*1.57
    e.band(p,r,.25*r,0x153465,1.57,u,1.13,4,0)
    e.band(p,r*.77,.091*r,plasma,1.57,u,1.13,4,.9)
    const a=polar(p,r*.7,u,1.57),b=polar(p,r*1.15,u,1.57)
    e.bar(a,b,r*.086,r*.17,steel,u,1.4)
    e.flash(a,r*.23,r*.26,plasma,power*.66)
  }
}
export function rail(e,c){
  for(const i of [-1,0,1]){
    const x=e.x+i*1.07,y=i?2.33:3.06
    const p=[x,y,1.13]
    accelerator(e,p,.41+.13*e.power,e.power,e.t*1.26)
    e.gem(add(p,0,-.12,-.57),add(p,0,.08,1.06),.16,ion,pale,.64)
    if(e.full)e.line(add(p,0,0,.3),add(p,0,0,2.44),.077,plasma,.69)
  }
  if(!c)return
  const t=c.age,k=env(t,.17,1.43,.38)
  const active=env(t-.21,.07,1.15,.34)
  for(const x of centers){
    const y=e.risk?.68:1.17
    const r=c.full?1.24:.96
    for(const d of sides){
      const X=x+d*r*.71
      e.line([X,.17,1],[X,.17,24],.16,ion,k*.72)
      for(let j=0;j<7;j++){
        const s=2+j*3.05
        e.bar([X,.18,s],[X,.18,s+2.64],.075*k,.096*k,0x0c4081)
        e.streak([X,.29,s],[X,.29,s+1.8],.09,plasma,k)
      }
    }
    for(const z of [4.6,13.16,21.3]){
      const p=[x,y,z]
      const onset=(z-1)/23*.24
      const pulse=bump(t-.27-onset,.12)+bump(t-1.32+onset,.12)
      accelerator(e,p,r*k*(.98+.23*pulse),active,t*(e.quiet?.63:2.6)+z)
      e.flash(p,1.72,.98,plasma,pulse*.77)
    }
    if(!active)continue
    for(const d of c.full?sides:[0]){
      const X=x+d*.39
      e.line([X,y,1],[X,y,24],.48,ion,.47*active)
      for(const reverse of [false,true]){
        const dt=t-(reverse?1.08:.27)
        if(dt<0||dt>.565)continue
        const u=sat(dt/.235)
        const p=[X,y,1+23*(reverse?1-u:u)]
        const start=[X,y,reverse?24:1]
        const f=1-ease(.22,.56,dt),col=reverse?0x7c88ff:plasma
        // The whole lane is hit on the first frame. A magnetic front follows
        // the discharge to show its direction, including the return pass.
        e.line(start,[X,y,reverse?1:24],.28,col,.81*(1-ease(.04,.25,dt)))
        e.streak(start,p,.53,col,f)
        e.line(start,p,.21,plasma,f)
        e.ray(start,p,.24,col,.83*f)
        e.gem(add(p,0,0,reverse?1:-1),add(p,0,0,reverse?-.41:.41),.24*f,ion,0xffffff)
        e.flash(p,1.44,.79,col,f)
        if(d<=0&&u===1)e.sparks(p,col,dt-.235,.9,x)
      }
    }
  }
}

function dragon(e,base,d,k,open){
  const pt=(x,y,s)=>add(base,x*k*d,y*k,s*k)
  // The silhouette runs from a split jaw to swept antlers and cheek fins.
  e.gem(pt(.72,.05,-.47),pt(-.47,.24,.62),.54*k,jade,0x4cfcb4,.37,d*.27)
  e.gem(pt(.21,.32,.1),pt(-.82,.04,.68),.29*k,jade,0x56ffcb,.37,.34*d,.94)
  e.gem(pt(.15,-.19,.14),pt(-.7,-.21-open*.26,.73),.19*k,brass,pale,.36,.31*d)
  for(let i=0;i<3;i++){
    const u=pt(-.27-i*.145,-.008,.18+i*.091)
    e.gem(u,add(u,-d*.06,-.16*k,0),.05*k,pale,0xffffff,.11)
  }
  for(let i=0;i<5;i++){
    const a=i/5
    const p=pt(.41+.73*a,-.15-1.3*a,-.41-.55*a)
    const q=pt(.64+.62*a,-.64-1.3*a,-.62-.61*a)
    e.gem(p,q,(.39-.13*a)*k,i%2?jade:0x1f9180,mint,.29,d*.35)
    e.gem(add(p,0,0,-.16*k),add(q,d*.19*k,.12*k,-.15*k),.14*k,brass,pale)
  }
  for(let j=0;j<3;j++){
    const a=pt(.26+j*.07,-.22+j*.23,-.24)
    const tip=pt(1.18+j*.19,-.6+j*.57,-.66)
    e.gem(a,tip,k*.24,0x145454,j===1?mint:brass,.34,d*.37)
  }
  const brow=pt(.19,.47,-.24),horn=pt(.88,1.03,-.46)
  e.gem(brow,horn,.15*k,brass,pale,.23)
  e.gem(pt(.64,.79,-.4),pt(.64,1.31,-.33),.094*k,brass,pale,.24)
  e.gem(pt(-.52,.17,.16),pt(.55,.54,-.32),.115*k,brass,pale,.67)
  e.line(pt(-.32,.21,-.43),pt(.17,.32,-.51),.093*k,0xffdf4a,1.09)
  e.flash(pt(-.08,.27,-.48),.34*k,.18*k,mint,1.19,.29*d)
  const mouth=pt(-.61,-open*.16,.81)
  e.flash(mouth,.32+open*.56,.27+open*.42,mint,.48+open*.5)
  let prev=null
  for(let j=0;j<(e.full?6:3);j++){
    const a=pt(.59+.1*j,.23-j*.26,-.53)
    const tip=pt(.89+(1.43+.23*open)*cos(.49-j*.31),1.51-j*.61,-.98)
    if(prev)e.solid.tri(a,prev,tip,0x113c49,.16,1,0x1d9674)
    e.gem(a,tip,.135*k,j%2?brass:jade,j%2?pale:mint,.32)
    e.line(add(a,0,0,-.12*k),tip,.067,mint,.71*k)
    prev=between(a,tip,.69)
  }
  return mouth
}
export function volley(e,c){
  const n=c&&c.full?5:3,count=c&&c.full?21:13
  const k=c?env(c.age,.19,1.75,.69):0
  let open=0
  if(c)for(let j=0;j<n;j++)open=max(open,bump(c.age-.1-j*.32,.103))
  const heads=[]
  for(const d of sides){
    const x=e.x*(1-k)+(c?c.ox:0)*k
    const p=[x+d*(1.02+.86*k),2.34+k*.49+.11*sin(e.t*3+d),.82+k*1.25]
    heads.push(dragon(e,p,d,.52+.19*e.power+.55*k,open))
  }
  if(!c)return
  for(let j=0;j<n;j++){
    const u=(c.age-.1-j*.32)/.7
    if(u<0||u>1.17)continue
    const v=1-ease(1,1.17,u)
    for(let i=0;i<count;i++){
      const d=(i+j)%2
      const a=[c.ox+(d?1:-1)*1.3,heads[d][1],2],end=[mix(-6.2,6.2,i/(count-1)),1.34,24]
      const p=between(a,end,sat(u)),tail=between(a,end,sat(u-.18))
      const color=(i+j)%2?0x68ffab:0x20eddd
      e.streak(tail,p,.177,color,.85*v)
      e.ray(tail,p,.091,color,.7*v)
      e.gem(between(tail,p,.67),p,.125*v,jade,pale,.38)
      if(!e.low||i%3===0)e.flash(p,.3,.39,color,v*.75)
    }
  }
}
