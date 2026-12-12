import * as T from 'three'
import { Rig, Sculpt, ghoul, dissolveShader } from './rig.js'
import armorSkin from '../assets/elite.webp'

const kinds=['crawler','bloater','shield','screamer']
export const isMutation=type=>kinds.includes(type)
const sides=[-1,1]

// Extrude a taper along a sequence of joints. Each section maps back to a
// patch of tendon, skin or bone on the same texture used for normal infected.
function sinew(m,bone,sections,segments=6) {
  if (m.distant) segments=4
  let previous=-1
  const path=sections.map(([x,y,z])=>new T.Vector3(x,y,z))
  for (let i=0;i<path.length;i++) {
    const [x,y,z,r,u,v,w]=sections[i]
    const start=m.p.length/3
    const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(i-1,0)]).normalize()
    const across=new T.Vector3(0,.54,1).cross(axis).normalize()
    const up=axis.clone().cross(across)
    for (let j=0;j<segments;j++) {
      const a=j*Math.PI*2/segments, s=Math.sin(a), c=Math.cos(a)
      const n=across.clone().multiplyScalar(s).addScaledVector(up,c)
      m.p.push(x+r*n.x,y+r*n.y,z+r*n.z)
      m.uv.push((u+w*s)/1024,1-v/1536)
      m.bones.push(bone)
      m.shading.push(.65+.57*Math.max(0,.73*n.z+.59*n.y-.33*n.x))
      if (previous>=0) {
        const k=(j+1)%segments
        m.indices.push(previous+j,start+j,start+k,previous+j,start+k,previous+k)
      }
    }
    previous=start
  }
}

function crawler(distant) {
  const m=new Sculpt(distant)
  sinew(m,3,[[0,303,-471,12,503,698,13],[0,351,-364,115,503,610,88],[0,328,-184,132,509,520,98],
    [0,375,11,151,503,388,129],[0,411,132,167,503,306,128],[0,454,276,93,505,232,62]],10)
  const head=m.p.length
  m.loft(4,[[11,505,12,22],[29,505,48,58],[78,505,63,82],[117,505,61,84],
    [154,505,52,71],[198,505,44,54],[221,505,21,25]],10)
  for (let j=head;j<m.p.length;j+=3) {
    m.p[j]*=1.87
    m.p[j+1]=(m.p[j+1]-1408)*1.58+426
    m.p[j+2]=m.p[j+2]*1.65+348
  }
  for (const sign of sides) {
    for (let pair=0;pair<3;pair++) {
      const bone=(pair+5)*sign, z=139-pair*207
      const out=sign*(pair===0?595:546-pair*28)
      const reach=pair===0?348:pair===1?-59:-257
      sinew(m,bone,[
        [sign*76,360,z,65,351,315,31],
        [sign*183,438,z+reach*.09,83,329,372,37],
        [sign*306,526,z+reach*.22,69,285,443,34],
        [sign*383,531,z+reach*.38,47,243,510,26],
        [sign*447,418,z+reach*.58,58,214,548,36],
        [out,154,z+reach,31,115,681,17],
        [out,102,z+reach,44,92,752,28],
        [out,81,z+reach,26,89,785,22]
      ],7)
      for(const j of distant ? [0] : [-1,0,1]) {
        sinew(m,bone,[
          [out+j*24,118,z+reach,17,92,755,13],
          [out+j*41,71,z+reach+44,14,72,811,9],
          [out+j*58,42,z+reach+68,10,69,859,8],
          [out+j*67,3,z+reach+126-Math.abs(j)*36,2,94,899,2]
        ],4)
      }
      sinew(m,bone,[
        [sign*323,503,z+reach*.26,38,269,451,21],
        [sign*418,594,z+reach*.21,19,302,414,13],
        [sign*488,621,z+reach*.06,2,311,375,2]
      ],5)
    }
    for (let j=0;j<4;j+=distant?2:1) {
      const z=121-j*119
      sinew(m,3,[[sign*58,414,z,41,345,321,27],
        [sign*75,529,z-21,21,306,409,18],
        [sign*106,618-j*16,z-108,1,257,472,1]],5)
    }
  }
  return m
}

function cyst(m,x,y,z,r) {
  const segments=m.distant ? 5 : r>68 ? 8 : 6
  for (let i=0;i<=5;i++) {
    const phi=i*Math.PI/5, ring=m.p.length/3
    for (let j=0;j<segments;j++) {
      const a=j*2*Math.PI/segments
      const nx=Math.sin(phi)*Math.sin(a),ny=Math.cos(phi),nz=Math.sin(phi)*Math.cos(a)
      const bump=r*(1+.079*Math.sin(nx*7+ny*5+x)*Math.sin(nz*5+y))
      m.p.push(x+bump*nx,y+bump*ny,z+bump*nz)
      m.uv.push(nx,ny)
      m.shading.push(nz)
      m.bones.push(8)
      if(i) {
        const k=(j+1)%segments
        m.indices.push(ring-segments+j,ring+j,ring+k,ring-segments+j,ring+k,ring-segments+k)
      }
    }
  }
}
function bloater(distant) {
  const m=ghoul(distant)
  for (let j=0;j<m.p.length;j+=3) {
    const bone=Math.abs(m.bones[j/3]),y=m.p[j+1]
    if (bone===3) {
      const gut=Math.max(0,1-((y-937)/358)**2)
      m.p[j]*=1.36+1.25*gut
      m.p[j+2]=m.p[j+2]*(1.73+1.31*gut)+gut*59
    } else if (bone>=5) {
      m.p[j]*=1.49
      m.p[j+2]*=1.55
    } else if (bone<=2) {
      m.p[j]*=1.43
      m.p[j+2]*=1.26
    }
  }
  for (const b of [[-214,1289,69,121],[-303,1216,42,71],[-135,1278,166,68],
    [208,1204,151,88],[131,1137,222,64],[278,1164,129,48],
    [-139,923,267,98],[-226,872,206,58],[31,888,303,127],[150,931,244,56],
    [-49,1012,286,47],[183,796,205,79],[217,1263,55,69],[-71,1007,266,33],[-263,1013,137,51],[249,863,184,43]]) if (!distant || b[3]>=65) cyst(m,...b)
  return m
}

function screamer(distant) {
  const m=ghoul(distant)
  for (let j=0;j<m.p.length;j+=3) {
    const b=Math.abs(m.bones[j/3])
    if (b===4) {
      const jaw=Math.max(0,1410-m.p[j+1])
      m.p[j+1]+=80-jaw*.76
      m.p[j]*=1.09+jaw*.003
      m.p[j+2]+=jaw*.44
    } else if (b===3) {
      const neck=Math.max(0,m.p[j+1]-1216)
      m.p[j+1]+=neck*.54
      m.p[j]*=.78
    }
  }
  for (const i of sides) for(let j=0;j<4;j++) {
    const xx=i*(231+j*83), yy=1629-j*104
    sinew(m,9*i,[[i*61,1042,-19,46,332,322,29],[i*(156+j*27),1105,-45,33,290,404,29],
      [xx*.94,yy-183,-131,29,248,505,27],[xx,yy-114,-184,19,198,559,15],
      [xx-i*36,yy-28,-162,13,136,669,7],[xx-i*65,yy,-115,7,102,713,4],
      [xx-i*78,yy+33,-81,1,118,715,1]],6)
  }
  return m
}

// A bent and notched riot shield. The viewing slot, rivets and chipped paint
// are baked once into its material. Losing the last point of armour removes
// all the shield faces without a draw call for each enemy.
function plate() {
  const c=document.createElement('canvas')
  c.width=288;c.height=384
  const p=c.getContext('2d')
  p.fillStyle='#33434c';p.fillRect(0,0,288,384)
  for(let i=0;i<90;i++) {
    p.fillStyle=i%2?'#9e6b411f':'#080a0f14'
    p.fillRect(Math.random()*288,Math.random()*384,Math.random()*28,Math.random()*82)
  }
  for(const y of [9,317]) {
    p.fillStyle='#171c22';p.fillRect(0,y,288,57)
    p.fillStyle='#eeaa39'
    for(let i=-1;i<6;i++) {
      const x=i*59
      p.beginPath();p.moveTo(x,y);p.lineTo(x+27,y);p.lineTo(x+58,y+57);p.lineTo(x+31,y+57);p.fill()
    }
  }
  p.strokeStyle='#14191e';p.lineWidth=14;p.strokeRect(8,7,272,370)
  p.strokeStyle='#a3ada7';p.lineWidth=4;p.strokeRect(14,12,260,359)
  p.fillStyle='#111821';p.fillRect(37,89,212,48)
  p.fillStyle='#aeb9ad';p.fillRect(39,138,208,3)
  p.fillStyle='#72c7eb';p.fillRect(49,101,189,12)
  p.fillStyle='#122431';p.fillRect(59,111,174,10)
  p.lineWidth=15;p.strokeStyle='#eae1bd'
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3-Math.PI*.5
    p.beginPath()
    p.arc(144+38*Math.cos(a),232+38*Math.sin(a),31,a+.42,a+Math.PI*2-.42)
    p.stroke()
  }
  p.strokeStyle='#121b1f';p.lineWidth=5
  for(const x of [27,260])for(const y of [27,81,155,222,301,356]){
    p.fillStyle='#b7afa1'
    p.beginPath();p.arc(x,y,6,0,Math.PI*2);p.fill();p.stroke()
  }
  for(let j=0;j<7600;j++){
    p.fillStyle=j%2?'#16151085':'#f9f5c541'
    p.fillRect(Math.random()*288,Math.random()*384,1+Math.random()*4,1+Math.random()*2)
  }
  for(let j=0;j<42;j++){
    const x=Math.random()*288,y=Math.random()*384
    p.fillStyle='#a9b8b2';p.beginPath();p.arc(x,y,5,0,Math.PI*2);p.fill()
    p.fillStyle='#19191b';p.beginPath();p.arc(x,y+2,4.8,0,Math.PI*2);p.fill()
  }
  return new T.CanvasTexture(c)
}
function guard(distant) {
  const m=new Sculpt(distant)
  m.loft(3,[[137,512,75,86],[169,512,158,117],[258,512,209,158],[361,512,203,161],
    [529,512,183,128],[612,512,179,126],[632,511,221,158],[715,511,219,142],
    [753,511,166,111],[834,511,93,61]],12)
  m.loft(4,[[8,512,13,26,0,66],[18,512,37,54,0,66],[45,512,66,103,0,61],
    [84,512,83,118,0,83],[115,512,90,111,0,88],[135,512,92,96,0,92],
    [151,512,48,76,0,111],[181,512,46,64,0,114],[205,512,19,36,0,126]],14)
  for(const i of sides) {
    // Plate shoulders above the upper arm, segmented bracers and a gauntlet.
    const u=(n)=>i<0?n:1024-n
    m.loft(i*5,[[148,u(326),19,29,i*168],[183,u(290),66,74,i*211],
      [233,u(260),92,123,i*249],[307,u(227),111,132,i*271],
      [386,u(203),96,119,i*289],[456,u(179),81,93,i*307],
      [521,u(151),72,81,i*322],[548,u(149),36,39,i*327]],10)
    m.loft(i*5,[[203,u(278),72,101,i*241],[253,u(251),97,141,i*264],
      [306,u(225),123,137,i*277],[356,u(211),113,136,i*291],[381,u(206),86,114,i*296]],9)
    m.loft(i*6,[[461,u(151),43,62,i*313],[516,u(135),81,94,i*326],
      [590,u(123),107,119,i*333],[667,u(104),84,92,i*338],
      [713,u(91),77,86,i*338],[756,u(91),61,62,i*331],
      [837,u(106),88,99,i*322,12],[894,u(99),71,77,i*321,16],
      [952,u(93),36,38,i*317,19],[962,u(91),9,11,i*315,21]],10)
    m.loft(i*2,[[705,u(388),79,93,i*96],[761,u(389),99,106,i*103],
      [841,u(365),121,139,i*116],[949,u(352),118,112,i*133],
      [1001,u(348),103,109,i*143],[1073,u(339),94,97,i*144],
      [1115,u(336),54,53,i*148]],9)
    m.loft(i,[[1045,u(333),69,77,i*141],[1086,u(323),82,101,i*149],
      [1172,u(312),109,112,i*156],[1253,u(306),113,114,i*163],
      [1301,u(298),71,73,i*167],[1394,u(293),68,86,i*169],
      [1468,u(273),89,138,i*172,38],[1516,u(271),94,148,i*177,42]],9)
    m.loft(i,[[1014,u(337),61,53,i*141,82],[1069,u(326),69,65,i*146,99],
      [1154,u(327),55,54,i*151,88],[1183,u(321),32,24,i*154,62]],7)
  }
  const widths=[[-310,989,111],[-310,1109,129],[-265,1138,131],[-184,1122,135],
    [-153,1157,139],[257,1157,131],[309,1102,118],[310,286,310],[279,318,329],
    [239,238,329],[-196,238,329],[-242,341,302],[-311,292,302],[-310,749,214],
    [-229,818,194],[-310,827,191]]
  const add=(x,y,z,light)=>{
    m.p.push(x,y,z+248)
    m.bones.push(11)
    m.shading.push(light)
    m.uv.push(.5+x/620,(y-238)/919)
  }
  const root=m.p.length/3
  add(0,733,294,1.3)
  for (const [x,y,z] of widths) add(x,y,z,x<0?1.08:.76)
  for (let j=0;j<widths.length;j++) {
    const a=root+1+j,b=root+1+(j+1)%widths.length
    m.indices.push(root,a,b)
    const n=m.p.length/3
    for(const k of [j,(j+1)%widths.length]) {
      const [x,y,z]=widths[k]
      add(x,y,z,.53)
      add(x,y,z-51,.27)
    }
    m.indices.push(n,n+1,n+2,n+2,n+1,n+3)
  }
  return m
}

const vertexShader=`
attribute float bone, shading;
attribute vec4 motion;
varying vec2 coord;
varying vec3 status;
flat varying float part;
varying vec4 light;
mat2 spin(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main() {
  float stepPhase=motion.x, cycle=motion.y, action=motion.z, pulse=motion.w;
  float id=abs(bone), side=sign(bone);
  float stride=stepPhase*side;
  vec3 v=position;
  float lit=shading;
  #ifdef CRAWLER
    // Alternating tripod gait. The left front and rear claws are on the ground
    // at the same time as the right middle one. The body lifts on the pounce.
    if (id>=5.) {
      float planted=(id==6.?-1.:1.)*side;
      float limb=smoothstep(155.,510.,abs(v.x));
      v.z+=limb*stepPhase*planted*143.;
      v.y+=limb*max(0.,cycle*planted)*137.;
      v.x-=side*limb*max(0.,cycle*planted)*54.;
      if (id==5.) v.z+=action*137.*limb;
    } else if (id==4.) {
      v.yz=spin(-.38-action*.21)*(v.yz-vec2(423.,355.))+vec2(423.,355.);
      v.xy=spin(cycle*.178)*(v.xy-vec2(0.,418.))+vec2(0.,418.);
      lit+=.17;
    }
    v.x+=sin(v.z*.0032+cycle)*44.;
    v.y+=sin(stepPhase*3.1)*17.*smoothstep(30.,301.,v.y)+action*261.;
  #else
    if (id<=2.) {
      float bend=.45+.4*cycle*side;
      if (id==1.) v.yz=spin(bend)*(v.yz-vec2(448.,0.))+vec2(448.,0.);
      v.yz=spin(-stride*.55-bend*.42)*(v.yz-vec2(761.,0.))+vec2(761.,0.);
    } else {
      #ifdef SCREAMER
        float lean=.157+cycle*.048-action*.34;
        float reach=-.38+stride*.4;
        if (id==9.) {
          v.x+=side*action*(v.y-1040.)*.267;
          v.x+=cycle*max(0.,v.y-1193.)*.091;
          v.z+=stepPhase*64.;
        }
      #elif defined(SHIELD)
        float lean=.108;
        float reach=action>0.?-.43:-.75+stride*.4;
        if (id==11.) {
          if(action<=0.) { gl_Position=vec4(2.,2.,2.,1.);return; }
          v.z+=cycle*18.-instanceColor.r*87.;
          v.xz=spin(stepPhase*.06)*v.xz;
        }
      #else
        float lean=.087+cycle*.044;
        float reach=-.12+stride*.33;
        if (id==3. || id==8.) {
          float swell=1.+action*.21+.034*pulse;
          v.xz*=swell;
          v.y+=action*54.;
        }
      #endif
      if (id==5.||id==6.) {
        float elbow=-.59-.17*cycle*side;
        if (id==6.) v.yz=spin(elbow)*(v.yz-vec2(1017.,0.))+vec2(1017.,0.);
        v.yz=spin(reach)*(v.yz-vec2(1216.,0.))+vec2(1216.,0.);
        #ifdef SCREAMER
          v.xy=spin(side*(.49+action*1.18+.13*cycle))*(v.xy-vec2(182.*side,1207.))+vec2(182.*side,1207.);
        #endif
      }
      if (id==4.) {
        #ifdef SHIELD
          float headScale=1.26;
        #else
          float headScale=1.55;
        #endif
        v.xy=(v.xy-vec2(0.,1391.))*headScale+vec2(0.,1391.);
        v.z+=57.;
        v.yz=spin(-lean-.27)*(v.yz-vec2(1383.,99.))+vec2(1383.,99.);
        #ifdef SCREAMER
          v.y-=max(0.,1418.-v.y)*action*.59;
          v.z+=action*66.;
        #endif
        lit+=.19;
      }
      v.yz=spin(lean)*(v.yz-vec2(761.,0.))+vec2(761.,0.);
      v.x+=stepPhase*31.*(v.y-761.)/756.;
    }
    v.y+=6.-stepPhase*stepPhase*62.;
  #endif
  vec4 world=modelMatrix*instanceMatrix*vec4(v/1520.,1.);
  gl_Position=projectionMatrix*viewMatrix*world;
  coord=uv;
  status=instanceColor;
  part=id;
  light=vec4(lit,.57*smoothstep(20.,54.,-world.z),action,pulse);
}
`
const fragmentShader=`
${dissolveShader}
uniform sampler2D skin;
#ifdef SHIELD
  uniform sampler2D metal;
#endif
varying vec2 coord;
varying vec3 status;
flat varying float part;
varying vec4 light;
void main() {
  vec3 color=texture2D(skin,coord).rgb*light.x;
  float action=light.z, pulse=light.w;
  #ifdef CRAWLER
    color*=vec3(1.19,.639,.61);
    if(part==3.) color*=vec3(.88,.77,.71);
    if(part==4.) color*=vec3(.90,1.26,1.19);
  #elif defined(BLOATER)
    if(part==8.) {
      vec3 n=normalize(vec3(coord,light.x));
      vec2 s=vec2(.492,.75)+coord*vec2(.046,.067);
      float vein=texture2D(skin,s).r;
      float highlight=max(dot(n,vec3(-.38,.63,.68)),0.);
      float glow=.74+pulse*.087+action*.54;
      float scar=texture2D(skin,s.yx*1.21+coord*.054).r;
      color=mix(vec3(.26,.039,.008),vec3(1.68,.489,.033),vein*glow);
      color*=.47+highlight*.65+scar*.48;
      color+=vec3(1.,.903,.719)*pow(highlight,28.)*.83;
    } else {
      color*=vec3(1.09,1.12,.765);
      color+=vec3(.93,.23,.014)*action*(.26+pulse*.18);
    }
  #elif defined(SHIELD)
    if(part==11.) {
      color=texture2D(metal,coord).rgb*light.x;
      float tear=abs(fract(coord.y*4.54+sin(coord.x*12.)*.095+sin(coord.x*74.)*.058)-.5);
      if(tear<.06*(1.-action)) color*=.15;
    } else color*=vec3(.91,.98,1.13);
  #else
    float glow=.5+.21*pulse+action*.65;
    color=mix(color,color.bgr,.64)*vec3(1.19,.89,1.379);
    if(part==9.) color+=vec3(.31,.059,.41)*glow;
    if(part==4.) {
      vec2 throat=(coord*vec2(1024.,1536.)-vec2(507.,1374.))/vec2(17.,28.);
      color+=vec3(.92,.49,1.7)*glow*exp(-dot(throat,throat));
    }
  #endif
  if (part==4.) {
    vec2 dist=(coord*vec2(1024.,1536.)-vec2(507.,1449.));
    dist.x=abs(dist.x)-30.;
    #ifdef SCREAMER
      vec3 eyes=vec3(.77,.52,1.);
    #elif defined(SHIELD)
      dist=coord*vec2(1024.,1536.)-vec2(512.,1423.);
      dist.x=abs(dist.x)-26.;
      vec3 eyes=vec3(.26,.726,1.);
    #else
      vec3 eyes=vec3(1.,.276,.044);
    #endif
    color+=eyes*1.57*exp(-dot(dist,dist)*.009);
  }
  color=mix(color,vec3(.24,.75,1.),status.g);
  color=mix(color,vec3(.78,.32,1.),max(0.,status.b));
  color=dissolve(color,coord,status);
  color=mix(color,vec3(1.,.89,.67),status.r);
  gl_FragColor=vec4(mix(color,vec3(.49,.51,.47),light.y),1.);
}
`

// A low, violet pulse at the screamer's feet. The outward-moving, full-radius
// wave is emitted by the damage simulation and shares its timing with the buff.
function voice(scene) {
  const ring=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 p;
      varying float strength;
      void main(){
        p=position.xy*2.;
        strength=instanceColor.r;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec2 p;
      varying float strength;
      void main(){
        float r=length(p);
        float arc=1.-smoothstep(.014,.11,abs(r-.71));
        float core=max(0.,1.-r);
        gl_FragColor=vec4(.57,.204,1.,(.75*arc+.51*core)*strength);
      }
    `
  }),384)
  ring.setColorAt(0,new T.Color(0,0,0))
  ring.frustumCulled=false
  ring.count=0
  scene.add(ring)
  return ring
}
const ringMatrix=new T.Matrix4(), tone=new T.Color(), ringMatrixScale=new T.Vector3()
export class Mutations {
  constructor(scene) {
    const variant=(name,shape,uniforms={},texture)=>new Rig(scene,'ghoul',{
      vertexShader,fragmentShader,texture,geometry:shape(false),distant:shape(true),uniforms,defines:{[name]:1}
    })
    this.crawler=variant('CRAWLER',crawler)
    this.bloater=variant('BLOATER',bloater)
    this.shield=variant('SHIELD',guard,{metal:{value:plate()}},armorSkin)
    this.screamer=variant('SCREAMER',screamer)
    this.ring=voice(scene)
    this.ready=Promise.all([this.crawler.ready,this.shield.ready])
  }
  draw(g) {
    const ring=this.ring
    ring.count=0
    for(const m of g.targets) {
      if (!isMutation(m.type)) continue
      let height,width,action
      let phase=m.phase
      let yaw=Math.max(-.34,Math.min(.34,(g.hero.x-m.x)*.044))
      let pulse=Math.sin(m.age*7)
      if (m.type==='crawler') {
        height=2.12;width=2.02
        action=m.pounce===null ? 0 : Math.sin(Math.PI*Math.min(1,Math.max(0,6.5-m.s)/5.9))
        yaw+=m.pounce===null ? Math.sin(m.phase*.34)*.355 : 0
      } else if(m.type==='bloater') {
        height=2.39;width=2.85
        action=m.fuse>0 ? 1-.85*m.fuse : 0
        pulse=Math.sin(m.age*(m.fuse>0?24:6))
        phase*=.88
      } else if(m.type==='shield') {
        width=2.53;height=2.53
        action=m.armor/m.armorMax
        yaw*=.42
      } else {
        height=2.41;width=2.61
        action=Math.min(1,m.howl*4)
        const r=2.01+pulse*.23+action*1.26
        ringMatrix.makeRotationX(-Math.PI/2).scale(ringMatrixScale.set(r,r,1)).setPosition(m.x,.04,-m.s)
        ring.setMatrixAt(ring.count,ringMatrix)
        ring.setColorAt(ring.count++,tone.setRGB(.61+pulse*.17+action*.44,0,0))
      }
      this[m.type].put(m.x,m.s,height,width,phase,yaw,.037*Math.sin(phase),action,pulse,
        m.flash*m.flash*.43,m.frozen?.79:m.slow>0?.57:0,m.boost>0?.18:0,m.emerge)
    }
    for (const m of g.fx.fallen) {
      if(m.type==='crawler') this.crawler.fall(m,2.12,2.02)
      else if(m.type==='bloater') this.bloater.fall(m,2.39,2.85)
      else if(m.type==='shield') this.shield.fall(m,2.53,2.53)
      else if(m.type==='screamer') this.screamer.fall(m,2.41,2.61)
    }
    if (ring.count) {
      ring.instanceMatrix.clearUpdateRanges()
      ring.instanceColor.clearUpdateRanges()
      ring.instanceMatrix.addUpdateRange(0,ring.count*16)
      ring.instanceColor.addUpdateRange(0,ring.count*3)
      ring.instanceMatrix.needsUpdate=true
      ring.instanceColor.needsUpdate=true
    }
    for (const type of kinds) this[type].finish()
  }
}
