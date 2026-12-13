import * as T from 'three'

// All the armatures share a surface shader. The basis is baked once per
// instance so animated bevels, crystals and petals need no per-vertex rig.
export const crystal=0, mirror=1, plate=2, petal=3, rim=4, cinder=5, core=6, flame=7, basalt=8
const capacity=[176,24,96,196,36,88,4,48,104]
const vertexShader=`
 attribute vec4 center,axisX,axisY,axisZ;
 attribute vec3 lacquer,inlay;
 varying vec3 pos,N,dye,trim;
 varying vec3 hero;
 varying vec2 coord;
 varying float opacity,phase;
 flat varying float surface;
 uniform float clock,runner;
 void main(){
   pos=position;coord=uv;
   vec3 X=axisX.xyz,Y=axisY.xyz,Z=axisZ.xyz;
   if(axisX.w==7.){
     float t=clock*5.9+axisY.w, h=uv.y;
     pos.x+=h*(.27*sin(7.*h-t)+.11*cos(13.*h-t*1.62));
     pos.z+=h*.23*sin(8.*h-t*.92);
     pos.y+=h*h*.14*sin(t);
   }
   vec3 P=center.xyz+mat3(X,Y,Z)*pos;
   mat3 invT=mat3(X/dot(X,X),Y/dot(Y,Y),Z/dot(Z,Z));
   N=normalize(normalMatrix*invT*normal);
   surface=axisX.w;phase=axisY.w;
   dye=lacquer;trim=inlay;
   opacity=center.w;
   vec4 clip=projectionMatrix*modelViewMatrix*vec4(P,1.);
   // Feather foreground pieces where their projection would cover the
   // player's silhouette. Keep both portrait scaling and camera shake.
   vec4 h=projectionMatrix*modelViewMatrix*vec4(runner,1.48,0.,1.);
   vec2 radius=vec2(projectionMatrix[0][0]*length(modelViewMatrix[0].xyz)*.71,
                    projectionMatrix[1][1]*1.56);
   hero=vec3((clip.xy*h.w-h.xy*clip.w)/radius,clip.w);
   gl_Position=clip;
 }`

const fragmentShader=`
 varying vec3 pos,N,dye,trim;
 varying vec3 hero;
 varying vec2 coord;
 varying float opacity,phase;
 flat varying float surface;
 uniform float clock;
 float band(float x,float width){return 1.-smoothstep(width*.6,width,abs(x));}
 void main(){
   vec3 n=normalize(N);
   float edge=max(0.,1.-abs(n.z)),u=abs(coord.x),v=coord.y;
   float spec=pow(max(0.,dot(n,vec3(-.44,.38,.812))),13.);
   float sun=.53+.43*n.y-.26*n.x;
   float stripe=sin(14.*n.y-4.*n.x+6.*v+phase);
   vec3 rgb=dye*(.42+sun*.62)+trim*(.55*spec+.14*edge);
   float a=opacity;
   if(surface==0.){
     float fracture=fract(v*4.5+pos.x*3.8+sin(pos.z*12.+phase));
     float streak=.5+.5*sin(7.*v+pos.z*2.+phase+clock*2.);
     rgb=dye*(.36+sun*.48)+trim*(.73*edge*edge+.28*streak+.46*spec);
     rgb+=trim*(.19*smoothstep(.88,1.,fracture)+.28*band(u-.95,.08)+.58*v*v*v);
     rgb+=vec3(.56)*band(v-.58-.34*pos.x,.021);
   }else if(surface==1.){
     float facet=abs(pos.x)+abs(pos.y-.036)*.53;
     float mark=band(facet-.215,.021)+band(facet-.165,.008);
     float trimline=band(u-.9,.07)+band(u-.74,.021)+band(v-.862,.03);
     float flake=pow(max(stripe,0.),6.);
     rgb=dye*(.45+.35*sun+.4*stripe)+mix(dye,vec3(1.),.61)*(.17+.52*flake);
     rgb=mix(rgb,trim,clamp(mark+trimline+.44*spec,.0,1.));
     rgb+=vec3(.64)*(band(facet-.206,.007)+.82*band(u-.914,.02));
   }else if(surface==2.){
     vec2 st=abs(coord-vec2(.5));
     float bevel=step(.4,max(st.x,st.y));
     float line=band(v-.18,.024)+band(v-.82,.024);
     float tooth=step(.57,fract((coord.x+.21*v)*5.));
     float pattern=band(v-.5,.17)*tooth;
     rgb=dye*(.24+.91*sun)+trim*(.54*spec+.22*bevel+.32*pattern+.8*line);
     rgb+=vec3(.22)*band(v-.785,.014);
   }else if(surface==3.){
     float vein=pow(max(0.,cos(57.*(v-u*.33)+3.*sin(v*7.))),9.);
     float blade=smoothstep(.76,.985,u)+band(u,.057);
     rgb=mix(dye*.44,dye*1.21,.43*sun+.64*v);
     rgb+=trim*(.22*spec+.22*v*v+.64*blade+.14*vein+.14*edge);
     rgb+=vec3(.41)*band(v-.94+u*.066,.017);
   }else if(surface==4.){
     float ticks=fract(48.*u);
     float groove=band(v-.15,.086)+band(v-.85,.086);
     float sigil=band(abs(fract(16.*u)-.5)+abs(v-.5)*.56-.228,.067);
     float spark=pow(max(0.,cos(u*12.566-clock*2.36+phase)),14.);
     rgb=dye*(.29+.63*sun)+trim*(.76*groove+.67*sigil+.57*spark);
     rgb+=trim*step(.84,ticks)*step(.26,abs(v-.5));
   }else if(surface==5.){
     vec3 p=pos*6.3+phase;
     float f=sin(p.x+1.27*sin(p.y*1.63))+sin(p.y+.87*cos(p.z))+cos(p.z+p.x*.94);
     float line=band(f,.32)+.52*band(sin(2.*p.x+p.z)+cos(2.7*p.y),.095);
     rgb=dye*(.45+sun+.14*stripe)+trim*(.42*edge*edge+line);
     rgb+=vec3(1.,.75,.38)*pow(max(line-.57,0.),2.);
   }else if(surface==6.){
     // A dark umbra and two bent images of the orbiting gas. Use the
     // view-space normal so the arc survives a camera pullback.
     vec2 q=mat2(.967,-.254,.254,.967)*n.xy;
     float radius=length(q);
     float angle=atan(q.y,q.x);
     float filament=sin(83.*radius-6.*angle+clock*5.+sin(24.*angle-clock));
     float ring=band(radius-.837,.136)*(.74+.24*filament);
     float lensed=length(q*vec2(1.,1.26)+vec2(0.,.12));
     float halo=band(lensed-.92,.19)*smoothstep(.0,.54,q.y);
     float disk=band(q.y+.324-.132*q.x*q.x,.11+.049*abs(q.x));
     vec3 orbit=mix(trim,vec3(1.,.6,.31),smoothstep(-.24,.83,q.x+.13*sin(angle*7.+clock*3.)));
     rgb=dye*.33+trim*(.83*edge*edge+ring+.64*halo);
     rgb+=orbit*(.76*halo+.49*disk)+vec3(.86,.67,1.)*(pow(edge,6.)+.46*ring*ring);
     rgb+=vec3(.91,.66,.47)*band(q.y+.324-.132*q.x*q.x,.026);
   }else if(surface==7.){
     float t=clock*8.4+phase;
     float curl=sin(12.*pos.x+v*4.-t*.71)+sin(16.*pos.z-v*12.+t);
     float stream=sin(pos.x*24.+curl*1.17+2.3*pos.y);
     float fire=v+.43*u+.18*curl+.093*stream;
     rgb=mix(vec3(1.,.83,.22),trim,smoothstep(.13,.68,fire));
     rgb=mix(rgb,dye,smoothstep(.64,1.4,fire))+.13*stream;
     a*=1.-smoothstep(.68,1.37,fire);
     if(a<.052)discard;
   }else{
     vec3 p=pos*3.1+phase;
     float h=abs(cos(3.*p.x+sin(p.z*5.))+sin(p.y*4.6+p.z));
     float fissure=band(h,.13)*(.43+.57*sun);
     rgb=dye*(.39+.93*sun+.08*stripe)+trim*(.52*edge*edge+fissure+.09);
     rgb+=vec3(.99,.51,.08)*band(pos.y+.37,.18);
   }
   a*=mix(.19,1.,smoothstep(.63,1.32,length(hero.xy/hero.z)));
   gl_FragColor=vec4(rgb,a);
 }`

// Section y, half-width, depth and optional forward curvature. The faceted
// profiles have a spine facing the camera at u=0 and cutting edges at ±1.
function loft(rows,angular,box=false){
  const xyz=[],uv=[],segments=box?8:angular
  const corners=[[.39,.5],[.5,.39],[.5,-.39],[.39,-.5],[-.39,-.5],[-.5,-.39],[-.5,.39],[-.39,.5]]
  const point=(j,i)=>{
    const [y,w,d,z=0]=rows[j],angle=i*Math.PI*2/segments
    const u=box?corners[i%segments][0]:Math.sin(angle)
    const v=box?corners[i%segments][1]:Math.cos(angle)
    xyz.push(u*w,y,v*d+z)
    uv.push(box?(i%2?1:0):u,y+.5)
  }
  for(let j=1;j<rows.length;j++)for(let i=0;i<segments;i++){
    point(j-1,i);point(j-1,i+1);point(j,i+1)
    point(j-1,i);point(j,i+1);point(j,i)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  return g
}

function hoop(){
  const pos=[],uv=[],idx=[],n=32
  // Profile starts at the bore and crosses the bevel on the upper edge.
  const profile=[[.44,-.29],[.44,.29],[.453,.5],[.49,.5],[.5,.27],[.5,-.29],[.47,-.5],[.44,-.29]]
  for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){
    const [r,y]=profile[j],a=i*Math.PI*2/n
    pos.push(Math.sin(a)*r,y,Math.cos(a)*r)
    uv.push(i/n,(r-.44)/.06)
    if(i&&j){
      const k=j*(n+1)+i
      idx.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function geometry(kind){
  switch(kind){
    case crystal:return loft([[-.5,.003,.003],[-.34,.42,.32],[.15,.5,.5],[.5,.001,.001]],6)
    case mirror:return loft([[-.5,.002,.002],[-.23,.41,.37],[.271,.5,.43],[.38,.45,.51],[.5,.08,.021]],4)
    case plate:return loft([[-.5,.001,.001],[-.498,.84,.8],[-.402,1,1],[.404,1,1],[.497,.84,.8],[.5,.001,.001]],8,true)
    case petal:return loft([[-.5,.005,.005],[-.28,.242,.29],[-.06,.45,.414,.03],[.14,.5,.464,.198],[.343,.33,.31,.61],[.5,.003,.003,1.2]],4)
    case rim:return hoop()
    case cinder:{
      const g=new T.IcosahedronGeometry(.5,1)
      g.computeVertexNormals()
      return g
    }
    case core:return new T.SphereGeometry(.5,32,18)
    case flame:return loft([[-.5,.18,.12],[-.35,.44,.46],[-.21,.49,.46],[-.05,.43,.4],
      [.07,.39,.36],[.17,.27,.23],[.26,.23,.18],[.36,.12,.14],[.5,.002,.002]],7)
    case basalt:return new T.DodecahedronGeometry(.6,0)
  }
}

function batch(scene,mat,kind){
  const g=new T.InstancedBufferGeometry()
  const template=geometry(kind)
  g.index=template.index
  for(const key of ['position','uv','normal'])g.setAttribute(key,template.attributes[key])
  const data=new T.InstancedInterleavedBuffer(new Float32Array(capacity[kind]*22),22)
  data.setUsage(T.DynamicDrawUsage)
  for(const [key,size,offset] of [['center',4,0],['axisX',4,4],['axisY',4,8],['axisZ',4,12],['lacquer',3,16],['inlay',3,19]]){
    g.setAttribute(key,new T.InterleavedBufferAttribute(data,size,offset))
  }
  const mesh=new T.Mesh(g,mat)
  mesh.frustumCulled=false
  mesh.renderOrder=.12
  scene.add(mesh)
  return {mesh,data,n:0}
}
function color(v,i,c){
  v[i]=(c>>16&255)/255
  v[i+1]=(c>>8&255)/255
  v[i+2]=(c&255)/255
}

export class Pieces{
  constructor(scene){
    this.scene=scene
    this.groups=[]
    this.euler=new T.Euler(0,0,0,'ZXY')
    this.matrix=new T.Matrix4()
    this.material=new T.ShaderMaterial({
      uniforms:{clock:{value:0},runner:{value:0}},vertexShader,fragmentShader,
      transparent:true,depthWrite:true
    })
  }
  prepare(){
    // One empty batch lets the shared material compile during the briefing.
    if(!this.groups[rim]){
      const group=this.groups[rim]=batch(this.scene,this.material,rim)
      group.mesh.visible=false
    }
  }
  put(kind,x,y,s,w,h,d,body,trim,alpha=1,pitch=0,yaw=0,roll=0,phase=0){
    if(alpha<.025||w<=.002||h<=.002||d<=.002)return
    const group=this.groups[kind]||(this.groups[kind]=batch(this.scene,this.material,kind))
    if(group.n>=group.data.count)return
    const v=group.data.array,i=22*group.n++
    const m=this.matrix.makeRotationFromEuler(this.euler.set(pitch,yaw,roll)).elements
    v[i]=x;v[i+1]=y;v[i+2]=-s;v[i+3]=alpha
    v[i+4]=m[0]*w;v[i+5]=m[1]*w;v[i+6]=m[2]*w;v[i+7]=kind
    v[i+8]=m[4]*h;v[i+9]=m[5]*h;v[i+10]=m[6]*h;v[i+11]=phase
    v[i+12]=m[8]*d;v[i+13]=m[9]*d;v[i+14]=m[10]*d
    color(v,i+16,body);color(v,i+19,trim)
  }
  span(kind,x,y,s,tx,ty,ts,w,d,body,trim,alpha=1,twist=0,phase=0){
    const dx=tx-x,dy=ty-y,dz=s-ts
    const flat=Math.hypot(dx,dy)
    this.put(kind,(x+tx)*.5,(y+ty)*.5,(s+ts)*.5,w,Math.hypot(flat,dz),d,
      body,trim,alpha,Math.atan2(dz,flat),twist,Math.atan2(-dx,dy),phase)
  }
  ring(x,y,s,r,w,body,trim,alpha,pitch=0,yaw=0,roll=0,depth=r){
    this.put(rim,x,y,s,r*2,w,depth*2,body,trim,alpha,pitch,yaw,roll)
  }
  commit(t,x){
    this.material.uniforms.clock.value=t
    this.material.uniforms.runner.value=x
    for(const group of this.groups)if(group){
      const {mesh,data,n}=group
      mesh.visible=n>0
      mesh.geometry.instanceCount=n
      if(n){
        data.clearUpdateRanges()
        data.addUpdateRange(0,n*22)
        data.needsUpdate=true
      }
      group.n=0
    }
  }
}
