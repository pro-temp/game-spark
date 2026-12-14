import * as T from 'three'

// One additive draw for tracers, arcs, light pools, shock fronts and flame.
// Each beam connects two world points. Extruding in camera space keeps even
// steeply foreshortened paths bright and connected on portrait displays.
const vertexShader=`
  attribute vec4 origin,tip,tint;
  varying vec2 q;
  varying vec4 glow;
  flat varying float kind;
  flat varying float phase;
  void main() {
    q=position.xy*2.;
    glow=tint;
    kind=origin.w;
    phase=tip.z;
    vec4 p=modelViewMatrix*vec4(origin.xyz,1.);
    if(kind<2.) {
      vec4 b=modelViewMatrix*vec4(tip.xyz,1.);
      vec2 d=b.xy*p.z-p.xy*b.z;
      vec2 normal=vec2(d.y,-d.x)*inversesqrt(max(.000001,dot(d,d)));
      float along=position.x+.5;
      float width=kind==0. ? .18+.82*along : 1.;
      p=mix(p,b,along);
      p.xy+=normal*q.y*tip.w*width;
    } else if(kind==2. || kind==5.) {
      float c=cos(tip.z),s=sin(tip.z);
      p.xy+=mat2(c,s,-s,c)*(q*tip.xy);
    } else {
      p=modelViewMatrix*vec4(origin.xyz+vec3(q.x*tip.x,0.,-q.y*tip.y),1.);
    }
    gl_Position=projectionMatrix*p;
  }
`
const fragmentShader=`
  varying vec2 q;
  varying vec4 glow;
  flat varying float kind,phase;
  uniform sampler2D turbulence;
  void main() {
    vec2 a=abs(q);
    vec3 rgb=glow.rgb;
    float strength=glow.a;
    if(kind<2.) {
      float head=kind==0.?(.5+.5*q.x):1.;
      float thin=1.-smoothstep(.02,.16,a.y);
      float halo=1.-a.y;
      rgb=rgb*(halo*halo*(.32+halo*.48))+thin*vec3(.94,.9,.8);
      strength*=head*(.43+.57*head);
    } else if(kind==2.) {
      float r=length(q);
      float soft=max(0.,1.-r);
      float streak=max(0.,1.-min(a.x,a.y)*14.);
      rgb=rgb*soft*(soft+streak*streak*.8)+vec3(1.)*(1.-smoothstep(.018,.187,r));
    } else if(kind==3.) {
      float f=max(0.,1.-dot(q,q));
      strength*=f*f*f;
    } else if(kind==4.) {
      // Two sharp wavefronts running through a fractured halo.
      float r=length(q);
      if(r<.55 || r>1.)discard;
      float n=texture2D(turbulence,q*.9).r-.5;
      float front=abs(r-.89-n*.029);
      float outer=1.-smoothstep(.0,.037,front);
      float echo=1.-smoothstep(.0,.022,abs(r-.75-n*.072));
      float wake=1.-smoothstep(.0,.27,front);
      rgb=rgb*(outer*.87+echo*.49+wake*wake*.57)+vec3(.68)*outer;
    } else {
      // Three octaves of rolling noise, sampled only on the fire sprites.
      vec2 uv=q*vec2(.46,.39)+vec2(.43,.41-phase*.69);
      vec2 n=texture2D(turbulence,uv).rg;
      float billow=n.r*.58+n.g*.27+texture2D(turbulence,uv*3.7+n.g*.26).r*.15;
      float heat=1.-length(q*vec2(1.+q.y*.18,1.))+(billow-.54)*1.16;
      strength*=smoothstep(0.,.36,heat)*(1.-smoothstep(.79,1.,max(a.x,a.y)));
      rgb=mix(rgb*.76,vec3(1.,.66,.13),smoothstep(.27,.65,heat));
      rgb+=vec3(.42,.54,.85)*smoothstep(.65,.98,heat);
    }
    gl_FragColor=vec4(rgb*strength,1.);
  }
`

// Tileable value noise. This tiny shared texture is created once, without a
// separate blur target or a postprocessing pass over the whole framebuffer.
function noiseMap() {
  const size=128, pixels=new Uint8Array(size*size*2)
  const smooth=t=>t*t*(3-2*t)
  const mix=(a,b,t)=>a+(b-a)*t
  for(let band=0;band<2;band++) {
    const n=band?28:9
    const grid=Float32Array.from({length:n*n},()=>Math.random()*255)
    const at=(x,y)=>grid[x%n+(y%n)*n]
    for(let i=0;i<size*size;i++) {
      const x=(i%size)*n/size,y=Math.floor(i/size)*n/size
      const u=Math.floor(x),v=Math.floor(y)
      const f=smooth(x-u),g=smooth(y-v)
      pixels[i*2+band]=mix(mix(at(u,v),at(u+1,v),f),mix(at(u,v+1),at(u+1,v+1),f),g)
    }
  }
  const tex=new T.DataTexture(pixels,size,size,T.RGFormat)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.minFilter=tex.magFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}

const tone=new T.Color()
const colors=new Map()
function channelValues(c) {
  let value=colors.get(c)
  if (!value) {
    value=tone.set(c).convertLinearToSRGB().toArray()
    colors.set(c,value)
  }
  return value
}
export class Radiance {
  constructor(scene) {
    const quad=new T.PlaneGeometry()
    const geometry=this.geometry=new T.InstancedBufferGeometry()
    geometry.index=quad.index
    geometry.setAttribute('position',quad.attributes.position)
    const data=this.data=new T.InstancedInterleavedBuffer(new Float32Array(4096*12),12)
    data.setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('origin',new T.InterleavedBufferAttribute(data,4,0))
    geometry.setAttribute('tip',new T.InterleavedBufferAttribute(data,4,4))
    geometry.setAttribute('tint',new T.InterleavedBufferAttribute(data,4,8))
    this.turbulence=noiseMap()
    const material=new T.ShaderMaterial({
      uniforms:{turbulence:{value:this.turbulence}},vertexShader,fragmentShader,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    })
    this.mesh=new T.Mesh(geometry,material)
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=1
    scene.add(this.mesh)
    this.n=0
    this.intensity=1
  }
  // Keep a fixed budget for the busiest moments. Secondary sparks are
  // appended last and can drop when a screen clear meets a full volley.
  put(kind,x,y,s,a,b,c,w,color,alpha) {
    if(this.n>=this.data.count || alpha<=0) return
    const v=this.data.array, i=this.n++*12
    const rgb=channelValues(color)
    v[i]=x;v[i+1]=y;v[i+2]=-s;v[i+3]=kind
    v[i+4]=a;v[i+5]=b;v[i+6]=c;v[i+7]=w
    v[i+8]=rgb[0];v[i+9]=rgb[1];v[i+10]=rgb[2];v[i+11]=alpha*this.intensity
  }
  trail(x,y,s,tx,ty,ts,r,c,alpha=1) {this.put(0,x,y,s,tx,ty,-ts,r,c,alpha)}
  line(x,y,s,tx,ty,ts,r,c,alpha=1) {this.put(1,x,y,s,tx,ty,-ts,r,c,alpha)}
  star(x,y,s,w,h,c,alpha=1,angle=0) {this.put(2,x,y,s,w,h,angle,0,c,alpha)}
  light(x,s,w,h,c,alpha) {this.put(3,x,.043,s,w,h,0,0,c,alpha)}
  wave(x,s,r,c,alpha,depth=r) {this.put(4,x,.095,s,r,depth,0,0,c,alpha)}
  fire(x,y,s,w,h,age,c,alpha=1) {this.put(5,x,y,s,w,h,age,0,c,alpha)}
  commit() {
    this.mesh.visible=this.n>0
    this.geometry.instanceCount=this.n
    this.data.clearUpdateRanges()
    this.data.addUpdateRange(0,this.n*12)
    this.data.needsUpdate=true
    this.n=0
  }
}
