import { at, path, line, oval, poly, rect, ink, paper } from './draw.js'
import { kid } from './kids.js'
import { quad } from './travelArt.js'

function castle(c,broken) {
  path(c,'M-57 0 Q-62 -9 -42 -15 Q-23 -31 -1 -27 Q29 -31 45 -13 Q71 -9 55 4 Q24 12 1 9 Q-29 13 -57 0Z','#c59055','#80593e',1.6)
  if (!broken) {
    path(c,'M-19 -12 L-15 -51 L-9 -50 L-7 -43 L-1 -44 L0 -51 L6 -52 L7 -45 L15 -45 L16 -51 L21 -52 L24 -7Z','#e1ab66','#815938',1.7)
    path(c,'M-5 -39 L-5 -76 L15 -69 L-5 -63Z','#d44936',ink,1.6)
    for (const d of [1,-1]) {
      at(c,26*d,0,0,d,1)
      path(c,'M-12 -8 L-9 -35 L-2 -35 L0 -29 L5 -30 L6 -36 L12 -35 L15 -6Z','#f0c578','#805832')
      path(c,'M5 -10 L6 -27 L11 -31 L14 -7Z','#c78b52',null)
      path(c,'M-4 -17 L-3 -23 L3 -24 L5 -17Z','#996137',null)
      c.restore()
    }
    path(c,'M-9 -4 L-8 -17 Q-2 -29 8 -19 L11 -5Z','#8e593a','#71482b',1.3)
    path(c,'M2 -33 L3 -40 L11 -39 L11 -33Z','#965d39',null)
  } else {
    path(c,'M-46 -7 L-27 -21 L-15 -16 L4 -24 L13 -13 L22 -17 L39 -6Z','#d9a35f','#956836',1.3)
    path(c,'M-19 -7 L28 -25 L27 -11 L15 -18Z','#be4332',ink,1.35)
  }
  for (let j=0;j<7;j++) oval(c,j*14-38,Math.sin(17*j)*4-3,2,1.65,'#a37747')
  at(c,-48,4,-.2)
  path(c,'M-9 -2 L-11 -19 L12 -18 L9 0Z','#42729d',ink,1.45)
  oval(c,0,-18,12,4,'#739ab0',ink,1.4)
  path(c,'M-9 -15 Q0 0 11 -16',null,'#d5dbd0',1.65)
  c.restore()
}

function pony(c,o) {
  oval(c,0,0,25,6,'#674655',ink,1.65)
  at(c,0,0,0,1,1+o.h/24)
  path(c,'M-14 0 C22 6 20 -8 1 -7 C-22 -6 -16 -14 0 -13 C22 -12 19 -20 1 -19 C-24 -18 -16 -26 4 -25',null,ink,4.7)
  path(c,'M-14 -1 C22 5 20 -9 1 -8 C-22 -7 -16 -15 0 -14 C22 -13 19 -21 1 -20 C-24 -19 -16 -27 4 -26',null,'#a2a4a7',1.9)
  c.restore()
  at(c,0,-21-o.h,o.spin)
  path(c,'M-22 -21 Q-40 -35 -50 -11 L-42 -15 L-46 -5 Q-33 -18 -25 -11Z','#f26639')
  path(c,'M-30 -24 L13 -25 L22 -52 L31 -60 L33 -48 Q50 -46 52 -33 L43 -22 L28 -24 L25 -2 L-27 -1Z','#f2c449',ink,2)
  path(c,'M12 -24 L7 -31 L16 -30 L12 -41 L20 -38 L16 -45 L22 -51 L29 -45 Q19 -40 19 -25Z','#d05438')
  oval(c,37,-39,5,6,paper,ink,1.2)
  oval(c,39,-38,2,2,ink)
  path(c,'M31 -31 Q39 -26 47 -33',null,ink,1.7)
  path(c,'M-17 -24 L-15 -14 L7 -13 L8 -27Z','#b65746',ink,1.65)
  line(c,[18,-29,8,-34],ink,4.8)
  line(c,[-20,-3,-24,4,-11,5],ink,3)
  c.restore()
}

function seat(c,o) {
  at(c,o.anchor,o.y)
  if (!o.rider || o.rider.local) {
    oval(c,0,1,83,8,'#3024393a')
  }
  const frame=[-75,0,-30,-145,34,-145,74,1]
  line(c,frame,ink,9)
  line(c,frame,'#cb5142',5.2)
  line(c,[-41,-145,48,-145],ink,9)
  line(c,[-41,-145,48,-145],'#edb345',5.5)
  at(c,0,-143,-o.spin)
  for (const d of [-1,1]) {
    line(c,[24*d,0,23*d,118],ink,3.75)
    for(let j=0;j<12;j++) oval(c,24*d,j*10,1.2,3.5,'#d3c4a6','#735f5b',.7)
  }
  path(c,'M-29 116 L27 114 L30 124 L-26 126Z','#448c91',ink,2.15)
  path(c,'M-24 119 L23 117',null,'#8dd9c6',1.7)
  c.restore()
  c.restore()
}

export function toy(c,o,t) {
  switch(o.type) {
    case 'seat': seat(c,o); return
    case 'pony': at(c,o.x,o.y);pony(c,o);c.restore();return
    case 'castle': at(c,o.x,o.y);castle(c,o.broken);c.restore();return
    case 'kart':
      at(c,o.x,o.y,0,o.dir,1)
      quad(c,'gold',o.spin,false,o.boost>0)
      if (!o.rider) quad(c,'gold',o.spin,true)
      c.restore()
      return
    case 'signal': {
      at(c,o.x,o.y)
      const fill=o.lit ? '#6dd8a5' : t%40<20 ? '#ffd648' : '#ee8c32'
      path(c,'M-31 2 L-28 -7 L29 -8 L33 3Z','#2a3547',ink,1.9)
      oval(c,0,-5,23,8,fill,ink,2)
      path(c,'M-20 -3 L-22 -39 L-9 -41 L-8 -4Z','#545573',ink,1.55)
      path(c,'M-25 -35 L-25 -62 L-4 -63 L-1 -34Z','#393140',ink,1.8)
      oval(c,-14,-49,7,7,fill,ink,1.3)
      if (o.lit) line(c,[-18,-48,-14,-45,-10,-52],ink,2)
      c.restore()
    }
  }
}

export function localKid(c,f,t) {
  const small=f.mode==='hide' || f.mode==='cry' || f.kind==='builder' && f.mode==='idle'
  const bob=f.mode==='cheer' ? Math.abs(Math.sin(t*.16))*12 : 0
  at(c,f.x,f.y-f.h-bob,f.seat ? f.seat.spin*.44 : 0,f.dir*.93,small ? .72 : .93)
  kid(c,f,t)
  if (f.mode==='cry') {
    for (const i of [-1,1]) {
      for(let j=0;j<3;j++) {
        const n=(j*6+t)%19
        oval(c,10+i*(8+n*.6),-52+n*2,2.05,3.9,'#73c5f5','#376799',.8)
      }
    }
  }
  if (f.kind==='builder' && !f.walk && !f.seat) {
    path(c,'M22 -27 L38 -7 L42 -2 L46 -11 L39 -15Z','#cd6140',ink,1.4)
    line(c,[20,-28,26,-23],ink,3.5)
  }
  c.restore()
}

export function mower(c) {
  path(c,'M-27 -17 L-46 -56 L-59 -57',null,ink,4.6)
  line(c,[-27,-18,-45,-55,-56,-56],'#b5a68a',2)
  path(c,'M-19 -13 L-20 -29 L-11 -39 L16 -39 L22 -14Z','#4c5352',ink,1.85)
  rect(c,-14,-42,15,5,'#b95138',ink,1.2)
  for(let i=0;i<3;i++) line(c,[-12,-32+i*5,10,-32+i*5],'#b6b09c',1.65)
  path(c,'M-35 -15 L-32 -24 L24 -23 L37 -16 L37 -7 L-38 -7Z','#bc4c38',ink,1.65)
  path(c,'M18 -21 L25 -10 L11 -10Z','#ead343',ink,1.16)
  for(const x of [-23,24]) {
    oval(c,x,-8,9,9,'#473e45',ink)
    oval(c,x,-8,4.5,4.5,'#aaa598',ink,1)
  }
}

export function bench(c) {
  for(const x of [-34,30]) {
    line(c,[x,-41,x+1,0,x+11,-1],ink,7)
    line(c,[x,-42,x+1,-2,x+9,-2],'#677d7b',3.6)
  }
  path(c,'M-49 -48 L44 -49 L46 -32 L-47 -31Z M-53 -22 L45 -25 L54 -16 L-48 -14Z','#c98947',ink,1.65)
  path(c,'M-42 -39 L6 -41 M14 -35 L39 -36 M-49 -18 L47 -21',null,'#8a502a',1.5)
  oval(c,-34,-39,2.1,2.1,'#878886',ink,1)
  oval(c,31,-41,2.1,2.1,'#878886',ink,1)
}
