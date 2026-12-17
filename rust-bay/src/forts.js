import { Group } from 'three'
import { Shapes } from './shapes.js'
import { randomStream, sides, TAU } from './harbor.js'

const steel=0x556374,carbon=0x263544,rubber=0x1c2023,metal=0x97a5af,amber=0xffc04c
const rust=0xa14726,ivory=0xf7eac2,red=0xff442f,cyan=0x68f7ff,navy=0x192e52,violet=0xb263f5
const quarter=Math.PI/2
const palette=[
  ['#9c7254','#4c423a','#e4bb83','#e59827','#67523d'],
  ['#50767e','#26434d','#a7c9c8','#fdc737','#3a5660'],
  ['#b7a282','#6f6251','#edd196','#fff2be','#857253'],
  ['#445068','#182c46','#9fa9c4','#54edf9','#2a3346']
]

// Each fort uses a calibrated 32 m deck. Baked stains, rivets and expansion
// joints stay on one draw call, leaving raised details to the moving machines.
export function deck(c,w,area) {
  const rng=randomStream(92711+area),[base,seam,lite,line,dim]=palette[area-8]
  function block(color,x,y,a,b){
    c.fillStyle=color
    c.fillRect(x,y,a,b)
  }
  function bolt(x,y,r){
    block(lite,x-r,y-r+1,2*r,2*r)
    block(seam,x-r,y-r,2*r,2*r)
  }
  c.save()
  c.scale(w/1536,w/1536)
  block(base,0,0,1536,1536)
  const step=area===10?192:96
  for(let j=0;j<1536;j+=step){
    for(let i=-step;i<1536;i+=step){
      const x=i+((area===8||area===11)&&j/step%2===1?step*0.5:0)
      c.globalAlpha=rng()*0.14
      block(rng()<0.5?lite:dim,x,j,step,step)
      c.globalAlpha=0.71
      block(seam,x,j,step,1.2)
      block(seam,x,j,1.25,step)
      block(lite,x+2,j+1.3,step-2,0.6)
      block(lite,x+1.3,j+1.3,0.6,step-2)
      if(area!==10){
        for(const dx of [6,step-6])for(const dy of [6,step-6])bolt(x+dx,j+dy,1.24)
        if(rng()<0.103){
          block(dim,x+18,j+24,step-36,step-48)
          for(let k=0;k<9;k++)block(seam,x+23,j+27+4.92*k,step-46,2.9)
        }
      }
    }
  }
  c.globalAlpha=0.121
  block(lite,634,0,268,1536)
  c.globalAlpha=0.726
  for(const s of sides){
    const x=768+128*s
    block(lite,x,0,2.3,1536)
    for(let j=0;j<1536;j+=48)block(line,x+8.3*s,j+19,5,23)
    if(area===8){
      for(const offset of [203,612]){
        const track=768+offset*s
        block(dim,track-53,0,106,1536)
        for(let j=0;j<1536;j+=24){
          block('#584437',track-43,j+9,86,9)
          for(const a of sides)bolt(track+32*a,j+13,2)
        }
        for(const a of sides){
          block('#2e3337',track+a*29-4,0,8,1536)
          block('#acafa7',track+a*29-2,0,3.8,1536)
          block('#f4d3a5',track+a*29-2,0,1.2,1536)
        }
      }
    }else if(area===9){
      for(const offset of [214,428]){
        const deck=768+s*offset
        block(seam,deck-17,0,34,1536)
        for(let j=0;j<1536;j+=6)block(base,deck-16,j,32,2)
        for(const a of sides){
          block(line,deck+a*19,0,2.5,1536)
          for(let j=0;j<1536;j+=72)block(lite,deck+a*23,j+6,5,33)
        }
      }
    }else if(area===10){
      const x=768+s*241
      block(dim,x-24,0,48,1536)
      for(let j=0;j<1536;j+=12){
        block(seam,x-21,j+2,42,6.7)
        block(lite,x-21,j+9,42,1)
      }
      for(let j=0;j<13;j++){
        const z=j*131.2
        block('#454d59',768+s*478-70,z,140,128)
        block('#293c51',768+s*478-62,z+6,124,115)
        for(let k=0;k<6;k++)block('#84949e',768+s*478-62+k*22,z+6,1,115)
        for(let k=0;k<16;k++)block('#98b1c6',768+s*478-62,z+6+7.43*k,124,0.86)
      }
    }else{
      for(const offset of [236,428,597]){
        const track=768+offset*s
        block(seam,track-14,0,28,1536)
        for(let j=0;j<1536;j+=96){
          block(s===1?line:'#ef80fc',track-5,j+6,10,51)
          block(lite,track-3,j+62,6,9.8)
          for(const a of sides)block(dim,track+10*a,j+2,2,86)
        }
      }
    }
    const limit=768+s*513
    block(seam,limit-12,0,24,1536)
    for(let i=0;i<77;i++){
      c.save()
      c.translate(limit,20*i)
      c.rotate(0.662)
      block(line,-12,-4,24,8)
      c.restore()
    }
  }
  if(area===11 || area===10){
    c.lineWidth=7
    c.strokeStyle=line
    c.beginPath()
    c.arc(768,796,161,0,TAU)
    c.stroke()
    c.lineWidth=1.62
    c.strokeStyle=lite
    c.beginPath()
    c.arc(768,796,169,0,TAU)
    c.stroke()
  }
  c.globalAlpha=1
  for(let i=0;i<377;i++){
    const x=rng()*1536,y=rng()*1536,r=6+rng()*119
    const stain=c.createRadialGradient(x,y,0,x,y,r)
    stain.addColorStop(0,rng()>0.41?'#29130b22':'#fff2b91f')
    stain.addColorStop(1,'#33211800')
    block(stain,x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<8038;i++){
    c.save()
    c.translate(rng()*1536,rng()*1536)
    c.rotate(rng()*3.1416)
    block(rng()>0.39?'#35241749':'#edebbc55',0,0,rng()*18,0.37+rng())
    c.restore()
  }
  c.restore()
  const image=c.getImageData(0,0,w,w)
  const pixels=image.data
  for(let i=0;i<pixels.length;i+=4){
    const grain=(rng()+rng()-1)*24
    pixels[i]+=grain
    pixels[i+1]+=grain
    pixels[i+2]+=grain
  }
  c.putImageData(image,0,0)
}

function locomotive() {
  const m=new Shapes()
  m.shell(carbon,0,0.48,0,2.661,0.742,8.177)
  m.shell(rust,0,1.453,-0.217,2.519,1.66,7.291)
  m.box(amber,0,1.949,-0.169,2.56,0.317,7.333)
  m.shell(steel,0,2.313,-1.083,2.528,0.279,5.417)
  m.shell(0x903b24,0,1.664,2.777,2.633,2.306,2.15)
  m.box(0x173140,0,2.327,3.845,2.346,0.694,0.249,-0.071)
  m.box(steel,0,2.356,3.988,0.089,0.818,0.053)
  m.shell(steel,0,2.903,2.846,2.827,0.262,2.388)
  for(const s of sides){
    m.box(0x244151,1.322*s,2.31,3.113,0.036,0.696,1.012)
    m.box(amber,1.327*s,1.597,2.269,0.061,0.867,0.654)
    m.rod(rubber,0.884*s,1.692,3.826,0.884*s,1.692,4.078,0.229)
    m.rod(ivory,0.884*s,1.692,4.069,0.884*s,1.692,4.124,0.154)
    for(let j=0;j<7;j++){
      m.tube(rubber,1.21*s,0.419,j*1.047-3.234,0.416,0.298,1,12,0,0,quarter)
      m.tube(steel,1.37*s,0.419,j*1.047-3.234,0.271,0.073,1,10,0,0,quarter)
      m.box(carbon,1.268*s,1.431,0.968-j*0.655,0.036,0.619,0.56)
      m.box(steel,1.291*s,1.438,0.957-j*0.655,0.033,0.064,0.53)
      m.box(steel,1.291*s,1.572,0.957-j*0.655,0.033,0.064,0.53)
    }
  }
  for(let i=0;i<3;i++){
    const z=-2.731+1.619*i
    m.tube(carbon,0,2.467,z,0.623,0.191,1,18)
    m.tube(rubber,0,2.566,z,0.53,0.044,1,18)
    for(let j=0;j<4;j++)m.box(steel,0,2.623,z,0.128,0.053,1.012,0,j*0.786)
  }
  for(let j=-3;j<=3;j++)m.box(amber,j*0.34,0.649,4.132,0.143,0.578,0.083,0,0,-0.391)
  return m
}

function floodlight(m,s,x,z) {
  m.at(x,0,z,0,0,0,0.87)
  m.tube(rubber,0,0.962,0,0.142,1.914,0.717,8)
  m.box(carbon,0,1.932,0,0.591,0.963,0.299)
  for(let j=-1;j<=1;j++)m.rod([cyan,amber,red][j+1],0,1.941+j*0.284,-0.157,0,1.941+j*0.284,0.174,0.113)
  m.box(steel,0,2.514,0,0.686,0.137,0.713)
  for(let j=0;j<5;j++)m.box(j%2?amber:rubber,0,0.28+j*0.249,0,0.214,0.251,0.214,0,0,s*0.086)
}
function winch(m,x,z,s) {
  m.at(x,0,z,0,0,0,0.93)
  m.tube(carbon,0,0.398,0,1.131,0.794,0.782,14)
  m.tube(amber,0,0.843,0,0.899,0.152,1,16)
  m.tube(steel,0,1.247,0,0.723,0.717,1,12)
  m.shell(carbon,0,1.953,0,1.747,1.177,2.193)
  m.box(0x2f6377,0,2.194,0,1.803,0.482,2.242)
  m.shell(amber,0,2.536,0,1.987,0.208,2.383)
  m.rod(amber,-0.713*s,1.193,0,-1.991*s,4.35,0,0.219,0.71)
  m.rod(steel,0,1.972,0,-0.811*s,4.316,0,0.099)
  for(const side of sides){
    const t=side*0.381
    m.rod(amber,-0.28*s,1.943,t,-2.077*s,4.372,t,0.126)
    m.rod(amber,0.637*s,2.071,t,-1.242*s,4.37,t,0.151)
    m.rod(amber,-1.234*s,4.346,t,-2.073*s,4.346,t,0.121)
    m.rod(rubber,-1.96*s,4.385,t,-1.96*s,2.813,t,0.029)
    m.rod(steel,0.727*s,2.407,t,0.593*s,3.041,t,0.099)
  }
  m.rod(carbon,-1.955*s,4.288,-0.519,-1.955*s,4.288,0.519,0.198)
  m.box(rust,-1.966*s,2.71,0,0.314,0.395,0.789)
  m.tube(amber,-1.969*s,2.407,0,0.133,0.299)
}

function pump() {
  const m=new Shapes()
  m.tube(steel,0,0,0,0.598,1.174,1,14)
  m.tube(carbon,0,0.599,0,0.399,0.381)
  for(let j=0;j<8;j++){
    m.at(0,0,0,TAU*j/8)
    m.box(j%2?rust:amber,0,0,0.601,0.323,1.083,0.151)
    m.rod(metal,0,0.519,0.521,0,0.683,0.198,0.091,0.37)
  }
  return m
}

function collector(){
  const m=new Shapes()
  m.box(metal,0,0,0,3.553,0.149,3.13)
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
    const x=i*0.691,z=j*0.608
    m.box(navy,x,0.071,z,0.667,0.053,0.579)
    for(let k=-2;k<=2;k++)m.box(0x466b9c,x,0.102,z+k*0.113,0.661,0.023,0.031)
    m.box(0x94aacf,x+0.127,0.107,z,0.014,0.025,0.574)
  }
  m.tube(carbon,0,0,0,0.177,3.611,1,12,0,0,quarter)
  return m
}

function pylon(m,x,z,s) {
  m.at(x,0,z)
  m.tube(steel,0,1.276,0,0.276,2.849,0.376,12)
  for(const d of sides){
    m.box(carbon,0,2.643,d*0.173,2.389,0.161,0.207)
    m.rod(steel,0,1.613,d*0.147,1.022*s,2.597,d*0.147,0.058)
  }
  for(const e of [-1,0,1]){
    m.tube(carbon,0.931*e,2.988,0,0.046,0.821,1,10)
    for(let j=0;j<5;j++)m.tube(ivory,0.931*e,2.754+j*0.124,0,0.187,0.056,0.477,10)
    m.tube(amber,0.931*e,3.352,0,0.132,0.083)
  }
}

function city(m,s,rng) {
  for(let j=0;j<9;j++){
    const h=s>0?0.75+rng()*1.17:1.57+rng()*4.298,z=-17.8+4.44*j
    // Low buildings on the camera side keep both flanks readable.
    m.at(16.982*s,-0.367,z)
    m.box(navy,0,h/2,0,3.914,h,3.852)
    m.shell(steel,0,h+0.018,0,3.952,0.216,4.014)
    m.box(carbon,0,h+0.258,0,2.499,0.379,2.093)
    for(let k=-1;k<=1;k+=2)m.tube(steel,k*0.623,h+0.594,0,0.482,0.279,1,8)
    for(let k=0;k<Math.floor(h*2);k++)for(let i=-3;i<=3;i++){
      const color=rng()>0.699?(j%2?0x7cffff:0xfea4ea):0x2f4a67
      m.box(color,-1.965*s,0.249+k*0.487,i*0.49,0.05,0.27,0.331)
      m.box(color,i*0.49,0.249+k*0.487,1.932,0.349,0.27,0.043)
    }
    for(const d of sides)m.box(j%2?cyan:violet,-1.986*s,h*0.58,d*1.832,0.073,h*0.789,0.059)
  }
  for(let j=-3;j<=3;j++){
    m.at(j*4.652,0,s*13.889)
    m.shell(steel,0,0.53,0,3.652,1.031,2.75)
    m.box(carbon,0,1.08,0,3.357,0.173,2.283)
    for(let i=-1;i<=1;i+=2){
      m.tube(0x776587,i*0.849,1.141,0,0.724,0.184,1,16)
      m.tube(carbon,i*0.849,1.249,0,0.609,0.066,1,16)
      for(let f=0;f<4;f++)m.box(steel,i*0.849,1.29,0,0.153,0.068,1.058,0,f*0.785)
    }
    m.box(j%2?violet:cyan,0,0.741,-1.394*s,3.351,0.116,0.061)
  }
}

function shuttle(){
  const m=new Shapes()
  m.loft(metal,[[0,0.136,0.642],[0.21,0.475,1.188],[0.42,0.531,0.991,0,navy],
    [0.678,0.31,0.669,-0.084,navy],[0.746,0.273,0.573,-0.084,steel]],8)
  for(const s of sides){
    m.rod(steel,s*0.319,0.353,0.085,s*1.129,0.361,-0.597,0.221,0.579,5)
    m.rod(carbon,s*0.673,0.194,0.414,s*0.673,0.194,-1.016,0.159)
    m.rod(cyan,s*0.673,0.194,-1.034,s*0.673,0.194,-1.417,0.129,0.027)
    m.rod(violet,s*0.473,0.399,-0.442,s*0.827,0.963,-0.908,0.169,0.2,4)
  }
  return m
}

export function fort(scene,material,area){
  const group=new Group(),m=new Shapes(),rng=randomStream(area+41),actions=[]
  scene.add(group)
  const highlight=[amber,cyan,0xffde74,violet][area-8]
  for(const s of sides){
    for(let j=0;j<11;j++){
      const x=s*(5.174+0.541*j)
      m.at(x,0,0)
      m.shell(area===8?rust:carbon,0,0.789,0,0.557,1.517,0.899)
      m.box(steel,0,1.529,0,0.561,0.118,0.932)
      m.box(metal,0,0.789,0,0.436,1.112,0.927)
      m.box(area===11?navy:steel,0,0.813,0,0.377,0.982,0.972)
      m.box(highlight,0,1.337,0,0.439,0.062,0.994)
      m.box(highlight,0,1.588,0,0.079,0.041,0.511,0,s*0.39)
    }
    if(area===8){
      floodlight(m,s,s*9.866,0.563)
      floodlight(m,s,s*11.496,-9.26)
      const train=locomotive().mesh(group,material)
      train.rotation.y=s===1?Math.PI:0
      actions.push(time=>train.position.set(12.742*s,0,-s*((time*5.178+23+(s>0?5:0))%43-21.5)))
      m.at(s*12.742,0,0)
      m.box(carbon,0,-0.224,0,3.16,0.428,109)
      for (const n of sides){
        m.at(s*12.742+0.604*n,0,0)
        m.box(steel,0,0.036,0,0.113,0.077,109)
      }
    }
    if(area===9){
      winch(m,s*13.419,-4.233,-s)
      const wheel=pump().mesh(group,material)
      wheel.position.set(s*9.454,1.925,0)
      actions.push(time=>{wheel.rotation.y=s*time*2.4})
      for(let j=0;j<3;j++){
        m.at(s*(11.61+j*0.482),0,0)
        m.rod(j===1?amber:steel,0,0.42,-14.92,0,0.42,14.91,0.222,1,10)
        for(let k=-5;k<=5;k++)m.rod(carbon,0,0.42,k*2.5,0,0.42,k*2.5+0.196,0.26,1,10)
      }
    }
    if(area===10){
      pylon(m,s*9.696,0,s)
      const panel=collector().mesh(group,material)
      for(let j=0;j<8;j++){
        const z=j*3.782-13.251,x=12.999*s
        m.at(x,0,z)
        m.tube(steel,0,0.613,0,0.112,1.25,1,10)
        const a=j?panel.clone():panel
        if(j)group.add(a)
        a.position.set(x,1.321,z)
        actions.push(time=>{a.rotation.x=-0.356-0.192*Math.sin(time*0.291+0.273*j)})
      }
    }
    if(area===11){
      city(m,s,rng)
      const hover=shuttle().mesh(group,material)
      hover.rotation.y=s>0?Math.PI:0
      actions.push(time=>hover.position.set(13.573*s,3.029+Math.sin(time*3.7+s)*0.412,-s*((time*6.41+29+s*11)%48-24)))
      for(let j=0;j<12;j++){
        m.at(s*11.33,0,-14.691+2.682*j)
        m.box(carbon,0,0.37,0,0.309,0.782,2.625)
        m.box(j%2?cyan:violet,0,0.779,0,0.176,0.051,2.507)
      }
    }
  }
  m.mesh(group,material)
  const advance=time=>{for(const animate of actions)animate(time)}
  advance(0)
  return {group,advance}
}
