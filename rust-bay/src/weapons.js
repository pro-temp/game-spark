import { Shapes } from './shapes.js'
import { carbine, pistol } from './infantry.js'
import { arms } from './arsenal.js'
import { TAU } from './harbor.js'

const black=0x121820, bolt=0x38454d, rubber=0x21282a, gunmetal=0x4c555a
const steel=0x858f96, edge=0xbdc5c1, brass=0xd09946, earth=0x90704f, glass=0x142c3b
const sides=[-1,1]
const coatings={
  rotary:0x95754a,scatter:0xa44122,rail:0x295e80,rockets:0x65714b,voltaic:0x296798,
  frost:0x6abed5,napalm:0xb95226,saw:0xbd822d,cluster:0x715440,marksman:0x85764f,
  plasma:0x635995,repeater:0x35516c,gravity:0x714889,shard:0x2c8f9a,
  rebound:0xb48537,mortar:0x646f43,lancer:0xa3492a,etcher:0x537636
}

function optic(m,z,long,tint) {
  const len=long?0.35:0.15
  m.box(black,0,0.074,z,0.064,0.059,len*0.65)
  m.rod(black,0,0.125,z-len/2,0,0.125,z+len/2,0.033,1.2,16)
  for (const s of sides) {
    const u=z+s*len*0.47
    m.rod(gunmetal,0,0.125,u,0,0.125,u+s*0.056,0.037,1.45,16)
    m.rod(black,0,0.125,u+s*0.055,0,0.125,u+s*0.071,0.055,1,16)
    m.rod(glass,0,0.125,u+s*0.071,0,0.125,u+s*0.073,0.046,1,16)
    m.rod(tint,0,0.125,u+s*0.073,0,0.125,u+s*0.074,0.036,1,16)
    m.box(steel,0,0.106,z+s*len*0.265,0.079,0.079,0.014)
  }
  m.tube(black,0,0.162,z,0.024,0.051,1,10)
  m.tube(steel,0,0.19,z,0.023,0.009,1,10)
}

function stock(m,coat) {
  m.box(rubber,0,-0.04,0.02,0.066,0.17,0.042,-0.122)
  m.rod(black,0,0,0.024,0,0,0.315,0.026)
  m.box(coat,0,0.004,0.106,0.065,0.084,0.17)
  m.box(black,0,0.042,0.113,0.067,0.024,0.144)
  m.rod(coat,0,-0.104,0.03,0,-0.015,0.214,0.021)
  m.box(black,0,-0.021,0.408,0.089,0.119,0.315)
  m.box(coat,0,0.009,0.387,0.098,0.082,0.224)
  m.box(steel,0,0.041,0.381,0.089,0.009,0.212)
  m.box(rubber,0,-0.112,0.334,0.052,0.142,0.069,0.236)
  m.rod(black,0,-0.109,0.365,0,-0.109,0.424,0.008)
  m.rod(black,0,-0.109,0.424,0,-0.055,0.424,0.008)
  m.rod(steel,0,-0.091,0.392,0,-0.066,0.379,0.007)
  for(const s of sides) {
    m.box(bolt,0.051*s,0.012,0.404,0.013,0.032,0.114)
    m.box(black,0.061*s,0.012,0.405,0.011,0.018,0.104)
    m.box(steel,0.064*s,0.015,0.378,0.011,0.01,0.046)
    for(const z of [0.302,0.479]) m.rod(gunmetal,s*0.048,0.006,z,s*0.057,0.006,z,0.009,1,6)
  }
  for(let j=0;j<8;j++) m.box(gunmetal,0,0.053,0.288+j*0.026,0.064,0.016,0.018)
}

function drum(m,z,tint) {
  m.tube(black,0,-0.128,z,0.128,0.166,1,24,0,0,Math.PI/2)
  for(const s of sides){
    m.tube(gunmetal,s*0.083,-0.128,z,0.114,0.017,1,24,0,0,Math.PI/2)
    m.tube(tint,s*0.092,-0.128,z,0.091,0.018,1,16,0,0,Math.PI/2)
    m.tube(black,s*0.104,-0.128,z,0.038,0.021,1,10,0,0,Math.PI/2)
    for(let i=0;i<8;i++) {
      const a=TAU*i/8
      m.box(black,s*0.104,-0.128+0.066*Math.cos(a),z+0.066*Math.sin(a),0.009,0.037,0.012,a)
    }
  }
}

function barrel(m,l,x=0,y=0,r=0.029) {
  m.rod(gunmetal,x,y,0.523,x,y,l,r,0.82,12)
  m.rod(black,x,y,l-0.161,x,y,l,r*1.51,0.96,12)
  m.rod(steel,x,y,l-0.026,x,y,l-0.012,r*1.56,1,12)
  m.rod(black,x,y,l,x,y,l+0.003,r*0.93,1,12)
}

function shield(m,coat,z,len,thick=0.074) {
  m.box(coat,0,0,z,thick*2,thick*1.66,len)
  m.box(gunmetal,0,thick*0.83,z,thick*1.72,0.019,len*0.95)
  for (const s of sides) {
    m.box(black,s*thick,0,z,0.008,thick*0.81,len*0.85)
    for(let i=0;i<8;i++) {
      m.box(coat,s*(thick+0.005),0,z+len*(i-3.5)*0.109,0.019,thick*1.19,len*0.059,-0.17)
    }
  }
}

function longArm(id) {
  const m=new Shapes(), coat=coatings[id], {length:l,tint}=arms[id]
  stock(m,coat)
  switch(id){
    case 'gravity':{
      // Three bent flux rails form an open cage around a suspended core.
      m.rod(black,0,0,0.533,0,0,0.691,0.133,1.079,18)
      m.rod(coat,0,0,0.621,0,0,0.703,0.142,1.113,18)
      m.ball(0x402976,0,0,0.931,0.227,0.227,0.227)
      m.rod(tint,0,0,0.918,0,0,0.945,0.125,1,18)
      for(let i=0;i<3;i++){
        m.at(0,0,0,0,0,TAU*i/3)
        m.rod(gunmetal,0,0.119,0.661,0,0.174,0.829,0.063,0.612,6)
        m.rod(coat,0,0.178,0.829,0,0.16,1.104,0.054,0.922,6)
        m.rod(edge,0,0.16,1.096,0,0.071,l,0.053,0.087,6)
        m.box(tint,0,0.222,0.955,0.046,0.014,0.17,0.058)
        for(let j=0;j<3;j++)m.box(black,0,0.167,0.854+0.084*j,0.116,0.087,0.018,0.082)
      }
      break
    }
    case 'shard':{
      shield(m,coat,0.589,0.271)
      m.rod(black,0,0,0.67,0,0,0.772,0.098,1.22,9)
      for(let i=0;i<5;i++){
        const a=TAU*i/5
        const x=0.067*Math.sin(a),y=0.067*Math.cos(a)
        m.rod(steel,x,y,0.771,x*1.261,y*1.261,1.015,0.041,0.862,7)
        m.rod(tint,x*1.261,y*1.261,1.014,x*1.391,y*1.391,l,0.036,0.082,5)
      }
      m.rod(coat,0,0,0.861,0,0,0.906,0.121,1,12)
      m.rod(black,0,0,0.922,0,0,0.959,0.119,1,12)
      m.ball(tint,0,0,1.026,0.109,0.11,0.196)
      m.tube(gunmetal,0,-0.104,0.477,0.053,0.136)
      m.rod(tint,0,-0.167,0.477,0,-0.251,0.514,0.057,0.141,5)
      break
    }
    case 'rebound':{
      drum(m,0.46,coat)
      m.rod(rubber,0,0,0.52,0,0,0.723,0.088)
      m.rod(black,0,0,0.764,0,0,0.956,0.071)
      for(const s of sides){
        m.rod(coat,s*0.062,0,0.593,s*0.158,0,0.822,0.048,0.786,6)
        m.rod(steel,s*0.158,0,0.822,s*0.087,0,l,0.046,0.61,6)
        m.rod(tint,s*0.169,0,0.804,s*0.171,0,0.846,0.039)
        m.tube(gunmetal,s*0.138,0,0.824,0.067,0.111,1,14)
        m.tube(black,s*0.138,0.067,0.824,0.044,0.031)
      }
      m.ball(tint,0,0,0.991,0.115,0.115,0.115)
      m.box(steel,0,0.064,0.406,0.044,0.063,0.187)
      m.box(0x622e21,0,0.094,0.476,0.095,0.081,0.027)
      break
    }
    case 'mortar':{
      drum(m,0.427,0x55653f)
      m.at(0,0.015,0.48,0,-0.237)
      m.rod(black,0,0,-0.19,0,0,0.604,0.122,1.077,20)
      m.rod(coat,0,0,0.037,0,0,0.498,0.148,0.842,16)
      for(let j=0;j<5;j++){
        const z=0.061+0.067*j
        m.rod(gunmetal,0,0,z,0,0,z+0.037,0.158-j*0.003,1,16)
      }
      m.rod(steel,0,0,0.509,0,0,0.613,0.149,1,20)
      m.rod(tint,0,0,0.548,0,0,0.577,0.152,1,20)
      m.rod(black,0,0,0.611,0,0,0.621,0.11,1,20)
      m.rod(black,-0.166,0.031,0.013,-0.166,0.194,0.009,0.018)
      m.rod(brass,-0.166,0.189,-0.093,-0.166,0.189,0.092,0.032)
      m.at(0,0,0)
      for(const s of sides){
        m.rod(steel,s*0.113,-0.038,0.576,s*0.13,-0.204,0.917,0.023)
        m.rod(black,s*0.13,-0.206,0.916,s*0.13,-0.206,0.971,0.036)
      }
      break
    }
    case 'lancer':{
      optic(m,0.42,true,0xffc694)
      shield(m,coat,0.642,0.285)
      m.rod(black,0,0,0.682,0,0,l,0.027,0.726,12)
      for(let j=0;j<3;j++){
        const z=0.824+j*0.183
        m.rod(brass,0,0,z-0.093,0,0,z,0.063,0.682,12)
        m.rod(tint,0,0,z-0.063,0,0,z-0.044,0.061)
      }
      for(const s of sides){
        m.rod(steel,s*0.051,0,0.731,s*0.09,0,1.026,0.019)
        m.rod(gunmetal,s*0.09,0,1.026,s*0.048,0,l,0.028,0.662)
        m.box(coat,s*0.067,0,1.046,0.087,0.107,0.107)
        m.box(tint,s*0.113,0,1.046,0.012,0.064,0.051)
      }
      m.box(black,0,-0.15,0.484,0.064,0.176,0.096,-0.344)
      m.box(gunmetal,0,-0.217,0.509,0.072,0.039,0.104,-0.344)
      break
    }
    case 'etcher':{
      m.rod(gunmetal,0,0,0.502,0,0,l,0.071,0.556,12)
      m.rod(coat,0,0,0.573,0,0,0.781,0.086,0.793,14)
      for(const s of sides){
        m.rod(black,s*0.081,-0.018,0.316,s*0.081,-0.018,0.727,0.06,1,14)
        m.rod(tint,s*0.081,-0.018,0.342,s*0.081,-0.018,0.691,0.063,1,14)
        for(let j=0;j<3;j++)m.rod(gunmetal,s*0.081,-0.018,0.36+j*0.139,s*0.081,-0.018,0.391+j*0.139,0.073)
        m.rod(coat,s*0.118,-0.024,0.595,s*0.14,0.069,0.826,0.019)
        m.rod(black,s*0.14,0.069,0.826,s*0.046,0.036,0.911,0.016)
      }
      m.tube(black,0,-0.144,0.468,0.069,0.15)
      m.tube(tint,0,-0.166,0.468,0.071,0.054)
      m.rod(gunmetal,0,0,l-0.14,0,0,l+0.01,0.051,1.48,12)
      m.rod(tint,0,0,l,0,0,l+0.014,0.044)
      break
    }
    case 'rotary':
      drum(m,0.431,earth)
      m.rod(black,0,0,0.506,0,0,0.824,0.117,1,16)
      for(let i=0;i<6;i++){
        const a=i*TAU/6, x=Math.cos(a)*0.063,y=Math.sin(a)*0.063
        m.rod(gunmetal,x,y,0.737,x,y,l,0.029,1,10)
        m.rod(black,x,y,l,x,y,l+0.003,0.021,1,8)
      }
      for(const z of [0.572,0.733,0.907,1.198]){
        m.rod(z>0.85?gunmetal:coat,0,0,z,0,0,z+0.07,z>0.85?0.103:0.126,1,18)
        m.rod(steel,0,0,z+0.053,0,0,z+0.062,z>0.85?0.108:0.13,1,18)
      }
      m.rod(black,0,0.11,0.52,0,0.168,0.57,0.021)
      m.rod(black,0,0.168,0.57,0,0.168,0.733,0.02)
      m.rod(black,0,0.168,0.733,0,0.11,0.777,0.021)
      for(let i=0;i<7;i++)m.rod(brass,-0.107,-0.169+i*0.033,0.383,-0.107,-0.169+i*0.033,0.476,0.013,0.64)
      break
    case 'scatter':
      barrel(m,l,0,0.006,0.044)
      m.rod(black,0,-0.058,0.475,0,-0.058,0.942,0.034)
      m.rod(earth,0,-0.038,0.513,0,-0.038,0.773,0.062,1.06,12)
      for (let j=0;j<8;j++) m.rod(rubber,0,-0.038,0.542+0.028*j,0,-0.038,0.552+0.028*j,0.066)
      for (let i=0;i<5;i++) {
        m.tube(0x962e20,-0.066,-0.012,0.299+i*0.041,0.019,0.094)
        m.tube(brass,-0.066,0.036,0.299+i*0.041,0.02,0.022)
      }
      m.box(tint,0,0.055,l-0.045,0.016,0.037,0.022)
      break
    case 'marksman':
      barrel(m,l,0,0,0.026)
      shield(m,coat,0.638,0.344,0.055)
      m.box(black,0,-0.119,0.474,0.057,0.149,0.111,-0.118)
      optic(m,0.463,true,0x75bfb9)
      for (const s of sides) {
        m.rod(black,s*0.048,-0.024,0.816,s*0.086,-0.063,1.17,0.013)
        m.box(steel,s*0.086,-0.061,1.168,0.041,0.031,0.035)
      }
      m.box(black,0,0,l-0.059,0.099,0.076,0.138)
      for (const s of sides) for(let i=0;i<3;i++)m.box(steel,s*0.051,0,l-0.101+0.033*i,0.008,0.051,0.014)
      break
    case 'rockets':
      m.rod(coat,0,0.051,0.03,0,0.051,l-0.077,0.118,0.91,24)
      m.rod(black,0,0.051,-0.086,0,0.051,0.066,0.146,0.79,18)
      for(const z of [0.142,0.207,0.527,0.767,l-0.115])m.rod(rubber,0,0.051,z,0,0.051,z+0.044,0.129,1,18)
      m.rod(steel,0,0.051,l-0.108,0,0.051,l-0.055,0.132,1.07,20)
      m.rod(black,0,0.051,l-0.056,0,0.051,l-0.052,0.118,1,20)
      m.rod(earth,0,0.051,l-0.051,0,0.051,l+0.044,0.087,0.09,18)
      m.box(black,-0.093,0.172,0.493,0.104,0.154,0.214)
      m.box(0x3c9695,-0.093,0.19,0.606,0.083,0.078,0.023)
      m.box(brass,0,0.165,0.771,0.126,0.012,0.047)
      break
    case 'repeater':
      for(const s of sides){
        barrel(m,l,s*0.042,0,0.025)
        m.box(black,s*0.034,-0.142,0.449,0.053,0.179,0.067,-0.148,0,s*0.044)
        m.box(steel,s*0.034,-0.206,0.459,0.058,0.027,0.072,-0.148)
      }
      shield(m,coat,0.618,0.251,0.086)
      optic(m,0.368,false,0xb77935)
      break
    case 'cluster':
      drum(m,0.597,coat)
      for(let i=0;i<6;i++){
        const a=TAU*i/6
        m.rod(brass,0.083*Math.sin(a),0.083*Math.cos(a),0.546,0.083*Math.sin(a),0.083*Math.cos(a),0.772,0.046,1,10)
      }
      barrel(m,l,0,0,0.077)
      for(let i=0;i<4;i++)m.rod(black,0,0,0.813+i*0.061,0,0,0.838+i*0.061,0.112)
      optic(m,0.396,false,0xb6944f)
      break
    case 'saw':
      m.box(black,0,0,0.689,0.27,0.114,0.423)
      for (const s of sides) m.box(coat,s*0.129,0,0.707,0.108,0.189,0.366,0,s*0.078)
      m.tube(steel,0,0,0.912,0.188,0.039,1,28)
      for(let i=0;i<18;i++){
        const a=i*TAU/18
        m.box(edge,Math.sin(a)*0.187,0,0.912+Math.cos(a)*0.187,0.036,0.024,0.053,0,a+0.545)
      }
      m.tube(black,0,0.029,0.912,0.098,0.046,1,12)
      m.tube(tint,0,0.057,0.912,0.046,0.009,1,12)
      m.rod(steel,0,0.075,0.516,0,0.081,0.91,0.024)
      break
    case 'napalm':
      barrel(m,l,0,0.037,0.049)
      m.rod(brass,0,-0.063,0.493,0,-0.063,1.08,0.018)
      m.rod(coat,0,0.036,0.547,0,0.036,0.829,0.098,1,12)
      m.rod(tint,0,-0.063,1.08,0,-0.042,1.113,0.017,0.12)
      for(const s of sides) {
        const x=s*0.086
        m.tube(0x842718,x,-0.113,0.461,0.056,0.221,1,14)
        for(const y of [-0.203,-0.049])m.tube(gunmetal,x,y,0.461,0.06,0.026)
        m.tube(brass,x,0.021,0.461,0.031,0.049)
        m.rod(black,x,0.032,0.461,x*1.28,0.127,0.616,0.011)
        m.rod(black,x*1.28,0.127,0.616,0,0.095,0.793,0.012)
      }
      break
    case 'rail': case 'voltaic': case 'frost': case 'plasma': {
      const twin=id==='rail' || id==='frost'
      shield(m,coat,0.579,0.222,0.094)
      m.rod(tint,0,0,0.598,0,0,l-0.034,0.041,1.04,16)
      for (const s of sides) {
        m.box(black,0.074*s,0,0.454,0.078,0.131,0.277)
        m.box(coat,0.094*s,0,0.482,0.059,0.114,0.219)
        for(let j=0;j<4;j++)m.box(tint,s*0.125,0.014,0.411+j*0.033,0.008,0.061,0.017,-0.25)
        const len=l-0.623
        if(twin) {
          m.box(black,s*0.078,0,0.626+len/2,0.044,0.103,len)
          m.box(coat,s*0.086,0.041,0.626+len/2,0.045,0.049,len)
          m.box(edge,s*0.089,0,0.615+len,0.05,0.114,0.037)
        }
        if (id==='frost') {
          m.tube(0x24638c,0.065*s,-0.123,0.493,0.049,0.188,1,12)
          m.tube(tint,0.065*s,-0.104,0.493,0.051,0.123,1,12)
          m.tube(black,0.065*s,-0.211,0.493,0.053,0.026,1,12)
        }
        if(id==='voltaic') {
          m.rod(steel,s*0.084,0,0.612,s*0.104,0,l,0.014)
          m.ball(tint,s*0.104,0,l,0.076,0.076,0.076)
        }
      }
      const rings=twin?4:7
      for(let j=0;j<rings;j++) {
        const z=0.653+(l-0.744)*j/(rings-1)
        m.rod(j%2?gunmetal:id==='voltaic'?brass:edge,0,0,z,0,0,z+0.033,twin?0.06:0.099,1,12)
      }
      if(id==='rail')optic(m,0.413,true,0x3c96b0)
      if(id==='plasma')m.rod(coat,0,0,l-0.122,0,0,l,0.081,1.39,16)
      break
    }
  }
  return m
}

const models=new Map()
export function weaponGeometry(id) {
  if(!models.has(id)){
    const m=id==='pistol'?pistol():id==='carbine'?carbine():longArm(id)
    models.set(id,m.geometry())
  }
  return models.get(id)
}
