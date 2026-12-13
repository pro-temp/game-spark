import * as T from 'three'
import { Skeleton, ramp } from './creature-rig.js'
import { blood, rage, surge } from './ascendant-cast-relics.js'
import { sentry, seeker, hangar } from './ascendant-cast-fleet.js'

const forms={blood,rage,surge,sentry,seeker,hangar}
const rims={blood:3,rage:2,surge:0,sentry:1,seeker:0,hangar:1}

// Paired edges let curved trails and the skin stretched between a wing's
// articulated fingers share a single dynamic draw.
const vertexShader=`
  attribute vec4 ink;
  attribute float pattern;
  varying vec2 st;
  varying vec4 tint;
  flat varying float kind;
  void main() {
    st=uv;
    tint=ink;
    kind=pattern;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`
const fragmentShader=`
  uniform sampler2D grain;
  uniform float clock;
  varying vec2 st;
  varying vec4 tint;
  flat varying float kind;
  void main() {
    float u=st.x,v=st.y,d=abs(v);
    float n=texture2D(grain,vec2(u*.63-clock*.31,v*.54)).r;
    vec3 c=tint.rgb;
    float op=tint.a;
    if(kind==1.) {
      // Tendons split as they leave the knuckle. The membrane thins at
      // its trailing edge, revealing the ground and nearby enemies.
      float bend=v*.5+sin(u*4.+v*6.)*.076+n*.037;
      float stria=abs(fract(bend*5.+u*.6)-.5);
      float veins=(1.-smoothstep(.0,.074,stria))*smoothstep(.13,.65,u);
      float hem=smoothstep(.84,1.,u);
      float sinew=smoothstep(.79,1.,d);
      c*=.36+.65*n+.45*sinew;
      c+=vec3(.83,.033,.066)*(veins*.57+hem*hem*.86);
      op*=.88-.25*u+.12*sinew;
    } else if(kind==2.) {
      // One sharp edge and one soft edge for flaring coronas.
      float f=.5+.5*v;
      c*=.56+n*.69;
      c+=vec3(.95,.78,.61)*smoothstep(.87,1.,f);
      op*=f*f;
    } else if(kind==3.) {
      // Engine exhaust and ionised wake.
      float f=1.-d;
      c*=.71+.54*n;
      c+=vec3(.73,.92,1.)*(1.-smoothstep(.035,.24,d));
      op*=f*(.57+.69*f);
    } else {
      float gleam=1.-smoothstep(.01,.29,d);
      float border=1.-smoothstep(.65,1.,d);
      c*=.36+.91*(1.-d)+.22*n;
      c+=vec3(.75,.39,.34)*gleam;
      op*=border;
    }
    // Coloured absorption keeps the lines visible in daylight. Excess
    // light remains additive without washing out the surrounding road.
    gl_FragColor=vec4(c*op,min(.92,op*(kind==3. ? .34 : .88)));
  }
`

// Local deterministic brushed metal. The same tile adds grain to the
// translucent surfaces. Creating a new form never rolls a gameplay die.
function finishMap(){
  const n=128,data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=(y*n+x)*4
    const g=Math.sin((x*151+y)*44.381)*8346
    const h=86+64*(g-Math.floor(g))+44*Math.sin(x*.3927+Math.sin(.14726*y)*3)+42*Math.cos(y*1.522+x*.0491)
    data[k]=data[k+1]=data[k+2]=Math.max(0,h)
    data[k+3]=255
  }
  const tex=new T.DataTexture(data,n,n)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.generateMipmaps=tex.needsUpdate=true
  return tex
}

class Ribbons {
  constructor(scene){
    this.grain=finishMap()
    const geometry=new T.BufferGeometry()
    const capacity=2048
    const data=this.data=new T.InterleavedBuffer(new Float32Array(capacity*10),10)
    data.setUsage(T.DynamicDrawUsage)
    for(const [key,n,from] of [['position',3,0],['uv',2,3],['ink',4,5],['pattern',1,9]])
      geometry.setAttribute(key,new T.InterleavedBufferAttribute(data,n,from))
    this.index=new T.BufferAttribute(new Uint16Array(capacity*3),1).setUsage(T.DynamicDrawUsage)
    geometry.setIndex(this.index)
    const material=new T.ShaderMaterial({
      vertexShader,fragmentShader,uniforms:{grain:{value:this.grain},clock:{value:0}},
      side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,
      blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor
    })
    this.mesh=new T.Mesh(geometry,material)
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=.65
    scene.add(this.mesh)
    this.v=this.n=0
  }
  start(color,pattern,alpha){
    this.r=(color>>16)/255
    this.g=(color>>8&255)/255
    this.b=(color&255)/255
    this.pattern=pattern
    this.alpha=alpha
    this.from=this.v
  }
  // Centre and half span of this section in road coordinates.
  pair(t,x,y,s,dx,dy,ds,opacity=1,v0=-1,v1=1){
    const base=this.v
    if(base>=this.data.count)return
    const d=this.data.array
    let k=base*10
    for(let i=-1;i<=1;i+=2){
      d[k++]=x+i*dx;d[k++]=y+i*dy;d[k++]=-s-i*ds
      d[k++]=t;d[k++]=i<0?v0:v1
      d[k++]=this.r;d[k++]=this.g;d[k++]=this.b
      d[k++]=opacity*this.alpha;d[k++]=this.pattern
    }
    this.v+=2
    if(base===this.from)return
    const q=this.index.array
    let j=this.n
    q[j++]=base-2;q[j++]=base-1;q[j++]=base
    q[j++]=base-1;q[j++]=base;q[j++]=base+1
    this.n=j
  }
  finish(time){
    this.mesh.visible=this.n>0
    this.mesh.material.uniforms.clock.value=time
    this.mesh.geometry.setDrawRange(0,this.n)
    if(this.n){
      this.index.clearUpdateRanges()
      this.index.addUpdateRange(0,this.n)
      this.index.needsUpdate=true
      this.data.clearUpdateRanges()
      this.data.addUpdateRange(0,this.v*10)
      this.data.needsUpdate=true
    }
    this.n=this.v=0
  }
}

export class AscendantCast {
  constructor(scene){
    this.scene=scene
    this.parts=new Map()
    this.pose={flash:0,cold:0,rage:0,dead:0}
  }
  prepare(id){
    if(!forms[id]||this.silk)return false
    this.silk=new Ribbons(this.scene)
    this.silk.finish(0)
    return true
  }
  rig(design){
    let mesh=this.parts.get(design)
    if(!mesh){
      mesh=new Skeleton(this.scene,this.silk.grain,this.rim,0,design,true,false)
      this.parts.set(design,mesh)
    }
    return mesh
  }
  // Keep impact flares on the near surface of a large target. Ground
  // waves and the actual trajectories still use the original coordinates.
  contact(p){
    const m=this.pose.boss
    if(!m||Math.abs(m.s-p.s)>m.r||Math.abs(m.x-p.x)>m.r)return p.s
    return Math.min(p.s,m.s-Math.sqrt(m.r*m.r-(m.x-p.x)**2))
  }
  draw(g,b,l,low){
    const f=g.flow,draw=forms[f.id]
    if(draw&&!g.picks.length&&g.divine.intro<=0&&f.awake.tier){
      if(!this.silk)this.prepare(f.id)
      const a=f.awake,u=this.pose,c=a.cast
      this.rim=rims[f.id]
      u.full=a.tier===2
      u.t=g.time
      u.x=g.hero.x
      u.boss=g.boss
      u.cast=c
      u.charge=a.charge
      u.open=c?ramp(c.age/.18)*ramp((c.life-c.age)/.33):0
      u.low=low
      u.thin=low||l.quiet
      u.quiet=l.quiet
      u.power=l.quiet?.47:1
      // A wing next to the outer rail folds along the bridge on a phone.
      // This only adjusts the equipment. Strike paths keep world coordinates.
      u.fold=this.scene.scale.x<1?Math.sign(u.x)*ramp((Math.abs(u.x)-2.05)/3.6):0
      u.arrive=!l.quiet&&a.wake>1.36?ramp((a.wake-1.36)/.38):0
      u.bank=Math.min(1,Math.max(-1,g.hero.strafe/15))
      draw(this,u,g,l)
      u.cast=u.boss=null
    }
    if(this.silk){
      for(const rig of this.parts.values())rig.finish()
      this.silk.finish(g.time)
    }
  }
}
