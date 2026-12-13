import * as T from 'three'

// A bounded patch lies just above the road. It is drawn before attack
// telegraphs and never writes depth. Enemy feet and lane marks stay visible.
const vertexShader=`
 uniform vec4 extent;
 varying vec2 road,q;
 void main(){
   q=position.xy*2.;
   road=extent.xy+extent.zw*q;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(road.x,.094,-road.y,1.);
 }`
const fragmentShader=`
 uniform vec4 state;
 uniform int mode;
 uniform bool cheap;
 varying vec2 road,q;
 float hash(vec2 p){
   vec3 r=fract(p.xyx*vec3(.1251,.1978,.1327));
   r+=dot(r,r.zxy+23.89);
   return fract((r.x+r.z)*r.y);
 }
 float noise(vec2 p){
   vec2 a=floor(p),b=fract(p);
   b=b*b*(3.-2.*b);
   return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
     mix(hash(a+vec2(0,1)),hash(a+vec2(1)),b.x),b.y);
 }
 float line(float x,float w){return 1.-smoothstep(.0,w,abs(x));}
 float snare(vec2 p){
   return abs(sin(1.7*p.x+.8*sin(p.y*2.8))+cos(2.5*p.y+.26*p.x+.57*sin(3.*p.x)));
 }
 float ridge(float t,float z){
   float local=(t-.08)/1.03;
   float dz=1.+23.*local-z;
   return smoothstep(-.45,1.,dz)*(1.-smoothstep(1.,16.,dz));
 }
 void main(){
   float t=state.x,v=state.y,a=state.z,k=state.w;
   float x=road.x,z=road.y;
   float r=length(q);
   vec3 rgb;
   if(mode==1){
     float h=ridge(t,z);
     if(k>0.)h=max(h,max(ridge(t-.46,z),ridge(t-.92,z)));
     if(h<.005)discard;
     vec2 p=road*.79;
     float f=snare(p+.41*noise(p)+.21*noise(p*6.1));
     float groove=line(f,.18);
     float hot=groove*.78+.31*pow(h,3.);
     rgb=mix(vec3(.15,.046,.011),vec3(1.,.43,.027),hot);
     rgb+=vec3(1.,.85,.22)*line(f,.074)*h;
     rgb+=vec3(.92,.32,.016)*line(snare(p*3.1),.09)*line(f,.69);
     a*=h*(.67+.33*groove);
   }else if(mode==2){
     if(r>1.)discard;
     float spiral=atan(q.y,q.x)+t*2.38+r*5.8;
     float dust=noise(vec2(3.6*r,2.1*sin(spiral*2.+1.7*r)));
     float stream=sin(spiral*3.+r*1.2+dust*1.6);
     float ring=r+stream*.059;
     float halo=line(ring-.61,.35)+line(ring-.81,.041);
     float fine=cheap?0.:.53*line(sin(153.*ring+dust*1.7),.35);
     rgb=vec3(.043,.009,.089)+vec3(.57,.18,1.)*halo*(.26+.48*dust+fine);
     rgb+=vec3(.38,.23,.72)*line(ring-.41,.051)+vec3(.83,.6,.28)*line(ring-.78,.014);
     rgb+=vec3(.61,.51,.77)*line(r-.31,.037);
     a*=(1.-smoothstep(.78,1.,r))*(1.-.44*smoothstep(.45,.91,r));
   }else if(mode==3){
     if(z>v+.66)discard;
     vec2 p=road*vec2(1.41,.84);
     float h=noise(p*.59-vec2(0.,1.17*t));
     float f=noise(p*1.6-.66*h+vec2(.57*t,-t));
     if(!cheap)f=mix(f,noise(3.83*p+h-t*.41),.29);
     float crust=abs(f-.43+.29*(h-.5));
     float flow=.36*h+.24*f+line(crust,.161)*.59;
     float white=line(crust,.052)*.53+line(z-v,.67)*.85;
     rgb=mix(vec3(.17,.018,.034),vec3(1.,.16,.008),smoothstep(.19,.72,flow));
     rgb+=vec3(.76,.71,.093)*white+vec3(.3,.11,.04)*k*h;
     a*=(1.-smoothstep(.81+.11*h,1.,abs(q.x)))*(1.-smoothstep(v-.34,v+.58,z));
     a*=smoothstep(.28,1.12,z)*(.61+.38*flow);
   }else if(mode==4){
     float d=abs(x)-v;
     float bolt=line(d,.094);
     float band=line(d,.51);
     float snap=abs(fract(z*.84+abs(d)*.69-t*4.)-.5);
     float dash=1.-smoothstep(.14,.22,snap);
     rgb=vec3(.72,.081,.02)+vec3(1.,.43,.04)*dash+vec3(.94,.81,.22)*bolt;
     a*=max(band,step(.21,d)*line(d-.63,.37)*dash)*smoothstep(.0,1.,z);
   }else if(mode==5){
     if(r>1.)discard;
     float b=atan(q.y,q.x)+.33*t;
     float leaf=.41+.32*cos(b*8.+r*2.9);
     float bud=.31+.23*cos(b*8.-r*3.4);
     float lace=line(r-leaf,.022)+line(r-bud,.018);
     float hem=line(r-.761,.018)+line(r-.83,.013)*step(0.,cos(32.*b));
     rgb=vec3(.65,.014,.14)+vec3(.52,.44,.37)*lace+vec3(.61,.73,.36)*hem;
     a*=max(hem,max(lace,.7*(1.-smoothstep(leaf,leaf+.14,r))));
   }else{
     if(r>1.)discard;
     float b=atan(q.y,q.x);
     float scale=abs(sin(b*5.+1.5*r+noise(q*12.)));
     float fissure=line(scale,.19)+.31*line(snare(q*7.),.32);
     rgb=mode==6?vec3(.07,.26,.52)+vec3(.65,.87,1.)*fissure:
                 vec3(.181,.044,.021)+vec3(1.,.42,.046)*fissure;
     rgb+=vec3(.51,.37,.24)*line(r-v,.061);
     a*=(1.-smoothstep(.7,1.,r))*(.52+.38*fissure);
   }
   a*=(1.-smoothstep(6.06,6.61,abs(x)))*smoothstep(-1.52,-.5,z);
   gl_FragColor=vec4(rgb,clamp(a,0.,1.));
 }`

export class Ground{
  constructor(scene){
    this.uniforms={state:{value:new T.Vector4()},extent:{value:new T.Vector4()},
      mode:{value:0},cheap:{value:false}}
    const mat=new T.ShaderMaterial({uniforms:this.uniforms,vertexShader,fragmentShader,
      transparent:true,depthWrite:false})
    this.mesh=new T.Mesh(new T.PlaneGeometry(),mat)
    this.mesh.visible=false
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=-.3
    scene.add(this.mesh)
  }
  show(mode,x,s,w,d,t,value,gain,extra,low){
    if(gain<.025||w<=0||d<=0)return
    this.mesh.visible=true
    const u=this.uniforms
    u.mode.value=mode
    u.cheap.value=low
    u.extent.value.set(x,s,w,d)
    u.state.value.set(t,value,gain,extra)
  }
}
