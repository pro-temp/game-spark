import * as T from 'three'
import survivor from '../assets/soldier.webp'
import infected from '../assets/infected.webp'
import mutant from '../assets/mutant.webp'

// Each cross-section specifies the source row, UV centre and half-width,
// followed by depth radius and the section's lateral and forward offsets.
// Components share a bind pose. Joint motion is evaluated in the vertex shader.
export class Sculpt {
  constructor(distant=false) {
    this.distant=distant
    this.p=[]; this.uv=[]; this.bones=[]; this.indices=[]; this.shading=[]
  }
  loft(bone,sections,segments=8) {
    if (this.distant) {
      const id=Math.abs(bone)
      segments=id===4 ? 8 : id===3 ? 6 : 5
      if (sections.length>4) sections=sections.filter((row,i)=>i===0 || i===sections.length-1 || i%2===1)
    }
    let previous=-1
    for (const [v,u,w,d,x=0,z=0] of sections) {
      const start=this.p.length/3
      for (let j=0;j<segments;j++) {
        const a=2*Math.PI*j/segments
        const c=Math.cos(a),s=Math.sin(a)
        this.p.push(x+w*s,1520-v,z+d*c)
        this.uv.push((u+w*s*.971)/1024,1-v/1536)
        this.bones.push(bone)
        this.shading.push(.65+.46*Math.max(0,c)-.087*s)
        if (previous>=0) {
          const k=(j+1)%segments
          this.indices.push(previous+j,start+j,start+k,previous+j,start+k,previous+k)
        }
      }
      previous=start
    }
  }
  finish() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('bone',new T.Float32BufferAttribute(this.bones,1))
    g.setAttribute('shading',new T.Float32BufferAttribute(this.shading,1))
    g.setIndex(this.indices)
    return g
  }
}
export function ghoul(distant=false) {
  const m=new Sculpt(distant)
  m.loft(3,[[143,505,39,37,0,12],[228,506,70,63,0,13],[275,505,164,83],[369,503,149,102],[482,509,127,81],[558,509,118,71],[682,503,147,84],[774,503,134,83],[812,503,62,41]])
  m.loft(4,[[10,505,11,19,0,66],[23,505,43,49,0,67],[55,505,61,78,0,71],[100,505,64,86,0,71],[131,505,61,77,0,81],[168,505,51,68,0,84],[212,505,36,46,0,97],[224,505,15,18,0,99]],12)
  for (const i of [-1,1]) {
    m.loft(5*i,[[270,354,12,12,i*145],[311,348,42,59,i*173],[371,320,41,49,i*195],[432,290,36,42,i*214],[505,246,29,32,i*232],[523,244,12,14,i*231]])
    m.loft(6*i,[[478,261,23,26,i*231],[509,238,32,33,i*230],[548,214,40,41,i*231],[616,167,29,31,i*233],[680,119,22,24,i*236],[713,104,25,22,i*239],[761,97,38,23,i*240],[790,76,23,17,i*244]],7)
    if (!distant) for (const j of [-1,0,1]) {
      const x=i*(243+23*j)
      m.loft(6*i,[[757,89,14,16,x],[801,71,12,13,x+i*j*8,5],[847,73,10,11,x+i*j*13,12],[888-Math.abs(j)*19,78,6,9,x+i*j*13,32],[903-Math.abs(j)*21,94,1,1,x+i*j*12,66]],4)
    }
    if (!distant) m.loft(6*i,[[732,110,12,12,i*212],[786,135,9,10,i*182,8],[832,154,3,4,i*180,31]],4)
    m.loft(2*i,[[694,419,51,61,i*72],[757,420,80,88,i*80],[856,421,71,73,i*88],[939,417,71,77,i*97],[1022,406,55,64,i*108],[1107,394,55,56,i*116],[1125,394,11,11,i*117]])
    m.loft(i,[[1061,399,46,48,i*115],[1125,387,55,56,i*117],[1223,380,56,63,i*118,-12],[1305,372,57,56,i*119],[1378,374,43,43,i*121],[1434,378,41,56,i*124,5],[1476,364,54,99,i*129,31],[1517,354,45,92,i*130,33]])
  }
  return m
}
export function giant(distant=false) {
  const m=new Sculpt(distant)
  m.loft(3,[[15,514,20,12,0,-105],[65,514,127,86,0,-125],[125,515,191,126,0,-101],[217,512,261,175,0,-49],[351,512,237,166],[458,510,206,146],[565,510,180,137],[630,509,192,138],[727,509,175,123],[796,508,116,76]],18)
  m.loft(4,[[44,514,13,15,0,142],[56,514,33,43,0,151],[94,514,52,79,0,161],[124,514,53,85,0,163],[159,514,46,78,0,168],[197,514,37,63,0,174],[229,514,29,45,0,176],[248,514,9,16,0,168]],16)
  for (const i of [-1,1]) {
    for (let k=0;k<5;k+=distant?2:1) {
      const x=88+k*41
      m.loft(3,[[27+35*k,418,1,1,i*(x+61),-106],[82+31*k,406,14,13,i*(x+29),-73],[166+k*23,390,40,41,i*x,-30]],6)
    }
    m.loft(5*i,[[176,278,39,33,i*182],[226,282,76,102,i*218],[283,280,105,119,i*248],[349,251,104,113,i*278],[405,212,88,94,i*297],[481,202,83,91,i*301],[518,172,61,55,i*311]],12)
    m.loft(6*i,[[444,188,41,64,i*302],[498,151,96,106,i*310],[556,128,102,111,i*318],[616,127,95,93,i*323],[678,90,75,86,i*321],[713,89,73,83,i*323],[746,84,57,62,i*328],[805,97,83,88,i*328,9],[880,103,88,81,i*329,14],[945,90,51,55,i*328,8],[965,87,12,15,i*327]],14)
    m.loft(2*i,[[618,377,62,56,i*89],[717,375,97,109,i*100],[785,365,108,110,i*112],[916,349,128,123,i*119],[989,342,114,122,i*127],[1055,329,102,111,i*134],[1093,329,35,45,i*138]],12)
    m.loft(i,[[1006,324,87,79,i*134],[1071,325,111,114,i*136],[1167,311,122,119,i*142],[1245,310,123,116,i*152],[1306,305,75,76,i*155],[1386,308,75,88,i*157],[1444,281,94,151,i*165,56],[1497,275,96,169,i*172,61],[1512,256,75,131,i*177,65]],12)
  }
  return m
}
export function infantry(type) {
  const m=new Sculpt()
  m.loft(3,[[106,506,47,37],[165,510,56,62],[203,513,82,75],[245,511,128,91],[299,512,161,114],[443,512,151,106],[643,512,143,90],[692,507,163,99],[758,507,158,89],[821,503,96,61]],16)
  m.loft(3,[[253,513,54,41,0,85],[289,506,100,74,0,114],[352,512,123,73,0,122],[497,509,120,80,0,122],[582,512,119,85,0,118],[632,507,81,66,0,104],[646,511,34,42,0,94]],16)
  m.loft(4,[[8,512,11,19,0,-33],[15,512,43,68,0,-33],[36,512,68,97,0,-32],[60,510,80,103,0,-29],[89,509,81,106,0,-23],[111,509,81,97,0,-21],[129,511,59,71,0,-23],[161,510,46,56,0,-16]],20)
  for (const i of [-1,1]) {
    m.loft(4,[[56,582,7,12,i*75,-24],[94,581,17,39,i*79,-21],[149,580,14,29,i*78,-21],[159,581,6,12,i*77,-20]],10)
    m.loft(3,[[489,370,23,32,i*123,86],[514,376,31,53,i*130,93],[590,375,31,46,i*132,93],[612,381,23,28,i*129,89]])
    m.loft(5*i,[[252,670,24,42,i*144],[279,665,46,69,i*158],[333,675,52,63,i*175],[387,694,49,59,i*188],[429,708,49,49,i*196],[496,718,31,39,i*217],[533,734,27,32,i*222]],12)
    m.loft(6*i,[[480,723,32,34,i*214],[537,739,41,42,i*222],[591,768,36,39,i*222],[680,799,21,23,i*216],[718,801,24,26,i*211],[757,807,34,37,i*210],[807,815,24,26,i*208],[842,811,11,19,i*204]],10)
    m.loft(2*i,[[688,397,55,63,i*82],[755,415,75,95,i*85],[856,399,96,91,i*93],[944,393,86,85,i*104],[990,386,61,69,i*109],[1071,368,61,65,i*119],[1087,368,20,32,i*121]],12)
    m.loft(i,[[1007,379,45,53,i*111],[1047,371,59,65,i*116],[1145,352,69,71,i*122],[1212,351,68,66,i*128],[1301,349,44,51,i*130],[1388,346,43,57,i*132],[1448,341,47,95,i*135,-28],[1498,330,54,115,i*139,-46],[1510,330,48,106,i*140,-49]],12)
  }
  if (type==='guard' || type==='frost' || type==='phoenix' || type==='tide' || type==='fox') {
    const heavy=type==='guard'
    for (let i=0;i<m.bones.length;i++) {
      const bone=Math.abs(m.bones[i])
      if (bone===5 || bone===6) {
        // The pauldrons and sleeves occupy different regions in each skin.
        m.uv[2*i]=.5+(m.uv[2*i]-.5)*(heavy ? 1.14 : .978)
        m.p[3*i]*=heavy ? 1.14 : .963
        m.p[3*i+2]*=heavy ? 1.27 : .94
      } else if (bone===3 || bone===2) {
        m.p[3*i]*=heavy?1.13:.93
        if (bone===3 && m.p[3*i+2]>103) m.uv[i*2+1]+=.025
      } else if (bone===4 && !heavy) {
        m.p[3*i+2]*=1.13
      }
    }
  }
  if (type==='eclipse') {
    for(const side of [-1,1]) {
      m.loft(4,[[12,512,3,4,side*90],[44,512,12,15,side*84],[94,512,14,14,side*63]],6)
    }
  }
  return m
}

const vertexShader=`
attribute float bone, shading;
attribute vec4 motion;
varying vec2 coord;
varying vec2 light;
flat varying vec2 anatomy;
varying vec3 status;
mat2 turn(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main() {
  vec3 v=position;
  float boneId=abs(bone), side=sign(bone);
  float stride=motion.x, cycle=motion.y, lift=motion.z, variant=motion.w;
  float run=stride*side;
  bool sprint=variant==1.;
  float illumination=shading;
  if (boneId<=2.) {
    float bend=.43+.41*cycle*side;
    #ifdef SOLDIER
      // Feet stay planted while aiming. Only lateral travel lifts a boot.
      float weight=clamp((770.-v.y)/660.,0.,1.);
      v.x+=weight*(side*32.+stride*side*68.);
      v.y+=weight*max(0.,run)*64.;
      v.z+=weight*side*46.;
    #else
      if (boneId==1.) v.yz=turn(bend)*(v.yz-vec2(455.,0.))+vec2(455.,0.);
      v.yz=turn(-run*.53-bend*.42)*(v.yz-vec2(770.,0.))+vec2(770.,0.);
    #endif
  } else {
    if (boneId>=5.) {
      #ifdef SOLDIER
        float elbow=.89;
        float reach=.84+side*.13;
        v.x-=.49*side*max(0.,985.-v.y);
      #elif defined(BIG)
        float elbow=-.52+.14*run;
        float reach=-.06-.24*run-1.99*lift;
      #else
        float elbow=-.49-.19*cycle*side;
        float reach=-.87+run*.69+side*.27;
        if (sprint) reach+=.39;
      #endif
      if (boneId==6.) v.yz=turn(elbow)*(v.yz-vec2(1017.,0.))+vec2(1017.,0.);
      v.yz=turn(reach)*(v.yz-vec2(1216.,0.))+vec2(1216.,0.);
    }
    #ifdef SOLDIER
      float lean=-.31+lift*.045;
      v.xz=turn(-.12+.059*stride)*v.xz;
    #elif defined(BIG)
      float lean=.09-.14*lift;
      v.xz=turn(stride*.086)*v.xz;
    #else
      float lean=.21+cycle*.06+(sprint?.27:0.);
      v.xz=turn(stride*.16)*v.xz;
    #endif
    if (boneId==4.) {
      #ifdef SOLDIER
        v.yz=turn(.14)*(v.yz-vec2(1353.,0.))+vec2(1353.,0.);
      #else
        float h=1.48;
        #ifdef BIG
          h=1.26;
        #endif
        v.xy=(v.xy-vec2(0.,1385.))*h+vec2(0.,1385.);
        v.z+=45.;
        v.yz=turn(-lean-.23)*(v.yz-vec2(1383.,99.))+vec2(1383.,99.);
        v.xy=turn(.135*stride)*(v.xy-vec2(0.,1377.))+vec2(0.,1377.);
      #endif
      illumination+=.1;
    }
    v.yz=turn(lean)*(v.yz-vec2(761.,0.))+vec2(761.,0.);
    v.x+=stride*37.*(v.y-761.)/756.;
  }
  #ifdef SOLDIER
    v.y+=4.;
  #else
    v.y+=4.-stride*stride*69.;
  #endif
  vec4 p=modelMatrix*instanceMatrix*vec4(v/1520.,1.);
  gl_Position=projectionMatrix*viewMatrix*p;
  coord=uv;
  status=instanceColor;
  light=vec2(illumination,.57*smoothstep(20.,54.,-p.z));
  anatomy=vec2(variant,boneId);
}`
// A negative red channel is reserved for the short-lived death pose. Use
// skin coordinates so the burning edge stays attached as the body tumbles.
export const dissolveShader=`
  vec3 dissolve(vec3 col,vec2 uv,vec3 state) {
    if(state.b>=0.)return col;
    vec2 cell=floor(uv*vec2(68.,102.));
    float grain=fract(52.982*fract(dot(cell,vec2(.06711,.00584))));
    float ash=sin(uv.x*46.)*cos(uv.y*63.)*.11+grain*.37+uv.y*.62;
    float edge=ash+state.b*1.26+.08;
    if(edge<0.)discard;
    vec3 hot=mix(vec3(1.4,.31,.025),vec3(.27,1.,1.4),step(.5,state.g));
    return mix(col*.72,hot+vec3(.52)*grain,1.-smoothstep(.02,.17,edge));
  }
`
const fragmentShader=`
${dissolveShader}
uniform sampler2D skin;
varying vec2 coord;
varying vec2 light;
flat varying vec2 anatomy;
varying vec3 status;
void main() {
  vec3 col=texture2D(skin,coord).rgb*light.x;
  #ifndef SOLDIER
    if (anatomy.x==1.) col*=vec3(1.32,.71,.54);
    if (anatomy.x==2.) col*=vec3(.68,1.5,.7);
    if (anatomy.x==3.) col=col.bgr*vec3(.72,1.03,1.16);
    if (anatomy.x==4.) col=col*vec3(1.61,.72,.5)+vec3(.1,0.,0.);
    #ifndef ANCIENT
    if (anatomy.y==4.) {
      vec2 uv=coord*vec2(1024.,1536.);
      #ifdef BIG
        vec2 dist=vec2(abs(uv.x-514.)-24.,uv.y-1420.);
      #else
        vec2 dist=vec2(abs(uv.x-507.)-30.,uv.y-1449.);
      #endif
      col+=vec3(1.,.4,.04)*1.7*exp(-dot(dist,dist)*.011);
    }
    #endif
  #endif
  #ifdef SOLDIER
    if(anatomy.x==5.) {
      if(mod(gl_FragCoord.y,3.)<1.)discard;
      vec3 shade=vec3(.28,.03,.52)+vec3(.65,.52,.93)*col.r;
      col=shade+.14*sin(coord.y*78.)+.23*step(.55,col.r);
    }
  #endif
  col=mix(col,vec3(.22,.77,1.),status.g);
  col=mix(col,vec3(1.,.23,.04),max(0.,status.b));
  #ifndef SOLDIER
    col=dissolve(col,coord,status);
  #endif
  col=mix(col,vec3(1.,.89,.67),status.r);
  gl_FragColor=vec4(mix(col,vec3(.49,.51,.47),light.y),1.);
}`
const matrix=new T.Matrix4(), paint=new T.Color(), pivot=new T.Vector3()
const rot=new T.Quaternion(), angles=new T.Euler(), scale=new T.Vector3()
// All the variants based on a given skin share one decoded image and GPU texture.
const textures=new Map()
function surface(source) {
  if (!textures.has(source)) {
    const tex=new T.Texture()
    const ready=new T.ImageLoader().loadAsync(source).then(img=>{
      tex.image=img
      tex.anisotropy=4
      tex.needsUpdate=true
    })
    textures.set(source,{tex,ready})
  }
  return textures.get(source)
}
function upload(attribute,count) {
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(0,count*attribute.itemSize)
  attribute.needsUpdate=true
}
class Crowd {
  constructor(scene,geometry,material,size) {
    this.pose=new T.InstancedBufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('motion',this.pose)
    this.mesh=new T.InstancedMesh(geometry,material,size)
    this.mesh.setColorAt(0,paint.setRGB(0,0,0))
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.instanceColor.setUsage(T.DynamicDrawUsage)
    this.mesh.frustumCulled=false
    this.n=0
    scene.add(this.mesh)
  }
  finish() {
    const mesh=this.mesh
    mesh.count=this.n
    if (this.n) {
      upload(mesh.instanceMatrix,this.n)
      upload(mesh.instanceColor,this.n)
      upload(this.pose,this.n)
    }
    this.n=0
  }
}

function geometryFor(form) {
  return form instanceof Sculpt ? form.finish() : form
}

export class Rig {
  // A custom design can substitute a Sculpt or BufferGeometry and a texture URL
  // independently. Both use the default animation unless shaders are supplied.
  constructor(scene,kind,design={}) {
    const boss=kind==='boss', hero=kind==='soldier'
    const {
      geometry,distant,instances=hero?1:384,texture=hero ? survivor : boss ? mutant : infected,
      uniforms={},defines=hero ? {SOLDIER:1} : boss ? {BIG:1} : {},
      vertexShader:vertex=vertexShader,fragmentShader:fragment=fragmentShader
    }=design
    const form=geometry || (hero ? infantry() : boss ? giant() : ghoul())
    const material=new T.ShaderMaterial({
      uniforms:{skin:{value:null},...uniforms},
      vertexShader:vertex,fragmentShader:fragment,defines,side:T.DoubleSide
    })
    this.near=new Crowd(scene,geometryFor(form),material,instances)
    this.mesh=this.near.mesh
    this.setTexture(texture)
    // Distant walkers, runners and tanks share the animation, material and
    // texture. Their silhouettes need fewer rings and no individual fingers.
    if (distant) this.far=new Crowd(scene,geometryFor(distant),material,384)
    else if (!hero && !geometry) this.far=new Crowd(scene,(boss ? giant(true) : ghoul(true)).finish(),material,384)
  }
  setTexture(url) {
    const {tex,ready}=surface(url)
    this.mesh.material.uniforms.skin.value=tex
    this.ready=ready
    return ready
  }
  setGeometry(form) {
    const geometry=geometryFor(form)
    if (this.far) {
      const mesh=this.far.mesh
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.dispose()
      this.far=null
    }
    this.mesh.geometry.dispose()
    geometry.setAttribute('motion',this.near.pose)
    this.mesh.geometry=geometry
  }
  fall(body,h,w,variant=0) {
    const t=1-body.t/body.total
    const arc=4*t*(1-t), k=body.frozen?.3:1
    const drift=body.spin*t
    this.put(body.x+drift*k,body.s+t*(2-t)*1.4*k,h,w,body.phase+t,
      drift,.86*drift*k,0,variant,Math.max(0,.46-2*t),body.frozen?.87:0,-t,0,arc*k)
  }
  put(x,s,h,w,phase,yaw,tilt,lift,variant,flash=0,cold=0,red=0,emerge=0,air=0) {
    if (emerge>0) {
      // Vault over the side barrier and land on the collision point. Until
      // touchdown the flanker is outside the ground-based contact grid.
      const t=emerge/.55, side=Math.sign(x)
      pivot.set(x+(side*7.94-x)*Math.pow(t,.69),1.59*Math.sin(t*3.14)-t*t*t*1.31,-s-t*.54)
      tilt+=side*Math.sin(t*3.14)*.42
      yaw-=side*.79*t
    } else pivot.set(x,air*.76,-s)
    const pitch=red<0?red*(h>4?.59:1.67):0
    rot.setFromEuler(angles.set(pitch,yaw,tilt))
    matrix.compose(pivot,rot,scale.set(w,h,h))
    // A frozen front can stack several rows at the 10 m boundary. At this
    // distance the faceted ice hides fingers and fine silhouette detail.
    const detail=cold>.7?5.75:10
    const group=this.far && h<3 && s>detail ? this.far : this.near
    group.mesh.setMatrixAt(group.n,matrix)
    group.mesh.setColorAt(group.n,paint.setRGB(flash,cold,red))
    group.pose.setXYZW(group.n++,Math.sin(phase),Math.cos(phase),lift,variant)
  }
  finish() {
    this.near.finish()
    if (this.far) this.far.finish()
  }
}
