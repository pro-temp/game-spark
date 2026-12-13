import { Model } from './mesh.js'
import { dragonX,dragonS,highSeconds } from './relics.js'

const sides=[-1,1]
const blue=0x125774,ice=0x76edff,deep=0x071d32,gold=0xd9ae59
function dragonHead() {
  const m=new Model()
    .add('rock',deep,0,0,0,1.23,1.08,1.54)
    .add('rock',blue,0,.23,-.22,1.12,.72,1.41)
    .add('soft',blue,0,-.01,-.79,.76,.45,.88)
    .add('rock',gold,0,-.22,-.86,.87,.2,.98)
    .add('rock',ice,0,.52,.08,.29,.3,.94)
  for(const d of sides) {
    // Paired antler tines, cheek whiskers and a swept neck frill.
    m.add('spike',gold,d*.55,.65,.67,.245,1.82,.26,.79,0,-d*.44)
    m.add('spike',gold,d*.63,.96,.81,.12,.69,.13,.17,0,-d*.4)
    m.add('spike',gold,d*.69,.94,1.22,.145,.83,.14,1.07,0,d*.27)
    m.add('spike',ice,d*.49,.66,.21,.15,.68,.15,-.41,0,-d*.35)
    m.add('rock',ice,d*.45,.26,-.54,.33,.3,.46)
    m.add('rock',gold,d*.44,.42,-.52,.54,.14,.55,.21,0,d*.36)
    m.add('spike',gold,d*.89,-.06,-.11,.084,2.05,.094,1.04,0,-d*.63)
    for(let j=0;j<6;j++) {
      m.add('spike',j%3?blue:ice,d*(.73-j*.054),.21,.07+j*.19,.32,1.25,.29,1.27,0,-d*.93)
      m.add('spike',j%2?blue:deep,d*.49,.21-j*.105,.36+j*.13,.31,1.33,.27,1.63,0,-d*.71)
    }
  }
  return m
}

function vertebra() {
  const m=new Model().add('ball',deep,0,0,0,.94,.88,1.17)
  m.add('spike',ice,0,.54,.24,.2,.81,.24,.93)
  m.add('rock',gold,0,.28,.07,.87,.31,.45)
  for(const d of sides) {
    m.add('rock',blue,d*.25,.26,-.08,.53,.42,.82,0,d*.48,-d*.21)
    m.add('spike',blue,d*.41,.19,.22,.29,.71,.33,1.36,0,-d*.66)
    m.add('spike',ice,d*.44,.26,.13,.08,.65,.12,1.19,0,-d*.58)
  }
  return m
}

// Each flight feather is a curved vane with a gold raised shaft. A second
// overlapping row covers the joints at the shoulders.
function feather(side) {
  const m=new Model()
  const steps=26, across=[-1,-.51,-.11,-.032,.032,.11,.51,1]
  for(let i=0;i<=steps;i++) {
    const t=i/steps
    const bend=.21*Math.sin(t*Math.PI)*side
    const width=(.04+.26*Math.sin(Math.PI*t**.81))*(1-t**5)
    for(let j=0;j<across.length;j++) {
      const a=across[j],rib=Math.abs(a)<.1
      const notch=i%5===1&&i>5&&i<23&&Math.abs(a)===1?.46:1
      m.pos.push(bend+a*width*notch,t-Math.abs(a)*width*.12,(1-Math.abs(a))*.12+.045*Math.sin(t*6))
      m.nor.push(.61*a,.22,.88)
      const lit=.3+.65*t+.17*a*side
      if(rib) m.col.push(1,.43+.43*t,.18+.36*t)
      else m.col.push(lit,.016+.12*t**3,.084+.16*t)
      if(!i||!j)continue
      const p=i*across.length+j,q=p-across.length
      m.indices.push(q-1,q,p,p,p-1,q-1)
    }
  }
  return m
}

export function featherPose(t,j) {
  const inner=j>=15, k=inner?(j-15)/9:j/14, u=1-k
  const beat=Math.cos(t*4.2-k*1.7)
  const x=inner?.34+.12*u:.49+.85*u
  const y=inner?2.43-k*.22:2.02+1.03*u+.14*beat
  const tipX=inner?1.23+1.11*u:1.48+2.44*u**.71+.53*Math.sin(k*Math.PI)
  const tipY=inner?1.48+2.32*u:1.09+4.12*u**1.42
  const dx=tipX-x+.17*beat
  const dy=tipY-y+beat*(inner?.18:.35)+.054*Math.sin(13*j)
  return {x,y,dx,dy,z:(inner?.09:-.34)+.11*k+.18*Math.sin(t*4.2-k)}
}

export class RelicModels {
  constructor(make) {
    this.head=make(dragonHead(),2)
    this.body=make(vertebra(),44)
    this.wings=sides.map(d=>make(feather(d),25))
  }
  draw(g) {
    const c=g.cores
    if(c.dragon>0) {
      const s=dragonS(highSeconds-c.dragon)
      for(const side of sides) {
        for(let j=0;j<=22;j++) {
          const z=s-j*.35
          if(z<.2 || z>24)continue
          const x=dragonX(z,side),y=1.69+.67*Math.sin(z*.87+side)
          const slope=side*1.653*Math.cos(.38*z-.61)
          const yaw=-Math.atan(slope)
          const k=j===0?1.29:1.05-j*.039
          const fade=Math.min(1,z*.62,(24-z)*.48,c.dragon*4)
          const size=k*fade
          const length=j===0?size:Math.max(k,.51*Math.hypot(slope,1))*fade
          const part=j===0?this.head:this.body
          part.put(x,y,-z,size,size,length,.22*Math.cos(z*.87+side),yaw,-yaw*.22)
        }
      }
    }
    if(c.seraph>0) {
      const t=highSeconds-c.seraph
      const fade=Math.min(1,t*4,c.seraph*4)
      for(let j=0;j<25;j++) {
        const {x,y,z,dx,dy}=featherPose(t,j)
        const len=Math.hypot(dx,dy)*fade
        for(let i=0;i<2;i++) {
          const d=sides[i]
          this.wings[i].put(g.hero.x+d*x,y,z,fade,len,fade,0,0,-d*Math.atan2(dx,dy))
        }
      }
    }
  }
}
