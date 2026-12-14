import * as T from 'three'

// The long axis points towards the snout (+x). Stations describe the upper
// and lower jaw separately so the throat can bow out under the chin.
function humpback(){
  const vertices=[],skin=[],indices=[]
  function loft(rows,n,part,point,reverse=false){
    for(let i=0;i<rows.length;i++){
      const start=vertices.length/3
      for(let j=0;j<n;j++){
        const a=2*Math.PI*j/n
        vertices.push(...point(rows[i],Math.cos(a),Math.sin(a)))
        skin.push(part,1-Math.abs(1-2*j/n))
        if(i){
          const p=start+j,q=start+(j+1)%n
          if(reverse)indices.push(p-n,p,q-n,q-n,p,q)
          else indices.push(p-n,q-n,p,q-n,q,p)
        }
      }
    }
  }
  function flippers(side){
    // Broad forked flukes and long, scalloped pectoral fins.
    const section=([span,x,y,w,h],c,s)=>[x+w*c,y+h*s,span*side]
    loft([
      [0,-6.36,.02,.78,.13],[.38,-6.58,.04,1.07,.18],[.86,-6.86,.12,1.13,.17],
      [1.5,-7.05,.29,.94,.14],[2.12,-7.29,.39,.72,.12],[2.64,-7.65,.37,.51,.095],
      [3.07,-8.14,.24,.29,.06],[3.39,-8.76,.08,.012,.014]
    ],14,1,section,side<0)
    loft([
      [.98,1.96,-.14,.36,.13],[1.49,1.67,-.45,.71,.27],[1.87,1.36,-.67,.78,.26],
      [2.15,1.18,-.83,.69,.22],[2.42,.95,-.99,.79,.21],[2.72,.59,-1.16,.74,.19],
      [3,.34,-1.26,.86,.16],[3.35,-.04,-1.39,.81,.15],[3.62,-.32,-1.51,.85,.14],
      [3.97,-.72,-1.61,.72,.11],[4.28,-1.06,-1.68,.69,.1],[4.61,-1.48,-1.72,.52,.07],
      [4.97,-2,-1.7,.34,.05],[5.38,-2.73,-1.54,.01,.01]
    ],16,2,section,side<0)
  }
  flippers(-1)
  loft([
    [-6.69,.1,-.1,.04],[-6.21,.26,-.24,.5],[-5.6,.37,-.31,.44],[-5,.5,-.42,.48],
    [-4.3,.61,-.51,.62],[-3.5,.74,-.65,.75],[-2.8,.93,-.84,.9],[-1.8,1.09,-1.11,1.21],
    [-.86,1.29,-1.43,1.42],[0,1.42,-1.6,1.56],[.92,1.52,-1.75,1.66],
    [1.74,1.59,-1.79,1.72],[2.52,1.62,-1.74,1.71],[3.15,1.59,-1.62,1.64],
    [3.83,1.5,-1.43,1.54],[4.59,1.36,-1.18,1.45],[5.39,1.23,-.92,1.29],
    [6.05,1.13,-.59,1.1],[6.59,1.04,-.29,.91],[6.96,.96,-.03,.7],
    [7.23,.82,.23,.45],[7.34,.68,.41,.26],[7.39,.57,.54,.04]
  ],40,0,([x,top,bottom,w],c,s)=>[x,(top+bottom+c*(top-bottom))*.5,w*s])
  loft([
    [-3.48,.73,.53,.06],[-3.08,1.12,.61,.13],[-2.89,1.53,.7,.15],
    [-2.72,1.52,.75,.18],[-2.42,1.32,.83,.2],[-1.7,1.08,.92,.11]
  ],10,3,([x,top,base,w],c,s)=>[x-.47*c,(top+base+c*(top-base))*.5,w*s])
  flippers(1)
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(skin,2))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  return shape
}

// The travelling stroke starts behind the head. The narrow tail stock bends
// first and the broad flukes follow, banking independently of the flippers.
const vertexShader=`
  uniform float age,fall;
  varying vec3 p,n,eye;
  varying vec2 skin;
  void main(){
    skin=uv;
    p=position;
    vec3 v=p;
    float tail=smoothstep(-2.,9.,-v.x);
    float a=age*4.2+v.x*.54;
    float sway=tail*(1.23*sin(a)+fall*1.6);
    v.y+=sway+v.z*tail*.17*sin(a-1.);
    v.z+=tail*.67*cos(a*.63);
    if(uv.x==2.){
      float reach=smoothstep(1.35,5.8,abs(v.z));
      v.y+=reach*(1.12*sin(age*3.4-abs(v.z)*.56)+1.24*fall);
      v.x-=reach*(.73*cos(age*3.4)+fall*.68);
    }
    n=normalMatrix*vec3(normal.x-.54*tail*cos(a)*normal.y,normal.yz);
    vec4 loc=modelViewMatrix*vec4(v,1.);
    eye=-loc.xyz;
    gl_Position=projectionMatrix*loc;
  }
`

const fragmentShader=`
  uniform sampler2D turbulence;
  uniform float age,fade,fall,charge;
  varying vec3 p,n,eye;
  varying vec2 skin;
  float stroke(float v,float w){
    float aa=max(.001,fwidth(v)*.64);
    return 1.-smoothstep(w-aa,w+aa,abs(v));
  }
  vec3 gold=vec3(1.,.74,.26);
  vec3 ice=vec3(.43,1.,.93);
  void main(){
    float x=p.x, u=skin.y;
    float rim=1.-max(0.,dot(normalize(n),normalize(eye)));
    vec2 st=vec2(x*.094,u*.51);
    if(skin.x>.5)st=vec2(p.x+p.y,p.z)*.117;
    vec2 haze=texture2D(turbulence,st*.76+vec2(age*.045,0.)).rg;
    float foam=texture2D(turbulence,st*1.67+haze.g*.071).r;
    float cloud=haze.g*.55+foam*.3+haze.r*.15;
    vec3 deep=mix(vec3(.008,.043,.14),vec3(.015,.39,.47),smoothstep(.25,.69,cloud));
    deep+=ice*smoothstep(.59,.79,cloud)*.85;
    float trail=u-.26-.068*sin(x*1.17+age*2.9)-.056*haze.r;
    deep+=vec3(.05,.7,.57)*exp(-abs(trail)*15.)*foam;
    // Gold dust in the nebula is attached to the skin, not the screen.
    vec2 grid=st*vec2(42.,35.);
    vec2 cell=floor(grid);
    vec2 seed=fract(vec2(dot(cell,vec2(.2729,.7613)),dot(cell,vec2(.693,.2132))));
    seed=fract(seed*(41.17+dot(seed,seed.yx)));
    float sparkle=length(fract(grid)-.12-.76*seed);
    deep+=mix(gold,ice,seed.r)*(1.-smoothstep(.012,.176,sparkle))*
      (.08+smoothstep(.4,.81,seed.g)*1.4)*(.72+.28*cos(age*6.+seed.r*42.));
    vec2 dust=texture2D(turbulence,st*7.4+foam*.14).rg;
    deep+=vec3(.16,.76,.65)*smoothstep(.64,.92,dust.r*.5+dust.g*.2+cloud*.3);
    deep+=gold*.6*stroke(trail+.09+dust.g*.03,.007);
    if(skin.x<.5){
      // Pleated ivory underside, raised jaw ridge and a dark socket
      // with a bright iris. All marks follow the bending surface.
      float jaw=.68-.222*smoothstep(1.3,7.45,x)+.04*cos(x*1.76);
      float d=u-jaw;
      float stripe=d*12.+.088*sin(x*2.5);
      float groove=stroke(sin(stripe*3.14159),.21);
      float chin=smoothstep(-3.,3.,x);
      vec3 pearl=mix(vec3(.028,.33,.39),vec3(.57,.91,.84),u+.18*foam-.37);
      deep=mix(deep,pearl-groove*vec3(.19,.28,.22),chin*smoothstep(.008,.029,d));
      deep+=gold*stroke(sin(stripe*3.14159+.28),.103)*chin*smoothstep(.03,.08,d)*.88;
      deep=mix(deep,vec3(.01,.023,.08),.94*stroke(d,.019)*chin);
      deep+=gold*(stroke(d+.021,.008)+stroke(d+.051,.004)*.9)*chin;
      float ornament=u-.34-.087*sin(x*1.24+1.);
      deep+=gold*(stroke(ornament,.005)+stroke(ornament+.023,.003))*
        (1.-smoothstep(2.1,3.4,x));
      vec2 e=vec2((x-3.65)*.75,(u-.477)*6.);
      float r=length(e);
      deep=mix(deep,vec3(.002,.023,.05),1.-smoothstep(.12,.2,r));
      deep+=gold*(stroke(r-.146,.012)+stroke(r-.068,.027)*1.36);
      deep+=ice*exp(-r*24.)*1.05;
    }else{
      float filament=abs(u-.5);
      deep+=gold*(stroke(filament-.419,.022)+.69*stroke(filament-.32,.009));
      deep+=ice*.45*(.5+.5*cos(u*44.+p.z))*foam;
    }
    deep+=rim*rim*(ice*.75+gold*(.16+charge*.69));
    float ripple=abs(fract((x+3.*p.y+age*6.)*.16)-.5);
    deep+=gold*(smoothstep(.68,.96,rim)+fall*.39+charge*(.08+exp(-ripple*19.)*.52));
    gl_FragColor=vec4(deep,fade*(.92+.08*rim));
  }
`

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export class StarWhale{
  constructor(scene,uniforms){
    this.mesh=new T.Mesh(humpback(),new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false
    }))
    this.group=new T.Group()
    this.group.visible=false
    this.group.renderOrder=2
    this.pair=[this.mesh.clone(),this.mesh.clone()]
    this.group.add(this.mesh,...this.pair)
    scene.add(this.group)
  }
  swim(t,fall,crowned,aspect){
    const breach=ease(t/1.26),dive=ease(fall),glide=1-dive
    const whale=this.mesh
    const scale=.84+.16*ease((aspect-.4)/.54)
    whale.scale.setScalar(scale)
    whale.position.set((-5.1*(1-breach)+1.82*Math.sin(t*1.33-2.2))*glide*scale,
      -3.2+breach*7.61+.45*Math.cos(t*2.91)-dive*5.8,
      -11.3+2.59*Math.sin(t*1.48-.62)*glide)
    whale.rotation.set(-.48+.26*Math.sin(t*2.25),-.45-.33*Math.cos(t*1.45)-dive*.76,
      (.84*(1-breach)+.14+.23*Math.cos(t*1.97))*glide-1.31*dive,'YXZ')
    // At full charge a pair of calves surface on the flanks, then converge
    // with the parent. All three share one geometry, material and animation.
    for(let i=0;i<2;i++){
      const calf=this.pair[i],side=i?1:-1
      calf.visible=crowned>0
      if(!calf.visible)continue
      const lift=ease(crowned/.42),size=.32*scale*lift
      calf.scale.set(-side*size,size,size)
      calf.position.set(side*scale*(5.34-2.79*dive),
        -1.11+lift*3.36+glide*.44*Math.sin(t*3.13+i)-dive*3.08,-6.36-4.11*dive)
      calf.rotation.set(-.52,side*(.38+.27*Math.sin(t*1.7)),side*(1.51*dive-.53+.24*Math.sin(t*2.1)),'YXZ')
    }
  }
}
