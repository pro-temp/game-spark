import * as T from 'three'
import { StarWhale } from './star-whale.js'
import { diveSeconds, maxTides, waveSeconds } from './star-tide.js'
import { skillReach } from './combat-range.js'
import { centers } from './gates.js'

// The channel stays flat under the red lane markers. Only the two banks
// rise into breakers, with an outward travelling surge on impact.
const waterVertex=`
  varying vec2 p;
  varying float height;
  uniform float age,impact,energy,warning,charge;
  void main(){
    p=position.xy;
    vec2 q=vec2(abs(p.x),p.y);
    float w=sin(p.y*1.34-age*6.+p.x*.65)+sin(p.y*.62+age*3.-q.x*.77)+.37*sin(p.y*3.+p.x*2.8-age*7.);
    float crest=smoothstep(5.82,8.59,q.x)*(1.-smoothstep(8.,12.9,q.x));
    float surge=exp(-abs(q.x-impact*15.)*.88)*step(0.,impact);
    height=crest*(2.68+.85*w+surge*5.)*(1.-smoothstep(8.,13.,abs(p.y)));
    if(impact>=0.){
      float r=length(q*vec2(1.,.72));
      float a=atan(p.y,p.x);
      float fingers=.56+.29*sin(11.*a+impact*3.)+.15*sin(19.*a-2.);
      float crown=exp(-abs(r-impact*19.)*1.21)*(1.-smoothstep(.27,.61,impact));
      height+=crown*fingers*(5.+charge*3.)*smoothstep(0.,.14,impact)*(1.-warning*.84);
    }
    vec3 v=position;
    v.z+=height*energy;
    v.x-=sign(p.x)*height*.24*crest;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
  }
`
const waterFragment=`
  varying vec2 p;
  varying float height;
  uniform sampler2D turbulence;
  uniform float age,impact,energy,charge;
  void main(){
    vec2 q=vec2(p.x,p.y*.71);
    float r=length(q);
    float a=atan(q.y,q.x);
    vec2 st=q*.092+vec2(.06*age,-age*.17);
    vec2 n=texture2D(turbulence,st).rg;
    float detail=texture2D(turbulence,st*2.63+n*.12).r;
    vec2 mist=texture2D(turbulence,st*7.5+.34*detail).rg;
    float foam=n.r*.27+n.g*.15+detail*.24+mist.r*.2+mist.g*.14;
    float crest=smoothstep(.18,3.4,height+.71*foam);
    vec3 ocean=mix(vec3(.003,.027,.117),vec3(.005,.51,.56),foam*.54+crest*.35);
    float swell=sin(5.7*r-age*12.57+foam*4.+1.3*sin(a*5.+age));
    float glints=smoothstep(.8,1.,swell)*.47+smoothstep(.95,1.,swell)*.53;
    float lace=1.-smoothstep(.0,.042,abs(foam-.53));
    ocean+=vec3(.08,.89,.81)*(glints*.62+crest*.7+lace*.48)*foam;
    ocean+=vec3(.8,1.,1.)*smoothstep(.73,.99,foam+crest*.31);
    ocean+=vec3(.4,.97,1.)*crest*lace*mist.r;
    float wake=abs(r-17.*impact+foam-.5);
    ocean+=vec3(.68,1.,.94)*exp(-wake*.93)*step(0.,impact);
    float orbit=abs(r-6.69);
    float ticks=smoothstep(.92,.998,cos(a*60.+age*2.))*step(orbit,.26);
    float rim=1.-smoothstep(.015,.064,min(orbit,abs(orbit-.36)));
    ocean+=vec3(1.,.75,.25)*(ticks+rim)*(.69+.31*charge);
    float alpha=(.59+.34*crest+.15*glints)*(1.-smoothstep(9.,12.92,abs(p.x)))*
      (1.-smoothstep(9.,12.41,abs(p.y)));
    gl_FragColor=vec4(ocean,alpha*energy);
  }
`

// Dusk is composited before the transparent effects, so the danger strips,
// shots and countdowns keep their original colours and contrast.
const skyFragment=`
  varying vec2 uv0;
  uniform sampler2D turbulence;
  uniform float age,energy,charge,fall,warning,aspect;
  void main(){
    vec2 p=uv0-vec2(.5,.63);
    float radius=length(p);
    float a=atan(p.y,p.x);
    float edge=smoothstep(.17,.54,radius);
    vec2 wind=uv0*vec2(.86,.52)+vec2(.045*age,age*.027);
    vec2 n=texture2D(turbulence,wind).rg;
    vec2 cloud=texture2D(turbulence,wind*3.+.19*n.y).rg;
    float haze=n.g*.55+n.r*.14+cloud.g*.21+cloud.r*.1;
    vec2 ray=texture2D(turbulence,vec2(a*.32+.022*age,radius*.26-age*.18)).rg;
    float beams=pow(ray.x*.52+ray.y*.48,3.);
    vec3 sky=mix(vec3(.001,.006,.05),vec3(.034,.15,.24),haze);
    sky+=vec3(.0,.69,.53)*smoothstep(.47,.79,haze)*(.25+beams);
    sky+=mix(vec3(.06,.8,.91),vec3(1.,.77,.34),charge*.71)*beams*(1.18-edge)*1.4;
    vec2 grid=(uv0*vec2(aspect,1.)+vec2(.007,.034)*age)*38.;
    vec2 cell=floor(grid);
    vec2 seed=fract(vec2(dot(cell,vec2(.8721,.1031)),dot(cell,vec2(.1019,.7871))));
    seed=fract(seed*(55.23+dot(seed,seed.yx)));
    float dotLight=length(fract(grid)-.12-.76*seed);
    sky+=vec3(.85,1.,.94)*(1.-smoothstep(.013,.106,dotLight))*smoothstep(.43,.91,seed.y);
    float veil=.56*smoothstep(.24,.78,uv0.y)+.25*edge;
    veil*=1.-warning*(1.-edge)*.77;
    gl_FragColor=vec4(sky,energy*min(.9,veil+fall*.17));
  }
`

const aqua=0x09ffda,pearl=0x8bfffc,gold=0xffc950
const {sin,cos,PI}=Math
const tau=2*PI
const sat=x=>Math.min(1,Math.max(0,x))

function stars(g,l,low){
  const t=g.time,h=g.hero.x
  for(let i=0;i<3;i++){
    const x=centers[i],lit=g.tide.mask&(1<<i)
    const c=lit?gold:aqua, k=lit?1:.44
    l.wave(x,1.66,.71,c,k)
    l.star(x,.41+.12*sin(t*3+i),1.66,.58,.81,c,k)
    if(lit)l.light(x,1.66,1.24,1.24,c,.43)
  }
  // A small gold sextant around the backpack spins up with the cast.
  const wide=g.activeSkill?1.36:.87
  for(let i=0;i<24;i++){
    const a=t*(g.activeSkill?1.99:.72)+i*tau/24,b=a+tau/24
    const x=h+wide*cos(a),y=2.17+wide*sin(a)
    if(i%6===0)l.star(x,y,-.26,.38,.46,gold,1,a)
    if(i%6<4)l.line(x,y,-.26,h+wide*cos(b),2.17+wide*sin(b),-.26,.048,gold,.76)
  }
  if(!g.tide.wave)return
  const f=g.tide.wave.age/waveSeconds,front=f*skillReach
  const amount=Math.min(1,9*(1-f))
  const n=low?20:40
  for(let j=0;j<n;j++){
    const a=(j/n-.5)*13.8,b=a+13.8/n
    const y=.75+.32*sin(3*a-19*t),s=front-.021*a*a
    l.trail(a,.13,s-2.93,b,y,s,.41,aqua,.84*amount)
    l.line(a,y,s,b,.75+.32*sin(3*b-19*t),front-.021*b*b,.16,pearl,amount)
    if(j%3===0)l.star(a,y,s,.46,.72,gold,.94*amount,t+j)
  }
}

function compass(l,t,heat,fall,low){
  // A tilted celestial dial behind the whale, with a moving inner bezel.
  const y=3.4,s=14.7,scale=1-.69*fall
  const n=low?48:96
  for(let j=0;j<3;j++){
    const r=(6.18+j*.53)*scale
    const spin=t*(j===1?.44:-.26)
    for(let i=0;i<n;i++){
      const a=i*tau/n+spin,b=a+tau/n
      const x=cos(a)*r,v=sin(a)*r
      const z=s+v*.76
      const minor=i%(n/12)!==0
      if(j!==1||!minor)l.line(x,y+v*.71,z,cos(b)*r,y+sin(b)*r*.71,s+sin(b)*r*.76,
        j===2?.074:.047,j?gold:aqua,heat*(j===1?.57:.85))
      if(j!==1)continue
      const step=minor?1.025:1.126
      l.line(x,y+v*.71,z,x*step,y+v*.71*step,s+v*.76*step,minor?.053:.099,gold,heat)
      if(!minor)l.star(x,y+v*.71,z,.73,.89,gold,heat,a)
    }
  }
}

function spray(l,t,heat,impact,low){
  const n=low?44:104
  for(let i=0;i<n;i++){
    const k=(i*.618+t*(.47+.16*cos(i)))%1
    const a=i*2.39996+t*.29
    const burst=impact>=0
    const f=burst?impact*(.92+.39*sin(i*71)):k
    const r=burst?1+f*(13+5*cos(7*i)):5.6+k*4.7
    const x=cos(a)*r,s=11+sin(a)*r
    const y=burst?(23+9*cos(i))*f-29*f*f:.55+k*(4.4+2.3*sin(i))
    if(y<=0)continue
    const c=i%3?aqua:gold
    const light=heat*(burst?1:sin(k*PI))
    l.trail(x*.92,y-(burst?1.1:1.6),s+.29,x,y,s,burst?.21:.078,c,light)
    l.star(x,y,s,.18,.25,c,light,t+i)
  }
}

export class StarSea{
  constructor(scene,turbulence){
    this.uniforms={turbulence:{value:turbulence},age:{value:0},fade:{value:0},energy:{value:0},
      charge:{value:0},fall:{value:0},impact:{value:-1},warning:{value:0},aspect:{value:1}}
    this.whale=new StarWhale(scene,this.uniforms)
    this.sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:this.uniforms,transparent:true,depthTest:false,depthWrite:false,
      vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:skyFragment
    }))
    this.sky.frustumCulled=false
    this.sky.renderOrder=-2
    scene.add(this.sky)
    this.water=new T.Mesh(new T.PlaneGeometry(26,25,68,52),new T.ShaderMaterial({
      uniforms:this.uniforms,vertexShader:waterVertex,fragmentShader:waterFragment,
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
    }))
    this.water.position.set(0,.035,-12)
    this.water.rotation.x=-PI*.5
    this.water.renderOrder=-1
    scene.add(this.water)
  }
  draw(g,fx,l,aspect){
    const tide=g.tide
    this.sky.visible=this.water.visible=this.whale.group.visible=false
    if(!tide||g.divine.intro>0)return
    const low=fx.low||l.quiet
    stars(g,l,low)
    const age=g.time-tide.start, impact=g.activeSkill?-1:g.time-tide.impact
    if(impact>=.95)return
    const fall=tide.diving?sat(1-g.skillLeft/diveSeconds):0
    const heat=sat(age*3)*sat(1-impact/.95)
    const u=this.uniforms
    u.age.value=age
    u.aspect.value=aspect
    u.warning.value=g.danger.length?1:g.boss?.72:0
    u.fall.value=fall
    u.impact.value=impact
    u.charge.value=tide.layers/maxTides
    u.energy.value=heat*(l.quiet?.61:1)
    this.sky.visible=this.water.visible=true
    const light=heat*(l.quiet?.44:g.danger.length?.69:1)
    if(g.activeSkill){
      this.whale.group.visible=true
      u.fade.value=heat*sat((1-fall)*4)*(g.danger.length?.53:g.boss?.78:1)
      this.whale.swim(age,fall,tide.layers===maxTides?g.time-tide.crownedAt:0,aspect)
      compass(l,age,light,fall,low)
      if(!tide.diving){
        const phase=(age*2)%1
        l.wave(0,12,7.6*phase,aqua,light*.68*sat((1-phase)*6),12*phase)
      }
    }
    spray(l,age,light,impact,low)
  }
}
