import { Group } from 'three'
import { Shapes } from './shapes.js'
import { emplacements } from './arsenal.js'
import { sides, TAU } from './harbor.js'

const rubber=0x0c1823, gunmetal=0x263748, blue=0x405973, steel=0x7b91a0, rim=0xc2d0d4
const bronze=0xc17835, gold=0xffb333, glass=0x083346, ice=0x83f9ff, hot=0xf2532e
const finish={
  bastion:[0x365371,0xf3a734], viper:[0x5c7257,0xff7346], storm:[0x36539b,0x65dbff],
  lance:[0x516570,0x52ffc4], hammer:[0x913c29,0xffac32], polar:[0x96b6c8,0x4adfff],
  eclipse:[0x684487,0xca94ff], howitzer:[0x697248,0xffb542]
}
const quarter=Math.PI/2

// Hull rings run across the armour, so the cheek plates slope into the breech.
function hull(m,coat,x,y,z,w,h,d) {
  m.at(x,y,z,Math.PI/8)
  m.loft(coat,[
    [-h*0.5,w*0.42,d*0.39,0,gunmetal],[-h*0.29,w*0.53,d*0.52],
    [h*0.19,w*0.53,d*0.52],[h*0.45,w*0.44,d*0.43,-d*0.03,coat],
    [h*0.49,w*0.415,d*0.395,-d*0.03,steel]
  ],8)
  m.at(0,0,0)
}

function foundation(m,paint,trim) {
  // Four braced outriggers, pinned shafts and striped jacking shoes.
  for(let i=0;i<4;i++){
    m.at(0,0,0,TAU*(i+0.5)/4)
    m.shell(rubber,0,0.073,1.031,0.56,0.132,0.522)
    m.shell(blue,0,0.156,1.033,0.522,0.116,0.45)
    for(let j=-1;j<=1;j++) m.box(j?gunmetal:trim,0.142*j,0.127,1.289,0.091,0.125,0.028,0,0,-0.34)
    m.box(gunmetal,0,0.396,0.805,0.396,0.237,0.836,0.62)
    for(const s of sides){
      const x=s*0.172
      m.rod(steel,x,0.194,1.1,x,0.621,0.52,0.092,1.2,8)
      m.rod(rim,x,0.235,1.033,x,0.84,0.446,0.057)
      m.rod(gunmetal,x,0.435,0.838,x,0.906,0.403,0.084,1.12)
      m.rod(trim,x,0.432,0.838,x,0.466,0.806,0.09)
      m.tube(steel,x,0.243,1.064,0.096,0.189,1,10,0,0,quarter)
      m.tube(rubber,s*0.274,0.243,1.064,0.05,0.021,1,6,0,0,quarter)
    }
    m.shell(paint,0,0.65,0.664,0.295,0.174,0.465,0.783)
    m.box(trim,0,0.64,0.796,0.29,0.035,0.094,0.783)
  }
  m.at(0,0,0)
  for(const [y,r,h,top,c,n=20] of [
    [0.163,0.768,0.218,1,rubber],[0.304,0.812,0.12,1,steel],
    [0.571,0.802,0.458,0.775,paint,12],[0.805,0.642,0.081,1,gunmetal],
    [0.956,0.554,0.261,0.856,blue],[1.108,0.569,0.097,1,steel],
    [1.201,0.575,0.098,1,rubber],[1.254,0.57,0.045,1,trim],
    [1.323,0.619,0.112,1,gunmetal],[1.401,0.652,0.062,1,steel]
  ])m.tube(c,0,y,0,r,h,top,n)
  for(let j=0;j<16;j++){
    m.at(0,0,0,TAU*j/16)
    m.box(j%4===0?trim:steel,0,0.574,0.706,0.147,0.282,0.06,-0.38)
    m.tube(rubber,0,0.359,0.778,0.04,0.027,1,6)
    m.box(steel,0,1.197,0.579,0.068,0.05,0.027)
  }
}

// Independent optical tracker sits on the roof of the main trunnion.
function optics(m,paint,trim) {
  m.tube(gunmetal,0,0,0,0.207,0.096,1,18)
  m.tube(steel,0,0.067,0,0.152,0.075)
  m.shell(paint,0,0.181,0,0.405,0.22,0.314)
  m.box(rubber,0,0.188,0.156,0.373,0.16,0.047)
  for(const s of sides){
    m.rod(glass,s*0.089,0.185,0.171,s*0.089,0.185,0.21,0.073,1,12)
    m.rod(s>0?ice:trim,s*0.089,0.185,0.212,s*0.089,0.185,0.22,0.052,1,12)
  }
  m.shell(steel,0,0.298,0.032,0.422,0.036,0.421)
}

function carriage(m,id,paint,trim) {
  const height=emplacements[id].height
  m.tube(blue,0,1.453-height,0,0.596,0.165,1,20)
  hull(m,gunmetal,0,-0.296,-0.117,1.404,0.401,1.178)
  hull(m,paint,0,0,-0.162,1.309,0.793,1.438)
  // Power pack in the counterweight, rear louvers and a two-colour recognition bar.
  m.shell(gunmetal,0,-0.031,-0.828,0.991,0.522,0.367)
  for(const s of sides){
    m.shell(paint,s*0.465,0.039,-0.754,0.183,0.592,0.486,0,0,-0.148*s)
    for(let j=0;j<5;j++)m.box(steel,s*0.196,0.16-j*0.079,-1.016,0.295,0.028,0.067,0.266)
    m.box(trim,0.424*s,0.12,-1.015,0.078,0.193,0.021)
    m.rod(rubber,s*0.346,0.277,-0.623,s*0.398,0.893,-0.827,0.022,0.52)
    m.rod(steel,s*0.346,0.277,-0.623,s*0.36,0.44,-0.68,0.049)
    m.ball(s>0?hot:ice,s*0.398,0.892,-0.827,0.045,0.063,0.045)
    m.box(trim,s*0.301,0.398,-0.199,0.111,0.027,0.718)
    m.tube(steel,0.56*s,0,0,0.385,0.23,1,16,0,0,quarter)
    m.tube(rubber,0.695*s,0,0,0.315,0.054,1,16,0,0,quarter)
    m.tube(paint,0.73*s,0,0,0.257,0.054,1,12,0,0,quarter)
    for(let j=0;j<6;j++){
      const a=j*TAU/6
      m.tube(j===0?trim:rim,0.766*s,0.197*Math.cos(a),0.197*Math.sin(a),0.023,0.018,1,6,0,0,quarter)
    }
  }
}

function sleeve(m,c,z0,z1,r,tip=1,x=0,y=0,n=16) {
  m.rod(c,x,y,z0,x,y,z1,r,tip,n)
}
function gatling(m) {
  sleeve(m,gunmetal,0.281,0.848,0.354,0.88)
  for(const z of [0.397,0.633,0.843,1.447,1.821]){
    sleeve(m,steel,z-0.036,z+0.036,0.302)
    sleeve(m,z<0.85?bronze:gunmetal,z+0.029,z+0.065,0.299)
  }
  for(let i=0;i<6;i++){
    const x=0.193*Math.cos(TAU*i/6),y=0.193*Math.sin(TAU*i/6)
    sleeve(m,gunmetal,0.696,2.002,0.079,1,x,y,12)
    sleeve(m,steel,1.874,1.993,0.092,1,x,y,12)
    sleeve(m,rubber,1.993,2.02,0.063,1,x,y,12)
  }
  sleeve(m,steel,0.881,1.914,0.076)
}

function feed(m,paint,trim) {
  for(const s of sides){
    const x=s*0.79
    sleeve(m,blue,-0.604,0.283,0.33,1,x)
    for(const z of [-0.621,-0.374,0.21])sleeve(m,paint,z,z+0.072,0.373,1,x)
    sleeve(m,trim,-0.614,-0.642,0.269,1,x)
    sleeve(m,rubber,-0.64,-0.673,0.185,1,x)
    for(let j=0;j<9;j++){
      const a=(j-1)*0.29,xx=s*(0.757+0.315*Math.cos(a)),yy=0.323*Math.sin(a)
      sleeve(m,bronze,-0.316,-0.027,0.048,1,xx,yy,8)
      sleeve(m,gold,-0.026,0.094,0.045,0.22,xx,yy,8)
    }
  }
}

function missiles(m,paint,trim,s) {
  const x=s*0.711
  hull(m,paint,x,0,-0.051,0.951,0.936,1.79)
  m.shell(gunmetal,x,0,0.78,0.793,0.797,0.199)
  for(const dx of sides)for(const dy of sides){
    const a=x+dx*0.188,b=dy*0.188
    sleeve(m,steel,0.735,0.911,0.185,1,a,b,12)
    sleeve(m,rubber,0.912,0.923,0.162,1,a,b,12)
    sleeve(m,rim,0.923,0.984,0.122,1,a,b,12)
    sleeve(m,hot,0.981,1.127,0.121,0.15,a,b,12)
    sleeve(m,gunmetal,-0.831,-0.992,0.161,1,a,b,12)
    sleeve(m,rubber,-0.994,-1.009,0.123,1,a,b,12)
  }
  m.box(trim,x,0.477,-0.047,0.17,0.035,1.239)
  m.box(steel,x+0.474*s,0,0.016,0.04,0.462,1.386)
  for(let i=0;i<6;i++)m.box(gunmetal,x+0.496*s,0,-0.492+0.18*i,0.031,0.292,0.067,0.356)
}

function lightning(m,trim) {
  sleeve(m,rubber,0.325,0.811,0.312,0.72)
  m.ball(ice,0,0,1.19,0.38,0.38,0.38)
  for(let i=0;i<4;i++){
    m.at(0,0,0,0,0,TAU*i/4)
    m.rod(steel,0,0.264,0.416,0,0.403,0.97,0.082)
    m.rod(rim,0,0.402,0.937,0,0.21,1.38,0.092,0.41)
    m.ball(trim,0,0.22,1.371,0.114,0.114,0.126)
  }
  for(const s of sides){
    m.at(s*0.789,-0.117,-0.087,0,-0.159,-s*0.232)
    m.tube(gunmetal,0,0.437,0,0.127,0.87,1,14)
    for(let j=0;j<5;j++){
      m.tube(bronze,0,0.16+j*0.131,0,0.25-0.011*j,0.06,1,18)
      m.tube(trim,0,0.206+j*0.131,0,0.137,0.028,1,12)
    }
    m.ball(rim,0,0.884,0,0.413,0.232,0.413)
    m.ball(ice,0,0.915,0,0.327,0.28,0.327)
  }
}

function rail(m,paint,trim) {
  sleeve(m,blue,0.312,0.849,0.282,0.813)
  for(const s of sides){
    const x=0.151*s
    m.shell(paint,x,0,1.441,0.192,0.301,1.85)
    m.box(rubber,0.254*s,0,1.541,0.037,0.182,1.485)
    m.box(trim,0.076*s,0.141,1.472,0.046,0.043,1.69)
    for(let i=0;i<8;i++){
      const z=0.657+i*0.183
      m.box(i<4?bronze:steel,x,0,z,0.245,0.349,0.071)
      m.box(trim,s*0.284,0,z,0.022,0.143,0.054)
    }
    m.box(gunmetal,x,0,2.238,0.254,0.379,0.24,0.159)
    m.box(trim,x,0,2.369,0.082,0.25,0.014,0.159)
  }
}

function twins(m,id,paint,trim,s) {
  const polar=id==='polar',x=emplacements[id].spread*s,z=emplacements[id].reach
  sleeve(m,gunmetal,0.31,z,0.177,0.754,x)
  sleeve(m,paint,0.416,z-0.488,0.209,0.966,x)
  for(let i=0;i<5;i++)sleeve(m,i%2?trim:steel,z-0.656+i*0.082,z-0.606+i*0.082,0.18-i*0.005,1,x)
  sleeve(m,gunmetal,z-0.28,z,0.173,1.073,x)
  sleeve(m,polar?trim:hot,z-0.168,z-0.093,0.183,1,x)
  sleeve(m,rubber,z,z+0.012,0.136,1,x)
  sleeve(m,trim,z+0.012,z+0.021,0.073,1,x)
  if(polar){
    for(let i=0;i<5;i++){
      const z0=0.858+i*0.113
      m.rod(steel,x,0.137,z0,x*1.151,0.286,z0-0.064,0.068,0.217,5)
      m.rod(ice,x,0.166,z0,x*1.311,0.311,z0-0.078,0.029,0.077,4)
    }
    m.at(s*0.801,-0.022,-0.114,0,-0.418,-0.397*s)
    m.tube(gunmetal,0,0,0,0.218,0.874,1,12)
    for(const y of [-0.327,-0.193,0.227,0.329]){
      m.tube(0x3480a2,0,y,0,0.259,0.059,1,16)
      m.tube(ice,0,y+0.043,0,0.236,0.023,1,16)
    }
    for(let j=-1;j<=1;j++){
      m.rod(paint,0.093*j,0.214,0,0.136*j,0.85-0.211*Math.abs(j),-0.19,0.112,0.044,5)
      m.rod(trim,0.105*j,0.335,-0.077,0.152*j,0.792-0.206*Math.abs(j),-0.231,0.048,0.196,5)
    }
    for(const sign of sides){
      m.box(paint,sign*0.15,0,-0.177,0.087,0.492,0.105)
      m.box(trim,sign*0.15,0,-0.23,0.054,0.348,0.018)
    }
    return
  }
  m.rod(gunmetal,x,0.076,0.764,s*0.748,0.293,0.583,0.073)
  m.rod(rubber,s*0.743,0.293,0.586,s*0.794,0.433,0.108,0.066)
  m.rod(gold,s*0.781,0.382,0.287,s*0.794,0.404,0.214,0.074)
  m.at(s*0.789,0,-0.127,0,-0.18,-0.114*s)
  m.tube(gunmetal,0,-0.032,0,0.243,1.039,1,16)
  m.tube(0xcf3924,0,0,0,0.251,0.788,1,16)
  for(const y of [-0.406,-0.252,0.26,0.398])m.tube(y>0?rim:steel,0,y,0,0.261,0.061,1,16)
  m.ball(paint,0,0.466,0,0.46,0.279,0.46)
  m.tube(trim,0,0.627,0,0.119,0.117,0.76,12)
  for(const sign of sides)m.box(0xffc774,0.128*sign,0,-0.214,0.052,0.416,0.047)
  m.tube(gunmetal,0,0.49,0,0.173,0.102,1,16)
  m.rod(rubber,0,0.607,0,-s*0.253,0.525,-0.126,0.073)
}

function eclipse(m,paint,trim) {
  sleeve(m,gunmetal,0.296,0.664,0.376,0.894)
  sleeve(m,steel,0.515,0.639,0.422,0.82)
  sleeve(m,trim,0.602,0.655,0.381,0.993)
  m.ball(0x302155,0,0,1.035,0.494,0.494,0.494)
  sleeve(m,0xe3abff,1.008,1.058,0.256,1,0,0,24)
  for(let i=0;i<5;i++){
    m.at(0,0,0,0,0,TAU*i/5)
    m.rod(steel,0,0.26,0.447,0,0.547,0.719,0.119,0.851,8)
    m.rod(paint,0,0.527,0.704,0,0.571,1.171,0.134,0.917,6)
    m.rod(steel,0,0.571,1.151,0,0.296,1.477,0.119,0.108,6)
    m.box(trim,0,0.686,0.945,0.072,0.032,0.268,-0.111)
    m.ball(trim,0,0.312,1.441,0.089,0.089,0.089)
    for(let j=0;j<3;j++)m.box(gunmetal,0,0.533,0.816+j*0.128,0.276,0.191,0.061)
  }
}

function howitzer(m,paint,trim) {
  // Reinforced breech, parallel recuperators and vented muzzle brake.
  m.at(0,0,0,0,-0.331)
  sleeve(m,gunmetal,-0.177,1.802,0.353,0.624,0,0,20)
  sleeve(m,paint,0.183,1.158,0.365,0.881)
  for(let j=0;j<4;j++){
    const z=0.497+0.152*j
    sleeve(m,j===1?trim:steel,z,z+0.068,0.369-j*0.007)
  }
  for(const s of sides){
    sleeve(m,rim,0.244,1.254,0.06,1,s*0.302,0.11)
    sleeve(m,gunmetal,0.224,0.786,0.112,0.91,s*0.302,0.11)
  }
  sleeve(m,gunmetal,1.451,1.861,0.295,1.048,0,0,20)
  sleeve(m,trim,1.534,1.591,0.305,1,0,0,20)
  sleeve(m,steel,1.82,1.875,0.322,1,0,0,20)
  sleeve(m,rubber,1.877,1.891,0.228,1,0,0,20)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    m.box(rubber,0.292*Math.sin(a),0.292*Math.cos(a),1.708,0.123,0.043,0.159,0,0,-a)
  }
}

function racks(m,id,paint,trim) {
  for(const s of sides){
    m.at(s*0.731,0,-0.133,0,-0.139,-s*0.216)
    m.shell(paint,0,-0.166,0,0.345,0.36,0.949)
    for(let j=0;j<3;j++){
      const z=0.26-j*0.264
      m.tube(gunmetal,0,0.084,z,0.126,0.469,1,12)
      m.tube(id==='howitzer'?bronze:trim,0,0.241,z,0.104,0.287,1,12)
      m.tube(id==='howitzer'?hot:rim,0,0.494,z,0.105,0.217,0.218,12)
      m.tube(steel,0,0.063,z,0.141,0.07,1,12)
    }
    m.box(trim,0.184*s,-0.182,0,0.026,0.082,0.848)
  }
}

export function buildTurret(parent,material,id) {
  const root=new Group(),swivel=new Group(),[paint,trim]=finish[id]
  parent.add(root)
  root.add(swivel)
  swivel.position.y=emplacements[id].height
  const base=new Shapes(),head=new Shapes(),sight=new Shapes(),kit=new Shapes(),cel=new Shapes()
  foundation(base,paint,trim)
  carriage(head,id,paint,trim)
  optics(sight,paint,trim)
  for(const s of sides){
    // Tier 2 adds bolt-on side armour. Tier 3 extends the mast and sensor vanes.
    kit.at(1.102*s,-0.073,-0.118,-s*0.054,0,s*0.119)
    kit.shell(paint,0,0,0,0.147,0.607,1.113)
    kit.box(trim,0,0.306,-0.083,0.149,0.028,0.81)
    for(let i=0;i<4;i++)kit.box(steel,s*0.082,-0.035,-0.329+i*0.204,0.04,0.376,0.102,0.286)
    cel.at(s*0.468,0.32,-0.684,0,-0.216,-s*0.372)
    cel.rod(steel,0,0,0,0,0.694,0,0.066,0.742)
    cel.shell(blue,0,0.563,0,0.141,0.604,0.283)
    cel.box(trim,0,0.529,-0.146,0.079,0.422,0.021)
    cel.ball(ice,0,0.87,0,0.085,0.131,0.085)
  }
  const barrels=[]
  for(const s of emplacements[id].spread?sides:[0]){
    const b=new Shapes()
    switch(id){
      case 'eclipse': racks(head,id,paint,trim); eclipse(b,paint,trim); break
      case 'howitzer': racks(head,id,paint,trim); howitzer(b,paint,trim); break
      case 'bastion': feed(head,paint,trim); gatling(b); break
      case 'viper':
        // The two pods slide independently on their trunnions.
        missiles(b,paint,trim,s)
        break
      case 'storm': lightning(b,trim); break
      case 'lance': rail(b,paint,trim); break
      default: twins(b,id,paint,trim,s)
    }
    barrels.push({part:b.mesh(swivel,material),s})
  }
  base.mesh(root,material)
  head.mesh(swivel,material)
  const tracker=sight.mesh(swivel,material)
  tracker.position.set(0,0.393,-0.129)
  return {root,swivel,tracker,barrels,armor:kit.mesh(swivel,material),mast:cel.mesh(swivel,material)}
}

export function animateTurret(model,turret,level,time) {
  const {swivel,tracker,barrels,armor,mast}=model
  swivel.rotation.y=turret.yaw
  tracker.rotation.y=Math.sin(time*1.9)*0.342
  armor.visible=level>=2
  mast.visible=level>=3
  for(const {part,s} of barrels){
    part.position.z=!s || turret.side===s ? -0.167*turret.recoil : 0
    if(turret.type==='bastion'||turret.type==='eclipse')part.rotation.z=turret.spin
  }
}
