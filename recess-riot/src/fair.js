import { at, line, oval, path, poly, rect, text, random, burst, ink, paper } from './draw.js'
import { hud } from './copy.js'
import { tyre } from './props.js'

const outline='#483844'
const wood='#9a6847'
function sign(c,x,y,w,name,color) {
  at(c,x,y,-.055)
  poly(c,[-w*.51,-21,w*.48,-17,w*.53,21,-w*.49,19],color,outline,2.5)
  line(c,[-w*.44,-15,w*.41,-11],'#fff8bf62',2.3)
  for (const p of [-.435,.44]) oval(c,p*w,1,2.6,2.6,'#afa88b',outline,1)
  text(c,name,0,1,21,paper,'center','#49333c',3.3)
  c.restore()
}

function streamers(c,cam,t,top) {
  const colors=['#e16248','#f1c74e','#4c9a93','#cb6c8b']
  for(let j=-1;j<=3;j++) {
    const x=j*267-cam%267
    const y=top+(j%2)*5
    at(c,x,y)
    path(c,'M0 0 Q131 74 267 0',null,outline,2)
    for(let i=0;i<8;i++) {
      const u=(i+.5)/8
      const px=267*u, py=148*u*(1-u)
      at(c,px,py,Math.atan((1-2*u)*.55))
      poly(c,[-11,0,12,0,4+Math.sin(t*.045+i)*6,23],colors[(i+4+j)%4],outline,1.1)
      c.restore()
    }
    c.restore()
  }
}

function rocketSlide(c,x) {
  at(c,x,221)
  path(c,'M-90 6 L-86 -92 L-62 -91 L-66 2 M-16 5 L-14 -107 L31 -112 L34 8',null,outline,6)
  for (let j=0;j<6;j++) line(c,[-85,-11-j*14,-65,-10-j*14],'#d87141',5)
  path(c,'M-44 -37 Q-63 -119 -8 -186 Q56 -137 33 -39Z','#e9ead5',outline,2.5)
  path(c,'M-39 -126 Q-34 -162 -8 -187 Q20 -163 31 -125Z','#db5d42',outline,2.4)
  oval(c,-8,-99,19,19,'#5393a5',outline,3.4)
  path(c,'M-19 -95 Q-20 -109 -7 -109 L-13 -100Z','#c0e9e4',null)
  path(c,'M-49 -66 L-69 -40 L-77 -2 L-43 -39 L-39 -63 M33 -73 L60 -56 L56 -25 L28 -48Z','#e76641',outline,2)
  path(c,'M-51 -49 L38 -53 L41 -37 L-48 -34Z','#e8ac4c',outline,2)
  path(c,'M15 -78 Q50 -81 77 -31 Q89 -6 146 -13 L141 1 Q90 14 64 -17 Q33 -53 15 -54Z','#df6841',outline,2)
  path(c,'M17 -70 Q49 -68 70 -26 Q92 4 140 -7',null,'#f8b950',5)
  path(c,'M-35 -36 L-19 -2 L-12 -17 L1 -5 L15 -39Z','#ebaa38',outline,1.65)
  c.restore()
}

export function park(c,cam,t) {
  for(let i=-1;i<35;i++) {
    const x=i*29-cam*.76%29
    const tip=136+(i*19%5)
    poly(c,[x-1,218,x,tip+8,x+13,tip,x+27,tip+8,x+28,218],i%2 ? '#a97754':'#ae825d','#694e44',1.2)
    line(c,[x+5,tip+16,x+1,tip+50],'#c29769',1.45)
    oval(c,x+11,tip+27,2.5,2,'#674638')
  }
  line(c,[-10,193,656,191],outline,12)
  line(c,[-10,193,656,191],'#c9905c',9)
  for (const x of [76,555,1140,1594]) {
    at(c,x-cam,215)
    for (let k=-1;k<=1;k++) {
      const side=k*19+Math.sin(t*.045+k+x)*7
      const y=-123+Math.abs(k)*19
      line(c,[0,0,side,y],'#62505a',1.4)
      oval(c,side,y,16,21,['#de564e','#f2ce57','#55aeb2'][k+1],outline,1.65)
      oval(c,side-6,y-7,3,5,'#fff9dd',null,0,.6)
      poly(c,[side-2,y+20,side-6,y+25,side+4,y+24],outline,null)
    }
    c.restore()
  }
  for(const x of [454,1436]) rocketSlide(c,x-cam)
  at(c,0-cam,0)
  path(c,'M64 199 L64 106 M249 199 L249 106',null,outline,8)
  sign(c,155,113,194,hud.signs.rocket,'#3e9a9b')
  at(c,283,349,-.035)
  path(c,'M-108 -49 L86 -52 L115 36 L-129 47Z','#c89658','#614b3e',4)
  path(c,'M-105 -46 L80 -48 L106 31 L-123 39Z','#e9c584','#936541',2)
  const r=random(13)
  for(let i=0;i<87;i++) {
    const x=r()*174-93, y=r()*69-38
    line(c,[x,y,x+3,y-1],'#b58a55',1.5)
  }
  c.restore()
  at(c,852,211)
  path(c,'M-151 0 L-147 -89 L136 -96 L146 -1Z','#bac89f',outline,2)
  path(c,'M-182 -75 L-140 -118 L-86 -147 L-45 -120 L3 -157 L63 -120 L104 -150 L163 -98 L176 -81Z','#bd5350',outline,2)
  for(let i=-1;i<=1;i++) {
    oval(c,i*99,-49,33,30,'#583e5a',outline,2)
    oval(c,i*99,-41,23,16,'#865f68',null)
  }
  sign(c,0,-111,152,hud.signs.fair,'#ce8746')
  c.restore()
  c.restore()
  streamers(c,cam,t,13)
}

function lantern(c,x,y,t) {
  at(c,x,y,Math.cos(t*.046+x)*.084)
  line(c,[0,-33,0,-9],ink,2.3)
  oval(c,0,3,17,22,'#d75337',outline,2)
  oval(c,0,3,11,21,'#ef8053','#ad382a',1.4)
  rect(c,-9,-21,18,6,'#eeae43',ink,1.3)
  rect(c,-8,22,16,6,'#e8a63a',ink,1.1)
  path(c,'M0 28 L-4 43 L4 43Z','#e64e31',outline,1)
  text(c,hud.signs.lantern,0,4,15,'#fff2ab')
  c.restore()
}

export function theatre(c,cam,t) {
  rect(c,-32,-20,712,536,'#543958')
  for(let i=-1;i<=3;i++) {
    const x=i*270-cam%270
    at(c,x,0)
    path(c,'M-1 0 L271 0 L269 209 L0 215Z','#803747',null)
    for(let j=0;j<7;j++) {
      at(c,j*42,0)
      path(c,'M1 0 Q8 107 -3 214 L18 212 Q33 135 19 0Z','#a74748',null)
      path(c,'M0 42 L-5 211 L0 212Z','#572536',null)
      c.restore()
    }
    c.restore()
  }
  for(const x of [324,850]) {
    at(c,x-cam,131)
    oval(c,0,20,99,97,'#de9e4f',outline,4)
    oval(c,0,20,84,83,'#563754',outline,3)
    oval(c,-24,10,43,43,'#f7d897')
    oval(c,-9,-4,39,39,'#563754')
    for(let i=0;i<5;i++) burst(c,27+37*Math.sin(i*7),15+44*Math.cos(i*7),9,9,5,'#f1a04e',null,0,t*.008)
    c.restore()
  }
  for (let j=0;j<2;j++) {
    at(c,131+j*546-cam,141)
    path(c,'M-61 65 L-59 -50 L61 -49 L63 64 M-72 -51 L71 -51',null,'#3c293c',7)
    oval(c,0,3,44,44,'#bd7946',ink,2.4)
    oval(c,0,3,32,32,'#e3b959','#86513b',2.3)
    oval(c,0,3,14,14,'#b67545',outline)
    line(c,[-35,-22,-37,-49],'#edba66',2.3)
    line(c,[35,-23,35,-49],'#edba66',2.3)
    c.restore()
  }
  line(c,[-40,32,700,32],outline,7)
  for(let i=-1;i<9;i++) lantern(c,i*102+50-cam%102,59,t)
  for (let j=0;j<2;j++) sign(c,327+j*520-cam,95,165,hud.signs.stage,'#a13639')
  rect(c,-25,203,712,288,'#a36957')
  for(let i=0;i<14;i++) {
    const y=205+i*23
    line(c,[-22,y,692,y-2],'#674343',1.55)
    line(c,[-20,y+2,680,y],'#be8666',1.15)
    for(let j=-1;j<5;j++) {
      const x=j*178+i%3*60-cam%178
      line(c,[x,y,x+1,y+22],'#724741',1.5)
      oval(c,x+5,y+8,1.8,1.6,'#64403c')
    }
  }
  for(const x of [320,840]) {
    at(c,x-cam,344,0,1,.57)
    oval(c,0,0,183,164,'#964748','#de9e5a',5)
    oval(c,0,0,165,149,null,'#c17e51',2)
    burst(c,0,0,127,129,11,'#a85a4a',null)
    c.restore()
  }
}

export function raceway(c,cam,t) {
  const r=random(24)
  rect(c,-30,89,720,126,'#6f6574',outline,2)
  for(let j=0;j<3;j++) {
    for (let k=0;k<67;k++) {
      const x=k*20-cam*.55+(j%2)*9-16
      const color=['#dda974','#c48564','#875c50','#f0bd8b','#d79680'][Math.floor(r()*5)]
      const shirt=['#518a8f','#ca654a','#b09242','#74688a','#4873a6'][Math.floor(r()*5)]
      const jump=Math.max(0,Math.sin(t*.087-k*.56+j*2))
      const y=105+j*28-jump*4-r()*3
      if (x<-16 || x>656) continue
      if (jump>.72) line(c,[x-11,y-5,x-6,y+9,x+6,y+9,x+12,y-4],outline,2.7)
      rect(c,x-8,y+5,16,13,shirt,outline,1.2)
      oval(c,x,y,7.7,8,color,outline,1.1)
      at(c,x,y,0,k%3===0?-1:1,1)
      if (k%4===j) path(c,'M-8 -2 Q-7 -13 4 -8 L7 -5 L12 -4 L12 -2Z',shirt,outline,1.1)
      else path(c,'M-8 1 Q-9 -11 2 -9 L8 -4 L2 -5 L-3 -2 L-5 -5Z',k%5===0?'#96573c':outline,outline,.9)
      oval(c,-2,0,1,1.5,outline)
      oval(c,4,0,1,1.5,outline)
      if (jump>.72) oval(c,1,4,1.8,1.7,outline)
      else line(c,[-1,4,3,4],outline,1)
      c.restore()
    }
    rect(c,-12,118+j*28,702,6,'#96867d','#433b4e',1.55)
  }
  path(c,'M-13 83 L673 83 L669 94 L-13 97Z','#b5493b',outline,2)
  for(const x of [211,706,1122]) {
    at(c,x-cam,214)
    path(c,'M-67 -8 L-67 -153 M66 -8 L67 -151',null,outline,6)
    for(let j=0;j<12;j++) {
      rect(c,-66+j*11,-137,11,12,j%2 ? '#fff5d7' : '#2a2534')
      rect(c,-66+j*11,-149,11,12,j%2 ? '#2a2534' : '#fff5d7')
    }
    sign(c,0,-112,137,hud.signs.skate,'#b5403c')
    c.restore()
  }
  for(let k=-1;k<28;k++) tyre(c,29*k-cam%29,204,.83)
  rect(c,-21,215,711,277,'#74727c')
  for(let j=0;j<2;j++) {
    const y=215+j*235
    for(let i=-1;i<22;i++) rect(c,i*38-cam%76,y,39,17,i%2 ? '#e1d3b5' : '#bd574b',outline,1.2)
    line(c,[-33,y+19,702,y+19],'#fff1ba',2)
  }
  for(let i=-1;i<10;i++) line(c,[i*83-cam%83,337,i*83+48-cam%83,337], '#d5c79c',4)
  for(let k=0;k<16;k++) {
    const x=414-cam+520*k
    if (x<-50 || x>640) continue
    for(let j=0;j<13;j++) for(let i=0;i<2;i++) rect(c,x+i*17,233+j*16.6,18,17,(i+j)%2 ? '#484653' : '#cfc7b5')
  }
  at(c,-cam%756,0)
  path(c,'M-5 288 Q185 496 548 371 M-10 301 Q181 517 570 380 M359 267 Q589 242 739 345 M366 276 Q595 252 739 354',null,'#544f5666',5)
  c.restore()
}
