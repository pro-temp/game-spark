import * as T from 'three'
import { Model } from './mesh.js'

const steel=0x5d6360, oxide=0x6a3d31, iron=0x2d3635, concrete=0x9a9689, asphalt=0x403d39
const amber=0xe69a33, chalk=0xc9c5ac, tar=0x191c1b
const sides=[-1,1]

// One 64 m span. Everything on it, including the wrecks, shares a single draw
// call and moves together. World +s (forward) is mesh -z.
export const SPAN=64
export const fires=[[-8.72,8],[8.72,40]]

function barrier(m,i,s,mark) {
  const x=i*7.36
  m.add('box',concrete,x,.13,-s,.62,.32,3.97)
  m.add('box',concrete,x,.46,-s,.424,.406,3.96)
  m.add('box',concrete,x-i*.198,.372,-s,.099,.312,3.966,0,0,-i*.36)
  if (mark) {
    m.add('box',iron,x-i*.22,.46,-s,.046,.345,3.91)
    for (let k=-1.59;k<1.79;k+=.59) {
      m.add('box',amber,x-i*.252,.466,-s-k,.022,.372,.245,.51*i)
    }
  }
  for (const j of sides) {
    m.add('box',steel,x,.776,-s+j*1.5,.126,.38,.134)
    m.add('box',iron,x,.659,-s+j*1.5,.26,.062,.202)
    m.add('box',amber,x-i*.082,.752,-s+j*1.5,.07,.111,.097)
  }
  m.add('box',iron,x,.931,-s,.103,.116,3.996)
  m.add('box',steel,x,.995,-s,.113,.022,4)
}

function tower(m,i,anchor) {
  const x=i*10.62
  m.add('box',iron,x,3.15,-25,1.27,14.5,2.15)
  for (const k of sides) {
    m.add('box',oxide,x,3.15,-25-k*1.05,1.64,14.65,.26)
    m.add('box',steel,x-.69*i,3.15,-25-k*1.196,.072,14.71,.056)
    m.add('box',oxide,x-i*.649,3.15,-25-k*.464,.193,14.7,.136)
  }
  for(let j=0;j<5;j++) {
    const y=.77+j*2.2
    m.add('box',oxide,x,y,-25,1.57,.157,2.47)
    m.add('box',iron,x,y-.13,-25,1.49,.13,2.366)
    m.add('box',oxide,x-i*.688,y+1.127,-25,.118,.111,2.86,j%2 ? .83 : -.83)
    for(const k of sides) m.add('box',steel,x+i*k*.584,y+.212,-23.778,.132,.142,.084)
  }
  m.add('box',iron,x,-.348,-25,2.11,1.367,3.606)
  m.add('box',concrete,x,-1.84,-25,2.547,1.714,4.048)
  anchor(25)
  // Broken suspension lines. No top bar across the playfield, even on tall screens.
  const height=s=>1.32+.008*((s+39)%SPAN-32)**2
  for(let j=0;j<32;j++) {
    const a=j*2, h=height(a), rise=height(a+2)-h
    if (i===-1 && a>34 && a<46) {
      // Snapped hangers droop back toward the outside railing.
      if (a===36) {
        m.add('box',oxide,x,2.85,-a-.62,.17,.17,4.19,-1.27)
        m.add('box',iron,x,1.47,-a-1.3,.058,.058,1.38,-1.051)
      } else if(a===44) {
        m.add('box',oxide,x,1.57,-a-1.31,.153,.153,1.958,.814)
      }
      anchor(a+1)
      continue
    }
    m.add('box',oxide,x,h+rise*.5,-a-1,.179,.178,Math.hypot(2,rise)+.068,Math.atan2(rise,2))
    if (j%2===0) {
      m.add('box',iron,x,h*.5,-a,.064,h,.064)
      m.add('box',steel,x,h,-a,.26,.284,.208)
    }
    anchor(a+1)
  }
}

// Slice a car body into trapezoidal panels. Working in local coordinates makes
// it possible to lean and turn the wrecks independently before merging them.
function wreck(m,x,s,turn,paint,van=false) {
  const body=new Model()
  const panel=(color,a,b,c,d)=>{
    const v=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize().negate()
    const rgb=new T.Color(color).convertLinearToSRGB(), n=body.pos.length/3
    for (const p of [a,b,c,d]) {
      body.pos.push(p.x,p.y,p.z)
      body.nor.push(v.x,v.y,v.z)
      body.col.push(rgb.r,rgb.g,rgb.b)
    }
    body.indices.push(n,n+2,n+1,n,n+3,n+2)
  }
  const shell=(profile,paint,glass)=>{
    for (let j=1;j<profile.length;j++) {
      const [y0,z0,w0]=profile[j-1], [y1,z1,w1]=profile[j]
      const tone=glass && j===2 ? paint : (glass || paint)
      const pt=(i,w,y,z)=>new T.Vector3(i*w,y,z)
      const a=pt(-1,w0,y0,z0), b=pt(1,w0,y0,z0)
      const c=pt(1,w1,y1,z1), d=pt(-1,w1,y1,z1)
      panel(tone,a,b,c,d)
      for (const k of sides) {
        const w=glass ? .976 : 1.01, h=glass ? .988 : .297
        const roof0=pt(k,w0,y0,z0), roof1=pt(k,w1,y1,z1)
        const low0=pt(k,w,h,z0), low1=pt(k,w,h,z1)
        if (k===1) panel(glass||tone,roof0,low0,low1,roof1)
        else panel(glass||tone,roof1,low1,low0,roof0)
      }
    }
  }
  const roof=van?1.886:1.568
  const rear=van?1.89:.936
  shell([[.311,-2.46,.95],[.842,-2.394,1.01],[1.016,-.946,1.03],[1.004,1.698,1.022],[.897,2.38,.992],[.308,2.35,.965]],paint)
  shell([[.992,-.99,1.001],[roof,-.315,.866],[roof-.052,rear,.866],[.983,van?2.307:1.637,1.002]],paint,0x1b2628)
  body.add('box',tar,0,.299,0,1.884,.346,4.12)
  body.add('box',iron,0,.397,-2.432,1.986,.208,.25,0,-.046,.05)
  body.add('box',steel,0,.377,2.398,1.941,.192,.181,0,.064,-.031)
  body.add('box',tar,0,.691,-2.447,1.26,.292,.07)
  body.add('box',steel,0,.65,2.39,.532,.181,.073)
  body.add('box',paint,0,.97,-1.689,1.71,.092,1.24,-.215,.09,.144)
  body.add('box',tar,0,.873,-2.331,1.687,.053,.064,-.177,.09,.033)
  body.add('box',iron,0,.938,1.635,1.816,.063,.117)
  body.add('box',tar,0,.516,2.38,1.626,.037,.098)
  for(let j=0;j<3;j++) body.add('box',iron,0,.611+j*.068,-2.503,1.225,.034,.052,0,.01,-.084)
  // Incomplete roof rack on the abandoned vans.
  if (van) {
    for(const i of sides) {
      body.add('box',iron,i*.69,roof+.031,.744,.067,.123,1.937,.024)
      body.add('box',steel,.03,roof+.104,.744-i*.762,1.608,.063,.091,.024,i*.143,-.051)
    }
  }
  for (const k of sides) {
    for (const z of [-1.562,1.548]) {
      body.add('tube',tar,k*1,.374,z,.798,.259,.798,0,0,Math.PI/2)
      body.add('tube',steel,k*1.138,.374,z,.349,.037,.349,0,0,Math.PI/2)
    }
    body.add('box',paint,k*.905,(roof+1)*.5,.285,.13,roof-.953,.111,0,0,k*.136)
    body.add('box',paint,k*.929,(roof+1)*.5,-.643,.114,roof-.694,.105,van ? .624 : .827,0,k*.142)
    body.add('box',paint,k*.931,(roof+1)*.5,van ? 2.11 : 1.298,.138,roof-.71,.18,van ? -.417 : -.851,0,k*.14)
    body.add('box',iron,k*.933,.987,.12,.101,.078,2.27,0,0,k*.13)
    body.add('box',paint,k*1.076,1.087,-.698,.259,.158,.143,0,k*.29,0)
    body.add('box',paint,k*.799,.522,2.401,.413,.064,.074)
    body.add('box',iron,k*.628,.994,-1.554,.042,.043,1.32,-.13,-.056,0)
    body.add('box',steel,k*.868,roof-.021,(rear-.315)*.5,.088,.069,rear+.392)
    body.add('box',iron,k*1.037,.377,.04,.046,.12,2.495)
    body.add('box',iron,k*1.038,.724,.211,.036,.65,.018)
    body.add('box',steel,k*1.038,.876,.067,.052,.048,.173)
    body.add('box',0x3b1c17,k*.764,.722,2.396,.391,.228,.084)
    body.add('box',chalk,k*.814,.692,-2.413,.32,.163,.074)
  }
  const offset=m.pos.length/3
  const rot=new T.Euler(van ? -.03 : .025,turn,Math.cos(s)*.099)
  const vec=new T.Vector3()
  for(let j=0;j<body.pos.length;j+=3) {
    vec.fromArray(body.pos,j).applyEuler(rot)
    m.pos.push(vec.x+x,vec.y,-s+vec.z)
    vec.fromArray(body.nor,j).applyEuler(rot)
    m.nor.push(vec.x,vec.y,vec.z)
  }
  for (const value of body.col) m.col.push(value)
  for (const index of body.indices) m.indices.push(offset+index)
}

// The camera looks down the bridge from inside both rails. Static, axis-aligned
// end caps facing away, outer faces and undersides cannot enter that view.
function trim(m) {
  const hidden=new Uint8Array(m.pos.length/3)
  for (let i=0;i<hidden.length;i++) {
    const j=i*3
    hidden[i]=m.nor[j]*Math.sign(m.pos[j])>.99999 ||
      (m.nor[j+1]<-.99999 && m.pos[j+1]<6) || m.nor[j+2]<-.99999
  }
  const indices=m.indices
  let write=0
  for (let i=0;i<indices.length;i+=3) {
    const a=indices[i], b=indices[i+1], c=indices[i+2]
    if (hidden[a] && hidden[b] && hidden[c]) continue
    indices[write++]=a
    indices[write++]=b
    indices[write++]=c
  }
  indices.length=write
}

export function deck() {
  const m=new Model(), anchors=[]
  // Objects wrap by centre, never per vertex. Even a vehicle straddling two
  // sections travels intact and the GPU only processes a single span.
  const anchor=s=>{
    while (anchors.length<m.pos.length/3) anchors.push(s)
  }
  for (const i of sides) {
    for(let j=0;j<16;j++) {
      const s=j*4+2
      m.add('box',asphalt,i*8.58,-.279,-s,3.464,.493,4)
      m.add('box',iron,i*10.249,-.263,-s,.191,.723,4)
      m.add('box',oxide,i*10.375,.076,-s,.1,.109,4)
      barrier(m,i,s,(j+(i+1))%3===0)
      m.add('box',iron,i*10.252,.469,-s,.14,1,.176)
      if (j%6!==2) m.add('box',steel,i*10.252,.824,-s,.104,.138,4)
      const chip=.17+(j*11%7)/8
      m.add('rock',concrete,i*(6.894-chip*.382),.03,-s+chip,.42*chip,.249*chip,.34,-.24,chip*3,.4)
      m.add('rock',iron,i*(6.58+chip*.411),.013,-s-.22,.166,.11,.231,.31,1+chip*3)
      if(j%2===i*.5+.5) m.add('box',oxide,i*8.4,.081,-s,1.211,.11,.264,0,chip*2,.076)
      anchor(s)
    }
    tower(m,i,anchor)
  }
  wreck(m,-8.747,6.56,.142,0x747364)
  anchor(6.56)
  wreck(m,8.729,18.356,3.283,0x554037,true)
  anchor(18.356)
  wreck(m,-8.754,33.659,-.15,0x3c4840,true)
  anchor(33.659)
  wreck(m,8.737,38.551,-.177,0x6c4430)
  anchor(38.551)
  wreck(m,8.759,52.1,3.07,0x595d58)
  anchor(52.1)
  trim(m)
  const g=m.build()
  g.setAttribute('anchor',new T.Float32BufferAttribute(anchors,1))
  return g
}
