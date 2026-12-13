import * as T from 'three'
import thunder from '../assets/god-thunder.webp'
import volcano from '../assets/god-cinders.webp'
import clock from '../assets/god-time.webp'
import mirror from '../assets/god-mirror.webp'
import aegis from '../assets/god-aegis.webp'
import blades from '../assets/god-blades.webp'
import { ease,rand,bump } from './divine-math.js'

const art=[thunder,volcano,clock,mirror,aegis,blades]
function carving(){
 const mesh=new T.PlaneGeometry(1,1,128,192).toNonIndexed()
 const uv=mesh.attributes.uv,pos=mesh.attributes.position
 // Tessellated relief, each Voronoi volume rotates about its own local pivot.
 const cent=new Float32Array(uv.count*3),vel=new Float32Array(uv.count*4)
 function sample(u,v){
   const torso=bump(v-.58,.22)*bump(u-.5,.21)
   const face=bump(u-.5,.089)*bump(v-.798,.10)
   const cloak=bump(v-.43,.42)*bump(u-.5,.4)
   const hem=bump(v-.088,.08)*bump(u-.5,.31)
   return .72*torso+.87*face+.35*cloak+.53*hem
 }
 const U=14,V=21
 for(let i=0;i<uv.count;i+=3){
   const u=(uv.getX(i)+uv.getX(i+1)+uv.getX(i+2))/3,v=(uv.getY(i)+uv.getY(i+1)+uv.getY(i+2))/3
   let sx,sy,sd=99,key
   for(let x=Math.floor(u*U)-1;x<=Math.floor(u*U)+1;x++)for(let y=Math.floor(v*V)-1;y<=Math.floor(v*V)+1;y++){
     const s=x*71+y*3.57,px=x+.04+.92*rand(s+4),py=y+.04+.92*rand(s+3)
     const d=(px-u*U)**2+(py-v*V)**2
     if(d<sd){sx=px/U;sy=py/V;sd=d;key=s}
   }
   const seed=rand(key+9)
   for(let j=i;j<i+3;j++){
    const a=uv.getX(j),b=uv.getY(j)
    pos.setXYZ(j,a-.5,b-.5,sample(a,b))
    cent.set([sx-.5,sy-.5,sample(sx,sy)],j*3)
    vel.set([9*(sx-.5)+5*(rand(key+1)-.5),3.5*(sy-.37)+rand(key+6)*3,rand(key+5)*5-1.5,seed],j*4)
   }
 }
 mesh.setAttribute('pivot',new T.BufferAttribute(cent,3))
 mesh.setAttribute('speed',new T.BufferAttribute(vel,4))
 return mesh
}
const vert=`
attribute vec3 pivot;
attribute vec4 speed;
uniform vec2 extent;
uniform float age;
varying vec2 st;
varying float seed;
varying float glint;
vec3 spin(vec3 v, vec3 axis,float ang){
 return v*cos(ang)+cross(axis,v)*sin(ang)+axis*dot(axis,v)*(1.-cos(ang));
}
void main(){
 st=uv;
 seed=speed.w;
 vec3 scaleV=vec3(extent,1.);
 vec3 p=position*scaleV, c=pivot*scaleV;
 vec3 axis=normalize(vec3(.12+speed.y,speed.z+1.,speed.x-.9));
 float t=max(0.,age-.13*seed);
 vec3 v=p-c;
 float angle=t*(seed-.4)*15.;
 p=c+spin(v,axis,angle)*(1.-smoothstep(.48,.94,t));
 p+=speed.xyz*(t*1.88-.73*t*t);
 p.y-=t*t*10.;
 glint=abs(sin(angle));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const frag=`
uniform sampler2D stone;
uniform vec3 tint;
uniform float clock,age,stage;
varying vec2 st;
varying float seed,glint;
float vein(vec2 p,float offset){
 float n=sin(18.*p.y+offset)*.019+sin(p.y*52.)*.008+sin(p.y*123.+offset)*.003+sin(p.y*320.)*.002;
 return abs(p.x+.18*p.y+n);
}
void main(){
 vec4 raw=texture2D(stone,st);
 if(raw.a<.45)discard;
 vec2 q=st-.5;
 vec3 rgb=raw.rgb;
 float l=dot(rgb,vec3(.30,.59,.11));
 float sw=pow(max(0.,1.-abs(st.y+.32*st.x-clock*.95+.27)*5.),3.);
 float rim=pow(max(0.,1.-abs(q.x-.29*sin(clock*2.9+st.y*2.))*6.),4.);
 rgb=rgb*(.90+.17*rim)+(.51*sw+.16*rim)*smoothstep(.13,.82,l)*mix(vec3(1.),tint,.53);
 float surge=smoothstep(-.95,-.02,age);
 float f=vein(q,.32);
 f=min(f,vein(vec2(q.x+q.y*.64-.063,q.y*.65),3.5));
 if(stage>1.5){
 f=min(f,vein(vec2(q.y+q.x*.42-.15,q.x),6.));
 f=min(f,vein(vec2(q.x-q.y*.73-.165,q.y),7.2));
 f=min(f,vein(vec2(q.x+.14,q.y+q.x*.27),5.2));
 }
 float power=smoothstep(-.92,.05,age+.14*sin(st.y*12.))*(1.-smoothstep(.1,.59,age));
 power=max(power,stage*.25*(1.-smoothstep(.1,.6,age)));
 float open=1.-smoothstep(.0005,.0015+.002*surge,f);
 float spill=1.-smoothstep(0.,.027+surge*.036,f);
 rgb+=power*(tint*(open*1.3+.75*spill*spill)+vec3(.83)*open);
 rgb+=glint*vec3(1.,.90,.73)*.16;
 rgb+=tint*.14*(1.+sin(st.y*4.-clock*4.))*smoothstep(.66,1.,max(rgb.r,max(rgb.b,rgb.g)));
 rgb*=1.-.9*smoothstep(.34,.89,age);
 rgb+=tint*.13*glint;
 gl_FragColor=vec4(rgb,1.);
}`
export class Idol{
 constructor(scene){
   const u=this.u={stone:{value:null},tint:{value:new T.Color()},clock:{value:0},stage:{value:0},age:{value:-2},extent:{value:new T.Vector2()}}
   const obj=this.obj=new T.Mesh(carving(),new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}))
   scene.add(obj);obj.frustumCulled=false
   this.sheets=[]
   obj.visible=false
 }
 load(i){
   if(!this.sheets[i]){
     const tex=this.sheets[i]=new T.TextureLoader().load(art[i])
     tex.anisotropy=4
   }
   return this.sheets[i]
 }
 draw(i,t,meta,stage,age=-2){
   const obj=this.obj
   const tex=this.load(i)
   obj.visible=!!tex.image&&age<.97
   if(!obj.visible)return
   const h=10.7,ratio=tex.image.width/tex.image.height
   obj.scale.setScalar(1)
   obj.rotation.x=0
   this.u.stage.value=stage
   this.u.stone.value=tex
   this.u.extent.value.set(h*ratio,h)
   this.obj.position.set(0,h*.5+.05-1.05*(1-ease(-.25,.53,t)),-10.55)
   this.u.clock.value=t;this.u.age.value=age;this.u.tint.value.set(meta.color).convertLinearToSRGB()
 }
}
