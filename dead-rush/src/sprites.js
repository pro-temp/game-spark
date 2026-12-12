import * as T from 'three'

// Alpha blended surfaces are drawn separately from additive light so smoke,
// metal fragments and deep shadows retain their colours.
const vs=`
  attribute vec3 anchor;
  attribute vec4 shape;
  attribute vec4 rgba;
  varying vec2 uv0;
  varying vec4 color;
  flat varying float kind;
  void main(){
    uv0=position.xy*2.;
    color=rgba;
    kind=shape.w;
    vec2 q=shape.xy*position.xy;
    float c=cos(shape.z),s=sin(shape.z);
    vec2 v=mat2(c,-s,s,c)*q;
    vec3 p=anchor;
    if (kind==5. || kind>=7. && kind!=10. && kind!=12.) {
      p.xy+=v;
    } else {
      p.xz+=vec2(v.x,-v.y);
    }
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }
`
const fs=`
  varying vec2 uv0;
  varying vec4 color;
  flat varying float kind;
  void main(){
    vec2 a=abs(uv0);
    float r=length(uv0);
    vec3 rgb=color.rgb;
    float opacity=color.a;
    if(kind==0.){
      opacity*=1.-smoothstep(.49,1.,r);
    } else if (kind==2.) {
      opacity*=(1.-smoothstep(.91,1.,r))*smoothstep(.59,.91,r);
    } else if(kind==4.) {
      float v=fract(uv0.y*5.+a.x*.34);
      float mark=step(v,.18)*.27;
      float edge=smoothstep(.91,.98,max(a.x,a.y));
      opacity*=.31+mark+edge*.66;
      rgb+=vec3(edge*.72);
    } else if(kind==5.) {
      opacity*=(1.-smoothstep(.76,1.,r))*.79;
      rgb+=vec3(max(0.,1.-r*1.6));
    } else if(kind==7.) {
      // Sharp white-hot core surrounded by plasma and radial streaks.
      float angle=atan(uv0.y,uv0.x);
      float rays=pow(abs(sin(9.*angle)),14.)*.22+pow(abs(sin(5.*angle)),25.)*.49;
      float d=r*(1.16-rays*.6);
      rgb=mix(rgb,vec3(1.),1.-smoothstep(.14,.41,d));
      opacity*=max(1.-smoothstep(.16,.95,d),rays*(1.-r));
    } else if(kind==8.) {
      float d=length(vec2(uv0.x,uv0.y*.92));
      float waves=sin(uv0.x*8.+uv0.y*2.)*cos(uv0.y*13.);
      float turb=sin(uv0.x*19.-uv0.y*9.)*sin(uv0.y*25.)*.4;
      float q=d+.096*(waves+turb);
      rgb*=.84+waves*.23+turb*.29;
      opacity*=1.-smoothstep(.28,.95,q);
    } else if(kind==9.) {
      float ring=abs(.42-r);
      vec3 glow=rgb*(.5+1.3/(1.+ring*12.));
      rgb=mix(vec3(.026,.009,.058),glow,smoothstep(.31,.405,r));
      rgb+=vec3(1.)*(1.-smoothstep(.005,.038,ring));
      opacity*=1.-smoothstep(.39,.96,r);
    } else if(kind==10.) {
      float t=atan(uv0.y,uv0.x);
      float arc=pow(.5+.5*cos(t*3.-r*4.),.31);
      opacity*=arc*(1.-smoothstep(.75,1.,r))*smoothstep(.2,.77,r);
      rgb+=vec3(.66)*smoothstep(.89,1.,arc);
    } else if(kind==11.) {
      opacity*=1.-smoothstep(.74,.98,a.x+a.y*.57);
      rgb+=vec3(.47)*smoothstep(.36,.52,uv0.x+uv0.y*.47);
    } else if(kind==12.) {
      float notch=fract(atan(uv0.y,uv0.x)*2.228);
      float edge=.74+.24*notch;
      opacity*=smoothstep(.14,.35,r)*(1.-smoothstep(edge-.07,edge,r));
      rgb+=vec3(.73)*smoothstep(.64,.78,r)+vec3(.94)*(1.-smoothstep(.021,.064,abs(.44-r)));
    } else if(kind==13.) {
      rgb+=vec3(1.-smoothstep(.04,.29,a.x));
      opacity*=1.-smoothstep(.16,.93,a.x);
    } else if(kind==14.) {
      // Faceted ice, tapering to several translucent points.
      float cell=floor(uv0.x*2.5+.5);
      float u=fract(uv0.x*2.5+.5);
      float v=uv0.y+.45*abs(cell)+abs(u-.5)*.64;
      float edge=max(v,abs(uv0.x)*1.02);
      opacity*=(1.-smoothstep(.88,1.,edge))*smoothstep(-1.,-.8,uv0.y);
      opacity*=.4+.47*step(.48,u)+.57*smoothstep(.65,.9,v);
      rgb+=vec3(.54)*smoothstep(.57,.94,v)+vec3(.32)*step(.91,u);
    } else if(kind==15.) {
      float angle=atan(uv0.y,uv0.x);
      float knot=sin(angle*9.+r*7.)*.018+sin(angle*23.-r*14.)*.014;
      float halo=abs(r-.422);
      float ring=1.-smoothstep(.002,.036,halo);
      float rays=1.-smoothstep(.015,.38,abs(halo+knot));
      vec3 disk=vec3(.012,.001,.043)+vec3(.18,.021,.31)*r*r;
      vec3 outer=vec3(.62,.038,1.)*rays+vec3(.89,.08,.71)*rays*rays;
      rgb=mix(disk,outer,smoothstep(.37,.436,r))+vec3(1.,.9,1.)*ring;
      opacity*=1.-smoothstep(.46,.88,r+knot*2.);
    }
    gl_FragColor=vec4(rgb,opacity);
  }
`
const tone = new T.Color()
export class Sprites {
  constructor(scene) {
    this.geometry=new T.InstancedBufferGeometry()
    const quad=new T.PlaneGeometry()
    this.geometry.index=quad.index
    this.geometry.setAttribute('position',quad.attributes.position)
    this.make(2048)
    this.mesh=new T.Mesh(this.geometry,new T.ShaderMaterial({
      transparent:true,depthWrite:false,vertexShader:vs,fragmentShader:fs
    }))
    this.mesh.frustumCulled=false
    scene.add(this.mesh)
    this.n=0
  }
  make(size) {
    const data=new T.InstancedInterleavedBuffer(new Float32Array(size*11),11)
    if (this.data) data.array.set(this.data.array)
    this.data=data.setUsage(T.DynamicDrawUsage)
    this.geometry.setAttribute('anchor',new T.InterleavedBufferAttribute(data,3,0))
    this.geometry.setAttribute('shape',new T.InterleavedBufferAttribute(data,4,3))
    this.geometry.setAttribute('rgba',new T.InterleavedBufferAttribute(data,4,7))
  }
  add(kind,x,y,s,w,h,rotation,color,alpha=1) {
    if (this.n>=this.data.count) this.make(this.n*2)
    const i=this.n++*11, v=this.data.array
    v[i]=x;v[i+1]=y;v[i+2]=-s
    v[i+3]=w;v[i+4]=h;v[i+5]=rotation;v[i+6]=kind
    tone.set(color).convertLinearToSRGB()
    v[i+7]=tone.r;v[i+8]=tone.g;v[i+9]=tone.b;v[i+10]=alpha
  }
  commit() {
    this.geometry.instanceCount=this.n
    this.data.clearUpdateRanges()
    this.data.addUpdateRange(0,this.n*11)
    this.data.needsUpdate=true
    this.n=0
  }
}
