import * as T from 'three'
import brute from '../assets/mutant.webp'
import forge from '../assets/boss-2.webp'
import brood from '../assets/boss-3.webp'
import priest from '../assets/boss-4.webp'
import maw from '../assets/boss-5.webp'
import deity from '../assets/boss-6.webp'
import { Batch, Model } from './mesh.js'
import { Rig, giant } from './rig.js'

const art=[null,brute,forge,brood,priest,maw,deity]
const dye=[0,0x984629,0xff5a0c,0x92ff1c,0x15e7eb,0xff22be,0xffc351]
const shell=[0,0x3c1918,0x372129,0x493345,0x18383c,0x551647,0x4c423c]
const dims=[null,[5.42,6.1],[5.76,6.45],[5.56,6.83],[5.6,6.13],[5.45,7.02],[5.73,6.41]]
// In consecutive fights, widen the butcher's shoulders more than the
// tentacled forms. Leave their reach along the road clear of the dodge cue.
const duelScale=[null,[1.92,1.45,1.41],[1.48,1.36,1.24],[1.29,1.34,1.14],
  [1.24,1.32,1.02],[1.24,1.34,1.02],[1.14,1.29,1.03]]
const sides=[-1,1]
function anatomy(form) {
  const m=giant()
  const scale=[0,1,1.33,1.57,1.73,.97,1.65][form]
  for(let j=0;j<m.bones.length;j++) {
    const p=3*j, uv=j*2, id=Math.abs(m.bones[j])
    if(id===4) {
      m.p[p]*=scale
      m.uv[uv]=.5+(m.uv[uv]-.502)*scale
      if(form>=3 && form!==5) {
        m.uv[uv+1]=1-((1-m.uv[uv+1])*1.13-.012)
        m.p[p+2]+=26
      }
      if(form===5) m.p[p+1]+=41
    }
    if(id===3 && form===5) {
      m.p[p]*=1.26
      m.uv[uv]=.5+(m.uv[uv]-.5)*1.15
      m.p[p+2]*=1.11
    }
    if (id===6 && form===3) m.p[p]*=1.09
    if (form===6 && id<=2) m.p[p]+=(m.bones[j]>0?1:-1)*44
    if (form>=4 && id===6) m.p[p+1]+=22
  }
  if (form===2) {
    for (const i of sides) {
      m.loft(4,[[12,343,2,2,i*137,135],[53,334,18,29,i*160,159],[92,348,23,33,i*136,158],[103,397,24,37,i*94,147],[156,424,34,41,i*55,142]],10)
    }
  }
  if(form===3)for(const i of sides) {
    m.loft(4,[[169,453,19,29,i*52,259],[212,452,19,22,i*60,274],[248,448,17,17,i*52,281],[309,469,4,5,i*18,308]],8)
  }
  return m
}

// Tapered, articulated appendages share a dynamic surface. The section normal
// follows each centreline, so even tightly curling tips keep a round profile.
const segments=18, radial=8
const A=new T.Vector3(), B=new T.Vector3(), C=new T.Vector3(), D=new T.Vector3()
const cold=new T.Color(), hot=new T.Color()
class Limbs {
  constructor(scene) {
    const n=32*(segments+1)*radial
    this.positions=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
    this.colors=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
    this.skin=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
    const g=this.g=new T.BufferGeometry()
    g.setAttribute('sampleUV',this.skin)
    g.setAttribute('position',this.positions)
    g.setAttribute('color',this.colors)
    const indices=[]
    for(let limb=0;limb<32;limb++)for(let j=0;j<segments;j++)for(let k=0;k<radial;k++) {
      const offset=(limb*(segments+1)+j)*radial
      const i=offset+k, other=offset+(k+1)%radial
      indices.push(i,other,i+radial,other,other+radial,i+radial)
    }
    g.setIndex(indices)
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({
      side:T.DoubleSide,vertexColors:true,uniforms:{skin:{value:null}},
      vertexShader:`
        attribute vec3 sampleUV;
        varying vec3 tex;
        varying vec3 tint;
        void main() {
          tex=sampleUV; tint=color;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D skin;
        varying vec3 tex;
        varying vec3 tint;
        void main() {
          vec3 plate=texture2D(skin,tex.xy).rgb;
          vec3 paint=sqrt(tint);
          vec3 base=plate*vec3(.98,.94,.96)*(.58+tex.z*.42);
          gl_FragColor=vec4(base+paint*(.17+tex.z*.13),1.);
        }`
    }))
    this.mesh.frustumCulled=false
    this.line=Array.from({length:segments+1},()=>new T.Vector3())
    scene.add(this.mesh)
  }
  sweep(size,base,glow,mode) {
    cold.set(base)
    hot.set(glow)
    for(let j=0;j<=segments;j++) {
      const f=j/segments
      const center=this.line[j]
      D.subVectors(this.line[Math.min(j+1,segments)],this.line[Math.max(j-1,0)]).normalize()
      A.set(0,0,1)
      if(Math.abs(D.z)>.94) A.set(1,0,0)
      B.crossVectors(D,A).normalize()
      C.crossVectors(D,B)
      const ridges=mode===1 ? (j%4===0?.57:1) : 1+.102*Math.sin(j*2.8)
      const radius=size* Math.max(.012,Math.pow(1-f,.75))*ridges
      for(let k=0;k<radial;k++) {
        const a=k*Math.PI*2/radial
        const v=Math.sin(a),u=Math.cos(a)
        const nx=B.x*u+C.x*v, ny=B.y*u+C.y*v, nz=B.z*u+C.z*v
        this.positions.setXYZ(this.n,center.x+radius*nx,center.y+radius*ny,center.z+radius*nz)
        const light=.43+Math.max(0,.65*ny-.49*nx+.42*nz)
        // Plated edges on the wings, softer ventral skin on the feelers.
        const wing=this.form===6 && mode===2
        const uvx=wing ? .111+u*.072 : this.form===4 ? .435+u*.061 : .145+u*.068
        const uvy=wing ? .407-.221*f : this.form===4 ? .843-.28*f : .693-f*.177
        this.skin.setXYZ(this.n,uvx,uvy,light)
        const vein=mode===2 ? .065+f*f*.55 : k===4&&j%2 ? .74 : f>.86 ? .21:.036
        this.colors.setXYZ(this.n++,cold.r*light+hot.r*vein,cold.g*light+hot.g*vein,cold.b*light+hot.b*vein)
      }
    }
  }
  draw(b,height,bulbs) {
    this.n=0
    this.form=b.form
    const {x,s,form,rank,age:t}=b
    const z=-s
    const y=height*.715+Math.sin(b.phase*2)*.086
    const force=b.windup?Math.min(1,b.windup*3):0
    const shade=shell[form], glow=rank>6 ? b.color:dye[form]
    for(const i of sides) {
      if(form===2)for(let k=0;k<4;k++) {
        for(let j=0;j<=segments;j++) {
          const f=j/segments
          this.line[j].set(x+i*(1.09+k*.14+f*(.38+k*.35)),y-.17*k+f*(1.78-.13*k+force*.45),z-.26+.13*k+.55*f*f)
        }
        this.sweep(.349,shade,glow,2)
      }
      if(form===3) for(let k=0;k<4;k++) {
        for(let j=0;j<=segments;j++) {
          const f=j/segments, arch=1-Math.abs(f*2-1)
          this.line[j].set(x+i*(.71+f*(2.6+.38*k)+arch*.26),y-k*.446+(2.15-.25*k+force*.38)*arch-f*(1.54+.34*k)+f*Math.sin(k*2.4+t*4)*.47,z-.52+f*f*(k*1.09+.48))
        }
        this.sweep(.314,shade,glow,1)
        const knot=this.line[9]
        bulbs.put(knot.x,knot.y,knot.z,.75,.75,.75)
      }
      if(form>=4) {
        const count=rank>6?4+rank%4:form===4?4:form===5?5:3
        for(let k=0;k<count;k++) {
          const a=t*(1.51+k*.17)+k*1.39+i*.93
          const base=k/(count-1)
          for(let j=0;j<=segments;j++) {
            const f=j/segments
            const limb=Math.sin(f*Math.PI*.8)
            const curl=f*f
            this.line[j].set(x+i*(.84+limb*(1.6+base*1.26)+curl*Math.sin(a+f*3.89)*1.22),
              y-base*1.55+f*(2.22-base*5.1)+f*.94*Math.sin(a+f*4.8)+force*.41*limb,
              z-.5+base+f*f*(1.72+Math.sin(a+f*4)*1.21)+force*curl*base*2.8)
          }
          this.sweep(.21+.18*base,shade,glow,0)
          if (rank>6&&k%2===1) {
            const v=this.line[13]
            bulbs.put(v.x,v.y,v.z,.8,.8,.8)
          }
        }
      }
      if(form===4 || rank>6 && rank%2===1) for(let k=0;k<3;k++) {
        for(let j=0;j<=segments;j++) {
          const f=j/segments
          this.line[j].set(x+i*(.093+k*.195+Math.sin(f*4+k+t*2)*f*.58),height*.859-f*(2.28-k*.42),z+1.12+.47*Math.sin(f*Math.PI)+f*(.71+.41*Math.sin(t*3+k)))
        }
        this.sweep(.125,shade,glow,0)
      }
      if(form===6 || rank>6 && rank%2===0) {
        for(let k=0;k<6;k++) {
          const fan=k/5
          for(let j=0;j<=segments;j++) {
            const f=j/segments
            const reach=Math.sin(f*1.72)
            this.line[j].set(x+i*(.98+(4.53-fan)*reach),y+Math.sin(f*2.29)*2.67-f*(1.46+fan*3.31)+.29*f*Math.sin(t*3+i),z-.55-f*(1.72+Math.cos(t*2)*1.39)+fan*1.15)
          }
          this.sweep(.482,0x978571,glow,2)
          const v=this.line[12]
          if(k%2===0)bulbs.put(v.x,v.y,v.z+.16,1,1,1)
        }
      }
    }
    this.g.setDrawRange(0,this.n/(segments+1)*segments*6)
    for(const a of [this.positions,this.colors,this.skin]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0,this.n*3)
      a.needsUpdate=true
    }
  }
}
export class Bosses {
  constructor(scene) {
    this.scene=scene
    this.bodies=new Map()
    this.limbs=new Limbs(scene)
    this.eyes=new Batch(scene,new Model().add('ball',0x251420,0,0,0,.49,.47,.38)
      .add('ball',0xffb927,0,0,.107,.346,.314,.317)
      .add('ball',0x0a0612,0,0,.254,.115,.279,.046),34)
  }
  prepare(form) {
    if(!this.bodies.has(form)) {
      const body=new Rig(this.scene,'boss',{texture:art[form],geometry:anatomy(form),defines:form===1?{BIG:1}:{BIG:1,ANCIENT:1}})
      body.mesh.visible=false
      this.bodies.set(form,body)
    }
    return this.bodies.get(form)
  }
  draw(b,hero,finale,gauntlet=false) {
    this.limbs.mesh.visible=!!b&&b.rank>1
    for(const body of this.bodies.values())body.mesh.visible=false
    const actor=b||(finale&&finale.t>0?finale:null)
    if(actor) {
      const {form,rank}=actor
      const rig=this.prepare(form)
      const mesh=rig.mesh
      mesh.visible=true
      // Body, eyes and procedural limbs use world coordinates. Pivot the
      // same transform about the target's feet, also during the defeat pose.
      const [sx,sy,sz]=duelScale[form]
      const k=gauntlet?Math.max(0,Math.min(1,(24-actor.s)/14)):0
      mesh.scale.set(1+k*(sx-1),1+k*(sy-1),1+k*(sz-1))
      mesh.position.set(actor.x*(1-mesh.scale.x),0,actor.s*(mesh.scale.z-1))
      for(const part of [this.limbs.mesh,this.eyes.mesh]){
        part.scale.copy(mesh.scale)
        part.position.copy(mesh.position)
      }
      const [h,w]=dims[form]
      if(b) {
        const phase=b.phase*(form===4?.59:form===6?.48:1)
        const yaw=Math.max(-.27,Math.min(.27,(hero.x-b.x)*.032))
        const lift=b.windup?Math.min(1,b.windup*3)*(form>=4?.61:1):0
        rig.put(b.x,b.s,h,w*(rank>6?1.02+Math.sin(rank)*.085:1),phase,yaw,Math.sin(phase)*.031,lift,0,b.flash*.16,0,b.enraged?.145:0)
        this.limbs.mesh.material.uniforms.skin.value=mesh.material.uniforms.skin.value
        if(rank>1)this.limbs.draw(b,h,this.eyes)
      }else rig.fall(finale,h,w)
      rig.finish()
    }
    this.eyes.finish()
  }
}
