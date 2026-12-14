import * as T from 'three'
import { foxHead } from './fox-head.js'
import { foxTails } from './fox-tails.js'

const {sin,cos,PI}=Math
const ruby=0xff144c,rose=0xff679b,gold=0xffb349
const sat=x=>Math.max(0,Math.min(1,x))
const moonShader=`
  varying vec2 p;
  uniform sampler2D noiseMap;
  uniform float age,fade,power,burst;
  void main(){
    float r=length(p);
    float a=atan(p.y,p.x);
    vec2 st=p*.53+vec2(age*.019,0.);
    vec2 n=texture2D(noiseMap,st).rg;
    float land=texture2D(noiseMap,st*2.63+n*.2).r;
    float crater=.42*n.g+.17*n.r+.41*land;
    float glow=exp(-abs(r-.8)*11.);
    vec3 color=mix(vec3(.19,.001,.051),vec3(1.,.12,.13),smoothstep(.29,.76,crater)+.16*power);
    color+=vec3(1.,.69,.23)*glow*(1.08+burst);
    float halo=1.-smoothstep(.002,.011,abs(r-.896));
    float dots=smoothstep(.967,.998,cos(a*72.+age*4.))*step(abs(r-.9),.024);
    color+=vec3(1.,.69,.19)*(halo+dots);
    float cover=1.-smoothstep(.79,.911,r)+.92*(halo+dots);
    if(cover<.02)discard;
    gl_FragColor=vec4(color,fade*min(1.,cover));
  }
`

function bolt(l,q,t,low){
  const k=(t-q.at)/.37,heat=sat((1-k)*5)
  const n=low?7:14
  const head=sat(k*1.53),tail=sat(k*1.58-.58)
  let x,y,s
  for(let j=0;j<=n;j++){
    const f=tail+(head-tail)*j/n
    const bend=sin(f*PI)
    const xx=q.from+(q.x-q.from)*f+q.side*(1-f+bend*1.44)
    const yy=2.41+(q.y-2.41)*f+bend*(1.36+.61*q.side)
    const ss=q.s*f
    if(j){
      l.line(x,y,s,xx,yy,ss,(q.active?.29:.154)*j/n,rose,heat)
      if(!low)l.line(x+.13,y,s,xx+.13,yy,ss,.046,gold,heat)
    }
    x=xx;y=yy;s=ss
  }
  l.fire(x,y,s,.41,.76,t,ruby,heat)
  l.star(x,y,s,.53,.63,gold,heat,t*4)
}

// Nine fountains unfurl in sequence, then spray gold embers over the
// landing ring. Keep the fire off the foreground danger and input area.
function eruption(l,burst,heat,low){
  const n=low?5:10
  for(let i=0;i<9;i++){
    const a=i*2*PI/9,age=(1-burst)*1.34-i*.037
    if(age<=0)continue
    const k=sat(age),height=sin(k*PI),radius=2.1+5.4*k
    const x=cos(a)*radius,s=12+sin(a)*radius
    const power=height*heat
    l.light(x,s,2.56,2.56,ruby,power)
    l.fire(x,height*2.4,s,1.21,height*4.04,age*2+i,ruby,power*.78)
    for(let j=0;j<n;j++){
      const b=a+j*2.4,px=x+k*1.97*sin(b),ps=s+k*2.61*cos(b)
      const h=height*(3.43+2.74*cos(b*3))
      l.trail(x,.04,s,px,h,ps,.14,j%2?ruby:gold,power)
      l.star(px,h,ps,.28,.43,rose,power,a+k*6)
    }
  }
}

export class FoxSpirit{
  constructor(scene,uniforms){
    this.group=new T.Group()
    scene.add(this.group)
    this.moon=new T.Mesh(new T.PlaneGeometry(10.2,10.2),new T.ShaderMaterial({
      uniforms,transparent:true,fragmentShader:moonShader,
      vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
    }))
    this.moon.position.set(0,.23,-.68)
    this.head=foxHead(uniforms)
    this.tails=foxTails(uniforms)
    this.group.add(this.moon,this.tails,this.head)
  }
  passive(g,l,low){
    const f=g.fox,t=g.time
    for(let i=0;i<f.souls;i++){
      const a=t*1.61+i*PI*2/9
      const x=g.hero.x+cos(a)*1.54,y=1.92+.44*sin(a*2)+.18*sin(t*5+i),s=sin(a)*1.07
      l.fire(x,y,s,.196,.39,t+i,ruby,.97)
      l.star(x,y,s,.21,.24,rose,.8,a)
      if(!low)l.trail(x+.52*sin(a),y-.26,s-.41*cos(a),x,y,s,.072,rose,.76)
    }
    for(const q of f.arcs)bolt(l,q,t,low)
  }
  animate(g,l,low,u,aspect){
    const t=u.age.value,pulse=u.pulse.value,burst=u.burst.value
    const power=u.power.value,heat=u.fade.value*(l.quiet?.49:1)
    const scale=Math.min(1.08,.77+aspect*.32)
    this.group.position.y+=4.19+.16*sin(t*2.78)+burst*.42
    this.group.position.z-=11.78
    this.group.rotation.x=-.254
    this.group.scale.multiplyScalar(scale*(.68+.32*sat(t*1.69)))
    this.head.position.set(.21*sin(t*2.1),.21*sin(t*3.2),.12+pulse*.33+burst*1.04)
    this.head.rotation.set(.045+.075*sin(t*3.21)-.18*burst,.074*g.hero.x+.135*sin(t*1.7),.061*sin(t*2.83))
    this.head.scale.setScalar(1.07+power*.08)
    this.tails.scale.x=Math.min(1,.57+.43*aspect)
    this.moon.scale.setScalar(.71+.084*power+.68*burst)
    if(burst)eruption(l,burst,heat*(g.danger.length?.39:1),low)
    const phase=1-(t*2)%1
    for(const sign of [-1,1]){
      l.light(sign*6.44,11,2.32,13,ruby,heat)
      for(let j=0;j<9;j++){
        const s=1.45+j*2.59,x=sign*(6.83+.23*sin(j+t*4))
        const h=1.21+.37*sin(t*4+j)+.44*power+burst*2.1
        l.fire(x,.54*h,s,.71,h,t+j,ruby,.64*heat)
        l.trail(x,.14,s,x+.19*sign,h*1.14,s,.083,rose,.63*heat)
      }
    }
    // Show the spiralling path of the fire at the ninth soul.
    for(let i=0;i<(low?42:113);i++){
      const f=(i*.618+t*.44)%1
      const a=i*2.4+t*1.14
      const r=burst?1.13+14.6*(1-burst):5.4+4.16*Math.abs(sin(i*21))
      const x=cos(a)*r,s=11+sin(a)*r
      const y=burst?4.5+sin(i*9)*3.44*(1-burst):f*7.44
      const k=heat*sin(f*PI)
      const c=i%3?rose:gold
      l.trail(x+.77*sin(a),y-.28,s-.77*cos(a),x,y,s,.087+burst*.16,c,k*.86)
      if(i%4===0)l.star(x,y,s,.25,.39,c,k,t*2+i)
      else if(!low)l.fire(x,y,s,.085,.16,t+i,c,k)
    }
    l.wave(0,12,7.54*(1-phase),ruby,heat*.61*sat(phase*7),12*(1-phase))
  }
}
