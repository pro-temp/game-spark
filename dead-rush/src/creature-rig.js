import * as T from 'three'

// Atlas coordinates are local to a single painting. A piece of the painting
// follows its own joint, e.g. one hand, an articulated jaw or one feather.
export const art=(x,y,x2,y2,value=1.4,gloss=.25,emit=0)=>({x,y,x2,y2,value,gloss,emit})
export const metal=(color,gloss=.74)=>({color,gloss,emit:0})
export const fire=(color,emit=1)=>({color,emit,gloss:.1})
export const sides=[-1,1], tau=Math.PI*2, half=Math.PI/2
export const sat=x=>Math.max(0,Math.min(1,x))
export const ramp=x=>sat(x)**2*(3-2*sat(x))
export const pulse=(time,at,width)=>ramp(1-Math.abs(time-at)/width)
const matrix=new T.Matrix4(), rot=new T.Euler(), q=new T.Quaternion()
const position=new T.Vector3(), size=new T.Vector3(), v=new T.Vector3()
const forward=new T.Vector3(), lateral=new T.Vector3(), tangent=new T.Vector3()
const up=new T.Vector3(0,1,0)
let box
function transform(m,x,y,z,rx,ry,rz,w,h,d){
  m.compose(position.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),size.set(w,h,d))
}

class Joint {
  constructor(skin,parent,action) {
    this.skin=skin
    this.parent=parent
    this.action=action
    this.id=skin.joints.length
    this.world=new T.Matrix4()
    this.fine=skin.fine
    this.power=1
    skin.joints.push(this)
  }
  joint(action){return new Joint(this.skin,this,action)}
  move(x,y,z,rx=0,ry=0,rz=0,w=1,h=w,d=w) {
    transform(this.world,x,y,z,rx,ry,rz,w,h,d)
    return this
  }
  // Set a unit length bone to span two animated attachments in parent space.
  span(x,y,z,a,b,c,r=1) {
    tangent.set(a-x,b-y,c-z)
    const length=tangent.length()
    this.world.compose(position.set(x,y,z),q.setFromUnitVectors(up,tangent.normalize()),size.set(r,length,r))
    return this
  }
  light(value) {this.power=value;return this}
  // Closed rings are indexed across the seam. For cloth the edge columns stay
  // independent. Adjacent rings can belong to different joints of a single skin.
  surface(paint,n,h,sample,closed=true,cap=false) {
    const s=this.skin, base=s.ids.length, width=n+(closed?0:1)
    s.paint(paint)
    for(let j=0;j<=h;j++)for(let i=0;i<width;i++) {
      const u=i/n,t=j/h
      const [x,y,z,a=u,b=1-t,joint=this]=sample(u,t,i,j)
      s.vertex(x,y,z,a,b,joint.id)
      if(i<n&&j<h){
        const k=base+j*width+i, next=i===width-1?k+1-width:k+1
        s.index.push(k,next,k+width,next,next+width,k+width)
      }
    }
    if(cap)for(let i=1;i<n-1;i++){
      const k=base+h*width
      s.index.push(base,base+i+1,base+i,k,k+i,k+i+1)
    }
    return this
  }
  // Sections run from foot to crown [height, radius X, radius Z, centre X,
  // centre Z, joint]. UVs use the elevation of the unposed sculpture.
  loft(paint,sections,n=12,rough=0) {
    const xMax=Math.max(...sections.map(s=>s[1]))
    const yMin=sections[0][0],yMax=sections[sections.length-1][0]
    n=this.fine?n:Math.max(5,n>>1)
    return this.surface(paint,n,sections.length-1,(u,t,i,j)=>{
      const [y,w,d,x=0,z=0,joint]=sections[j]
      const a=tau*u, f=1+rough*Math.sin(i*87.39+j*23.47)
      return [x+Math.sin(a)*w*f,y,z+Math.cos(a)*d*f,.5+.498*Math.sin(a)*w/xMax,(yMax-y)/(yMax-yMin),joint]
    },true,true)
  }
  // Radii, in contrast to full edge lengths on a box.
  oval(paint,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,n=12) {
    n=this.fine?n:Math.max(5,n>>1)
    transform(matrix,x,y,z,rx,ry,rz,w,h,d)
    return this.surface(paint,n,Math.max(4,n>>1),(u,t)=>{
      const a=tau*u,b=(t-.5)*Math.PI
      const X=Math.cos(b)*Math.sin(a),Y=Math.sin(b)
      v.set(X,Y,Math.cos(b)*Math.cos(a)).applyMatrix4(matrix)
      return [v.x,v.y,v.z,.5+X*.5,.5-Y*.5]
    })
  }
  box(paint,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    if(!box)box=new T.BoxGeometry()
    transform(matrix,x,y,z,rx,ry,rz,w,h,d)
    const s=this.skin,base=s.ids.length,{position,uv}=box.attributes
    s.paint(paint)
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(matrix)
      s.vertex(v.x,v.y,v.z,uv.getX(i),1-uv.getY(i),this.id)
    }
    for(const i of box.index.array)s.index.push(base+i)
    return this
  }
  // Round, tapering paths, with the transverse frame transported along each bend.
  pipe(paint,path,n=8) {
    n=this.fine?n:Math.max(3,n>>1)
    const frames=[]
    for(let j=0;j<path.length;j++){
      const a=path[Math.max(0,j-1)], b=path[Math.min(path.length-1,j+1)]
      tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
      if(!j)forward.set(0,Math.abs(tangent.z)>.9?1:0,Math.abs(tangent.z)>.9?0:1)
      lateral.crossVectors(tangent,forward).normalize()
      forward.crossVectors(lateral,tangent)
      frames.push([lateral.clone(),forward.clone()])
    }
    return this.surface(paint,n,path.length-1,(u,t,i,j)=>{
      const [x,y,z,r,d=r,joint]=path[j], [l,f]=frames[j], a=tau*u
      v.set(x,y,z).addScaledVector(l,Math.sin(a)*r).addScaledVector(f,Math.cos(a)*d)
      return [v.x,v.y,v.z,.5+.499*Math.sin(a),1-t,joint]
    },true,true)
  }
  rod(paint,x,y,z,a,b,c,r,tip=r,n=8){
    return this.pipe(paint,[[x,y,z,r],[a,b,c,tip]],n)
  }
  ring(paint,x,y,z,w,h,r,rx=0,ry=0,rz=0,n=32,arc=tau) {
    transform(matrix,x,y,z,rx,ry,rz,1,1,1)
    n=this.fine?n:Math.max(8,n>>1)
    return this.surface(paint,this.fine?7:4,n,(u,t)=>{
      const a=tau*u,b=t*arc,X=(w+r*Math.sin(a))*Math.cos(b),Y=(h+r*Math.sin(a))*Math.sin(b)
      v.set(X,Y,r*Math.cos(a)).applyMatrix4(matrix)
      return [v.x,v.y,v.z,.5+.5*X/(w+r),.5-.5*Y/(h+r)]
    })
  }
  halo(color,x,y,z,r,power=.75) {
    if(this.fine)this.skin.flares.push({id:this.id,x,y,z,color,r,power})
    return this
  }
}

class Skin {
  constructor(fine,chapter,tile) {
    this.fine=fine
    this.cols=chapter===4?3:4
    this.size=chapter===4?512:443.5
    this.cx=tile%this.cols
    this.cy=Math.floor(tile/this.cols)
    this.joints=[]
    this.flares=[]
    this.pos=[];this.ids=[];this.uv=[];this.color=[];this.finish=[];this.index=[]
  }
  paint(p) {
    if(typeof p==='number')p={color:p,gloss:.18,emit:0}
    const t=p.color===undefined,c=p.color
    this.tint=t?[p.value,p.value,p.value]:[(c>>16)/255,(c>>8&255)/255,(c&255)/255]
    this.texture=t
    this.p=p
  }
  vertex(x,y,z,u,v,bone) {
    const p=this.p
    this.ids.push(bone)
    this.pos.push(x,y,z)
    if(this.texture){
      this.uv.push((this.cx+(p.x+u*(p.x2-p.x))/this.size)/this.cols,
        (this.cy+(p.y+v*(p.y2-p.y))/this.size)*.5)
    }else this.uv.push(-1,-1)
    this.color.push(...this.tint)
    this.finish.push(p.gloss,p.emit)
  }
  build() {
    const g=new T.InstancedBufferGeometry()
    for(const [k,a,n] of [['position',this.pos,3],['uv',this.uv,2],['tint',this.color,3],['coat',this.finish,2],['bone',this.ids,1]]){
      g.setAttribute(k,new T.Float32BufferAttribute(a,n))
    }
    g.setIndex(this.index)
    g.computeVertexNormals()
    // The joints retain this builder. Drop the scratch arrays after upload.
    this.pos=this.ids=this.uv=this.color=this.finish=this.index=null
    return g
  }
  lights() {
    const g=new T.InstancedBufferGeometry(),pos=[],ids=[],uv=[],hue=[],indices=[]
    for(const {id,x,y,z,color,r,power} of this.flares){
      const base=ids.length
      for(const i of sides)for(const j of sides){
        pos.push(x,y,z)
        ids.push(id)
        uv.push(i,j)
        hue.push((color>>16)*power/255,(color>>8&255)*power/255,(color&255)*power/255,r)
      }
      indices.push(base,base+2,base+1,base+1,base+2,base+3)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('bone',new T.Float32BufferAttribute(ids,1))
    g.setAttribute('flare',new T.Float32BufferAttribute(hue,4))
    g.setIndex(indices)
    return g
  }
}

// One row per animated creature. Three texels per bone store its affine
// transform. The fourth drives emission and keeps the bone stride aligned.
const skinning=`
uniform highp sampler2D bones;
attribute float bone;
varying vec4 state;
varying vec2 st;
varying vec3 albedo;
mat3 rotatePart;
float energy;
vec3 skinned(){
  int row=gl_InstanceID, start=int(bone)*4+1;
  vec4 a=texelFetch(bones,ivec2(start,row),0);
  vec4 b=texelFetch(bones,ivec2(start+1,row),0);
  vec4 c=texelFetch(bones,ivec2(start+2,row),0);
  rotatePart=transpose(mat3(a.xyz,b.xyz,c.xyz));
  energy=texelFetch(bones,ivec2(start+3,row),0).r;
  state=texelFetch(bones,ivec2(0,row),0);
  st=uv;
  return rotatePart*position+vec3(a.w,b.w,c.w);
}
`
const vertexShader=skinning+`
attribute vec2 coat;
attribute vec3 tint;
varying vec3 N;
varying vec3 P;
varying vec2 finish;
varying vec2 grain;
void main(){
  grain=position.xy+position.z*vec2(.58,.813);
  vec3 point=skinned();
  P=(modelMatrix*vec4(point,1.)).xyz;
  mat3 basis=mat3(modelMatrix)*rotatePart;
  vec3 lengths=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
  N=normalize(basis*(normal/max(lengths,vec3(.0000001))));
  finish=vec2(coat.x,coat.y*energy);
  albedo=tint;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`
const fragmentShader=`
uniform sampler2D atlas;
uniform vec3 fog;
uniform vec3 edge;
uniform vec4 detail;
varying vec2 grain;
varying vec2 st;
varying vec3 N;
varying vec3 P;
varying vec2 finish;
varying vec4 state;
varying vec3 albedo;
void main(){
  float death=max(state.w,0.);
  vec3 n=normalize(N),eye=normalize(cameraPosition-P);
  if(dot(n,eye)<0.)n=-n;
  vec3 tex=texture2D(atlas,st).rgb;
  vec3 paint=st.x<0.?albedo:tex*albedo;
  // Fine surface variation comes from a close-up of a material in the same
  // chapter. Sampling in unposed local space keeps dents fixed to the metal.
  vec2 local=abs(fract(grain*.453)*2.-1.);
  vec3 oxide=texture2D(atlas,detail.xy+detail.zw*local).rgb;
  float wear=clamp(.63+dot(oxide,vec3(.47,.57,.31)),.67,1.22);
  paint*=mix(1.,wear,(st.x<0.?1.:.514)*(1.-min(1.,finish.y)));
  vec3 sun=normalize(vec3(-.59,.83,.49));
  float key=max(0.,dot(n,sun));
  float rim=1.-max(dot(n,eye),0.);
  float spec=pow(max(0.,dot(n,normalize(sun+eye))),24.);
  float gloss=finish.x;
  vec3 fill=vec3(.46,.49,.59)+.055*n.y+vec3(.64,.59,.49)*key;
  vec3 light=paint*fill;
  light+=vec3(1.,.93,.81)*spec*(.05+.55*gloss)*wear;
  light+=edge*(.08+.27*gloss)*pow(max(0.,dot(n,vec3(.76,.62,-.19))),4.);
  light+=mix(vec3(.68,.85,1.),edge,step(0.,n.x))*(.17+.39*gloss)*rim*rim*rim;
  light=mix(light,paint*(.85+.62*finish.y),min(finish.y,1.));
  light=mix(light,vec3(.24,.77,1.),state.y);
  light+=vec3(.46,.077,.02)*state.z;
  light=mix(light,vec3(1.,.89,.68),state.x);
  if(death>0.){
    vec3 cell=floor(P*11.);
    float ember=fract(sin(dot(cell,vec3(35.9,71.317,10.57)))*437.17);
    if(ember<death)discard;
    light+=mix(edge,vec3(.67,.94,1.),state.y)*(1.-smoothstep(death,death+.18,ember));
  }
  if(state.w<0.){
    if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),3.)<2.)discard;
    light=mix(light,vec3(.39,.94,1.),.64);
  }
  float mist=.76*smoothstep(20.,61.,cameraPosition.z-P.z-10.);
  gl_FragColor=vec4(mix(light,fog,mist),1.);
}
`
const flareVertex=skinning+`
attribute vec4 flare;
void main(){
  vec3 point=skinned();
  vec4 pos=viewMatrix*modelMatrix*vec4(point,1.);
  pos.xy+=uv*flare.w;
  pos.z+=flare.w*.14;
  albedo=flare.rgb*min(energy,2.)*(1.-max(0.,state.w));
  gl_Position=projectionMatrix*pos;
}
`
const flareFragment=`
varying vec2 st;
varying vec3 albedo;
void main(){
  float c=1.-min(1.,length(st));
  gl_FragColor=vec4(albedo*c*c*c,1.);
}
`
const fog=[[.55,.44,.36],[.09,.31,.37],[.39,.18,.085],[.25,.21,.46],[.22,.28,.36]]
const edge=[[1,.59,.3],[.24,1,.99],[1,.32,.085],[.72,.55,1],[.86,.84,1]]

const detail=[
  [.791,.761,.06,.102],[.31,.136,.037,.18],[.095,.16,.058,.102],
  [.331,.697,.075,.17],[.736,.232,.106,.143]
]

export class Skeleton {
  constructor(scene,atlas,chapter,tile,design,fine,boss) {
    const body=new Skin(fine,chapter,tile)
    const root=new Joint(body,null,null)
    design(root)
    this.joints=body.joints
    this.count=0
    this.stride=4*(1+4*this.joints.length)
    this.bones={value:null}
    this.allocate(boss?1:8)
    const uniforms={bones:this.bones,atlas:{value:atlas},
      fog:{value:new T.Vector3(...fog[chapter])},edge:{value:new T.Vector3(...edge[chapter])},detail:{value:new T.Vector4(...detail[chapter])}}
    const mesh=(geometry,material)=>{
      const item=new T.Mesh(geometry,new T.ShaderMaterial(material))
      item.frustumCulled=false
      geometry.instanceCount=0
      scene.add(item)
      return item
    }
    this.surface=mesh(body.build(),{uniforms,vertexShader,fragmentShader,side:T.DoubleSide})
    if(body.flares.length)this.lights=mesh(body.lights(),{
      uniforms,vertexShader:flareVertex,fragmentShader:flareFragment,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending
    })
  }
  allocate(capacity){
    const data=new Float32Array(capacity*this.stride),old=this.bones.value
    if(old){
      data.set(old.image.data)
      old.dispose()
    }
    this.bones.value=new T.DataTexture(data,this.stride/4,capacity,T.RGBAFormat,T.FloatType)
    this.data=data
    this.capacity=capacity
  }
  put(u,x,y,z,pitch,yaw,roll,scale=1,ghost=false,height=scale,depth=scale) {
    if(this.count===this.capacity)this.allocate(this.capacity*2)
    let k=this.count++*this.stride
    const d=this.data
    d[k]=u.flash
    d[k+1]=u.cold
    d[k+2]=u.rage
    d[k+3]=ghost?-1:ramp((u.dead-.19)/.81)
    k+=4
    this.joints[0].move(x,y,z,pitch,yaw,roll,scale,height,depth)
    for(const j of this.joints){
      if(j.parent){
        j.action(j,u)
        j.world.premultiply(j.parent.world)
      }
      const m=j.world.elements
      d[k]=m[0];d[k+1]=m[4];d[k+2]=m[8];d[k+3]=m[12]
      d[k+4]=m[1];d[k+5]=m[5];d[k+6]=m[9];d[k+7]=m[13]
      d[k+8]=m[2];d[k+9]=m[6];d[k+10]=m[10];d[k+11]=m[14]
      d[k+12]=j.power
      k+=16
    }
  }
  finish() {
    this.surface.visible=this.count>0
    this.surface.geometry.instanceCount=this.count
    if(this.lights) {
      this.lights.visible=this.count>0
      this.lights.geometry.instanceCount=this.count
    }
    if(this.count)this.bones.value.needsUpdate=true
    this.count=0
  }
}
