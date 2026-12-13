import { Venue,Structure,Atmosphere,sides,lamp,tile,windowPane,gilt } from './theaters.js'

const steel=0x678387, iron=0x192b2b, copper=0x92553b, ivory=0xc4c8ae
const cyan=0x9dfbef, amber=0xffb94e, darkGreen=0x135351
const lighting=`
  float lights=spot(vec2((x-8.8)*.63,repeatGap(s-1.5,8.)*.76));
  float occlusion=spot(vec2((x-9.39)*1.51,repeatGap(s-1.5,8.)*1.83));
  rgb+=vec3(.19,.42,.39)*lights*(.37+.62*sky);
  rgb*=.74+.27*grime.g;
  if(kind==2.){
    rgb*=1.-.54*occlusion*(1.-smoothstep(.27,.48,y));
    rgb*=.63+.38*smoothstep(.21,.72,grime.b+grain.g*.14);
    rgb+=vec3(.014,.065,.043)*spot(vec2(x-7.43,repeatGap(s-1.5,8.)));
  }
  if(p.x<0.) {
    float carriage=spot(vec2((x-9.9)*.75,repeatGap(s-6.3,5.)*1.48));
    rgb+=vec3(.58,.206,.053)*carriage*(.71+.29*sin(y));
  }
`

// The portrait camera sits higher. Raise the vault crown about its springing
// line to leave the distant enemies and their health bars unobstructed.
const roof=`
  world.y+=max(0.,world.y-5.8)*max(0.,cameraPosition.y-10.33)*.279;
`

const hall=`
  void main(){
    float scale=min(.998,aspect*.55);
    vec2 q=vec2(.5+(screen.x-.5)*scale,.29+screen.y*(.95+.21*scale));
    vec3 rgb=texture2D(horizons,vec2(q.x,1.-min(q.y,.494))).rgb;
    rgb*=vec3(.46,.83,.95);
    rgb+=vec3(.012,.03,.084);
    gl_FragColor=vec4(mix(rgb,haze,.64*smoothstep(.07,.24,screen.y)),1.);
  }
`

// Mirror the ceiling lights through the actual camera ray. Two independent
// slopes break up their reflections. Draining a lane exposes the dry grout.
const water=`
  uniform float train;
  uniform float hero;
  void main(){
    float x=abs(p.x),s=p.y;
    vec3 patina=floorDetail(p);
    float wet=1.-relief()*smoothstep(.0,.14,abs(x-2.05));
    vec3 a=texture2D(weather,p*vec2(.147,.38)+vec2(t*.019,-t*.19)).rgb;
    vec3 b=texture2D(weather,p*vec2(.26,.77)+vec2(-t*.045,t*.138)).rgb;
    vec2 joint=(p+(a.gr+b.bg-1.)*.114*wet)*vec2(4./4.1,1.17);
    float crack=squareGrid(joint);
    vec3 stone=mix(vec3(.109,.213,.192),vec3(.227,.359,.333),patina.y);
    stone*=.23+.93*patina.r+.51*patina.z;
    stone*=1.-.72*line(crack,.017);
    stone+=.076*line(crack-.031,.008);
    float seam=abs(x-2.05);
    float brass=line(seam-.062,.013)+.5*line(seam,.018);
    float stud=line(seam,.055)*line(repeatGap(s,1.74),.13);
    stone+=vec3(.32,.235,.128)*(brass+stud);

    vec3 eye=cameraPosition/vec3(stretch.x,1.,-stretch.z);
    float d=length(p-vec2(hero,.05));
    float waves=sin(d*18.-t*6.2)*smoothstep(.06,.54,d)*(1.-smoothstep(.5,1.68,d));
    float wake=halo((p.x-7.1+(s-train)*.41)*2.)*smoothstep(-1.,2.,s-train);
    vec2 ripple=(a.rg+b.gb-1.)*(.84+wake)+waves*.21;
    vec2 q=p+(p-eye.xz)*8.65/eye.y+ripple;
    vec2 wall=p+(p-eye.xz)*4.29/eye.y+ripple;
    float lampX=min(abs(abs(q.x)-9.48),abs(q.x));
    float ceiling=halo(lampX*4.)*(.42+1.42*halo(repeatGap(q.y-1.5,8.)*.81));
    float lateral=halo((abs(wall.x)-8.2)*4.6);
    float aisle=lateral*(.13+1.73*halo(repeatGap(wall.y-1.5,8.)));
    float cars=halo((abs(wall.x)-8.9)*2.54);
    float front=wall.x<0.?8.41:train;
    float doors=repeatGap(wall.y-front-1.7,5.);
    float lamps=cars*(.24+1.16*halo(doors*1.31))*smoothstep(0.,1.3,wall.y-front);
    float sparkle=smoothstep(.24,.83,a.g+b.r*.43-.22);
    vec2 uv=vec2(.75+q.x*.021,.92-min(.125,s*.005))+ripple*.071;
    vec3 vault=texture2D(theaters,clamp(uv,vec2(.52,.809),vec2(.982,.968))).rgb;
    vec3 color=stone*(1.-.49*wet);
    color+=wet*(.49*vault+vec3(.003,.036,.051));
    vec3 highlight=vec3(.44,.88,.85)*ceiling*.49+vec3(.218,.79,.69)*aisle;
    highlight+=vec3(.976,.421,.052)*lamps;
    color+=highlight*(.29+.84*sparkle)*wet;
    color+=wet*vec3(.136,.415,.388)*halo((p.x+ripple.y)*.6)*(.5+sparkle)*smoothstep(.21,.79,patina.z);
    color+=vec3(.014,.16,.19)*wet*(wake+max(0.,waves)*.84);
    color*=1.-.54*smoothstep(6.42,7.2,x);
    color+=vec3(.118,.54,.537)*(stud*.54+brass*.17);
    gl_FragColor=floorColor(color);
  }
`

function platform(m,air,k) {
  for(let j=-1;j<13;j++){
    const s=4*j+1.5
    m.box(0x5d7874,k*8.48,.073,s,3.17,.37,3.99,tile)
    m.box(steel,k*6.995,.247,s,.244,.071,3.975)
    m.box(0xd09b3d,k*7.218,.269,s,.231,.041,3.954,gilt)
    m.box(iron,k*6.9,.064,s,.081,.205,3.953)
    m.box(iron,k*11.91,-.62,s,3.78,.28,4.)
    for(let i=0;i<6;i++){
      const z=s-1.7+i*.665
      m.box(0x614531,k*11.91,-.405,z,2.97,.18,.21)
      m.box(steel,k*6.866,.12,z,.054,.28,.056)
    }
    for(const side of sides)m.box(steel,k*(11.91+side*.86),-.265,s,.126,.22,4)
    if(j%2||j===0&&k<0)continue
    const x=k*9.38
    m.box(iron,x,.41,s,1.29,.32,1.15)
    m.box(darkGreen,x,1.03,s,1.09,1.29,.97,tile)
    m.box(ivory,x,3.26,s,1.08,3.34,.96,tile)
    m.box(steel,x,1.68,s,1.116,.1,.99)
    m.box(steel,x,4.94,s,1.23,.18,1.16,gilt)
    m.box(iron,x,5.19,s,1.45,.32,1.34)
    m.box(steel,x,5.351,s,1.62,.138,1.49)
    m.box(copper,x-k*.619,3.54,s,.19,.81,.282)
    m.box(0xffdda1,x-k*.734,3.53,s,.17,.49,.163,lamp)
    for(const h of [3.24,3.82])m.box(iron,x-k*.731,h,s,.28,.11,.265)
    air.glow(x-k*.87,3.53,s-.07,2.21,0xffb753,.65)
    air.add(0,x-k*.87,3.5,s-.07,1.05,.19,0xffe283,.73)
    if(j===2||j===8){
      for(let i=0;i<5;i++)air.add(1,k*(7.1+i*.34),.17,s-2.4,3.64,1.74,0x58eced,.25)
    }
  }
  // Cable trays and insulated pipes run along the springing of the vault.
  for(let j=0;j<3;j++){
    m.part('tube',j===0?copper:steel,k*(9.32+j*.33),5.79,23,.29,56,.29,Math.PI/2)
  }
  m.box(iron,k*9.59,5.461,23,1.87,.204,56)
  m.box(iron,k*14.28,2.54,21.5,1.17,6.86,53,tile)
}

function bench(m,s){
  const wood=0xb0734a
  for(let j=-2;j<=2;j++){
    m.box(wood,8.75,.878,s+j*.612,.67,.095,.568)
    m.part('box',wood,9.115,1.242,s+j*.612,.091,.76,.568,0,0,-.19)
  }
  m.box(iron,8.64,.782,s,.247,.16,3.11)
  for(let j=-1;j<=1;j++){
    const z=s+j*1.32
    m.box(steel,8.765,.504,z,.132,.483,.097)
    m.box(iron,8.669,.323,z,.745,.115,.202)
    m.box(steel,8.714,.997,z,.74,.056,.054)
  }
}

function vault(m) {
  for(let i=0;i<6;i++){
    const s=1.5+i*8
    for(const k of sides){
      const a=k===1?0:Math.PI
      const b=k===1?1.16:Math.PI-1.16
      m.arc(0x274747,0,5.04,s,9.41,4.29,.337,.55,11,a,b)
      m.arc(steel,0,5.04,s-.248,9.41,4.28,.15,.082,11,a,b,gilt)
      m.arc(0x3aa499,0,5.04,s,9.41,4.29,.214,.39,6,b,Math.PI/2)
      m.box(iron,k*7.89,5.914,s,.19,1.54,.107)
      m.box(iron,k*7.89,5.24,s,.61,.18,2.41)
      m.box(cyan,k*7.89,5.13,s,.47,.073,2.18,lamp)
    }
    m.box(steel,0,9.044,s,1.53,.237,.97)
    m.box(cyan,0,9.186,s,1.19,.083,.394,lamp)
    m.box(cyan,0,9.072,s-.496,1.19,.12,.05,lamp)
  }
}

function carriage(k,count) {
  const m=new Structure()
  for(let j=0;j<count;j++){
    const s=7.5+15*j
    m.box(0x3a4846,0,1.88,s,3.48,3.28,14.89)
    m.box(0x7e8374,0,3.638,s,3.14,.29,14.296)
    for(const v of sides) {
      m.part('box',steel,v*1.534,3.417,s,.604,.49,14.81,0,0,-v*.76)
      m.box(0x454947,v*.59,3.834,s,.693,.12,12.71)
    }
    m.box(iron,0,3.949,s,1.56,.117,2.475)
    m.box(0x9c9d82,-k*1.754,1.15,s,.095,1.46,14.61)
    m.box(0x932c1b,-k*1.817,1.11,s,.064,.175,14.63)
    m.box(0x8b2119,-k*1.817,1.396,s,.064,.054,14.63)
    for(let n=-1;n<=1;n++){
      const z=s+n*5.
      // Recessed door, dark seals, yellow grab bars and chipped window glass.
      const open=k<0&&(j+n)%2!==0
      m.box(iron,-k*1.865,1.84,z,.128,2.88,1.73)
      if(open){
        m.box(0x9c5b24,-k*1.942,1.893,z,.051,2.48,1.41)
        m.box(0x3a2727,-k*1.987,1.671,z,.056,1.99,1.31)
        m.box(0x915f29,-k*2.043,.586,z,.112,.135,1.31,gilt)
      }
      for(const v of sides){
        const mark=z+v*1.652
        if(!open){
          m.box(steel,-k*1.953,1.81,z+v*.379,.074,2.58,.738)
          m.box(0x59463a,-k*2.001,2.402,z+v*.386,.062,1.087,.504,windowPane)
        }
        m.box(amber,-k*2.012,1.88,z+v*.669,.047,2.36,.052,gilt)
        m.box(iron,-k*1.795,2.429,mark,.112,1.291,1.29)
        const lit=n===1||v<0
        m.box(lit?0xb27837:0x253f46,-k*1.871,2.42,mark,.066,1.044,1.142,windowPane)
        if(lit)m.box(amber,-k*1.917,2.891,mark,.048,.077,.89,lamp)
        m.box(steel,-k*1.927,2.312,mark,.04,.045,1.14)
      }
      m.box(amber,-k*1.941,3.17,z,.063,.1,1.26,lamp)
    }
    if(j===0){
      m.box(0xacaa8b,0,1.72,.034,3.3,2.94,.25)
      m.box(iron,0,2.457,-.12,3.194,1.63,.22)
      m.box(0x9c3425,0,1.365,-.132,3.32,.218,.083)
      m.box(iron,0,.53,-.207,3.297,.323,.204)
      m.box(0xffac3d,0,3.083,-.267,1.52,.21,.043,lamp)
      for(const v of sides){
        m.box(0x153137,v*.743,2.332,-.246,1.35,1.097,.062,windowPane)
        m.part('box',iron,v*.69,2.241,-.31,1.14,.073,.063,0,0,v*.217)
        m.part('tube',iron,v*1.202,.958,-.175,.58,.29,.58,Math.PI/2)
        m.part('tube',k>0?cyan:amber,v*1.202,.958,-.337,.37,.052,.37,Math.PI/2,0,0,lamp)
      }
    }
  }
  return m
}

function stationSign(m,x,y,s) {
  m.box(iron,x,y,s,2.34,1.13,.189)
  m.box(0x053239,x,y,s-.108,2.2,.977,.07)
  m.box(0xf5ba47,x,y-.418,s-.153,2.188,.066,.036,lamp)
  for(const v of sides){
    m.box(steel,x+v*.83,y+1.189,s,.054,1.294,.063)
    m.box(cyan,x-.602+v*.2,y+.04,s-.165,.064,.58,.042,lamp)
    m.box(cyan,x-.602,y+.04+v*.283,s-.165,.369,.065,.042,lamp)
    m.box(cyan,x+.012+v*.15,y+.04+v*.14,s-.165,.067,.279,.042,lamp)
    m.box(cyan,x+.012,y+.04+v*.278,s-.165,.303,.067,.042,lamp)
    m.part('box',cyan,x+.725,y+.033+v*.104,s-.165,.288,.071,.042,0,0,-v*.82,lamp)
  }
  m.box(cyan,x+.012,y+.04,s-.165,.339,.065,.042,lamp)
  m.box(cyan,x+.623,y+.04,s-.165,.413,.071,.042,lamp)
}

export function metro(uniforms) {
  const u={...uniforms,train:{value:0},hero:{value:0}}
  const stage=new Venue(u,lighting,roof)
  stage.horizon(hall)
  stage.ground(14.24,52,water)
  const m=new Structure(),air=new Atmosphere()
  for(const k of sides) {
    platform(m,air,k)
    stationSign(m,k*8.006,4.177,k===1?6.33:14.33)
    for(let j=0;j<5;j++){
      const s=1.5+8*j
      air.glow(k*7.89,5.18,s,3.78,cyan,.51)
      air.add(0,k*7.89,5.13,s,2.8,.49,cyan,.36)
      if(j%2){
        for(let n=0;n<17;n++){
          const x=k*(7.33+n*.043)
          air.add(4,x,4.99,s+Math.sin(n)*.134,.025,.82,cyan,.65)
        }
        air.glow(k*7.316,.28,s,1.64,cyan,.37)
      }
    }
  }
  for(const s of [4.59,13.34,29.5])bench(m,s)
  const ribs=new Structure()
  vault(ribs)
  stage.solid(ribs)
  stage.solid(m)
  stage.solid(carriage(-1,3),-12.136,0,8.41)
  const express=stage.solid(carriage(1,3),12.136)
  for(let j=0;j<9;j++) {
    air.glow(-10.01,2.572,11.36+j*5,2.25,amber,.63)
    air.glow(-9.921,.63,10.92+j*5,3.12,0xff952d,.43)
  }
  for(const k of sides)air.glow(-12.136+k*1.202,.958,7.81,2.67,amber,.87)
  air.build(stage)
  const gust=new Atmosphere()
  for(const k of sides)gust.glow(12.136+k*1.202,.958,-.716,4.48,cyan,.96)
  for(let i=0;i<17;i++){
    gust.add(1,8.58+.52*Math.sin(i),.4,.6*i-1.5,3.7,1.51,0xafffff,.35)
    gust.add(0,8.8,.68+i%6*.25,i*.85,3.82,.135,cyan,.32)
  }
  const wake=gust.build(stage)
  stage.draw=g=>{
    const elapsed=g.run ? g.waveTime-g.route.transit : (g.time+11.)%13.5-1.5
    const s=48.-elapsed*29.
    wake.visible=express.visible=s<49&&s>-52
    express.position.z=wake.position.z=-s
    u.train.value=express.visible?s:100
    u.hero.value=g.hero.x
  }
  return stage
}
