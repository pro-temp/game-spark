import * as T from 'three'
import { Model } from './mesh.js'

export const sides=[-1,1]
export const tau=Math.PI*2
export const lamp=1,tile=2,windowPane=3,gilt=4,striped=5,flow=6

// The scenery uses the simulation's +s direction. Merge fixed fittings, rails
// and masonry at construction, keeping a separate mesh only for moving parts.
const axis=new T.Vector3(0,1,0),dir=new T.Vector3()
const turn=new T.Quaternion(),angles=new T.Euler()
export class Structure extends Model {
  constructor() {
    super()
    this.finish=[]
  }
  part(shape,color,x,y,s,w,h,d,rx=0,ry=0,rz=0,finish=0) {
    this.add(shape,color,x,y,-s,w,h,d,rx,ry,rz)
    while(this.finish.length<this.pos.length/3)this.finish.push(finish)
  }
  box(color,x,y,s,w,h,d,finish=0) {
    this.part('box',color,x,y,s,w,h,d,0,0,0,finish)
  }
  beam(color,a,b,w,d=w,finish=0) {
    dir.set(b[0]-a[0],b[1]-a[1],a[2]-b[2])
    const length=dir.length()
    turn.setFromUnitVectors(axis,dir.normalize())
    angles.setFromQuaternion(turn)
    this.part('box',color,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,
      w,length+.009,d,angles.x,angles.y,angles.z,finish)
  }
  hose(color,points,r,finish=0) {
    const path=new T.CatmullRomCurve3(points.map(([x,y,s])=>new T.Vector3(x,y,-s)))
    const g=new T.TubeGeometry(path,16,r,8,false)
    const {position,normal}=g.attributes
    const rgb=new T.Color(color).convertLinearToSRGB(),offset=this.pos.length/3
    for(let i=0;i<position.count;i++){
      this.pos.push(position.getX(i),position.getY(i),position.getZ(i))
      this.nor.push(normal.getX(i),normal.getY(i),normal.getZ(i))
      this.col.push(rgb.r,rgb.g,rgb.b)
      this.finish.push(finish)
    }
    for(const j of g.index.array)this.indices.push(offset+j)
  }
  // Sample a path in the vertical plane (horizontal for step treads).
  arc(color,x,y,s,rx,ry,w,d,count,start=0,end=tau,finish=0,flat=false) {
    for(let j=0;j<count;j++){
      const a=start+j*(end-start)/count,b=start+(j+1)*(end-start)/count
      const dx=rx*(Math.cos(b)-Math.cos(a)),dy=ry*(Math.sin(b)-Math.sin(a))
      const px=x+.5*rx*(Math.cos(a)+Math.cos(b)),v=.5*ry*(Math.sin(a)+Math.sin(b))
      const length=Math.hypot(dx,dy)*(1+w*.52/Math.min(rx,ry))
      if(flat)this.part('box',color,px,y,s+v,length,d,w,0,Math.atan2(dy,dx),0,finish)
      else this.part('box',color,px,y+v,s,length,w,d,0,0,Math.atan2(dy,dx),finish)
    }
  }
  build() {
    const g=super.build()
    g.setAttribute('finish',new T.Uint8BufferAttribute(this.finish,1))
    return g
  }
}

const surface=`
  uniform sampler2D weather;
  uniform float t;
  float line(float d,float w) {
    float aa=max(.001,.48*fwidth(d));
    return 1.-smoothstep(w-aa,w+aa,abs(d));
  }
  float repeatGap(float d,float period){
    return abs(mod(d+.5*period,period)-.5*period);
  }
  float halo(float x) {return 1./(1.+x*x);}
  float spot(vec2 p) {return 1./(1.+dot(p,p));}
  float squareGrid(vec2 p) {
    vec2 q=abs(fract(p+.5)-.5);
    return min(q.x,q.y);
  }
`

// All stage fittings share a weathered metal / stone finish. Texture axes
// are local to a moving object so scratches follow its rotation and travel.
function metal(uniforms,lighting,roof) {
  return new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      uniform vec3 stretch;
      attribute vec3 tint;
      attribute float finish;
      varying vec3 p,base,n;
      varying vec2 st;
      flat varying float kind;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ${roof}
        p=world.xyz/stretch*vec3(1.,1.,-1.);
        base=tint;
        kind=finish;
        n=normalize(mat3(modelMatrix)*normal);
        vec3 a=abs(normal);
        st=a.x>a.y&&a.x>a.z?position.zy:a.y>a.z?position.xz:position.xy;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:surface+`
      uniform vec3 haze,sunlight;
      uniform float flicker;
      varying vec3 p,base,n;
      varying vec2 st;
      flat varying float kind;
      void main(){
        vec4 grime=texture2D(weather,st*.24);
        vec4 grain=texture2D(weather,st*.96);
        vec3 diffuse=base*(.65+.42*grime.r+.43*(grain.a-.43));
        float rust=smoothstep(.52,.729,grime.g*.36+grime.b*.53+.13*grain.r);
        diffuse=mix(diffuse,vec3(.27,.129,.075),rust*.69);
        float rim=max(0.,dot(n,vec3(.63,.6,-.49)));
        float shade=max(0.,dot(n,vec3(-.65,.71,.28)));
        float sky=.28+.56*shade+.13*n.y;
        float spec=.16*rim*rim+.09*smoothstep(.66,.77,grain.r);
        if(kind==2.) {
          float joint=squareGrid(st*3.33);
          diffuse*=1.-.79*line(joint,.029);
          diffuse+=vec3(.122)*line(joint-.049,.012);
        } else if(kind==3.) {
          diffuse=base*(.39+.83*grime.b);
          diffuse+=vec3(.23,.21,.15)*line(grime.g+grain.r*.24-.59,.007);
          sky=.94;
        } else if(kind==4.) {
          sky+=.44;
          spec+=.45*rim*rim+.17*(grime.r-.28);
        } else if(kind==5.) {
          diffuse*=.15+.85*step(.53,fract((st.x+st.y*.8)*1.94));
          sky+=.54;
        }
        vec3 rgb=(diffuse*sky+spec)*sunlight;
        float x=abs(p.x),y=p.y,s=p.z;
        ${lighting}
        rgb*=.67+.33*smoothstep(.03,.69,p.y);
        if(kind==1.)rgb=base*(.92+.13*flicker);
        gl_FragColor=vec4(mix(rgb,haze,.79*smoothstep(16.,56.,s)),1.);
      }`
  })
}

export class Venue {
  constructor(uniforms,lighting,roof='') {
    this.uniforms=uniforms
    this.metal=metal(uniforms,lighting,roof)
    this.root=new T.Group()
  }
  mesh(geometry,material,x=0,y=0,s=0){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,y,-s)
    this.root.add(mesh)
    return mesh
  }
  solid(model,x=0,y=0,s=0) {
    return this.mesh(model.build(),this.metal,x,y,s)
  }
  horizon(shader) {
    const mesh=this.mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:this.uniforms,depthWrite:false,
      vertexShader:`
        varying vec2 screen;
        varying float aspect;
        void main(){
          aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
          screen=vec2(uv.x,1.-uv.y);
          gl_Position=vec4(position.xy,.99999,1.);
        }`,
      fragmentShader:surface+`
        varying vec2 screen;
        varying float aspect;
        uniform sampler2D theaters,well,horizons;
        uniform vec3 haze;
        ${shader}
      `
    }))
    mesh.frustumCulled=false
    mesh.renderOrder=30
  }
  ground(width,far,shader) {
    const geometry=new T.PlaneGeometry(width,far+10)
    geometry.rotateX(-Math.PI/2)
    geometry.translate(0,0,5-far*.5)
    this.mesh(geometry,new T.ShaderMaterial({
      uniforms:this.uniforms,
      vertexShader:`
        varying vec2 p;
        varying vec3 clip;
        varying float aspect;
        void main(){
          p=vec2(position.x,-position.z);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          clip=gl_Position.xyw;
          aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
        }`,
      fragmentShader:surface+`
        uniform vec3 power,stretch,haze;
        uniform sampler2D theaters,well,paving,horizons;
        uniform float flicker;
        varying vec2 p;
        varying vec3 clip;
        varying float aspect;
        // Keep the lane dividers at the exact collision boundary, including
        // on the round platforms. Only the instrument engravings rotate.
        float relief() {
          return smoothstep(0.,.36,p.x<-2.05?power.x:p.x<2.05?power.y:power.z);
        }
        vec3 floorDetail(vec2 st) {
          vec3 grit=texture2D(weather,st*.152).rgb;
          vec2 q=vec2(.5+.12*abs(fract(st.x*.145)*2.-1.),st.y*.079);
          float pores=texture2D(paving,q).r;
          return vec3(grit.r*.58+.92*pores,grit.g,grit.b);
        }
        vec4 floorColor(vec3 rgb) {
          return vec4(mix(rgb,haze,smoothstep(22.,54.,p.y)*.82),1.);
        }
        ${shader}
      `
    }))
  }
}

// A single batch of soft lights and moving particles. Reconstruct positions
// from simulation time, so neither a pause nor a chapter change leaves trails.
export class Atmosphere {
  constructor() {
    this.pos=[]
    this.params=[]
    this.rgba=[]
    this.indices=[]
  }
  add(type,x,y,s,w,h,color,opacity) {
    const n=this.pos.length/3
    const rgb=new T.Color(color).convertLinearToSRGB()
    const seed=(.71+n*.6541627)%1
    for(const v of [-1,1])for(const u of [-1,1]){
      this.pos.push(x,y,-s)
      this.params.push(u,v,w,h,type,seed)
      this.rgba.push(rgb.r,rgb.g,rgb.b,opacity)
    }
    this.indices.push(n,n+1,n+2,n+1,n+3,n+2)
  }
  glow(x,y,s,r,color,opacity) {
    this.add(0,x,y,s,r,r,color,opacity)
  }
  build(stage,strength={value:1}) {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('tint',new T.Float32BufferAttribute(this.rgba,4))
    const params=new T.InterleavedBuffer(new Float32Array(this.params),6)
    g.setAttribute('shape',new T.InterleavedBufferAttribute(params,4,0))
    g.setAttribute('mode',new T.InterleavedBufferAttribute(params,2,4))
    g.setIndex(this.indices)
    const mesh=stage.mesh(g,new T.ShaderMaterial({
      uniforms:{...stage.uniforms,strength},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      vertexShader:`
        uniform float t,strength;
        attribute vec4 tint,shape;
        attribute vec2 mode;
        varying vec2 q;
        varying vec4 light;
        flat varying float kind,seed;
        void main() {
          q=shape.xy;
          kind=mode.x;
          seed=mode.y;
          light=tint;
          light.a*=strength;
          vec3 p=position;
          vec2 size=shape.zw;
          float a=fract(t*(.52+.4*seed)+seed*121.);
          if(kind==1.) {
            // Steam curls and blows in toward the middle at the platform edge.
            a=fract(t*.32+seed*42.);
            p.y+=a*2.14;
            p.x-=sign(p.x)*a*(.23+seed*1.52);
            size*=.57+.91*a;
            light.a*=4.*a*(1.-a);
          } else if(kind==2.) {
            // Molten spatter follows ballistic arcs away from the pour.
            p.x+=sin(seed*148.)*a*3.1;
            p.z+=cos(seed*381.)*a*2.64;
            p.y+=a*(1.78+6.97*seed)-6.6*a*a;
            light.a*=1.-a*a;
          } else if(kind==3.) {
            // The snow drifts in parallax in front of the broken dome.
            a=fract(seed*81.+t*(.078+.07*seed));
            p.x+=a*3.6+.47*sin(a*11.+seed*91.);
            p.y+=8.3*(1.-a);
            light.a*=4.*a*(1.-a);
          } else if(kind==4.) {
            p.y-=a*a*7.;
            light.a*=1.-a;
          }
          vec4 v=modelViewMatrix*vec4(p,1.);
          v.xy+=q*size*.5;
          gl_Position=projectionMatrix*v;
        }`,
      fragmentShader:`
        uniform float t;
        uniform sampler2D weather;
        varying vec2 q;
        varying vec4 light;
        flat varying float kind,seed;
        void main(){
          float d=dot(q,q);
          float alpha=max(0.,1.-d);
          if(kind==0.)alpha*=alpha/(1.+5.*d);
          if(kind==1.) {
            vec3 m=texture2D(weather,q*.27+vec2(seed*5.1,-t*.14)).rgb;
            alpha*=smoothstep(.19,.79,m.b*.57+m.g*.43);
          }
          gl_FragColor=vec4(light.rgb,alpha*light.a);
        }`
    }))
    mesh.frustumCulled=false
    mesh.renderOrder=-1
    return mesh
  }
}
