import { Group } from 'three'
import { Shapes } from './shapes.js'
import { sides, randomStream, TAU } from './harbor.js'

const snow=0xd8f3ff, glacier=0x7bb6cf, chalk=0xb8c8bd, sun=0xffac32
const sand=0xda9658, clay=0xa15839, gun=0x263444, iron=0x586475, plate=0x929a9d
const signal=0xff6522, led=0x75edff, basalt=0x3d3948, magma=0xff5f1f
const quarter=Math.PI/2

// Scenery beyond the walkable rectangle frames the full boss shot. The low
// objects on the fence mark the gaps without obscuring incoming silhouettes.
function ridge(m,rng,x,z,area) {
  const cold=area===3,volcanic=area===6
  const dark=cold?0x5485af:volcanic?basalt:clay,light=cold?glacier:volcanic?0x595467:sand
  const cap=cold?snow:volcanic?0x716571:0xe9b16a
  const h=0.62+rng()*2.8
  m.at(x,-0.21,z,rng()*TAU,0.14*rng(),rng()*0.274)
  if(volcanic){
    m.tube(dark,0,0.41*h,0,0.936,h,0.79,6)
    m.tube(light,0,0.846*h,0,0.794,0.163*h,0.957,6)
    m.tube(cap,0,0.94*h,0,0.764,0.062*h,0.899,6)
    for(let j=0;j<3;j++){
      const x1=0.057+0.195*j
      m.rod(magma,x1,0.394*h,0.851-x1*0.606,x1-0.11,0.782*h,0.854-x1*0.606,0.043,0.381,4)
    }
  }else{
    m.loft(dark,[[-0.22,1.85,1.618],[0.24*h,1.66,1.523],[0.668*h,1.1,1.13,0,light],
      [0.736*h,1.16,1.09,0,dark],[0.927*h,0.918,0.93,0,light],[h,0.921,0.89,0,cap],
      [h*1.044,0.471,0.53,0,cap]],7,0.062)
    if(cold)m.rock(snow,0,h,0,1.956,0.413,1.943)
  }
}

function palm(m,rng,x,z,size) {
  const angle=rng()*TAU
  m.at(x,0,z,angle,0.093,0.074,size)
  m.tube(0x6f5134,0,1.322,0,0.182,2.741,0.526,8)
  for(let j=0;j<8;j++)m.tube(0x483d24,0,j*0.318+0.176,0,0.184-0.009*j,0.063,1.123,8)
  for(let i=0;i<11;i++){
    const a=TAU*i/11+angle
    const r=1.174+rng()*0.66
    m.at(x+0.117*size,2.639*size,z,a,0.116+0.327*Math.sin(a*4),0,size)
    const green=[0x4d8538,0x356537,0x568933,0x26654a][i%4]
    m.rod(0x737f41,0,0,0,0,0.374,r*0.5,0.059,0.52,5)
    m.rod(green,0,0.374,r*0.5,0,-0.047,r,0.032,0.16,5)
    for(let j=1;j<9;j++){
      const t=j*0.111,y=0.438*Math.sin(t*3.14)
      for(const s of sides){
        const w=Math.sin(Math.PI*t)*0.251
        m.rod(green,0,y,r*t,s*w,y-0.132,r*t+0.256,0.118,0.188,3)
      }
    }
  }
}

function fronds(m,rng,x,z,size) {
  for(let j=0;j<10;j++){
    m.at(x,0,z,rng()*TAU,0.19+0.944*rng(),0,size)
    const c=[0x3c6638,0x789132,0x297256,0x54983d][j%4]
    m.loft(c,[[0,0.018,0.028],[0.365,0.152,0.037,0.019],[0.588,0.109,0.025,0.146],[0.81,0.003,0.013,0.413]],4)
  }
}

function jet(m,x,z,yaw) {
  m.at(x,0,z,yaw)
  m.rod(iron,0,0.799,-2.693,0,0.883,1.042,0.586,0.823,8)
  m.rod(plate,0,0.883,1.039,0,0.827,2.976,0.482,0.083,8)
  m.rod(gun,0,0.861,2.571,0,0.831,3.207,0.139,0.005,8)
  m.ball(0x163344,0,1.221,0.688,0.764,0.633,1.953,0.146)
  m.ball(0x36708b,0,1.329,1.034,0.632,0.413,0.914,0.237)
  for(const s of sides){
    m.box(iron,s*0.541,0.886,-0.986,0.598,0.561,3.138)
    m.box(gun,s*0.541,0.894,0.614,0.442,0.422,0.127)
    m.rod(gun,0.451*s,0.757,-2.271,0.451*s,0.757,-3.026,0.38,0.843,12)
    m.rod(0x151b21,0.451*s,0.757,-3.026,0.451*s,0.757,-3.04,0.274,0.968,12)
    m.box(iron,s*0.662,1.521,-2.09,0.079,1.318,1.116,-0.569,0,-s*0.226)
    m.box(sun,s*0.794,2.071,-2.42,0.095,0.141,0.883,-0.145,0,-s*0.226)
    m.box(iron,s*1.356,0.907,-0.663,2.22,0.156,1.289,0,s*0.682)
    m.box(iron,s*1.712,0.901,-1.13,1.736,0.149,0.917,0,s*0.302)
    m.box(plate,s*1.201,0.919,-2.189,1.551,0.121,0.724,0,s*0.379)
    m.box(s>0?0x2bff9a:signal,s*2.486,0.924,-1.143,0.092,0.145,0.377)
    m.rod(plate,s*1.701,0.736,-1.601,s*1.701,0.736,0.044,0.089)
    m.rod(signal,s*1.701,0.736,0.042,s*1.701,0.736,0.267,0.088,0.104)
    m.rod(plate,s*0.597,0.656,-0.849,s*0.809,0.236,-0.947,0.054)
    m.tube(gun,0.843*s,0.24,-0.941,0.241,0.143,1,12,0,0,quarter)
  }
  m.rod(plate,0,0.695,1.467,0,0.157,1.644,0.056)
  m.tube(gun,0,0.181,1.651,0.181,0.121,1,12,0,0,quarter)
}

function array(m,x,z,scale) {
  m.at(x,0,z,0,0,0,scale)
  m.tube(iron,0,0.53,0,0.641,1.022,0.617,12)
  m.tube(gun,0,1.449,0,0.237,1.115,1,10)
  for(let j=0;j<3;j++)m.tube(j===1?sun:plate,0,1.042+j*0.342,0,0.343-j*0.036,0.104,1,12)
}

function antenna() {
  const m=new Shapes()
  m.box(gun,0,0.09,0,0.642,0.504,0.448)
  m.box(iron,0,0.361,0,2.182,0.933,0.14,-0.212)
  for(let i=-6;i<=6;i++)m.box(plate,i*0.161,0.361,0.078,0.05,0.89,0.04,-0.212)
  for(const s of sides){
    m.rod(gun,s*0.929,0.054,0.119,0,0.32,0.684,0.029)
    m.box(led,s*1.074,0.715,-0.063,0.089,0.135,0.146)
  }
  m.box(signal,0,0.334,0.681,0.167,0.229,0.2)
  return m
}

function oil(m,x,z) {
  m.at(x,0,z,0.174)
  for(const s of sides){
    for(const d of sides){
      m.rod(0x783c21,s*1.038,0,d*1.04,s*0.301,4.858,d*0.298,0.12,0.49,6)
      for(let j=0;j<4;j++){
        const w=1.01-j*0.183,y=j*1.144
        m.rod(iron,s*w,y,d*w,s*(w-0.176),y+1.14,-d*(w-0.176),0.042)
        m.rod(iron,s*w,y,d*w,-s*(w-0.176),y+1.14,d*(w-0.176),0.042)
      }
    }
  }
  for(const y of [1.2,3.512,4.818]){
    const w=2.673-y*0.309
    m.box(iron,0,y,0,w,0.116,w)
    m.box(sun,0,y+0.082,0,w,0.049,w)
  }
  m.tube(clay,0,2.629,0,0.121,5.296,1,8)
  m.tube(signal,0,5.291,0,0.133,0.249)
}

function apron(m,s,area,rng) {
  // Keep the centre clear. All tower foundations and the breach use one grid.
  const x=s*9.191
  m.at(x,0,0)
  if(area===1 || area===4 || area===6){
    for(let i=0;i<3;i++){
      const h=0.169+i*0.327
      m.rod(area===4?clay:iron,-s*3.916,h,-0.393,s*1.952,h,-0.393,0.141,1,10)
      for(let j=-3;j<=1;j++)m.rod(j%2?gun:sun,s*j,h,-0.393,s*(j+0.11),h,-0.393,0.173,1,10)
    }
    for(let j=0;j<3;j++){
      m.tube(area===6?basalt:sand,-s*j*0.79,0.586,0.497,0.364,1.102,1,12)
      for(const y of [0.22,0.87])m.tube(area===6?magma:iron,-s*j*0.79,y,0.497,0.371,0.066,1,12)
    }
  }
  if(area===2 || area===7){
    const c=area===7?led:sun
    for(let j=0;j<13;j++){
      const xx=s*(j*0.437-4.102)
      m.box(gun,xx,1.129,0.38,0.419,0.373,0.127)
      m.box(c,xx,1.193,0.459,0.191,0.042,0.033)
      m.box(plate,xx,0.604,0.38,0.409,0.643,0.091)
    }
    for(let j=-4;j<=4;j++){
      m.box(iron,0,0.001,j*2.49,0.237,0.023,2.372)
      m.box(j%3?c:signal,0,0.021,j*2.49,0.154,0.033,0.423)
      m.box(chalk,s*0.377,0.004,j*2.49,0.154,0.012,1.967)
    }
  }
  if(area===3){
    for(let j=0;j<15;j++){
      const xx=s*(j*0.393-4.172)
      m.rock(snow,xx,1.389,0,0.837,0.225+rng()*0.332,0.558)
      m.rod(glacier,xx,1.427,0.218,xx,0.696+rng()*0.392,0.223,0.082,0.043,5)
      m.rock(snow,xx,0.122,0.477,0.989,0.239+rng()*0.461,0.714)
    }
  }
  if(area===5){
    for(let i=0;i<17;i++){
      const xx=s*(5.03+i*0.326)
      fronds(m,rng,xx,0.463,0.477+rng()*0.627)
      if(i%3===1)fronds(m,rng,xx,-0.037,1.816)
    }
  }
}

export function region(scene,material,area) {
  const group=new Group(),moving=[],rng=randomStream(54782+area),m=new Shapes()
  scene.add(group)
  for(const s of sides){
    apron(m,s,area,rng)
    if(area===3 || area===4 || area===6){
      for(let j=0;j<22;j++){
        ridge(m,rng,s*(12.96+rng()*2.86),j*1.322-14.07,area)
        ridge(m,rng,j*1.32-13.8,s*(14.269+rng()*1.51),area)
      }
      for(let i=0;i<68;i++){
        m.at(s*(8.72+rng()*2.971),0,rng()*23-11,rng()*TAU)
        const radius=rng()*0.536+0.211
        m.rock(area===3?snow:area===4?clay:basalt,0,0,0,radius,0.677*radius,radius*1.057)
      }
      if(area===4)oil(m,s*11.8,s*5.59)
    }
    if(area===5){
      for(let j=0;j<12;j++){
        const x=s*(12.313+rng()*2.682),z=j*2.61-14.52
        palm(m,rng,x,z,(s>0?0.612:0.894)+rng()*(s>0?0.312:0.854))
        fronds(m,rng,x-s*0.883,z,1.37+rng())
        fronds(m,rng,j*2.07-12,13.68*s,rng()*1.74+0.997)
        m.at(x,-0.22,z)
        m.rock(0x3a5342,0,0,0,3.891,2.314,3.734)
      }
      if(s<0)for(let j=0;j<5;j++)palm(m,rng,j*4.59-9.61,-14.15,1.147+rng())
    }
    if(area===7){
      jet(m,s*13.14,-s*6.81,0.093+s*quarter)
      jet(m,s*9.538,s*14.099,0.027-s*quarter)
      for(let j=0;j<14;j++){
        const x=s*11.501,z=j*2.01-13.191
        m.at(x,0,z,0)
        m.box(iron,0,0.141,0,0.549,0.293,1.962)
        m.box(j%2?signal:led,0,0.308,0,0.366,0.041,0.716)
        m.box(plate,0,0.473,0.7,0.096,0.681,0.192)
        m.box(plate,0,0.757,0,0.048,0.044,2.012)
      }
    }
    if (area===2 || area===3 || area===7){
      const x=s*10.24,z=-0.094,scale=area===7?1.34:1
      array(m,x,z,scale)
      const dish=antenna().mesh(group,material)
      dish.position.set(x,1.962*scale,z)
      dish.scale.setScalar(scale)
      moving.push(dish)
    }
  }
  if(m.indices.length)m.mesh(group,material)
  return {group,advance(time){for(const antenna of moving)antenna.rotation.y=time*1.65}}
}
