import * as T from 'three'
import { Venue,Structure,Atmosphere,sides,tau,lamp,gilt } from './theaters.js'

const black=0x13181b,steel=0x70757a,gunmetal=0x3e4147,stone=0x837468
const brass=0xad753d,bronze=0x755334,hot=0xff8a31,fire=0xffbf76,teal=0x46fbef

const lighting=`
  float torch=spot(vec2((x-11.9)*.79,repeatGap(s-3.,9.73)*.68));
  float chamber=spot(vec2((x-12.7)*.61,repeatGap(s-7.76,9.73)*.73));
  float core=spot(vec2((s-31.)*.229,x*.223));
  rgb*=vec3(.8,.866,.977);
  rgb+=vec3(.054,.096,.161)*max(0.,n.y);
  rgb+=vec3(.021,.371,.404)*chamber*halo(y*.427);
  rgb+=vec3(.815,.317,.089)*(torch*halo((y-2.29)*.853)*.91+core*.786)*flicker;
  if(kind!=1.&&s>21.)rgb*=.73;
`

// Only the empty gallery above the arena floor is used here. The suspended
// shell, cooling conduits, shafts, steam and sparking seams are all local.
const chamber=`
  uniform float lift;
  void main(){
    float side=(screen.x-.5)*min(.984,aspect*.69);
    vec2 uv=vec2(.5+side,.116+1.34*screen.y);
    // At centre, look up through the aperture itself. Keep the original
    // sphere out of this sample, including the full width of a tablet.
    float aperture=1.-smoothstep(.115,.172,abs(side));
    uv.y=mix(uv.y,min(.105,.008+.48*screen.y),aperture);
    vec3 color=texture2D(well,vec2(uv.x,1.-min(.628,uv.y))).rgb;
    float u=(screen.x-.5)*aspect;
    float cone=u/(.136+screen.y);
    float rays=texture2D(weather,vec2(cone*.146+t*.008,.09)).g;
    color*=.83;
    color+=vec3(.233,.367,.454)*halo(cone*1.286)*rays;
    color+=vec3(.082,.094,.126)*halo(length(vec2(u,screen.y))*10.);
    color*=1.-.48*lift;
    gl_FragColor=vec4(mix(color,haze,.58*smoothstep(.141,.29,screen.y)),1.);
  }
`

const reactor=`
  uniform float pressure;
  const float tau=6.2831853;
  void main(){
    float x=abs(p.x),s=p.y;
    vec2 q=p-vec2(0.,9.61);
    float r=length(q),a=atan(q.y,q.x);
    vec3 n=floorDetail(p);
    vec4 d=texture2D(weather,p*.389);
    float rough=.17+.93*n.r+.386*n.g;
    float wet=smoothstep(.42,.671,n.g*.28+n.b*.389+d.r*.308);
    vec3 iron=vec3(.201,.207,.229)*rough;
    vec3 brass=vec3(.738,.476,.184)*(.29+.961*d.g);
    vec3 light=vec3(1.,.49,.142)*(.95+.19*sin(t*2.58)+pressure*.367);
    vec3 cold=vec3(.136,.794,.848);
    float seam=squareGrid(p*vec2(.722,.603));
    float axial=repeatGap(a,tau/24.)*r;
    vec3 rgb=iron*(1.-line(seam,.023)*.78);
    rgb+=vec3(.116)*line(seam-.041,.012);
    if(r>6.631&&r<11.75) {
      float slot=abs(r-9.32);
      vec2 grid=abs(fract(vec2(a*41.25,r*5.91)+.5)-.5);
      float vent=1.-line(max(grid.x,grid.y),.314);
      float flange=1.-smoothstep(.021,.19,min(slot,axial));
      float heat=halo((r-10.32)*3.86)+.46*halo((r-8.198)*4.86);
      rgb=mix(iron*.79+light*heat*.094,vec3(.024,.021,.032),vent*.74);
      rgb=mix(rgb,iron*1.163,flange);
      rgb*=1.-.61*line(axial,.031);
      rgb+=.31*vec3(.739,.54,.34)*line(axial-.083,.024);
      float stud=length(vec2(axial-.27,slot-.521));
      rgb=mix(rgb,vec3(.046),line(stud,.085));
      rgb+=vec3(.28,.237,.16)*line(stud-.041,.018);
    }
    // Segmented copper bus bars and rotating amber indicators.
    float border=min(abs(r-6.64),abs(r-11.717));
    float warning=step(.49,fract(a*17.189+border*1.224));
    rgb*=1.-.83*line(border,.466);
    rgb+=brass*line(border-.163,.128)*(.145+.86*warning);
    rgb+=iron*1.48*line(border-.381,.067);
    rgb+=brass*.63*line(border-.61,.025);
    float lamp=repeatGap(a-t*.109,tau/12.);
    float strip=abs(r-7.452);
    float trace=halo(lamp*36.);
    rgb*=1.-.68*line(strip,.172);
    rgb+=light*(.28+.71*trace)*line(strip,.052);
    rgb+=light*trace*halo(strip*5.45)*.409;
    float rail=abs(x-2.05);
    float marker=repeatGap(s,1.857);
    rgb=mix(rgb,iron*.39,line(rail,.14));
    rgb+=brass*.776*line(rail-.115,.022);
    rgb+=cold*line(rail,.034)*(.19+.51*line(marker,.271));
    // Reflection of the hot core and the turquoise cooling manifolds.
    float ripple=(d.r+d.g-1.)*.77;
    float lampX=halo((x-6.36+ripple)*1.41);
    vec3 reflected=cold*.56*halo((x-8.61+ripple)*1.77)+light*lampX*.69;
    reflected+=mix(vec3(.344,.349,.432),light,.517)*halo((p.x+ripple)*.61);
    rgb+=reflected*(.136+.93*wet)*d.g;
    rgb+=vec3(.29,.099,.034)*pressure*halo((r-3.)*.76);
    gl_FragColor=floorColor(rgb);
  }
`

function sphere(stage) {
  const geometry=new T.IcosahedronGeometry(4.063,11)
  const shell=stage.mesh(geometry,new T.ShaderMaterial({
    uniforms:stage.uniforms,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=normalize(position);
        float chip=sin(position.x*9.24)*sin(position.y*17.93)*sin(position.z*5.7);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+chip*.014),1.);
      }`,
    fragmentShader:`
      uniform sampler2D well,weather;
      uniform float t,pressure,lift;
      varying vec3 direction;
      void main(){
        vec3 n=normalize(direction);
        // Project the fracture map from the front hemisphere of the source
        // shell. The bright side of each seam drives the emissive channel.
        vec2 q=vec2(.5,.726)+n.xy*vec2(.094,.154);
        vec3 color=texture2D(well,q).rgb;
        float ore=smoothstep(.065,.69,color.r-color.b);
        vec3 pulse=texture2D(weather,n.xy*.47+vec2(t*.047,t*.173)).rgb;
        vec3 glow=vec3(1.,.337,.047)*ore*(pulse.g*1.28+.212+pressure*.86);
        float rim=pow(1.-max(.0,n.z),2.);
        color+=glow+rim*mix(vec3(.427,.112,.036),vec3(.286,.494,.628),.5+.5*n.y);
        color=mix(color,color*.207+vec3(.033,.062,.083),lift);
        gl_FragColor=vec4(color,1.);
      }`
  }),0,4.864,33.)
  shell.rotation.x=-.174
  return shell
}

function cables(m,air,k) {
  for(let i=0;i<3;i++) {
    const y=2.78+i*2.218
    const x=(i===1?3.978:3.281)*k
    const s=i===1?32.2:32.41
    const radius=i===1?.391:.265
    const end=16.45-i*3.7
    for(let j=-1;j<=1;j++){
      const h=y+j*radius*.88
      m.hose(j===0?black:gunmetal,[[x,h,s],[k*(end*.55),h+.42,s-1.4],
        [k*(end*.88),h+2.134,s-4.795],[k*end,13.07,23.628],[k*end,25.,22.372]],
          j===0?radius:radius*.48)
    }
    for(let j=0;j<5;j++){
      const r=radius*(j%2?3.27:3.67)
      m.part('tube',j===1?hot:j%2?black:steel,x+k*.187*j,y+.073*(j-1),s-.044*j,
        r,.24,r,0,k*.38,Math.PI/2+.172*k,j===1?lamp:j===2?gilt:0)
    }
    air.glow(x+k*.25,y,s-.611,2.143,hot,.78)
  }
}

function manifold(m,air,k,s) {
  const x=12.19*k
  m.box(gunmetal,x,1.16,s,2.71,2.32,2.96)
  m.box(steel,x,2.258,s,2.93,.183,3.13)
  m.box(black,x,2.562,s,2.696,.415,2.67)
  m.part('tube',stone,x,10.43,s,2.037,16.025,2.037)
  for(let j=0;j<6;j++){
    const a=tau*j/6
    m.part('tube',steel,x+Math.cos(a)*.992,10.451,s+Math.sin(a)*.992,.341,15.794,.341)
  }
  for(const h of [2.85,5.864,6.176,8.36,11.62]){
    m.part('tube',bronze,x,h,s,2.625,.259,2.625)
    m.part('tube',brass,x,h+.139,s,2.718,.059,2.718,0,0,0,gilt)
  }
  const inset=x-k*1.457
  m.box(black,inset,1.562,s,.263,2.016,.91)
  for(let j=-1;j<=1;j++){
    m.box(fire,inset-k*.174,1.538,s+j*.258,.134,1.684,.123,lamp)
    m.box(steel,inset-k*.177,1.538+j*.758,s,.185,.063,1.125)
  }
  air.glow(inset-k*.38,1.862,s,3.517,hot,.734)
  air.add(0,inset-k*.32,1.636,s,2.89,.22,fire,.777)
  for(let i=0;i<4;i++)air.add(1,inset-k*.31,.034,s+i*.615,3.62,1.43,0x95dcea,.219)
}

function gallery(m,air,k) {
  for(let i=-1;i<4;i++){
    const s=3.+9.73*i
    if(i>=0)manifold(m,air,k,s)
    const x=13.83*k
    m.box(black,k*15.36,2.71,s+4.865,1.604,5.938,9.733)
    m.box(gunmetal,x,4.08,s+4.865,4.647,.409,9.733)
    const w=k*11.662
    for(let j=0;j<10;j++) {
      m.box(black,w,4.76,s+.972*j,.081,1.192,.092)
    }
    for(const y of [4.648,5.255])m.box(brass,w,y,s+4.865,.088,.094,9.745)
    m.box(steel,w,4.061,s+4.865,.418,.233,9.746)
    const z=s+4.875
    m.hose(steel,[[12.85*k,.174,z-1.692],[12.85*k,2.732,z-1.671],[12.85*k,3.41,z-.972],
      [12.85*k,3.41,z+.972],[12.85*k,2.732,z+1.671],[12.85*k,.174,z+1.692]],.253)
    for(let j=-2;j<=2;j++){
      m.part('tube',gunmetal,k*13.33,1.864,z+j*.495,.44,3.738,.44)
      m.box(teal,k*13.083,1.729,z+j*.495,.144,2.771,.136,lamp)
    }
    for(let j=-1;j<=1;j++)m.box(steel,k*12.787,1.632+j*.967,z,.348,.117,3.331)
    air.glow(k*12.49,1.495,z,5.38,teal,.641)
    m.hose(stone,[[12.23*k,5.44,s],[11.48*k,7.61,s+.857],
      [10.25*k,8.957,z],[11.48*k,7.61,s+8.873],[12.23*k,5.44,s+9.73]],.496)
    for(let j=0;j<3;j++){
      m.part('tube',j===0?brass:gunmetal,k*(10.29+j*.262),.257,z,.299,9.746,.299,Math.PI/2)
    }
  }
}

function rotor() {
  const m=new Structure()
  for(let j=0;j<12;j++){
    const a=tau*j/12,c=Math.cos(a),s=Math.sin(a)
    m.part('box',brass,.921*c,.921*s,0,1.093,.318,.59,0,0,a+.376)
    m.part('box',steel,1.283*c,1.283*s,-.301,.359,.174,.109,0,0,a+.376)
  }
  m.part('disc',steel,0,0,0,1.38,.83,1.38,Math.PI/2)
  m.part('tube',black,0,0,-.43,1.189,.343,1.189,Math.PI/2)
  m.part('tube',hot,0,0,-.614,.745,.056,.745,Math.PI/2,0,0,lamp)
  return m
}

export function well(uniforms) {
  const u={...uniforms,pressure:{value:0},lift:{value:0}}
  const stage=new Venue(u,lighting)
  stage.horizon(chamber)
  stage.ground(45,41,reactor)
  const m=new Structure(),air=new Atmosphere(),wheels=[]
  const feeds=new Structure(),sparks=new Atmosphere(),strength={value:1}
  const shell=sphere(stage)
  for(const k of sides) {
    cables(feeds,sparks,k)
    gallery(m,air,k)
    const x=9.69*k
    m.box(black,x,.443,5.61,3.412,.908,2.599)
    m.box(steel,x,.877,5.61,3.654,.163,2.88)
    m.part('disc',gunmetal,x,2.077,5.61,3.592,1.54,3.592,Math.PI/2)
    m.part('disc',black,x,2.077,4.805,3.322,.22,3.322,Math.PI/2)
    m.arc(brass,x,2.077,4.72,1.734,1.734,.186,.446,32,0,tau,gilt)
    m.arc(teal,x,2.077,4.485,1.584,1.584,.063,.116,32,0,tau,lamp)
    const wheel=stage.solid(rotor(),x,2.077,4.361)
    wheels.push(wheel)
    air.glow(x,2.077,3.646,3.743,hot,.689)
    air.glow(x,2.077,3.715,1.353,fire,.627)
    for(let i=0;i<7;i++){
      const s=i*4.181
      m.box(gunmetal,k*8.243,.118,s,.683,.29,3.913)
      m.box(brass,k*8.243,.256,s,.522,.087,3.731)
      m.box(black,k*8.243,.329,s,.342,.099,3.529)
      m.box(teal,k*8.243,.389,s,.159,.073,1.887,lamp)
      air.add(0,k*8.243,.426,s,1.15,2.47,teal,.462)
    }
  }
  stage.solid(m)
  sparks.glow(0,1.038,30.302,7.276,hot,.821)
  sparks.add(0,0,1.138,29.631,6.71,.379,fire,.61)
  for(let j=0;j<121;j++){
    const x=(j*.579%1.-.5)*9.21
    sparks.add(4,x,1.528+Math.abs(x)*.61,29.3+Math.sin(j)*1.36,.068,.215,hot,.949)
  }
  const crown=new T.Group()
  crown.add(shell,stage.solid(feeds),sparks.build(stage,strength))
  stage.root.add(crown)
  for(let j=0;j<72;j++){
    const x=(j%2?1:-1)*(7.41+j*.072)
    air.add(2,x,.18,j*.611%28,.053,.168,j%3?fire:hot,.814)
  }
  air.build(stage)
  stage.draw=g=>{
    const t=g.time
    // Retract the whole assembly as the final rival enters. Keep it raised
    // through the collapse instead of dropping it onto the defeated rival.
    const finished=g.fx.finale||g.run&&g.run.won
    const lift=g.boss ? 1-(1-Math.min(1,g.boss.age))**3 : finished ? 1 : 0
    u.lift.value=lift
    crown.position.set(0,4.61*lift*uniforms.stretch.value.z,-14.72*lift)
    strength.value=1-.93*lift
    u.pressure.value=g.boss ? 1.-g.boss.hp/g.boss.max : 0.
    shell.rotation.y=Math.sin(t*.491)*.093
    shell.rotation.z=Math.sin(t*.283)*.071
    shell.scale.x=1/uniforms.stretch.value.x
    wheels[0].rotation.z=t*.518
    wheels[1].rotation.z=-t*.518
  }
  return stage
}
