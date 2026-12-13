import { Venue,Structure,Atmosphere,sides,tau,lamp,gilt,striped,flow } from './theaters.js'

const iron=0x343237,black=0x19161b,steel=0x95837b,brass=0xcb8042,rust=0x8b4a36
const slag=0xff6717,heat=0xffab44,white=0xffeca1
const lighting=`
  float duct=spot(vec2(x-7.76,y*.67))+.19;
  float pour=spot(vec2((p.x+8.4)*.69,(s-6.32)*.57));
  float fire=halo(repeatGap(s-2.,8.)*.67);
  rgb+=vec3(1.,.325,.057)*flicker*(.18+.82*diffuse.r+.31*max(0.,-n.y))*
    (.58*duct+1.35*pour+.31*fire);
  if(kind==6.) {
    vec3 ore=texture2D(weather,vec2(p.x*.59,p.y*.28+t*1.47)).rgb;
    rgb=mix(vec3(1.,.24,.012),vec3(1.,1.,.684),ore.g*.77+ore.r*.65);
    rgb.g*=.64+.36*n.z;
  }
`
const gantry=`
  if(world.z<-23.*stretch.z)world.y+=max(0.,world.y-5.)*max(0.,cameraPosition.y-10.33)*.42;
`

const furnaces=`
  void main(){
    vec2 q=vec2(.5+(screen.x-.5)*min(.995,aspect*.6),.515+screen.y*(.93+.13*min(1.,aspect)));
    q.y=min(.739,q.y);
    vec3 rgb=texture2D(horizons,vec2(q.x,1.-q.y)).rgb;
    float smoke=texture2D(weather,screen*.89+vec2(.0,t*.154)).b;
    rgb+=vec3(1.,.34,.086)*(.092+.089*sin(t*1.35))*smoke;
    float fog=smoothstep(.068,.165,screen.y)*(1.-smoothstep(.06,.24,abs(screen.x-.5)*aspect));
    gl_FragColor=vec4(mix(rgb,haze,.79*fog),1.);
  }
`

// Three moving belts set into stationary guides. The molten troughs lie
// outside the playable lanes, leaving the centre dark for hazard telegraphs.
const rollers=`
  uniform float travel;
  void main(){
    float x=abs(p.x),s=p.y;
    float u=abs(mod(x+2.05,4.1)-2.05);
    float lane=step(2.05,x);
    float v=s+travel+lane*(p.x<0.?-.53:.67);
    vec3 n=floorDetail(vec2(p.x,v));
    vec3 grit=texture2D(weather,vec2(p.x*1.09,v*.18)).rgb;
    float rough=.28+n.g*.26+n.r*.79;
    vec3 rgb=mix(vec3(.14,.137,.161),vec3(.29,.248,.251),n.b)*rough;
    rgb*=.75+.37*grit.r+.21*grit.g;
    float joint=repeatGap(v,1.63);
    rgb*=1.-line(joint,.032)*.75;
    rgb+=vec3(.112,.083,.062)*line(joint-.053,.018);
    float edge=smoothstep(1.42,1.935,u);
    rgb*=1.-edge*.49;
    float rivet=length(vec2(u-1.503,joint-.194));
    rgb=mix(rgb,vec3(.094,.064,.05),line(rivet,.07));
    rgb+=vec3(.224,.157,.096)*line(rivet-.038,.013);
    float seam=2.05-u;
    float hot=1.-relief();
    float vent=repeatGap(s,2.14);
    float light=spot(vec2((p.x+6.71)*.57,(s-5.22)*.2));
    float oxide=smoothstep(.51,.71,n.b*.56+n.g*.38+.11*grit.g);
    // Pitted steel catches the warm light of the cupola through thin oil.
    rgb+=vec3(.319,.148,.058)*rough*(.18+edge*.61+.31*oxide);
    rgb+=vec3(.91,.374,.082)*flicker*(light*1.27+
      .56*halo((x-5.79)*1.65)*halo(repeatGap(s-2.,9.)*.67))*(oxide+.168)*grit.g;
    rgb+=vec3(.098,.072,.06)*line(joint-.133,.012)*smoothstep(1.56,1.97,u);
    vec3 filament=mix(vec3(.24,.86,1.),vec3(.974,.365,.087),hot);
    if(seam<.225){
      float slot=repeatGap(s,.247);
      vec3 frame=mix(vec3(.033,.026,.032),vec3(.47,.319,.209),line(seam-.16,.034));
      frame+=vec3(.151,.127,.102)*line(slot,.023);
      rgb=frame*rough+filament*line(seam,.055)*(.29+.58*line(vent,.52));
    }
    rgb+=vec3(.074,.173,.19)*(1.-hot);
    if(x>6.33) {
      vec3 m=texture2D(weather,p*.26).rgb;
      vec2 plate=abs(fract(p*vec2(.84,.59))-.5);
      vec2 grating=abs(fract(p*vec2(8.98,6.12))-.5);
      float open=smoothstep(.012,.08,.5-max(plate.x,plate.y));
      rgb=vec3(.221,.129,.081)*(.64+m.g);
      rgb=mix(rgb,vec3(.042,.018,.011),open*line(max(grating.x,grating.y),.33));
      rgb+=vec3(.217,.076,.017)*(1.-open)*m.r;
      float channel=abs(x-7.85);
      rgb+=vec3(.82,.212,.017)*halo(channel*1.67)*flicker;
      vec2 wave=vec2(x*.31,(s+t*2.68)*.182);
      vec3 lava=texture2D(weather,wave).rgb;
      float temp=dot(lava,vec3(.38,.73,.27));
      vec3 melt=mix(vec3(.72,.077,.006),vec3(1.,.97,.42),smoothstep(.39,1.042,temp));
      melt*=1.-.62*smoothstep(.41,.593,channel);
      rgb=mix(rgb,melt,line(channel,.584));
    }
    gl_FragColor=floorColor(rgb);
  }
`

function flywheel(r,n) {
  const m=new Structure()
  m.arc(iron,0,0,0,r*.82,r*.82,r*.244,.54,n*2)
  m.arc(brass,0,0,-.28,r*.87,r*.87,r*.047,.091,n*2,0,tau,gilt)
  m.arc(steel,0,0,-.215,r*.721,r*.721,r*.066,.178,n*2)
  for(let j=0;j<n;j++){
    const a=j/n*tau,c=Math.cos(a),d=Math.sin(a)
    m.part('box',steel,r*.96*c,r*.96*d,0,r*.195,r*2.68/n,.385,0,0,a)
    if(j%3===0){
      m.part('box',rust,r*.466*c,r*.466*d,.02,r*.615,r*.136,.33,0,0,a)
      m.part('box',brass,r*.477*c,r*.477*d,-.148,r*.423,.033,.03,0,0,a,gilt)
      m.part('box',iron,r*.822*c,r*.822*d,-.291,.12,.12,.109,0,0,a)
    }
  }
  m.part('disc',black,0,0,0,r*.61,.87,r*.61,Math.PI/2)
  m.part('tube',brass,0,0,-.273,r*.493,.47,r*.493,Math.PI/2,0,0,gilt)
  m.part('tube',iron,0,0,-.458,r*.41,.411,r*.41,Math.PI/2)
  m.part('tube',steel,0,0,-.645,r*.179,.19,r*.179,Math.PI/2)
  return m
}

function ladle() {
  const m=new Structure()
  m.part('disc',iron,0,0,0,2.937,2.42,2.937)
  for(let j=-1;j<=1;j++) {
    m.part('disc',rust,0,j*1.012,0,3.041,.23,3.041)
    m.part('disc',brass,0,j*1.012+.116,0,3.064,.066,3.064,0,0,0,gilt)
  }
  for(let j=0;j<12;j++){
    const a=j*tau/12
    m.part('box',rust,1.431*Math.sin(a),0,1.431*Math.cos(a),.146,2.14,.092,0,-a)
  }
  m.part('disc',slag,0,1.241,0,2.793,.127,2.793,0,0,0,lamp)
  m.part('disc',white,0,1.319,0,2.503,.074,2.503,0,0,0,lamp)
  m.part('tube',iron,0,0,0,.881,3.962,.881,Math.PI/2)
  m.part('tube',brass,0,0,0,.519,4.269,.519,Math.PI/2)
  return m
}

function spill(m,air) {
  for(const k of sides){
    m.beam(iron,[-10.32,4.39,6.32+k*1.77],[-10.52,8.56,6.32+k*.71],.195)
    m.beam(steel,[-10.32,4.39,6.32+k*1.86],[-10.52,8.56,6.32+k*.795],.085)
  }
  // A curved stream from the lip into the near trough, built as several
  // overlapping linked segments. Their luminous texture flows downwards.
  const x=a=>-8.64+.96*(1-(1.-a)**3)
  for(let j=0;j<12;j++) {
    const a=j/12,b=a+1/12, dx=x(b)-x(a)
    const width=.368-.112*a
    m.part('tube',slag,(x(a)+x(b))*.5,4.52*(1-a-.5/12),6.32,width,
      Math.hypot(dx,4.52/12)+.104,width*1.26,0,0,Math.atan2(dx,4.52/12),flow)
  }
  air.glow(-8.75,4.92,6.27,4.51,slag,.84)
  air.glow(-7.792,.64,6.18,5.36,slag,1.19)
  air.add(0,-7.99,2.16,6.28,1.82,7.4,0xff7c13,.74)
  for(let j=0;j<106;j++)air.add(2,-7.74,.2,6.3,.047,.141,j%3?white:slag,1.)
  for(let j=0;j<13;j++)air.add(1,-7.73,.06,5.31+j*.17,3.37,4.538,0xff8934,.32)
}

function goods(m,x,s) {
  for(let j=0;j<3;j++){
    for(let a=0;a<3-j;a++){
      const z=s+(a-(2-j)/2)*.691
      m.box(rust,x,.179+.366*j,z,1.729,.329,.632)
      m.box(steel,x,.354+.366*j,z,1.566,.048,.501)
      for(const k of sides)m.box(black,x+k*.58,.201+.367*j,z,.092,.384,.663)
    }
  }
}

function crane(m) {
  for(const k of sides){
    const x=12.73*k
    m.box(iron,x,4.357,25.51,1.52,9.61,1.186)
    m.beam(rust,[x,4.4,25.52],[x*.69,8.28,25.52],.37,.43)
  }
  m.box(iron,0,7.852,25.63,26.81,.73,1.53)
  m.box(brass,0,7.814,24.83,26.91,.481,.376,gilt)
  m.box(iron,0,8.916,25.71,26.17,.18,.341)
  for(let j=-9;j<=9;j++){
    m.part('box',rust,j*1.348,8.551,25.15,1.582,.128,.362,0,0,j%2?.53:-.53)
    m.box(0xeba03b,j*1.375,7.835,24.62,.09,.128,.102,lamp)
  }
}

function hoist(){
  const m=new Structure()
  m.box(iron,0,7.781,25.41,2.34,1.445,2.344)
  m.box(0xe59839,0,7.62,24.115,2.27,.826,.393,striped)
  for(const k of sides){
    m.part('tube',steel,.805*k,7.85,23.97,.485,.254,.485,Math.PI/2)
    m.box(steel,k*.393,6.62,25.41,.085,1.621,.11)
  }
  m.box(brass,0,5.89,25.41,1.138,.454,.58,gilt)
  m.arc(steel,0,5.413,25.41,.395,.395,.137,.198,11,Math.PI*.11,Math.PI*1.55)
  return m
}

function mill(m,air,k) {
  for(let j=-1;j<12;j++){
    const s=j*4+2
    m.box(iron,k*6.414,.085,s,.293,.247,3.99)
    m.box(brass,k*6.414,.226,s,.233,.053,3.97,striped)
    m.box(black,k*7.127,.073,s,.182,.196,3.98)
    m.box(steel,k*8.525,.163,s,.207,.382,3.96)
    m.box(black,k*8.59,.768,s,.104,.073,3.96)
    m.box(brass,k*8.59,1.042,s,.111,.123,3.98,gilt)
    for(const v of sides) {
      m.box(iron,k*8.59,.57,s+v*1.62,.117,.985,.122)
      m.box(iron,k*6.633,.19,s+v*1.89,.394,.428,.222)
      m.box(heat,k*6.691,.412,s+v*1.89,.143,.063,.129,lamp)
    }
    air.add(0,k*7.812,.18,s,2.73,3.62,slag,.61)
    if(j%2)continue
    for(let n=0;n<9;n++)air.add(2,k*7.851,.2,s+n*.23,.039,.129,heat,.9)
    for(let n=0;n<3;n++)air.add(1,k*7.89,0,s+n*.65,2.37,2.47,0xf7a477,.25)
    const x=k*14.19
    m.box(black,x,4.17,s,1.07,8.63,1.09)
    for(const v of sides) {
      m.box(rust,x+.51*v,4.17,s,.157,8.71,1.29)
      m.box(steel,x+.51*v,4.17,s-.651,.104,8.72,.103)
    }
    for(let n=0;n<4;n++){
      m.part('box',rust,x-k*.621,1.44+n*1.92,s,.11,.19,2.244,n%2?.82:-.82)
    }
    m.box(iron,x,3.361,s,3.329,.307,8.)
    for(let n=0;n<6;n++){
      m.box(black,x-1.57*k,3.932,s-3.91+n*1.31,.083,1.51,.093)
    }
    for(const h of [3.91,4.45])m.box(brass,x-1.57*k,h,s,.092,.105,7.996)
    m.box(iron,x+k*.138,1.59,s+3.61,1.61,3.29,5.31)
    m.box(slag,x-k*.733,1.94,s+3.61,.16,1.93,4.84,lamp)
    for(let n=0;n<13;n++)m.box(iron,x-k*.832,1.94,s+1.25+n*.392,.099,2.21,.134)
    for(const h of [1.46,2.34])m.box(rust,x-k*.857,h,s+3.61,.107,.157,4.99)
    air.glow(x-1.09*k,1.871,s+3.361,6.891,slag,.88)
  }
}

export function forge(uniforms) {
  const u={...uniforms,travel:{value:0}}
  const stage=new Venue(u,lighting,gantry)
  stage.horizon(furnaces)
  stage.ground(36,53,rollers)
  const m=new Structure(),air=new Atmosphere()
  for(const k of sides) {
    mill(m,air,k)
    m.box(iron,15.9*k,3.97,20.,.357,8.41,52.)
    for(let j=0;j<3;j++)m.part('tube',j===2?rust:steel,k*14.88,4.937+j*.617,20,.502,52,.502,Math.PI/2)
    goods(m,k*9.68,1.06)
    goods(m,k*9.981,14.52)
  }
  crane(m)
  const trolley=stage.solid(hoist())
  const crucible=stage.solid(ladle(),-10.32,4.39,6.32)
  spill(m,air)
  for(const [x,y,s] of [[9.99,1.56,3.01],[10.41,3.1,7.36],[-10.47,3.,20.57]]){
    const k=Math.sign(x)
    m.box(black,x+k*1.21,y*.5,s+1.49,1.074,y+.496,1.102)
    m.beam(iron,[x,y,s],[x+k*1.21,y,s+1.49],.52)
    m.box(steel,x+k*1.21,y,s+1.49,1.326,.114,1.337)
  }
  stage.solid(m)
  const pinion=stage.solid(flywheel(1.35,15),9.99,1.56,3.01)
  const wheel=stage.solid(flywheel(2.29,27),10.41,3.1,7.36)
  const drive=stage.solid(flywheel(2.838,30),-10.47,3.,20.57)
  wheel.rotation.y=-.62
  pinion.rotation.y=-.612
  drive.rotation.y=.64
  for(let j=0;j<72;j++){
    const x=(j%2?1:-1)*(6.81+j*.052)
    air.add(4,x,7.7,(j*9.413)%23,.058,.114,j%3?heat:white,.85)
  }
  air.build(stage)
  stage.draw=g=>{
    const t=g.time
    u.travel.value=t*(g.route.leg===6 ? .31 : .87)
    trolley.position.x=8.1*Math.sin(t*.34)
    crucible.rotation.z=-.618-.042*Math.cos(t*1.18)
    pinion.rotation.z=t*1.073
    wheel.rotation.z=-t*.596
    drive.rotation.z=t*.38
  }
  return stage
}
