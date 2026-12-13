import * as T from 'three'
import {tau,cos,sin} from './divine-math.js'
const dummy=new T.Object3D(),rgb=new T.Color()
const vertex=`
 varying vec3 col,local,normalV;
 varying vec2 coord;
 void main(){
  coord=uv;local=position;
  normalV=normalize(normalMatrix*mat3(instanceMatrix)*normal);
  col=instanceColor;
  gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
 }`
const piece=`
 varying vec3 col,local,normalV;
 void main(){
   vec3 N=normalize(normalV);
   float shine=pow(max(dot(N,normalize(vec3(-.34,.5,.86))),0.),8.);
   float rim=pow(1.-abs(N.z),2.);
   float light=.52+.34*N.y+.13*N.x;
   vec3 c=col*(.35+light)+vec3(.52,.56,.57)*(shine+.4*rim);
   gl_FragColor=vec4(c,1.);
 }`
const lava=`
 varying vec3 local,normalV;
 void main(){
  vec3 k=normalize(local)*4.67;
  float f=sin(k.x+.84*cos(k.y*1.91))+cos(k.y+.77*sin(k.z*1.21))+sin(k.z*.76+k.x*.83);
  float hot=1.-smoothstep(.028,.49,abs(f));
  float rim=1.-abs(normalV.z);
  float fine=fract(29.*sin(dot(local,vec3(5.12,12.2,45.3))));
  float stress=abs(sin(k.x*2.1)+cos(k.y*3.02)+sin(k.z*3.19));
  vec3 c=mix(vec3(.15,.031,.018),vec3(.56,.052,.013),.27*normalV.y+.22*fine+.32*rim);
  c+=vec3(1.,.24,.006)*hot+vec3(1.,.74,.35)*pow(hot,4.);
  c+=vec3(1.,.23,.008)*(1.-smoothstep(.0,.085,stress))*.76;
  c+=vec3(1.,.35,.048)*pow(rim,3.);
  gl_FragColor=vec4(c,1.);
 }`
class Group {
 constructor(scene,geo,count,fragmentShader=piece){
   this.mesh=new T.InstancedMesh(geo,new T.ShaderMaterial({vertexShader:vertex,fragmentShader,side:T.DoubleSide}),count)
   this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   this.mesh.setColorAt(0,rgb.set(0xffffff))
   this.mesh.frustumCulled=false;this.mesh.count=0
   this.n=0;scene.add(this.mesh)
 }
 put(x,y,s,w,h,d,c,ax=0,ay=0,az=0){
  if(w<.0001||h<.0001)return
  if(this.n>=this.mesh.instanceMatrix.count)throw Error('Mesh batch exceeded '+this.n)
  dummy.position.set(x,y,-s);dummy.scale.set(w,h,d)
  dummy.rotation.set(ax,ay,az)
  dummy.updateMatrix()
  this.mesh.setMatrixAt(this.n,dummy.matrix)
  this.mesh.setColorAt(this.n,rgb.set(c).convertLinearToSRGB())
  this.n++
 }
 commit(){
    this.mesh.visible=this.n>0
    this.mesh.count=this.n
    if(this.n){
      this.mesh.instanceMatrix.needsUpdate=true
      this.mesh.instanceColor.needsUpdate=true
    }
    this.n=0
 }
}
const bladeMetal=`
  varying vec3 local,normalV,col;
  void main(){
    float x=abs(local.x),y=local.y, w=max(.0001,y<.15?y*(.088/.15):y<.8?.088+.006*(y-.15)/.65:y<.955?.094+.031*(y-.8)/.155:.125-.07*(y-.955)/.045);
    float u=x/w;
    float grain=(sin(y*331.+u*4.)+sin(y*125.-u*2.+.51*cos(y*31.)))*.011;
    float runes=smoothstep(.10,.11,y)*(1.-smoothstep(.84,.95,y))*(1.-smoothstep(.025,.049,abs(abs(fract(y*9.4)-.5)+u*.47-.286)));
    float hot=(1.-smoothstep(.0,.062,u))+.65*smoothstep(.72,.88,u);
    vec3 metal=mix(vec3(.23,.041,.085),col,clamp(.17+.42*normalV.x+.51*sin(y*8.+.93*u)+.34*u,.0,1.))+grain;
    vec3 edge=mix(vec3(1.,.38,.1),vec3(1.,.89,.46),smoothstep(.89,.98,u));
    metal=mix(metal,edge,min(1.,runes+hot));
    metal=mix(metal,vec3(.86,.412,.059),.83*(1.-smoothstep(.014,.034,abs(u-.67))));
    metal+=vec3(.15,.014,.075)*(.5+.5*sin(14.*y-u));
    gl_FragColor=vec4(metal,1.);
  }`
function spear(){
 const pos=[]
 const ring=(y,w,d)=>[[-w,y,0],[0,y,d],[w,y,0],[0,y,-d]]
 const rows=[ring(0,.001,.002),ring(.15,.088,.028),ring(.8,.094,.046),ring(.955,.125,.049),ring(1,.055,.024)]
 for(let j=1;j<rows.length;j++)for(let k=0;k<4;k++){
   const a=rows[j-1],b=rows[j],r=(k+1)%4
   pos.push(...a[k],...a[r],...b[r],...b[r],...b[k],...a[k])
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.computeVertexNormals()
 return geo
}
function plumage(d){
 const geo=new T.PlaneGeometry(1,1,10,24)
 const {position,uv}=geo.attributes
 for(let j=0;j<uv.count;j++){
   const x=uv.getX(j)*2-1,y=uv.getY(j)
   const power=(.2+Math.pow(Math.max(0,Math.sin(Math.PI*y)),.55)*.8)*(1-y**4)
   const ridge=.14*Math.abs(x)*power
   const lobe=(Math.abs(x)>.78&&Math.floor(y*24)%5===0 && y<.92)?.63:1
   position.setXYZ(j,.5*x*power*lobe+d*.43*Math.sin(y*Math.PI),y-ridge*.22,.09*(1-Math.abs(x))+.2*y*y)
 }
 geo.computeVertexNormals();return geo
}
const feather=`
 varying vec3 col,normalV;
 varying vec2 coord;
 void main(){
  float u=abs(coord.x-.5)*2.,t=coord.y;
  float split=fract((t-.045*u)*46.);
  float vein=(1.-smoothstep(.015,.065,u))+.44*smoothstep(.9,1.,split);
  float rim=smoothstep(.8,1.,u)+smoothstep(.7,1.,t);
  vec3 feather=col*(.63+.23*(1.-u)+.16*t+.085*sin(coord.y*22.-u*3.));
  feather=mix(feather,vec3(1.,.77,.24),min(1.,vein+.32*rim));
  feather+=vec3(.36,.25,.14)*(1.-abs(normalV.z));
  gl_FragColor=vec4(feather,1.);
 }`
const dome=`
 varying vec2 uvPos;
 varying vec3 n,v,pt;
 uniform float time,fade,hit;
 void main(){
   vec2 p=uvPos*vec2(32,18.48);
   vec2 h=vec2(1.,1.732);
   vec2 a=mod(p,h)-h*.5,b=mod(p+h*.5,h)-h*.5;
   vec2 m=abs(dot(a,a)<dot(b,b)?a:b);
   float e=max(dot(m,vec2(.5,.866)),m.x);
   float cell=smoothstep(.427,.475,e);
   float rim=pow(1.-abs(dot(normalize(n),normalize(-v))),2.);
   float ray=pow(abs(sin(uvPos.x*32.+time*.37)),26.);
   float ring=pow(max(0.,sin(5.*pt.y-3.*time)),12.);
   vec3 color=mix(vec3(.19,1.,.83),vec3(1.,.67,.177),.35+.51*cell)+vec3(.88,.79,.4)*(rim+hit);
   float opacity=(.034+.11*ray+.29*cell+rim*.87+.22*ring+.24*hit)*fade;
   gl_FragColor=vec4(color,opacity);
 }`
export class Props {
 constructor(scene){
  this.rock=new Group(scene,new T.IcosahedronGeometry(1,0),540)
  this.tile=new Group(scene,new T.BoxGeometry(1,1,1),620)
  this.star=new Group(scene,new T.OctahedronGeometry(1),480)
  this.cinder=new Group(scene,new T.IcosahedronGeometry(1,2),24,lava)
  this.blade=new Group(scene,spear(),160,bladeMetal)
  this.feathers=[-1,1].map(d=>new Group(scene,plumage(d),88,feather))
  this.batches=[this.rock,this.tile,this.star,this.cinder,this.blade,...this.feathers]
  const u=this.s={fade:{value:0},time:{value:0},hit:{value:0}}
  const mesh=this.dome=new T.Mesh(new T.SphereGeometry(1,96,52,0,tau,0,Math.PI/2),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,fragmentShader:dome,
    vertexShader:`varying vec2 uvPos;varying vec3 n,v,pt;void main(){uvPos=uv;pt=position;vec4 p=modelViewMatrix*vec4(position,1.);v=p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`
  }))
  mesh.visible=false
  scene.add(mesh)
 }
 end(){
   for(const group of this.batches)group.commit()
 }
}
