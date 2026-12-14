import * as T from 'three'
import { Model } from './mesh.js'
import { wheelCount,wheelX,wheelTravel } from './legend-skills.js'
import { skillReach } from './combat-range.js'

const {sin,cos,PI}=Math
const tau=PI*2,gold=0xffc34e,ice=0x66ccff,navy=0x10296d
const sat=x=>Math.min(1,Math.max(0,x))

// Paint the enamel and engraving once. Hands, bezel teeth, wheels and the
// wings are separate moving solids and cast their own highlights.
function enamel(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  c.translate(512,512)
  const bg=c.createRadialGradient(0,0,24,0,0,509)
  for(const [at,color] of [[0,'#11306b'],[.36,'#021334'],[.66,'#24509a'],[.69,'#030f33'],[.9,'#0f2571'],[1,'#03091d']])bg.addColorStop(at,color)
  c.fillStyle=bg
  c.fillRect(-512,-512,1024,1024)
  for(let i=0;i<580;i++){
    const a=i*2.399963,r=Math.sqrt(i/580)*486
    const d=1+((i*.315)%1)*2
    c.fillStyle=i%3?'#bfedff':'#ffda76'
    c.fillRect(cos(a)*r,sin(a)*r,d,d)
  }
  const alloy=c.createLinearGradient(-349,-440,311,488)
  for(const [k,tint] of ['#a86723','#fff7b3','#bd6a1d','#ffed84','#fff8d3','#e89638','#fff5b4'].entries())alloy.addColorStop(k/6,tint)
  function ring(r,w,color=alloy){
    c.beginPath()
    c.arc(0,0,r,0,tau)
    c.lineWidth=w
    c.strokeStyle=color
    c.stroke()
  }
  for(const [r,w] of [[506,17],[486,4],[460,5],[359,7],[343,4],[311,2],[180,5],[96,4]])ring(r,w)
  ring(326,3,'#97f8ff')
  c.fillStyle=alloy
  c.font='bold 80px Georgia,"Times New Roman",serif'
  c.textAlign='center'
  c.textBaseline='middle'
  for(const hour of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
    c.fillRect(-5,-501,10,38)
    c.save()
    c.translate(0,-406)
    c.scale(.87,1)
    c.fillText(hour,0,4)
    c.restore()
    c.strokeStyle='#ffc94a'
    c.lineWidth=3.4
    c.beginPath()
    c.moveTo(0,-317)
    c.quadraticCurveTo(11,-191,132,-77)
    c.lineTo(0,-254)
    c.lineTo(-132,-77)
    c.quadraticCurveTo(-11,-191,0,-317)
    c.stroke()
    c.beginPath()
    c.moveTo(0,-344);c.lineTo(12,-320);c.lineTo(0,-285);c.lineTo(-12,-320)
    c.fill()
    for(let j=0;j<5;j++){
      c.fillRect(-2,-479,4,19)
      c.fillRect(-2,-333,4,14)
      c.rotate(tau/60)
    }
  }
  const tex=new T.CanvasTexture(canvas)
  tex.anisotropy=4
  return tex
}

const metalVertex=`
  attribute vec3 tint;
  uniform float age,pulse,burst;
  varying vec3 c,n,eye,pos;
  void main(){
    vec3 p=position;
    #ifdef PLUMAGE
      float reach=smoothstep(2.1,11.,abs(p.x));
      float beat=age*3.47-abs(p.x)*.61+p.y*.24;
      p.y+=reach*(sin(beat)*.42+.21*pulse+.45*burst);
      p.z+=reach*(.6*cos(beat)+burst*1.5);
    #endif
    pos=p;
    c=tint;
    n=normalMatrix*normal;
    vec4 loc=modelViewMatrix*vec4(p,1.);
    eye=-loc.xyz;
    gl_Position=projectionMatrix*loc;
  }
`
const metalFragment=`
  varying vec3 c,n,eye,pos;
  uniform float fade,age,pulse,burst;
  void main(){
    vec3 N=normalize(n),E=normalize(eye);
    vec3 R=reflect(-E,N);
    float fres=1.-abs(dot(N,E));
    float band=.5+.5*cos(R.y*7.+pos.y*.81+age*2.);
    float beam=pow(.5+.5*cos(abs(pos.x)*.79-pos.y*.48-age*3.8),15.);
    float sun=pow(max(0.,dot(R,normalize(vec3(-.43,.42,.81)))),16.);
    vec3 color=c*(.66+.37*N.y+band*.51+beam*.31);
    color+=vec3(1.,.85,.55)*(sun+.19*pow(band,7.)+.12*pulse);
    color+=vec3(.49,.78,1.)*fres*fres+.28*burst;
    gl_FragColor=vec4(color,fade);
  }
`

function gear(teeth,hollow){
  const m=new Model()
  // Tapered teeth on a rim of overlapping, bevelled plates.
  for(let i=0;i<teeth;i++){
    const a=i*tau/teeth,x=cos(a),y=sin(a)
    m.add('box',0xf4a836,.95*x,.95*y,0,.115,6.27/teeth,.109,0,0,a)
    m.add('box',0xffdf85,1.02*x,1.02*y,0,.115,2.73/teeth,.093,0,0,a)
    m.add('box',navy,.938*x,.938*y,.062,.042,6.15/teeth,.03,0,0,a)
    if(i%2===0)m.add('rock',gold,.947*x,.947*y,.087,.046,.046,.046)
  }
  if(!hollow){
    for(let i=0;i<8;i++){
      const a=i*PI/4
      m.add('box',gold,.52*cos(a),.52*sin(a),0,.87,.094,.09,0,0,a)
    }
    m.add('disc',gold,0,0,.06,.61,.13,.61,PI/2)
    m.add('disc',navy,0,0,.14,.46,.07,.46,PI/2)
    m.add('rock',ice,0,0,.18,.31,.31,.26)
  }
  return m.build()
}

function hand(){
  return new Model().add('box',0xffe787,0,1.08,0,.086,3.62,.11)
    .add('rock',gold,0,1.53,.007,.46,2.3,.145)
    .add('rock',navy,0,1.53,.089,.19,1.71,.056)
    .add('spike',0xffec9b,0,2.87,.034,.28,.76,.14)
    .add('disc',gold,0,-.67,.02,.52,.11,.52,PI/2)
    .add('disc',navy,0,-.67,.08,.32,.051,.32,PI/2)
    .add('rock',ice,0,-.67,.11,.21,.21,.11).build()
}

// Each flight feather has a curved, raised spine, a pair of blue vanes,
// and polished edges. Overlap three staggered fans around each hinge.
function plumage(){
  const v=[],colors=[],index=[],c=new T.Color()
  const bands=[[-1,-.08,0xffde82],[-.87,.025,0xffab38],[-.73,.074,0x234898],[-.18,.13,0x3667bc],
    [0,.23,0xfff5b0],[.19,.13,0xffc044],[.44,.087,0xe38221],[.86,.042,0xffd772],[1,-.08,0xfffbd2]]
  const stride=bands.length
  for(const side of [-1,1])for(let layer=0;layer<3;layer++){
    const n=10-layer*2
    for(let i=0;i<n;i++){
      const f=i/(n-1), reach=1-layer*.258
      const dx=(9.3-4.9*f**1.47)*reach,dy=(2.89-6.8*f-.44*layer)*reach
      const bend=(1.58-f*.81)*reach
      for(let j=0;j<=14;j++){
        const t=j/14,s=sin(PI*t)
        const r=(.018+.52*s**.69)*(1-layer*.13)
        const x=2.19+dx*t+.67*s
        const y=.68-.51*layer+dy*t-bend*s
        const a=Math.atan2(dy-bend*PI*cos(t*PI),dx+.67*PI*cos(t*PI))
        const z=layer*.37-1.09+f*.21+.21*s
        for(let k=0;k<stride;k++){
          const [w,h,tint]=bands[k]
          const p=v.length/3
          v.push((x-sin(a)*r*w)*side,y+cos(a)*r*w,z+h*r*2)
          c.set(tint).convertLinearToSRGB()
          colors.push(c.r,c.g,c.b)
          if(!j||!k)continue
          const q=p-stride
          if(side>0)index.push(q-1,p-1,p,q-1,p,q)
          else index.push(q-1,p,p-1,q-1,q,p)
        }
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geometry.setAttribute('tint',new T.Float32BufferAttribute(colors,3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

function wheel(l,x,y,s,r,t,amount,low){
  const n=low?12:24
  for(let j=0;j<n;j++){
    const a=t+j*tau/n,b=a+tau/n
    const u=x+cos(a)*r,v=y+sin(a)*r
    l.line(u,v,s,x+r*cos(b),y+r*sin(b),s,.077,gold,.93*amount)
    if(j%(n/12)===0)l.line(u,v,s,x+cos(a)*r*1.28,y+sin(a)*r*1.28,s,.088,gold,amount)
    if(j%(n/4)===0)l.trail(x,y,s,u,v,s,.054,ice,.86*amount)
  }
  l.star(x,y,s,r*.74,r*.94,ice,amount,t)
}

// As the hands reverse, the rays converge on the player. The ground
// clock expands out from the point at which health was restored.
function reverse(l,x,t,heat,low){
  const n=low?24:48
  for(let i=0;i<n;i++){
    const a=i*tau/n-t*4,b=a+tau/n
    const f=1-sat(t*(1.1+.31*sin(i)))
    const r=.97+f*6.9,c=i%2?gold:ice
    const s=4+sin(a)*r*.45,y=2.12+cos(a)*r
    const px=x+sin(a)*r
    if(y>.1)l.trail(px+3.9*sin(a),y+3.9*cos(a),s+4.2,px,y,s,.126,c,heat)
    const width=1.19+t*6.82
    const u=x+cos(a)*width,v=sin(a)*width
    l.line(u,.13,v,x+cos(b)*width,.13,sin(b)*width,.093,gold,heat)
    if(i%(n/12)===0)l.star(u,.15,v,.26,.58,ice,heat,a)
  }
  l.trail(x,9,0,x,.04,0,.59,gold,heat)
  l.light(x,0,4,4,ice,heat)
}

export class ClockCourt{
  constructor(scene,uniforms){
    const root=this.group=new T.Group()
    scene.add(root)
    const material=new T.ShaderMaterial({uniforms,vertexShader:metalVertex,fragmentShader:metalFragment,transparent:true})
    const wings=new T.ShaderMaterial({uniforms,vertexShader:metalVertex,fragmentShader:metalFragment,
      defines:{PLUMAGE:1},transparent:true})
    const mesh=(geo,mat=material)=>{
      const m=new T.Mesh(geo,mat)
      root.add(m)
      return m
    }
    this.wings=mesh(plumage(),wings)
    const face=new T.MeshBasicMaterial({map:enamel(),transparent:true})
    face.map.colorSpace=T.SRGBColorSpace
    this.dial=mesh(new T.CircleGeometry(3.08,100),face)
    this.rim=mesh(gear(60,true))
    this.rim.scale.setScalar(3.26)
    this.rim.position.z=-.02
    const needle=hand()
    this.minute=mesh(needle)
    this.hour=mesh(needle)
    this.minute.position.z=.26
    this.hour.position.z=.59
    this.hour.scale.set(1.38,.7,.91)
    mesh(new Model().add('disc',gold,0,0,.76,.8,.29,.8,PI/2)
      .add('disc',navy,0,0,.93,.65,.11,.65,PI/2)
      .add('rock',0x319bff,0,0,1,.54,.54,.47).build())
    const cog=gear(20,false)
    this.cogs=[]
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const m=mesh(cog)
      this.cogs.push({side,i,m})
    }
  }
  passive(g,l,low){
    const c=g.chrono,w=c.wave,t=g.time
    const count=wheelCount(c)
    for(let i=0;i<count;i++){
      const a=t*1.3+i*tau/3
      wheel(l,g.hero.x+cos(a)*1.29,2.05+sin(a)*.69,-.28+.22*sin(a),.316,-t*2+i,.84,low)
    }
    if(!w)return
    const f=w.age/wheelTravel,s=f*skillReach
    for(let i=0;i<w.count;i++){
      const x=wheelX(w,i),heat=sat(8*(1-f))
      wheel(l,x,1.4,s,1.24,t*13,heat,low)
      for(const offset of [-.81,0,.81])l.trail(x+offset,1.1,s-4,x+offset,1.29,s,.29,ice,heat)
      l.light(x,s,2,4,gold,heat*.74)
    }
  }
  animate(g,l,low,u,aspect){
    const root=this.group
    const t=u.age.value,heat=u.fade.value,pulse=u.pulse.value,burst=u.burst.value
    const open=sat(t*1.73),shrink=g.activeSkill?1:burst
    const size=root.scale.x*Math.min(1,.73+aspect*.265)*(.66+.34*open)*(.3+.7*shrink)
    const x0=root.position.x,s0=11.9-root.position.z
    const y=root.position.y+4.82+.11*sin(t*2.22)+.12*pulse
    root.position.set(x0,y,-s0)
    root.rotation.set(-.29,.081*sin(t*1.4),0)
    root.scale.set(size,size,size)
    this.wings.scale.x=(.48+.52*open)*Math.min(1,.48+.57*aspect)
    this.dial.material.opacity=heat
    this.rim.rotation.z=-t*.38+burst*3
    this.minute.rotation.z=.72+t*1.71+(1-pulse)*.26+burst*9
    this.hour.rotation.z=-.94+t*.38+burst*3.7
    for(const {m,side,i} of this.cogs){
      const a=[.02,-.42,-.76][i]+.094*sin(t*1.48)
      const d=[4.97,4.43,5.78][i]
      m.position.set(side*d*cos(a),d*sin(a),.76+sin(t+i)*.11)
      m.scale.setScalar([1.21,.67,1.27][i])
      m.rotation.set(0,side*-.37,side*(t*(i===1?-2.36:1.14)+burst*5))
    }
    const light=heat*(l.quiet?.54:1)
    if(burst)reverse(l,g.hero.x,1-burst,light*(g.danger.length?.43:1),low)
    l.star(x0,y+.34*size,s0-1.29*size,.86*size,1.27*size,ice,light,t)
    for(let i=0;i<24;i++){
      const a=i*PI/12-t*.28,r=size*3.83
      const x=r*cos(a),h=r*sin(a)
      l.star(x0+x,y+h*.96,s0-.42+h*.29,.27,i%2?.33:.68,gold,light,a)
      if(i%2===0)l.trail(x0+x*1.74,y+1.72*h,s0+h*.4,x0+x,y+h*.96,s0-.22+h*.29,.079+pulse*.25,gold,light*.52)
    }
    // A backwards shower of gilded shards accompanies the rewind.
    for(let i=0;i<(low?34:97);i++){
      const k=(i*.618+t*.46)%1,side=i%2?1:-1
      const r=g.activeSkill?4.7+5.7*Math.abs(sin(37*i)):1+(1-burst)*14
      const a=i*2.4+t*.54
      const x=g.activeSkill?side*r+.51*sin(a):r*cos(a)
      const h=g.activeSkill?8*k:y+r*sin(a)*.58,s=10+8*cos(i*21+t*.4)
      const c=i%3?gold:ice,alpha=light*sin(k*PI)
      l.trail(x*.98,h-.38-k*.96,s+.1,x,h,s,.079+burst*.18,c,alpha)
      if(i%2===0)l.star(x,h,s,.21,.32,c,alpha,t+i)
    }
    for(const side of [-1,1]){
      l.light(side*6.35,11,2.2,13,ice,light*.75)
      l.line(side*6.45,.12,1,side*6.45,.12,23,.13,gold,light)
    }
  }
}
