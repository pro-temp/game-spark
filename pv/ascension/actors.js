import * as T from 'three'
import volt from './assets/volt-front.webp'
import phoenix from './assets/phoenix-front.webp'
import eclipse from './assets/eclipse-front.webp'
import stormFace from './assets/volt-head.webp'
import sunFace from './assets/phoenix-head.webp'
import darkFace from './assets/eclipse-head.webp'

export const people=['volt','phoenix','eclipse']
export const hues=[0xb4ff17,0xff630d,0xc132ff]
export const tones=[new T.Vector3(.61,1,.034),new T.Vector3(1,.29,.012),new T.Vector3(.68,.14,1)]
const faces=[stormFace,sunFace,darkFace], costumes=[volt,phoenix,eclipse]
const unit=.002, sides=[-1,1], down=new T.Vector3(0,-1,0)
const v=(...n)=>new T.Vector3(...n)
const vertexShader=`
  varying vec2 st;
  varying vec3 norm,eye,wp;
  void main(){
    st=uv;
    vec4 world=modelMatrix*vec4(position,1.);
    wp=world.xyz;
    norm=normalize(mat3(modelMatrix)*normal);
    eye=cameraPosition-wp;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`
const fragmentShader=`
  varying vec2 st;
  varying vec3 norm,eye,wp;
  uniform sampler2D skin;
  uniform vec3 tint, source;
  uniform float charge, ghost, clock;
  void main(){
    vec3 base=texture2D(skin,st).rgb;
    vec3 n=normalize(norm);
    vec3 view=normalize(eye);
    float rim=pow(1.-max(0.,dot(view,n)),2.4);
    float key=max(0.,dot(n,normalize(vec3(-.61,.87,.49))));
    float cool=max(0.,dot(n,normalize(vec3(.55,.35,-.51))));
    float glint=pow(max(0.,dot(n,normalize(view+normalize(vec3(-.48,.6,.55))))),32.);
    vec3 ray=source-wp;
    float spell=charge*(.13+max(0.,dot(n,normalize(ray))))/(1.04+dot(ray,ray)*1.65);
    vec3 rgb=base*(vec3(.54,.57,.63)+key*.68+cool*vec3(.26,.42,.64));
    rgb+=glint*.14*base+(.14+charge*.59)*rim*tint;
    rgb+=spell*tint*(.11+base*1.5);
    rgb+=pow(max(0.,dot(n,normalize(vec3(.41,.42,-.88)))),3.)*vec3(.48,.59,.76);
    if(ghost>0.){
      float bands=.6+.4*sin(wp.y*104.+clock*7.);
      rgb=mix(base*.48+tint*.33,tint*1.6,rim)*(.74+.26*bands);
    }
    gl_FragColor=vec4(rgb,1.);
  }`

function group(parent,x=0,y=0,z=0){
  const a=new T.Group()
  a.position.set(x,y,z)
  parent.add(a)
  return a
}

// Horizontal elliptical sections sampled directly in the costume atlas.
// Each limb has its own local joint origin, so elbows and knees retain volume.
function loft(parent,material,rows,origin,options={}) {
  const {scale=unit,textureWidth=1024,textureHeight=1536,segments=28,relief,atlas}=options
  const pos=[],uv=[],indices=[]
  for(let i=0;i<rows.length;i++){
    const [v,u,w,d,x=0,z=0,r=w]=rows[i]
    const [texX,texR,texY=v]=atlas ? atlas[i] : [u,w]
    for(let j=0;j<=segments;j++){
      const a=(j/segments-.5)*Math.PI*2
      const h=Math.sin(a), c=Math.cos(a)
      const px=h*r
      let depth=z+c*d
      if(relief && c>0)depth+=relief(px,v)*c
      pos.push(scale*(x+px),scale*(origin-v),scale*depth)
      uv.push((texX+h*texR)/textureWidth,1-texY/textureHeight)
      if(i && j){
        const k=pos.length/3-1
        indices.push(k-segments-2,k-1,k,k-segments-2,k,k-segments-1)
      }
    }
  }
  // Cap both ends beneath the overlapping joints.
  const end=(rows.length-1)*(segments+1)
  for(let i=1;i<segments-1;i++){
    indices.push(0,i,i+1,end,end+i+1,end+i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,material)
  parent.add(mesh)
  return mesh
}

const profiles=[
  [[53,640,138,98,0,-82],[102,647,257,268,0,-57],[175,638,326,372,0,-33],
   [255,617,361,420],[334,624,377,427],[407,630,341,412],[480,625,310,382],
   [563,627,290,374],[621,633,282,382],[668,635,279,384],[714,634,272,365],
   [786,636,262,362],[833,637,253,354],[908,638,229,341],[974,633,171,275,0,55],
   [1042,636,117,174,0,144],[1079,637,53,77,0,202],[1086,638,7,8,0,239]],
  [[38,626,96,129,0,-96],[100,626,176,237,0,-77],[171,620,232,337,0,-42],
   [253,624,263,372],[326,624,263,383],[417,622,259,361],[477,623,256,331],
   [558,626,248,355],[625,631,241,349],[665,634,244,341],[718,637,237,343],
   [779,636,224,344],[815,635,218,337],[867,632,202,319],[915,633,181,278,0,34],
   [970,634,137,233,0,64],[1021,633,74,111,0,164],[1037,635,18,21,0,216]],
  [[24,628,15,41],[63,628,110,162],[111,628,192,228],[198,628,246,325],
   [264,628,272,409],[328,628,295,459],[368,630,302,431],[400,629,307,363],
   [471,630,311,348],[526,630,319,356],[588,632,338,340],[639,631,347,359],
   [708,631,386,413],[808,632,419,398],[908,633,437,367],[1008,633,451,322],
   [1080,632,423,280],[1148,632,385,233],[1177,631,318,144]]
]
const faceSize=[.000434,.000454,.000442]
function head(root,mat,id) {
  root.scale.set(id===2?1.045:1.116,1,.83)
  const profile=profiles[id], scale=faceSize[id], dense=[]
  for(let i=0;i<profile.length-1;i++){
    const a=profile[i],b=profile[i+1]
    for(let j=0;j<4;j++){
      const row=[]
      for(let k=0;k<6;k++)row.push(((a[k]||0)*(4-j)+(b[k]||0)*j)/4)
      dense.push(row)
    }
  }
  dense.push(profile[profile.length-1])
  const relief=(x,v)=>{
    const r=Math.abs(x)
    if(id===2)return Math.exp(-r*.009)*80*Math.exp(-(((v-797)/236)**2))
    const nose=64*Math.exp(-((x/50)**2)-((v-778)/118)**2)
    const lips=20*Math.exp(-((x/82)**2)-((v-913)/46)**2)
    const eyes=-22*Math.exp(-(((r-124)/74)**2)-((v-670)/57)**2)
    return nose+lips+eyes
  }
  const opt={scale,textureWidth:1254,textureHeight:1254,segments:88,relief}
  loft(root,mat,dense,1081,opt)
  for(const side of sides) {
    if(id===0) {
      loft(root,mat,[[503,627+side*327,9,30,side*306,52],[532,627+side*331,35,93,side*318,30],
        [606,627+side*332,44,126,side*318,16],[721,627+side*322,37,105,side*305,24],
        [772,627+side*319,29,62,side*304,21],[781,627+side*314,7,9,side*304,21]],1081,opt)
    }else if(id===1){
      for(let j=0;j<3;j++) {
        const a=side*(272+j*45)
        loft(root,mat,[[126+j*104,627+a,4,7,a,66],[234+j*87,627+a,16,24,a,79],
          [353+j*42,627+side*(271+j*31),31,53,side*(264+j*28),108],[514,627+side*256,24,37,side*234,140],
          [562,627+side*249,5,11,side*226,141]],1081,opt)
      }
    }else{
      loft(root,mat,[[24,627+side*231,3,7,side*235,154],[98,627+side*284,18,25,side*282,178],
        [191,627+side*317,27,45,side*310,219],[257,627+side*314,43,64,side*301,223],
        [324,627+side*276,40,53,side*272,247],[405,627+side*232,4,11,side*223,243]],1081,opt)
    }
  }
}

const sphere=new T.SphereGeometry(1,14,10)
function gem(parent,material,x,y,z,w,h,d){
  const o=new T.Mesh(sphere,material)
  o.position.set(x,y,z)
  o.scale.set(w,h,d)
  parent.add(o)
  return o
}

function armModel(parent,mat,metal,side,id){
  const anchor=group(parent,side*.355,.756,0)
  const lower=group(parent)
  const wrist=group(parent)
  const wide=id===2?1.13:id===1?.96:1
  const u=d=>512+side*d
  const rows=[
    [237,u(149),8,5,0,0,4],[258,u(171),43,69,0,0,64],[300,u(187),57,90,0,0,76],
    [343,u(202),56,86,0,0,76],[381,u(211),51,73,0,0,65],
    [437,u(233),40,54],[478,u(246),35,49],[512,u(263),28,39],[537,u(268),8,12]
  ]
  for(const row of rows)if(row[6])row[6]*=wide
  rows.splice(1,0,[243,u(176),12,41,0,0,39])
  // The biceps and the plated forearms occupy different columns in each
  // reference. Only sample inside the plate, even when the elbow bends.
  const phase=id===1
  const atlas=(data)=>data.map(([x,r,y])=>[u(x),r,y])
  loft(anchor,mat,rows,312,{atlas:atlas(phase?
    [[146,9,269],[149,16,276],[153,20,284],[167,30],[179,39],[186,40],[182,28],[201,23],[209,24],[220,16]]:
    [[164,7,269],[168,15,275],[170,27,285],[184,44],[190,48],[196,45],[213,32],[219,34],[232,27],[244,13]])})
  loft(lower,mat,[[463,0,28,27],[495,0,44,49],[546,0,51,51],[602,0,50,52],
    [663,0,42,48],[714,0,37,38],[731,0,31,32]],506,{atlas:atlas(phase?
    [[189,20],[212,24],[232,27],[257,27],[284,20],[296,17],[296,17]]:
    [[211,24],[226,35],[252,36],[268,35],[288,28],[302,23],[302,21]])})
  loft(wrist,mat,[[693,0,27,27],[729,0,39,40],[766,0,51,48],[798,0,49,47],[815,0,32,31],[818,0,4,5]],715,
    {atlas:atlas([[298,19],[297,19],[291,30],[292,28],[293,16,808],[291,7,806]])})
  for(let i=-1.5;i<=1.5;i++)gem(wrist,metal,i*.041,-.179,.039,.022,.032,.034)
  gem(wrist,metal,side*-.076,-.1,.022,.03,.062,.038)
  return {anchor,lower,wrist,side}
}
function legModel(parent,mat,side){
  const anchor=group(parent,side*.154,-.086,0), lower=group(parent), wrist=group(parent)
  const u=d=>512+side*d
  const atlas=rows=>rows.map(([x,r])=>[u(x),r])
  loft(anchor,mat,[[671,u(86),33,41],[713,u(92),68,82],[774,u(92),74,85],[834,u(96),76,84],
    [937,u(111),66,72],[1006,u(118),57,66],[1074,u(119),44,48],[1100,u(122),19,26]],733,{atlas:atlas([[74,25],[84,55],[91,59],[98,66],[109,62],[113,44],[124,40],[129,19]])})
  loft(lower,mat,[[1019,u(118),37,31],[1049,u(122),48,60],[1091,u(126),55,69],
    [1129,u(130),51,67],[1201,u(134),53,54],[1321,u(142),40,49],[1382,u(147),26,31]],1068,{atlas:atlas([[117,32],[123,42],[128,42],[135,46],[142,43],[155,33],[159,24]])})
  loft(wrist,mat,[[1328,u(139),34,43],[1403,u(148),38,51],[1440,u(155),41,76,0,23],
    [1476,u(161),48,112,0,45],[1505,u(167),47,111,0,48],[1510,u(166),43,106,0,47]],1375,{atlas:atlas([[157,28],[157,25],[164,28],[171,35],[172,31],[175,31]])})
  return {anchor,lower,wrist,side}
}

// Two-bone IK. The elbow or knee tracks the pole without stretching the
// limb, even at the extension of a punch or while landing on bent knees.
function solve(joint,to,pole,a,b,foot) {
  const {anchor,lower,wrist}=joint
  const axis=to.clone().normalize()
  const len=T.MathUtils.clamp(to.length(),Math.abs(a-b)+.001,a+b-.0001)
  const along=(a*a-b*b+len*len)/(2*len)
  const offset=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const mid=axis.clone().multiplyScalar(along).addScaledVector(offset,Math.sqrt(Math.max(0,a*a-along*along)))
  const end=axis.multiplyScalar(len)
  lower.position.copy(anchor.position).add(mid)
  wrist.position.copy(anchor.position).add(end)
  anchor.quaternion.setFromUnitVectors(down,mid.normalize())
  lower.quaternion.setFromUnitVectors(down,wrist.position.clone().sub(lower.position).normalize())
  if(!foot)wrist.quaternion.copy(lower.quaternion)
}

class Fabric {
  constructor(root,index,sign,shade){
    this.sign=sign
    this.index=index
    const geo=new T.BufferGeometry(), faces=[], uv=[]
    const n=22
    for(let i=0;i<=n;i++) {
      for(let j=0;j<=4;j++) {
        const k=i*5+j
        uv.push(j/4,i/n)
        if(i && j)faces.push(k-6,k-5,k,k-6,k,k-1)
      }
    }
    const attr=this.attr=new T.BufferAttribute(new Float32Array(3*5*(n+1)),3)
    geo.setAttribute('position',attr)
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(faces)
    const material=new T.MeshStandardMaterial({color:shade,metalness:.14,roughness:.68,side:T.DoubleSide,emissive:shade,emissiveIntensity:.21})
    const mesh=this.mesh=new T.Mesh(geo,material)
    mesh.frustumCulled=false
    root.add(mesh)
  }
  flow(t,intensity) {
    const s=this.sign,k=this.index
    for(let i=0;i<=22;i++) {
      const f=i/22,lag=t*5.4-f*6-k*.47
      for(let j=0;j<=4;j++) {
        const u=j*.25-.5
        const width=k===2?.43:.119
        const x=s*(.056+f*(.38+.43*intensity)+u*width*(1+f))+.31*f*Math.cos(lag)
        const y=.92-f*(k===2?1.99:1.32)+f*intensity*.59+.26*f*Math.sin(lag+u)+.045*Math.sin(u*4+lag*2)
        const z=-.16-f*(1.15+intensity*.43)+.12*Math.sin(lag+u*6)
        this.attr.setXYZ(i*5+j,x,y,z)
      }
    }
    this.attr.needsUpdate=true
    this.mesh.geometry.computeVertexNormals()
  }
}

export async function textures(){
  const loader=new T.TextureLoader()
  return Promise.all(people.map(async(_,i)=>{
    const maps=await Promise.all([loader.loadAsync(costumes[i]),loader.loadAsync(faces[i])])
    for(const tex of maps)tex.anisotropy=8
    return maps
  }))
}
export class Actor {
  constructor(scene,index,maps,ghost=false){
    this.id=index
    this.root=group(scene)
    this.hips=group(this.root,0,1.53)
    this.spine=group(this.hips)
    this.head=group(this.spine,0,index===2?.89:.907,index===2?.064:.103)
    this.uniforms={tint:{value:tones[index]},source:{value:v(0,2,1)},charge:{value:0},
      ghost:{value:Number(ghost)},clock:{value:0}}
    const surface=texture=>new T.ShaderMaterial({
      uniforms:{...this.uniforms,skin:{value:texture}},vertexShader,fragmentShader,side:T.DoubleSide
    })
    const mat=surface(maps[0])
    const metal=new T.MeshStandardMaterial({color:0x787675,metalness:.29,roughness:.49,emissive:0x302d2d})
    const skin=surface(maps[1])
    head(this.head,skin,index)
    const l=faceSize[index]
    if(index===0){
      for(let j=0;j<27;j++){
        const side=j%2?1:-1
        const x=side*(j*10+32),y=103+Math.abs(x)*.45
        loft(this.head,skin,[[y-94,610,3,3,x+side*(24+29*Math.sin(j*7)),29],
          [y-11,611,29,24,x+side*13,56],[y+62,631,36,26,x,68]],1081,
          {scale:l,textureWidth:1254,textureHeight:1254,segments:6})
      }
    }else if(index===1) {
      for(const side of sides)for(let j=0;j<4;j++){
        const xyz=[]
        for(let i=0;i<8;i++){
          const k=i/7
          xyz.push(v(side*(.099+.004*j+.022*Math.sin(k*5.2+j*.6+side*.61)),.321-(.23+.055*Math.cos(j*4.6))*k,.101-.063*k+.019*Math.cos(k*6+j)))
        }
        const mat=new T.MeshStandardMaterial({color:0x6e260e,roughness:.85,emissive:0x431200})
        this.head.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(xyz),19,.00114,4,false),mat))
      }
    }
    loft(this.spine,skin,[[1007,632,169,191,0,36],[1074,632,159,171,0,21],
      [1117,632,183,204,0,21],[1221,632,236,222,0,15]],3140,
      {scale:.00046,textureWidth:1254,textureHeight:1254,segments:44})
    const trim=index===1?.9:1
    loft(this.spine,mat,[[218,512,57,42,0,-24],[241,512,81,66,0,-12],[266,512,124,95,0,-7],
      [293,512,152,102],[365,512,156,127],[414,512,144,122],[493,512,132,113],
      [557,512,117*trim,89],[625,512,123*trim,91],[701,512,134,99],[741,512,108,81]],690,{atlas:[
        [512,43,246],[512,72,253],[512,112,268],[512,133],[512,143],[512,128],
        [512,114],[512,105],[512,111],[512,126],[512,97]]})
    loft(this.hips,mat,[[619,512,102,87],[652,512,148,106],[719,512,157,116],[764,512,132,101],[792,512,108,85],[817,512,58,63],[832,512,14,26]],690)
    this.arms=sides.map(s=>armModel(this.spine,mat,metal,s,index))
    this.legs=sides.map(s=>legModel(this.hips,mat,s))
    this.cloth=sides.map(s=>new Fabric(this.spine,index,s,[0x929a23,0x9d1c0a,0x2b1548][index]))
    this.fists=[v(),v()]
    this.eye=v()
    this.shadow=ghost
  }
  pose(t,p) {
    this.root.position.set(p.x,p.lift,p.z)
    this.root.rotation.y=p.yaw
    const h=1.535-p.bend
    this.hips.position.y=h
    this.spine.rotation.set(p.lean,p.twist,p.roll,'YXZ')
    this.head.rotation.set(p.nod-p.lean*.47,p.gaze-p.twist*.74,-p.roll*.43,'YXZ')
    for(const leg of this.legs) {
      const d=leg.side
      const foot=v(d*(p.stance-.154),.265-h+.086,d*p.stride)
      if(p.walk){
        const f=(p.walk+(d===1?.5:0))%1
        foot.z=f<.5?.27-f*1.08:-.27*Math.cos((f-.5)*Math.PI*2)
        foot.y+=f>.5?.178*Math.sin((f-.5)*Math.PI*2):0
      }
      solve(leg,foot,v(d*.29,.14,1),.67,.615,true)
      leg.wrist.rotation.y=d*.15
    }
    for(let j=0;j<2;j++) {
      const a=this.arms[j]
      solve(a,p.hands[j].clone(),v(a.side*.52,-1,-.52),.391,.411,false)
      this.cloth[j].flow(t,p.wind)
    }
    this.root.updateMatrixWorld(true)
    for(let j=0;j<2;j++)this.arms[j].wrist.localToWorld(this.fists[j].set(0,-.176,.02))
    this.head.localToWorld(this.eye.set(0,.186,.157))
    this.uniforms.clock.value=t
    this.uniforms.charge.value=p.charge
    this.uniforms.source.value.copy(this.fists[this.id===0?0:1])
  }
}
