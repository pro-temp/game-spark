import { at, rect, line, path, poly, oval, text, ink, paper } from './draw.js'
import { hud } from './copy.js'
import { tyre } from './props.js'
import { fence } from './field.js'

const edge='#533e48'
function bike(c, color) {
  for(let i=-1;i<=1;i+=2) {
    const x=i*45
    oval(c,x,0,28,28,null,edge,5.3)
    oval(c,x,0,25,25,null,'#b39276',1.15)
    for(let k=0;k<8;k++) line(c,[x,0,x+25*Math.sin(.785*k),25*Math.cos(.785*k)],'#574950',.85)
  }
  const frame=[-45,1,-18,-40,33,-44,0,1,-45,1,-18,-40,0,1]
  line(c,frame,edge,6)
  line(c,frame,color,3.5)
  line(c,[45,0,26,-58,16,-57,32,-63,36,-59],edge,4)
  line(c,[-20,-44,-9,-45,-31,-47],edge,5)
  oval(c,0,1,7,7,'#827677',edge)
  line(c,[3,-1,-7,11,-13,11],edge,2.75)
}

function rack(c,i) {
  rect(c,-6,-150,366,155,'#835b58',edge,1.6)
  for(let j=0;j<21;j++) {
    const x=j*17
    line(c,[x,-148,x+4,0],'#634951',2)
    line(c,[x+2,-148,x+6,0],'#c78e6c',2.5)
  }
  path(c,'M-20 -151 L346 -168 L370 -135 L-23 -122Z','#996753',edge,2)
  path(c,'M-23 -121 L369 -136 L366 -120 L-23 -111Z','#c5845d',edge,1.7)
  rect(c,27,-108,269,109,'#433a45',edge)
  for (let j=0;j<5;j++) {
    const x=41+j*52
    line(c,[x,-107,x-7,-25],'#634b4e',5)
    oval(c,x,-51,19,20,null,'#70565a',7)
    line(c,[x-19,-49,x,-79,x+12,-51,x-17,-50],'#81615c',3)
  }
  if (i%2===0) {
    at(c,148,-19,0,.92)
    bike(c,'#d59644')
    c.restore()
    at(c,282,-16,-.02,-.72,.72)
    bike(c,'#80aca2')
    c.restore()
    for (let j=0;j<3;j++) tyre(c,25+j*15,-18-j*17,1.02)
  } else {
    path(c,'M42 -5 L46 -50 Q49 -79 101 -81 L182 -83 L215 -53 Q273 -52 276 -24 L276 -9Z','#c96948',edge,2)
    path(c,'M71 -48 L85 -74 L127 -77 L127 -51Z M137 -76 L178 -75 L201 -50 L136 -50Z','#899092',edge,2)
    line(c,[57,-37,242,-39],'#f4bf7a',3)
    tyre(c,87,-16,1)
    tyre(c,221,-16,1)
    rect(c,12,-48,35,49,'#bb4235',edge,1.7)
    rect(c,9,-41,42,8,'#ad413c',edge)
    rect(c,10,-15,39,8,'#ad413c',edge)
  }
  at(c,225,-132,-.061)
  path(c,'M-53 -26 L49 -34 L54 16 L-48 22Z','#f6cf78',edge,2.1)
  text(c,i%2===0 ? hud.signs.repair : hud.signs.wash,1,-3,31,'#a03633')
  c.restore()
  path(c,'M304 -91 L340 -87 L334 -36 L302 -40Z','#ad937b',edge,1.3)
  path(c,'M311 -81 L329 -80 M309 -75 L322 -73 M309 -64 L329 -62 M317 -57 L329 -56',null,'#7b6658',2)
}

export function garage(c,cam) {
  fence(c,cam*.82,128,211)
  at(c,-cam,222)
  for(let i=0;i<4;i++) {
    const x=479*i-28
    if (x>cam+670 || x<cam-436) continue
    at(c,x,0)
    rack(c,i)
    c.restore()
  }
  path(c,'M0 147 L1700 149 M0 153 L1700 155',null,'#efd383',2.5)
  for(let i=0;i<23;i++) {
    const x=i*78
    line(c,[x,51,x+42,51],'#ead5ac',4)
    line(c,[x-4,205,x+49,205],'#e7be7c',4)
    if (i%5===0) {
      rect(c,x+17,12,45,12,'#725951',edge,1.25)
      for (let j=0;j<6;j++) line(c,[x+22+j*7,14,x+20+j*7,21],edge,2)
    }
  }
  c.restore()
}

function dish(c,t) {
  path(c,'M-36 -1 L-29 -18 L-15 -21 L-7 -51 L5 -51 L13 -21 L25 -17 L32 0Z','#786675',edge,2)
  at(c,0,-56,-.63+.13*Math.cos(t*.02))
  path(c,'M-57 -19 Q-11 58 56 -21Z','#ac9296',edge,2)
  oval(c,0,-20,56,16,'#dcc2aa',edge,1.7)
  line(c,[-40,-18,6,-64,42,-18],edge,2)
  line(c,[6,-63,-2,-15],edge,3.5)
  oval(c,5,-62,8,6,'#746271',edge,1.65)
  c.restore()
}

function tower(c,t) {
  path(c,'M-35 0 L-4 -164 L7 -162 L34 0Z M-25 -45 L21 -65 L-17 -99 L10 -119 M29 -28 L-17 -65 L19 -93 M1 -203 L2 -147',null,edge,3.7)
  for(let i=0;i<3;i++) {
    const y=-139+i*47
    rect(c,-36-i*9,y,72+i*18,5,'#b97565',edge,1.3)
  }
  oval(c,1,-177,6,7,Math.floor(t/23)%2 ? '#ffe679' : '#e4413c',edge,1.4)
}

function tank(c) {
  path(c,'M-53 5 L-50 -72 L41 -72 L47 6 M-47 -11 L43 -51 M-47 -53 L42 -7',null,edge,5)
  path(c,'M-62 -63 L-65 -156 L-1 -187 L63 -159 L60 -67 Q-4 -50 -62 -63Z','#84555a',edge,2)
  for (let j=-4;j<=4;j++) {
    line(c,[j*14,-149,j*14+1,-65+5*Math.cos(j*.5)],'#623e4b',1.15)
    line(c,[j*14-2,-149,j*14-1,-69],'#b87361',2)
  }
  path(c,'M-71 -150 L-69 -162 L0 -192 L70 -163 L70 -151Z','#736076',edge,2.2)
  path(c,'M-65 -131 Q0 -124 64 -132 M-62 -83 Q-12 -74 62 -85',null,edge,4.5)
  path(c,'M-48 -110 L46 -116 L49 -89 L-50 -86Z','#e3c886',edge,1.5)
  text(c,hud.signs.lab,0,-100,20,edge)
}

function rocket(c,t) {
  path(c,'M-35 7 L-25 -40 L18 -42 L44 6 L22 1 L-5 -11Z','#bb544c',edge,2)
  path(c,'M-26 -15 Q-30 -119 0 -151 Q33 -122 24 -14Z','#d5c7ac',edge,2.3)
  path(c,'M-21 -103 Q-17 -134 0 -153 Q18 -135 21 -102Z','#ba4f4e',edge,1.7)
  path(c,'M-24 -48 L25 -50 L25 -32 L-24 -32Z','#c96947',null)
  oval(c,0,-78,16,16,'#8aa9ac',edge,3.3)
  at(c,2,-78,.022)
  oval(c,0,0,10,7,'#d0e6cd',edge,1.2)
  oval(c,Math.cos(t*.043)*4,0,2,3,ink)
  c.restore()
}

export function roof(c,cam,t) {
  at(c,-cam,205)
  for(const x of [100,876,1432]) {
    at(c,x,0)
    if (x===876) tank(c)
    else tower(c,t)
    c.restore()
  }
  for(const x of [319,658,1292,1592]) {
    at(c,x,0,0,x===658 ? -1 : 1,1)
    dish(c,t+x)
    c.restore()
  }
  for(const x of [498,1105]) {
    at(c,x,0,.09)
    rocket(c,t)
    c.restore()
  }
  rect(c,-32,-5,1740,29,'#846877',edge,1.6)
  for(let j=0;j<17;j++) {
    const x=j*105
    poly(c,[x-3,-17,x+102,-16,x+104,-4,x-2,-3],'#ba8c89',edge,1.45)
    line(c,[x,0,x+1,22],'#685366',1)
    if (j%3!==2) {
      rect(c,x+24,8,56,7,'#5e4e5f')
      for(let i=0;i<7;i++) rect(c,x+24+i*8,7,2,10,'#90798a')
    }
  }
  path(c,'M0 39 L1666 36 M0 245 L1666 247',null,'#bf9988',3)
  for (let i=0;i<3;i++) {
    at(c,310+i*520,142,0,1,.61)
    oval(c,0,0,135,135,null,'#b5a698',6)
    path(c,'M-61 68 L0 -76 L58 68 M-36 11 L34 12',null,'#aa988f',20)
    c.restore()
  }
  c.restore()
}
