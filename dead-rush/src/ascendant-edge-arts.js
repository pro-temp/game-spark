import { Rig } from './rig.js'
import { bolt } from './divine-magic.js'
import { cos, sin, tau, sat, min, max, abs, mix, ease, env, rand } from './divine-math.js'
import { add, between, polar, sides, brass, pale, dark, steel } from './ascendant-edge-geometry.js'

const frost=0x7cfcff,storm=0x936aff,flame=0xff6019
const trio=[storm,frost,flame],scarlet=0xff2c42,rose=0xff3887,mint=0x19ffd4

function stormStrike(e,p,t,j,v){
  const y=5.45+.53*sin(j)
  const top=add(p,.44*cos(j),y,0)
  const r=1.55+.41*t
  const seed=19*j+(e.quiet?0:Math.floor(t*13))
  for(let k=0;k<3;k++){
    const u=k*tau/3+t*2
    e.band(top,r,.18,storm,.3,u,1.52,8)
    const q=polar(top,r,u,.3)
    e.gem(add(q,0,-.66,0),add(q,0,.41,0),.24,storm,0xffeaff,.72,u)
    if(!e.low)bolt(e.l,...q,...p,.096,storm,seed+k,.71*v*e.intensity,0,7)
  }
  bolt(e.l,...top,...p,.37,0x796aff,seed,v*e.intensity,1,e.low?7:12)
  e.flash(top,3.91,.41,storm,v)
  e.flash(p,1.9,1.1,frost,v)
}
function glacialBurst(e,p,t,j,v){
  const n=e.low?5:8
  const k=ease(0,.13,t)*(1-ease(.41,.71,t))
  for(let i=0;i<n;i++){
    const u=i*tau/n+j
    const a=polar(p,.74,u),h=k*(1.97+1.4*rand(i+j))
    const tip=add(p,cos(u)*2.16*k,h,sin(u)*2.16*k)
    e.gem(a,tip,.56*k,0x278cd9,0xecffff,.35,u)
    e.streak(a,tip,.18,frost,v)
    const chip=add(tip,cos(u)*t*2,.42+1.2*sin(t*4),sin(u)*t*2)
    e.gem(add(chip,0,-.4*k,0),chip,.13*k,frost,0xffffff,.26,u+5*t)
  }
  e.l.light(p[0],p[2],3.6,3.6,frost,v*.8*e.intensity)
}
function lavaBurst(e,p,t,j,v){
  const h=1+3.6*ease(0,.18,t)
  for(let i=0;i<(e.low?5:8);i++){
    const angle=i*2.4+j
    const k=sin(Math.PI*sat(t/.69))
    const q=polar(p,1.42+1.2*t,angle)
    const a=add(q,0,(.35+.68*rand(i+12))*h*k,0)
    e.l.fire(q[0],a[1]*.62,q[2],1.21,1.12+h*.61,t+i,flame,v*.69*e.intensity)
    e.gem(add(a,0,-.56*k,0),a,.21*k,0x4d1711,flame,.33,angle+t*8)
    e.streak(p,a,.15,pale,v)
  }
  e.l.fire(p[0],h*.61,p[2],2.4,h,t,0xff410d,v*.76*e.intensity)
  e.flash(add(p,0,.44,0),4,1,flame,v*.76)
}

export function elements(e,c){
  // Three suspended seals fold open in the order of the impacts.
  const root=[e.x,2.86,1.36],spin=e.t*.8
  for(let i=0;i<3;i++){
    const q=add(root,(i-1)*1.09,(i===1?.54:0)+.14*sin(spin*3+i),.31*cos(spin+i*2))
    const col=trio[i],heat=c?1-ease(.02,.37,abs(c.age-.24-i*.58)):e.power
    const r=.29+.13*heat
    e.gem(add(q,0,-r*1.34,0),add(q,0,r*1.46,0),r,col,0xffffff,.52,spin+i)
    e.band(q,r*1.38,.055,brass,1,spin+i,4.85,16)
    e.flash(q,r*1.57,r*1.89,col,.43+.42*heat)
    if(e.full)for(const d of sides){
      const pin=add(q,d*r*1.5,0,0)
      e.gem(add(pin,0,-.26,0),add(pin,0,.26,0),.09,col,pale,.72,spin)
    }
  }
  if(!c)return
  for(const [i,m] of c.marks.entries()){
    const dt=c.age-m.at
    if(dt<-.21||dt>.72)continue
    if(c.marks.some((p,j)=>j<i&&p.at===m.at&&abs(p.x-m.x)+abs(p.s-m.s)<.48))continue
    const phase=m.at<.5?0:m.at<1.1?1:2
    const p=[m.x,e.boss?1.24:.23,m.s-(e.boss?1.68:0)],col=trio[phase]
    if(dt<0){
      const u=sat(1+dt/.21)
      e.l.wave(m.x,m.s,3.9-u,col,u*.75*e.intensity)
      e.streak(add(p,0,5.5,0),p,.26,col,u*.71)
    }else{
      const v=1-ease(.14,.71,dt)
      if(!phase)stormStrike(e,p,dt,i,v)
      else if(phase===1)glacialBurst(e,p,dt,i,v)
      else lavaBurst(e,p,dt,i,v)
      if(e.boss)e.ray(add(p,0,4.1,0),p,1.28,col,.69*v)
      e.shock(m.x,m.s,3.5,dt,col)
      if(!e.low||i%2===0)e.sparks(p,col,dt,.93,i)
    }
  }
  const dt=c.age-1.88
  if(!c.full||dt<-.35)return
  const p=[c.x,1.03,c.s],v=1-ease(.14,.49,dt)
  for(let i=0;i<3;i++){
    const col=trio[i],r=.35+abs(dt)*13
    let a
    for(let j=0;j<=15;j++){
      const u=tau*i/3+dt*4+j*.143
      const q=add(p,r*cos(u),r*.48*(1+sin(u)),r*sin(u))
      if(j)e.streak(a,q,.67*j/15,col,v)
      a=q
    }
    e.shock(c.x,c.s,4.5+i*1.1,dt,col)
  }
  if(dt>0)e.flash(p,6,3.6,0xffb683,v)
}

function scope(e,p,r,turn,fine){
  const tilt=1.05
  if(fine){
    let a=polar(p,r,0,tilt)
    for(let j=1;j<=24;j++){
      const b=polar(p,r,tau*j/24,tilt)
      e.veil.tri(p,a,b,0x250819,1,.15,0x550315,0)
      a=b
    }
  }
  for(let i=0;i<4;i++){
    const u=tau*i/4
    e.band(p,r,.125*r,dark,tilt,turn+u+.12,1.32,9,0)
    e.band(p,r*1.02,.04*r,0xffc152,tilt,turn+u+.14,.87,7,.87)
    e.band(p,r*.73,.041*r,scarlet,tilt,u+.18,1.19,8,1)
    const from=polar(p,r*1.23,u,tilt),to=polar(p,r*.49,u,tilt)
    e.gem(from,to,r*.089,brass,pale,.28,0,.44)
    e.line(to,polar(p,r*.15,u,tilt),.043*r,scarlet,.8)
    e.ray(from,polar(p,r*.11,u,tilt),.034*r,0xff7750,.91)
    if(fine)for(let j=1;j<6;j++){
      const a=u+j*tau/24
      e.line(polar(p,r*.78,a,tilt),polar(p,r*.87,a,tilt),r*.022,pale,.73)
    }
  }
  e.flash(p,r*.23,r*.23,scarlet,.76)
}
export function hunt(e,c){
  const aim=[e.x-1.21,2.8,1.18],r=.55+e.power*.18
  scope(e,aim,r,e.t*.53,false)
  for(let i=0;i<4;i++){
    const u=(i+.5)*tau/4
    const lock=polar(aim,r*1.2,u,1.05)
    e.band(aim,r*1.17,.112,0x481426,1.05,u-.31,.62,5,.24)
    e.ray(polar(aim,r*1.09,u-.25,1.05),polar(aim,r*1.09,u+.25,1.05),.06,scarlet)
    e.flash(lock,.18,.18,scarlet,.76)
  }
  if(e.full)for(let j=0;j<3;j++){
    const x=e.x+.92+.21*j
    e.gem([x,2.15,.85],[x,2.91-.09*j,.85],.115,brass,scarlet,.65)
  }
  if(!c)return
  const origin=[c.ox+.28,2.13,1.77]
  const next=c.marks.find(m=>m.at>c.age)
  for(const [i,m] of c.marks.entries()){
    const dt=c.age-m.at
    if(dt>.69)continue
    const p=[m.x,e.boss?2.69:1.72,max(2.3,m.s-(e.boss?2.33:1.03))]
    if(m===next){
      const size=(2.12+sat(-dt*1.75)*.93)*min(1,.51+.06*m.s)
      scope(e,p,size,.34+dt*1.54,!e.low)
      e.line(origin,p,.052,scarlet,.42)
      for(const d of sides){
        const a=add(p,4.2*d,0,0)
        e.streak(a,add(p,.13*d,0,0),.13,scarlet,.78)
      }
    }else if(dt<0){
      if(next&&abs(next.x-m.x)+abs(next.s-m.s)>2)
        e.band(p,1.12,.1,scarlet,1.08,.74*i,5.23,16)
    }else{
      const k=1-ease(.04,.45,dt)
      const tip=add(p,(m.x-c.ox)*.26,.12,5)
      e.streak(origin,tip,1.02*k,scarlet,.85*k)
      e.line(origin,tip,.17*k,pale,k)
      e.ray(origin,tip,.39,scarlet,k)
      e.ray(origin,tip,.091,0xffe8a8,k)
      e.flash(p,5.8*k,1.08,scarlet,k)
      for(let j=0;j<6;j++){
        const u=tau*j/6+i*.4,r=(1+dt*4)
        e.gem(polar(p,r,u,1.08),polar(p,r+1.78*k,u,1.08),.21*k,brass,pale,.22)
      }
      e.shock(m.x,m.s,3,dt,scarlet)
      e.sparks(p,brass,dt,1.12,i)
    }
  }
}

// Use the soldier skeleton for the afterimages. The hologram shares the skin
// cache with the main character, but has its own masked, translucent surface.
function createEcho(scene){
  const rig=new Rig(scene,'soldier',{instances:4,fragmentShader:`
    uniform sampler2D skin;
    varying vec2 coord;
    varying vec2 light;
    varying vec3 status;
    void main(){
      vec3 albedo=texture2D(skin,coord).rgb;
      float stripe=smoothstep(.05,.15,abs(fract(gl_FragCoord.y*.29)-.5));
      float edge=clamp(1.34-light.x,0.,1.);
      vec3 col=mix(vec3(.016,.185,.29),vec3(.09,1.,.81),edge+.74*albedo.r);
      col+=vec3(.44,.97,1.)*max(0.,albedo.g-.26);
      gl_FragColor=vec4(col,status.x*(.37+.46*stripe));
    }`})
  const material=rig.mesh.material
  material.transparent=true
  material.forceSinglePass=true
  return rig
}
function jet(e,x,s,d,k,t){
  const a=[x+d*.43,1.94,s]
  for(let j=0;j<(e.full?3:2);j++){
    const p=add(a,d*(.29+.18*j),.33-.37*j,.11)
    const q=add(p,d*(.64-.11*j)*k,.43*k,-.74*k)
    e.gem(add(p,0,0,.55),q,.174*k,steel,mint,.54,d*.2)
    const tip=add(q,d*.53,.19,-k*(1.15+.34*sin(j+t)))
    const end=between(q,tip,.24)
    e.drum(q,end,.167*k,steel,6,.86)
    e.band(end,.15*k,.044*k,mint,1.06,t+j,5.32,9,.94)
    e.streak(tip,end,.24,mint,.84*k)
    e.ray(tip,end,.085,mint,.68*k)
  }
}
export function dash(e,c){
  for(const d of sides)jet(e,e.x,.43,d,.77+e.power*.37,e.t*4)
  if(!c)return
  if(!e.echo)e.echo=createEcho(e.scene)
  const v=env(c.age,.12,c.life-.33,.33),n=c.full?4:2
  const phantoms=[]
  for(let i=0;i<n;i++){
    const d=i%2?1:-1,far=i>=2
    const stride=c.age*(e.quiet?2:6.1)+i*3.53
    const x=e.x*(far?.29:.63)+d*(far?3.83:1.92)*ease(0,.15,c.age)+sin(stride)*.44
    const s=far?4.06+.51*cos(stride):2.01+.37*sin(stride*.73)
    const base=[x+.24,1.99,s+.61],tip=add(base,-d*.2,.03,1.04)
    if(v>.04){
      e.echo.put(x,s,2.72,2.91,stride,d*.16,-.12*d,.4,0,v*(e.risk?.52:.97))
      e.bar(base,tip,.11*v,.13*v,0x2a7c82,0,.68,.45)
      e.line(base,tip,.16,mint,v)
      for(let j=0;j<(e.low?2:5);j++){
        const tail=[x+d*.06,.49+.41*j,s]
        e.streak(add(tail,-d*1.05,0,-2.04),tail,.1,mint,v*.5)
      }
    }
    phantoms.push(tip)
  }
  for(const [i,m] of c.marks.entries()){
    const dt=c.age-m.at
    if(dt<-.14||dt>.24)continue
    const a=phantoms[i%n],p=[m.x,1.04,m.s]
    const head=between(a,p,sat(1+dt/.14))
    const k=1-ease(0,.126,dt)
    e.streak(a,head,.26,mint,k)
    e.ray(a,head,.102,mint,.87*k)
    e.flash(head,.5,.45,mint,k)
    if(dt<0||!c.full)continue
    const d=i%2?1:-1
    const rebound=add(p,d*1.61,1,1.35)
    e.streak(p,between(p,rebound,sat(dt*7)),.18,frost,1-dt/.24)
    e.shock(m.x,m.s,1.36,dt*3,mint)
  }
}

function saber(e,d,n){
  const h=[e.x+d*(.78+n*.26),1.84+n*.11,.33+n*.35]
  const p=add(h,.145*d,.34,0),q=add(h,(.98+.78*n)*d,1.67-.54*n,.6)
  e.bar(add(h,-.16*d,-.41,0),p,.064,.08,dark)
  e.bar(add(p,-.35*d,.15,0),add(p,.35*d,-.15,0),.076,.063,brass,0,.65)
  e.gem(p,q,.145,0x960c47,0xffdfec,.24,.17,.44)
  e.ray(add(p,-.085*d,.055,-.07),q,.052,0xffbdde,.83)
  e.line(add(p,-.09*d,0,-.05),q,.076,rose,.66+.4*e.power)
}
function slash(e,p,u,r,t,large){
  if(t<0||t>=1)return
  const k=1-ease(.26,1,t)
  const n=e.low?9:16,w=large?1.28:.81,dx=cos(u),ds=sin(u)
  const span=d=>min(r,(6.51-d*p[0]*Math.sign(dx))/max(.001,abs(dx)),
    (d*ds>0?24.5-p[2]:p[2]-.72)/max(.001,abs(ds)))
  const left=max(.05,span(-1)),right=max(.05,span(1))
  let a,b
  for(let i=0;i<=n;i++){
    const f=i/n*min(1,t*5.7),d=mix(-left,right,f)
    // Cap the bow so a long slash aimed at a near target still traces its
    // damage lane at the far end of the bridge, and stays above the deck.
    const belly=sin(f*Math.PI),off=1.15*d*d/(82+d*d)
    const rise=.79*Math.tanh(.18*d*ds)
    const q=add(p,dx*d-ds*off,.74*belly+rise,ds*d+dx*off)
    const tail=add(q,ds*w*belly,-.76*belly,-dx*w*belly)
    if(i){
      e.veil.quad(a,q,tail,b,0xff3d95,1,.91*k*e.intensity,0x290422,.23*k)
      e.line(a,q,large?.24:.145,rose,k*.89)
      if(large||e.boss)e.ray(a,q,.131,0xffbdde,k)
      if(!e.low)e.line(b,tail,.063,0x9d50ff,k*.59)
    }
    a=q;b=tail
  }
  e.flash(a,1.4*k,.19,pale,k*.86,u)
}
export function cut(e,c){
  for(const d of sides){saber(e,d,0);if(e.full)saber(e,d,1)}
  if(!c)return
  for(const [i,m] of c.marks.entries()){
    const t=c.age-m.at
    if(t<-.11||t>.46)continue
    const p=[m.x,e.boss?2.21:1.09,m.s],u=(i%2?-1:1)*tau/8
    if(t<0){
      const a=polar(p,3.1,u,1)
      e.streak(a,p,.12,rose,1+t/.11)
    }else{
      slash(e,p,u,5.16,t/.46,false)
      e.flash(p,1.13,.42,rose,1-t/.46)
    }
  }
  const t=c.age-1.46
  if(t<-.25)return
  const p=[c.x,e.boss?2.3:1.34,c.s]
  for(const d of sides){
    const u=d*Math.PI*.25
    if(t<0){
      const a=polar(p,5.1+3*t,u,.19)
      e.streak(a,between(a,p,.83),.28,rose,1+t*4)
    }else{
      slash(e,p,u,18,t/.48,true)
      slash(e,p,u+Math.PI,18,t/.43,true)
      if(c.full)slash(e,p,u+Math.PI*.25,24,(t-.047)/.43,true)
    }
  }
  if(t>=0){
    e.shock(c.x,c.s,5.1,t,rose)
    e.sparks(p,0xff7a89,t,1.77)
    e.flash(p,4.21,.85,rose,1-ease(.06,.43,t))
  }
}
