import { markers } from './copy.js'
import * as T from 'three'

const HEIGHT=2.3
const dents=new WeakMap()

// Settle toward the latest hit over a few frames. Use simulation time, so
// the sheet metal stops moving during a pause or a card selection.
function deformation(m) {
  const target=1-m.hp/m.max
  let state=dents.get(m)
  if (!state) {
    state={damage:target,age:m.age}
    dents.set(m,state)
  } else if (m.age>state.age) {
    state.damage+=(target-state.damage)*(1-Math.exp(-34*(m.age-state.age)))
    state.age=m.age
  }
  return state.damage
}

// Keep the label and the dented top on the same curve as the shell.
export function drumHeight(m) {
  const damage=deformation(m)
  return HEIGHT*(1-.18*damage-.34*damage*damage)-.048*m.flash*m.flash
}

// A single worn enamel texture. Left two thirds wrap the shell, right third
// covers the stamped end. The wear pattern is baked once, in object space.
function paint() {
  const map=document.createElement('canvas')
  map.width=1536
  map.height=512
  const c=map.getContext('2d')
  let seed=25
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
  c.fillStyle='#b73920'
  c.fillRect(0,0,1536,512)
  c.fillStyle='#d6caaa'
  c.fillRect(0,172,1024,168)
  for (const y of [155,352]) c.fillRect(0,y,1024,5)
  for (const y of [0,136,362,490]) {
    const grad=c.createLinearGradient(0,y,0,y+31)
    grad.addColorStop(0,'#241612ab')
    grad.addColorStop(1,'#62322100')
    c.fillStyle=grad
    c.fillRect(0,y,1024,31)
  }
  c.fillStyle='#e4d7b9'
  c.textAlign='center'
  c.font='bold 52px Impact, sans-serif'
  c.fillText(markers.fuel,512,99)
  for (const x of [306,718,1280]) {
    c.save()
    c.translate(x,256)
    const scale=x===1280 ? 2.41 : 1
    c.scale(scale,scale)
    c.rotate(Math.PI/4)
    c.fillStyle='#e2d6b7'
    c.fillRect(-45,-45,90,90)
    c.strokeStyle='#441b15'
    c.lineWidth=6
    c.strokeRect(-41,-41,82,82)
    c.rotate(-Math.PI/4)
    c.fillStyle='#251916'
    c.fill(new Path2D('M-5-38 Q14-29 10-8 Q20-12 17-22 C37 5 15 22 2 22 Q14 13 2 2 Q0 10-6 11 Q-8 5-6 0 Q-19 11-7 22 C-39 10-14-12-20-20 Q-10-17-10-9 Q1-18-5-38 M-20 25H20V29H-20Z'))
    c.restore()
  }
  // Rust islands, streaks running down from the rolled seams and glints
  // of raw steel along the scratches.
  for (let i=0;i<82;i++) {
    const x=random()*1536, y=random()*512, r=14+random()*77
    const grad=c.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,'#381c0c66')
    grad.addColorStop(1,'#482a1f00')
    c.fillStyle=grad
    c.fillRect(x-r,y-r,r*2,r*2)
  }
  for (let i=0;i<310;i++) {
    const x=random()*1536, y=random()*512
    const radius=2+random()**3*28
    for (let j=0;j<13;j++) {
      c.fillStyle=j%3===0 ? '#361b17ae' : '#863b214d'
      c.fillRect(x+(random()-.5)*radius,y+(random()-.5)*radius,
        1+random()*radius*.4,1+random()*radius*.34)
    }
  }
  for (let i=0;i<500;i++) {
    c.fillStyle=i%4 ? '#351a143d' : '#fcdfb442'
    c.fillRect(random()*1024, [14,141,172,339,375][i%5],1+random()*4,random()**2*87)
  }
  for (let i=0;i<1050;i++) {
    const x=random()*1536, y=random()*512, len=random()**3*65
    c.strokeStyle=i%3 ? '#391e192e' : '#ffc9a052'
    c.lineWidth=1+random()*1.4
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+len,y+(random()-.5)*len*.7)
    c.stroke()
  }
  const texture=new T.CanvasTexture(map)
  texture.anisotropy=2
  return texture
}

// A lathed steel shell with two swaged ribs, rolled lips, recessed lid and
// two threaded plugs. Rings in the broad panels can buckle independently.
function drumGeometry() {
  const positions=[],uvs=[],indices=[],metal=[]
  function lathe(x,z,segments,profile,lid=false) {
    for (let j=0;j<profile.length;j++) {
      const [y,r,steel=0]=profile[j]
      for (let k=0;k<=segments;k++) {
        const u=k/segments, a=(u-.5)*Math.PI*2
        const px=x+Math.sin(a)*r, pz=z+Math.cos(a)*r
        const i=positions.length/3
        positions.push(px,y,pz)
        metal.push(steel)
        if (lid) uvs.push((2.5+.49*px)/3,.5-.49*pz)
        else uvs.push(.001+u*.664,y/HEIGHT)
        if (j && k) {
          const b=i-segments-1
          indices.push(b-1,b,i-1,i-1,b,i)
        }
      }
    }
  }
  lathe(0,0,36,[
    [.016,.92,.7],[.035,.98,.84],[.099,.98,.99],[.121,.931,.38],
    [.23,.93],[.37,.93],[.495,.93],[.567,.93],[.62,.977,.38],[.663,.978,.6],[.709,.93],
    [.79,.93],[.88,.93],[.98,.93],[1.07,.93],[1.17,.93],[1.27,.93],[1.36,.93],[1.46,.93],[1.54,.93],
    [1.59,.93],[1.634,.978,.38],[1.68,.978,.6],[1.728,.93],
    [1.81,.93],[1.91,.93],[2.04,.93],[2.174,.93,.4],[2.214,.98,.97],[2.28,.98,.81],[2.3,.955,1],
  ])
  lathe(0,0,36,[
    [2.3,.955,.97],[2.295,.905,.72],[2.226,.889,.68],[2.221,.813,.11],
    [2.238,.792,.22],[2.226,.764,.11],[2.226,0]
  ],true)
  for (const [x,z,r] of [[-.505,-.373,.143],[.54,.4,.084]]) {
    lathe(x,z,12,[[2.223,r,1],[2.258,r*.94,.87],[2.261,r*.79,.49],[2.264,0,.75]],true)
    lathe(x,z,6,[[2.264,r*.68,1],[2.291,r*.68,.81],[2.296,r*.55,1],[2.296,0,.84]],true)
  }
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  g.setAttribute('metal',new T.Float32BufferAttribute(metal,1))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

const vertexShader=`
  attribute float metal;
  attribute vec4 placement;
  attribute vec2 damage;
  varying vec3 p, baseNormal;
  varying vec2 tex, hit;
  varying float steel, volatileOil;
  void main(){
    vec3 v=position;
    float d=damage.x, shock=damage.y*damage.y;
    float h=v.y/2.3;
    float belt=sin(h*3.14159);
    float wave=sin(v.x*2.8+v.z*2.3+placement.x);
    // Localized inward creases deepen as the shell loses height. Leave the
    // rolled edges intact and tilt the entire lid, including its plugs.
    float crease=abs(h-.50+.088*wave-.064*v.x);
    float dent=1.-smoothstep(.015,.135,crease);
    float buckle=.115*cos(h*18.9+1.55*wave)+.055*wave-.275*dent;
    v.xz*=1.+d*belt*(buckle-.04)-.047*shock*belt;
    v.y=h*placement.z+d*(.14*h*v.x+.049*belt*wave);
    v.x+=h*(.134*d*wave+.057*shock);
    v.z-=.064*shock*h;
    p=v+vec3(placement.x,0.,-placement.y);
    baseNormal=normal;
    steel=metal;
    volatileOil=placement.w;
    tex=uv;
    hit=damage;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`

const fragmentShader=`
  uniform sampler2D enamel;
  varying vec3 p, baseNormal;
  varying vec2 tex, hit;
  varying float steel, volatileOil;
  void main(){
    vec3 face=normalize(cross(dFdx(p),dFdy(p)));
    vec3 n=normalize(mix(baseNormal,face,.25+.67*hit.x));
    vec3 view=normalize(cameraPosition-p);
    vec3 light=normalize(vec3(-.63,.94,.41));
    vec3 base=texture2D(enamel,tex).rgb;
    if(tex.x<.666 && volatileOil>.5) {
      float hazard=step(.5,fract(tex.x*27.+tex.y*2.25));
      if(abs(tex.y-.5)>.179 && abs(tex.y-.5)<.28)
        base=mix(vec3(.125,.112,.091),vec3(.97,.61,.071),hazard)*(.56+base.r*.64);
    }
    vec3 worn=vec3(.39,.367,.31)*(.52+.83*base.r);
    base=mix(base,worn,steel);
    float spec=pow(max(dot(normalize(light+view),n),0.),27.);
    float rim=pow(1.-clamp(dot(n,view),0.,1.),3.);
    vec3 col=base*(vec3(.53,.565,.59)+vec3(.75,.68,.56)*max(dot(light,n),0.));
    col+=spec*(.25+steel*.37)*vec3(.95,.92,.84);
    col+=vec3(.32,.19,.10)*rim*max(0.,n.x);
    if (tex.x<.666 && hit.x>0.) {
      // Object-space pitting is stable across frames and persists after a hit.
      vec2 cell=vec2((tex.x-.333)*26.,tex.y*7.);
      vec2 id=floor(cell);
      float k=fract(sin(dot(id,vec2(93.91,32.89)))*4683.2);
      vec2 delta=fract(cell)-vec2(.27+.46*k,.21+.58*fract(21.*k));
      if(k<hit.x*.65 && abs(cell.x)<3.2 && abs(tex.y-.5)<.395) {
        float chip=sin(delta.x*53.+k*17.)*sin(delta.y*43.);
        float r=length(delta)*(.83+.87*fract(k*53.)+.155*chip);
        col*=.35+.65*smoothstep(.07,.46,r);
        float shine=clamp(.39-delta.y*2.+chip*.32,.12,.93);
        col=mix(vec3(.83,.721,.55)*shine,col,smoothstep(.153,.224,r));
        col=mix(vec3(.052,.028,.013),col,smoothstep(.081,.136,r));
      }
    }
    col*=.48+.52*smoothstep(0.,.33,p.y);
    col+=vec3(.96,.53,.15)*pow(hit.y,4.)*(.12+.37*max(n.z,0.));
    gl_FragColor=vec4(mix(col,vec3(.365,.42,.427),smoothstep(15.,62.,-p.z)),1.);
  }`

export class Drums {
  constructor(scene) {
    const geometry=drumGeometry()
    const instances=new T.InstancedInterleavedBuffer(new Float32Array(16*6),6)
    instances.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('placement',new T.InterleavedBufferAttribute(instances,4,0))
    geometry.setAttribute('damage',new T.InterleavedBufferAttribute(instances,2,4))
    const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{enamel:{value:paint()}}})
    this.mesh=new T.Mesh(geometry,material)
    this.mesh.frustumCulled=false
    this.data=instances
    scene.add(this.mesh)
  }
  draw(g) {
    let i=0
    const v=this.data.array
    for (const m of g.targets) {
      if (!m.pod || m.mount || m.core) continue
      v[i++]=m.x
      v[i++]=m.s
      v[i++]=drumHeight(m)
      v[i++]=m.type==='oil' ? 1 : 0
      v[i++]=deformation(m)
      v[i++]=m.flash
    }
    this.mesh.geometry.instanceCount=i/6
    this.mesh.visible=i>0
    if (i) this.data.needsUpdate=true
  }
}
