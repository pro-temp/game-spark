import { featherPose } from './relic-models.js'
import { dragonS,dragonX,wellX,wellS,sunX,highSeconds } from './relics.js'

const sides=[-1,1], tau=Math.PI*2
const fade=(t,n=highSeconds)=>Math.min(1,t*5,(n-t)*5)

function solar(t,b,l,low) {
  const x=sunX(t),f=fade(t),s=18.3,y=4.05
  const core=0xffb12c, amber=0xff6a06
  b.add(7,x,y,s,4.7,4.7,t*1.4,amber,.92*f)
  l.star(x,y,s,3.9,3.8,core,.96*f,t)
  l.star(x,y,s,6,.49,amber,.75*f)
  const n=low?12:24
  for(let j=0;j<n;j++) {
    const a=t*1.84+tau*j/n
    const u=Math.cos(a),v=Math.sin(a),r=2.15+.63*(j%2)
    l.trail(x+u*r,y+v*r,s,x+u*1.32,y+v*1.32,s,.2,core,f)
    l.line(x+u*1.6,y+v*1.6,s,x+Math.cos(a+tau/n)*1.6,y+Math.sin(a+tau/n)*1.6,s,.096,amber,f)
  }
  l.line(x,11,s,x,0,s,1.14,amber,.75*f)
  l.line(x,.84,1.6,x,.84,23,.78,amber,.81*f)
  for(const d of sides)l.line(x+d,.11,1.6,x+d,.11,22,.13,core,.85*f)
  for(let j=0;j<10;j++) {
    const z=1.5+(j*2.15+t*12)%21.5
    l.light(x,z,2.52,3,amber,.56*f)
    l.fire(x+Math.sin(j*7+t*8)*.76,.82,z,.9,1.47,t+j,amber,.73*f)
    if(!low)l.trail(x+.84*Math.cos(j),.08,z,x+Math.sin(j)*.8,1.9+.8*Math.sin(t*9+j),z+.4,.14,core,f)
  }
}

function vortex(t,b,l,low) {
  const phase=t%4, x=wellX(t), s=wellS
  const f=fade(t)*Math.max(0,Math.min(1,phase*3,(3.6-phase)*4))
  if(!f)return
  const r=(3.35+.77*Math.sin(phase*.95))*f
  b.add(15,x,Math.max(1.6,r*.56),s,r*2.4,r*2.4,t*2,0xc41aff,.9*f)
  l.light(x,s,6.4,6.4,0x8000fd,.6*f)
  l.wave(x,s,r*1.3,0xd042ff,.72*f)
  const n=low?13:25
  for(let arm=0;arm<4;arm++) {
    let px,py,pz
    for(let i=0;i<=n;i++) {
      const k=i/n,a=t*3.55+k*4+arm*tau/4,dist=(1.42+k*k*5.6)*f
      const xx=x+Math.cos(a)*dist,z=s+Math.sin(a)*dist
      const y=1.62+Math.cos(a+.43)*dist*.31+.24*Math.sin(k*8+t*8)
      if(i)l.trail(xx,y,z,px,py,pz,.43-.37*k,arm%2?0x6419ff:0xe030ff,.9*f)
      if(i%5===2)l.star(xx,y,z,.37,.38,0xf188ff,.96*f)
      px=xx;py=y;pz=z
    }
  }
}

function dragons(t,b,l,low) {
  const s=dragonS(t),f=fade(t)
  for(const side of sides) {
    const color=side===1?0x23dfff:0x3775ff
    const stride=low?.78:.41
    for(let j=0;j<9;j+=stride) {
      const z=s-j
      if(z<.1 || z>24)continue
      const x=dragonX(z,side),y=1.69+.67*Math.sin(z*.87+side),k=1-j/9
      l.light(x,z,2.3*k,2.45,color,.48*f)
      const next=dragonX(z-stride,side)
      l.line(x,y,z,next,1.69+.67*Math.sin((z-stride)*.87+side),z-stride,.94*k,color,.61*f)
      if(!low) {
        const angle=j*2.7+t*12
        l.trail(x+Math.cos(angle)*k,y+Math.sin(angle)*k,z,next,y,z-stride,.13,0x83ffff,.92*f)
      }
    }
    if (s<1||s>24)continue
    const x=dragonX(s,side),y=1.69+.67*Math.sin(s*.87+side)
    b.add(10,x,.09,s,4.5,4.5,t*6,color,.81*f)
    for(const d of sides) {
      let px=x,py=y,pz=s
      for(let i=1;i<9;i++) {
        const xx=x+d*i*.34,z=s+.28*i,yy=y+.62*Math.sin(i*14+t*28)
        l.line(px,py,pz,xx,yy,z,.18-.014*i,color,f)
        px=xx;py=yy;pz=z
      }
    }
  }
}

function judgement(g,t,b,l,low) {
  const f=Math.min(1,t*4,(highSeconds-t)*4),x=g.hero.x
  l.wave(x,0,2.39,0xff2961,.78*f)
  l.star(x,3.32,.05,1.85,.48,0xffb33c,.81*f)
  for(let j=0;j<15;j+=low?2:1) {
    const p=featherPose(t,j)
    for(const d of sides) {
      const u=x+d*p.x, v=p.y, tx=u+d*p.dx*f, ty=v+p.dy*f
      l.trail(tx,ty,-p.z-.09,u,v,-p.z-.14,.21,0xff175a,.78*f)
      if(j%3===0)l.star(tx,ty,-p.z-.14,.35,.6,0xffc260,(.72+.26*Math.cos(t*8-j))*f,d*Math.atan2(p.dx,p.dy))
    }
  }
  const age=t%1.2
  if(age>.74)return
  const hit=Math.min(1,(.74-age)*2.2)*f
  for(const m of g.cores.smites) {
    const x=m.x,s=m.s,h=7.5-5*age
    b.add(10,x,.16,s,5.7,5.7,t*3,0xff416e,hit)
    l.light(x,s,3.5,3.5,0xff0f62,.73*hit)
    l.line(x,.12,s,x,h,s,.87,0xff144f,hit)
    l.line(x-1.04,h*.66,s,x+1.04,h*.66,s,.28,0xffb631,hit)
    l.star(x,1.1,s,3.1,1.15,0xff7d35,hit)
    for(let i=0;i<8;i++) {
      const a=i*tau/8,d=age*4.5
      l.trail(x,0,s,x+Math.cos(a)*d,d*.6,s+Math.sin(a)*d,.17,0xff3166,hit)
    }
  }
}

export function relicLight(g,b,l,low) {
  const c=g.cores,x=g.hero.x,t=g.time
  if(c.sun)solar(highSeconds-c.sun,b,l,low)
  if(c.abyss)vortex(highSeconds-c.abyss,b,l,low)
  if(c.dragon)dragons(highSeconds-c.dragon,b,l,low)
  if(c.seraph)judgement(g,highSeconds-c.seraph,b,l,low)
  if(c.lion) {
    const k=(20-c.lion)%2.5
    if(k<.65)l.wave(x,1,k*21,0xff8b16,1.5-k*2)
  }
  if(c.glacier) {
    const k=(20-c.glacier)%4
    if(k<1.55)for(let j=-3;j<=3;j++) {
      l.light(j*1.9,10,1.65,10,0x36daff,.26)
      l.star(j*1.9,.21,Math.min(19,k*23),1.74,.42,0x76ffff,.84)
    }
  }
  if(c.gale)for(let j=0;j<7;j++) {
    const a=t*5+j*tau/7
    l.trail(x+Math.cos(a)*1.8,.24,Math.sin(a)*1.8,x+Math.cos(a+.6),1.64,Math.sin(a+.6),.16,0x34ffcd,.85)
  }
  if(c.jackal)for(let j=0;j<c.blocks;j++) {
    const a=t*2.4+j*tau/c.blocks
    b.add(11,x+Math.cos(a)*1.87,1.37,Math.sin(a)*1.87,.67,1.51,a,0x3dff99,.9)
  }
  if(c.raven)l.wave(x,0,1.59+.21*Math.cos(t*6),0x9fff30,.94)
  if(c.eye)l.line(x+.28,2.1,1.8,x,1,21,.084,0xff1007,.9)
}
