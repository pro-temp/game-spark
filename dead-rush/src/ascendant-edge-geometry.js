import * as T from 'three'
import { cos, sin, tau, mix, rand, sat, ease } from './divine-math.js'

export const sides=[-1,1]
export const brass=0xd89b42, pale=0xffe7a2, steel=0x344457, dark=0x121925
export const add=(p,x,y,s)=>[p[0]+x,p[1]+y,p[2]+s]
export const between=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k),mix(p[2],q[2],k)]
export const polar=(p,r,u,tilt=0)=>add(p,r*cos(u),r*sin(u)*sin(tilt),r*sin(u)*cos(tilt))

// One streaming draw for solid fittings and one for translucent energy.
// Positions use game coordinates until they enter the vertex buffer.
const vertexShader=`
  attribute vec4 paint;
  attribute float glow;
  attribute vec3 panel;
  uniform float lift;
  varying vec4 tint;
  varying float lit;
  varying vec3 local,face;
  void main(){
    tint=paint;face=panel;
    lit=glow;
    vec4 v=modelViewMatrix*vec4(position,1.);
    local=v.xyz;
    gl_Position=projectionMatrix*v;
    // Optical marks and distant emitters must stay legible against large
    // bosses. Depth bias fades to zero before the hero's firing position.
    gl_Position.z-=lift*smoothstep(4.,11.,-position.z)*gl_Position.w;
  }`
const fragmentShader=`
  varying vec4 tint;
  varying float lit;
  varying vec3 local,face;
  void main(){
    if(lit>.999){gl_FragColor=tint;return;}
    vec3 N=normalize(cross(dFdx(local),dFdy(local)));
    float key=max(0.,dot(N,vec3(-.42,.77,.48)));
    float rim=1.-abs(N.z);
    float gleam=pow(max(0.,dot(N,vec3(-.28,.51,.81))),15.);
    vec3 metal=tint.rgb*(.43+.65*key+.21*rim)+vec3(.52,.59,.64)*(.32*rim*rim+.62*gleam);
    if(face.z>.5){
      vec2 q=face.xy;
      bool facet=face.z>1.5;
      vec2 border=min(q,1.-q);
      float dist=facet?min(q.y,border.x-.5*q.y):min(border.x,border.y);
      float pixel=max(.002,fwidth(dist));
      float bevel=1.-smoothstep(.0,.018+pixel,dist);
      float groove=1.-smoothstep(.0,.017+pixel,abs(dist-.053));
      float smoothFace=1.-smoothstep(.03,.26,pixel);
      vec3 trim=mix(vec3(.76,.88,1.),tint.rgb,.46);
      float gloss=sin(11.*q.y-3.4*q.x)+.27*sin(86.*q.x+q.y);
      metal*=.95+.12*gloss;
      metal+=trim*(.15+.39*smoothFace)*bevel;
      if(!facet){
        float stud=length((border-vec2(.126,.119))*vec2(1.,1.61));
        float pin=1.-smoothstep(.027,.056+pixel,stud);
        metal*=1.-.73*groove*smoothFace;
        metal+=trim*.66*pin*smoothFace;
      }else{
        float notch=abs(q.x-.5)+.31*abs(q.y-.27);
        float diamond=1.-smoothstep(.0,.018+pixel,abs(notch-.121));
        metal+=trim*(.21*diamond+.13*groove)*smoothFace;
      }
    }
    gl_FragColor=vec4(mix(metal,tint.rgb,lit),tint.a);
  }`
class Surface {
  constructor(scene,transparent,triangles){
    const geometry=new T.BufferGeometry()
    const data=this.data=new T.InterleavedBuffer(new Float32Array(triangles*33),11)
    data.setUsage(T.DynamicDrawUsage)
    for(const [key,n,start] of [['position',3,0],['paint',4,3],['glow',1,7],['panel',3,8]])
      geometry.setAttribute(key,new T.InterleavedBufferAttribute(data,n,start))
    const material=new T.ShaderMaterial({
      vertexShader,fragmentShader,side:T.DoubleSide,transparent,depthWrite:!transparent,
      depthTest:!transparent,uniforms:{lift:{value:0}}
    })
    material.forceSinglePass=true
    const mesh=this.mesh=new T.Mesh(geometry,material)
    mesh.frustumCulled=false
    // Keep hazard decals and the regular projectile batch above the veils.
    if(transparent)mesh.renderOrder=-1
    scene.add(mesh)
    this.n=0
  }
  point(p,c,lit,a,u,t,style){
    const v=this.data.array,i=this.n++*11
    v[i]=p[0];v[i+1]=p[1];v[i+2]=-p[2]
    v[i+3]=(c>>16&255)/255;v[i+4]=(c>>8&255)/255;v[i+5]=(c&255)/255
    v[i+6]=a;v[i+7]=lit
    v[i+8]=u;v[i+9]=t;v[i+10]=style
  }
  tri(a,b,c,color,lit=0,opacity=1,tip=color,style=2){
    this.point(a,color,lit,opacity,0,0,style);this.point(b,color,lit,opacity,1,0,style);this.point(c,tip,lit,opacity,.5,1,style)
  }
  quad(a,b,c,d,color,lit=0,opacity=1,other=color,fade=opacity,style=0){
    this.point(a,color,lit,opacity,0,0,style);this.point(b,color,lit,opacity,1,0,style)
    this.point(c,other,lit,fade,1,1,style);this.point(c,other,lit,fade,1,1,style)
    this.point(d,other,lit,fade,0,1,style);this.point(a,color,lit,opacity,0,0,style)
  }
  plate(a,b,c,d,color,lit){
    this.quad(a,b,c,d,color,lit,1,color,1,1)
  }
  end(){
    const n=this.n
    this.n=0
    this.mesh.visible=n>0
    this.mesh.geometry.setDrawRange(0,n)
    if(!n)return
    if(n>this.data.count)throw Error('Signature surface capacity exceeded')
    this.data.clearUpdateRanges()
    this.data.addUpdateRange(0,n*11)
    this.data.needsUpdate=true
  }
}

// Local axes for a tapered bar or a faceted spear, with roll about its spine.
function axes(a,b,w,h,roll){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],len=Math.hypot(x,y,z)
  const d=.86*y+.51*z,mag=Math.hypot(d,x)
  if(len<.0001)return null
  const i=mag?-d/mag:1,j=mag?.86*x/mag:0,k=mag?.51*x/mag:0
  const u=(y*k-z*j)/len,v=(z*i-x*k)/len,r=(x*j-y*i)/len
  const c=cos(roll),s=sin(roll)
  return [(i*c+u*s)*w,(j*c+v*s)*w,(k*c+r*s)*w,
    (u*c-i*s)*h,(v*c-j*s)*h,(r*c-k*s)*h]
}
function corner(p,t,i,j){
  return add(p,t[0]*i+t[3]*j,t[1]*i+t[4]*j,t[2]*i+t[5]*j)
}

export class EdgeSurface {
  constructor(scene){
    this.scene=scene
    this.solid=new Surface(scene,false,3072)
    this.veil=new Surface(scene,true,768)
  }
  begin(g,l,low){
    this.l=l;this.low=low;this.quiet=l.quiet
    this.t=g.time*(l.quiet?.32:1)
    this.x=g.hero.x
    this.power=g.flow.awake.charge
    this.full=g.flow.awake.tier===2
    this.risk=g.danger.length>0
    this.boss=!!g.boss
    this.solid.mesh.material.uniforms.lift.value=this.boss?.008:.0013
    this.intensity=(this.risk?.65:1)*(l.quiet?.53:1)*(g.divine.prayer?.71:1)
  }
  end(){
    this.solid.end()
    this.veil.end()
    if(this.echo){this.echo.finish();this.echo.mesh.visible=this.echo.mesh.count>0}
  }
  bar(a,b,w,h,c,roll=0,taper=1,lit=0){
    if(w<=.001||h<=.001)return
    const t=axes(a,b,w,h,roll)
    if(!t)return
    const p=corner(a,t,1,1),q=corner(a,t,-1,1),r=corner(a,t,-1,-1),s=corner(a,t,1,-1)
    const P=corner(b,t,taper,taper),Q=corner(b,t,-taper,taper)
    const R=corner(b,t,-taper,-taper),S=corner(b,t,taper,-taper),m=this.solid
    m.plate(p,q,r,s,c,lit);m.plate(P,Q,R,S,c,lit)
    m.plate(p,q,Q,P,c,lit);m.plate(q,r,R,Q,c,lit)
    m.plate(r,s,S,R,c,lit);m.plate(s,p,P,S,c,lit)
  }
  drum(a,b,r,c,n=12,ratio=1,turn=0){
    if(r<.003)return
    const t=axes(a,b,r,r,turn)
    if(!t)return
    let p=corner(a,t,1,0),q=corner(b,t,ratio,0)
    for(let j=1;j<=n;j++){
      const u=cos(tau*j/n),v=sin(tau*j/n)
      const x=corner(a,t,u,v),y=corner(b,t,u*ratio,v*ratio)
      this.solid.plate(p,x,y,q,c,0)
      this.solid.tri(p,x,a,c,.08,1,dark,0)
      this.solid.tri(q,y,b,c,.08,1,dark,0)
      p=x;q=y
    }
  }
  ray(a,b,w,color,k=1){
    if(k<=0)return
    const t=axes(a,b,w,0,0)
    if(!t)return
    for(const d of sides)
      this.veil.quad(a,b,corner(b,t,d,0),corner(a,t,d,0),color,1,k*this.intensity,color,0)
  }
  gem(a,b,w,c,tip,at=.4,roll=0,depth=.69){
    if(w<.003)return
    const t=axes(a,b,w,w*depth,roll)
    if(!t)return
    const o=between(a,b,at),p=corner(o,t,1,0),q=corner(o,t,0,1)
    const r=corner(o,t,-1,0),s=corner(o,t,0,-1),m=this.solid
    for(const [u,v] of [[p,q],[q,r],[r,s],[s,p]]){
      m.tri(u,v,a,c,.22,1,dark)
      m.tri(u,v,b,c,.27,1,tip)
    }
  }
  band(p,r,w,c,tilt,start=0,span=tau,n=28,lit=.55){
    if(r<=w||w<.002)return
    let a=polar(p,r,start,tilt),b=polar(p,r-w,start,tilt)
    for(let i=1;i<=n;i++){
      const angle=start+span*i/n,q=polar(p,r,angle,tilt),v=polar(p,r-w,angle,tilt)
      this.solid.quad(a,q,v,b,c,lit)
      a=q;b=v
    }
  }
  line(a,b,width,color,strength=1){
    this.l.line(...a,...b,width,color,strength*this.intensity)
  }
  streak(a,b,width,color,strength=1){
    this.l.trail(...a,...b,width,color,strength*this.intensity)
  }
  flash(p,w,h,c,a=1,angle=0){
    this.l.star(...p,w,h,c,a*this.intensity,angle)
  }
  sparks(p,c,time,scale=1,seed=0){
    if(time<0||time>.72)return
    const v=1-ease(.14,.72,time),n=this.low||this.quiet?7:16
    for(let i=0;i<n;i++){
      const angle=2.4*i+seed,w=rand(i+seed)*3.7+1.8
      const dx=cos(angle)*w,ds=sin(angle)*w,vy=rand(i+seed+5)*5.4+2
      const y=vy*time-10*time*time
      if(y<0)continue
      const q=add(p,dx*time*scale,y*scale,ds*time*scale)
      const a=add(q,-dx*.062,(-vy+20*time)*.062,-ds*.062)
      this.streak(a,q,.071*scale,i%3?c:pale,v)
    }
  }
  shock(x,s,r,age,c){
    if(age<0||age>=.69)return
    const a=sat(1-age/.69)*this.intensity
    this.l.wave(x,s,r*(1.16-Math.exp(-age*8)),c,a)
    this.l.light(x,s,r,r,c,.65*a)
  }
}
