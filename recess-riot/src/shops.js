import { at, line, oval, path, poly, rect, text, ink, paper } from './draw.js'
import { hud } from './copy.js'
import { tyre } from './props.js'

const trim='#54444a'

function shade(c,w,base) {
  at(c,0,0,0,w/240,1)
  for(let i=0;i<8;i++) {
    const x=i*30
    const fill=i%2 ? '#ecd59d' : base
    poly(c,[x+10-i*2,-33,x+38-i*2,-33,x+30,0,x,0],fill,trim,1.2)
    at(c,x,0)
    path(c,'M0 0 L30 0 Q31 13 14 12 Q-1 13 0 0Z',fill,trim,1.25)
    c.restore()
  }
  c.restore()
}

function snackBar(c,t) {
  path(c,'M-2 0 L-4 -187 L256 -182 L251 1Z','#c3794d',trim,2)
  path(c,'M-14 -178 L-10 -195 L264 -191 L264 -174Z','#a34c39',trim,2)
  rect(c,17,-134,218,96,'#544049',trim)
  rect(c,22,-125,86,74,'#706262')
  rect(c,26,-106,85,6,'#d2956a',trim,1.1)
  for(let j=0;j<2;j++) for(let i=0;i<6;i++) {
    at(c,28+i*13,-74+j*22,(i%3-1)*.07)
    path(c,'M0 0 L0 -13 L3 -16 L3 -20 L8 -20 L8 -16 L11 -12 L10 0Z',['#8bba85','#c96749','#7aa0ae'][(i+j)%3],trim,1.15)
    rect(c,1,-10,9,6,'#e8d6ad')
    c.restore()
  }
  at(c,166,-67)
  // The clerk ducks behind the counter when the bell rings.
  const duck=Math.max(0,Math.sin(t*.03)-.72)*44
  c.translate(0,duck)
  path(c,'M-22 13 L-23 -7 L20 -7 L23 13Z','#ecd99a',trim,1.6)
  path(c,'M-21 -33 Q-4 -43 17 -35 L19 -9 Q4 1 -19 -8Z','#d99d7d',trim)
  path(c,'M-27 -35 L-17 -50 L16 -50 L18 -39 L27 -36 L28 -31 L-27 -31Z',paper,trim)
  path(c,'M-23 -39 L17 -41 L18 -36 L-24 -35Z','#a34136',null)
  line(c,[-16,-22,-8,-21,0,-24,10,-21],ink,1.2)
  for (const x of [-10,7]) oval(c,x,-21,6,4.8,'#d8e5df',trim,1.55)
  path(c,'M-16 -10 Q-11 -17 -2 -14 Q11 -18 15 -10 L3 -9 L0 -11 L-3 -9Z','#543933',null)
  c.restore()
  rect(c,4,-54,242,55,'#c37751',trim,1.25)
  rect(c,6,-57,239,10,'#dfb06c',trim,1.65)
  for(let i=0;i<7;i++) line(c,[i*34+10,-45,i*34+8,-4],'#8d533c',1.35)
  at(c,81,-28,-.04)
  rect(c,-50,-13,97,27,'#e9ca76',trim)
  text(c,hud.signs.corner,-1,1,18,'#ad4634')
  c.restore()
  at(c,150,-165,.025)
  path(c,'M-84 -22 L77 -23 L86 22 L-79 21Z','#f5d779',trim,2.5)
  text(c,hud.signs.shop,0,2,35,'#b33c36','center','#fff5b3',2)
  c.restore()
  at(c,-13,-107)
  shade(c,280,'#c1483e')
  c.restore()
}

function cart(c,t) {
  path(c,'M-72 -93 L-69 -7 M66 -93 L67 -3',null,trim,5.5)
  path(c,'M-72 -93 L-69 -7 M66 -93 L67 -3',null,'#94977c',2.2)
  for(let i=0;i<3;i++) {
    const k=(t*.38+15*i)%45
    c.globalAlpha=(1-k/45)*.56
    oval(c,-15+i*9+Math.sin(k*.2)*4,-69-k,2+k*.21,7+k*.17,paper)
  }
  c.globalAlpha=1
  rect(c,-74,-53,144,42,'#e7c878',trim,2)
  path(c,'M-83 -48 L-18 -74 L18 -73 L35 -51Z','#bd7454',trim)
  path(c,'M-83 -57 L76 -59 L78 -48 L-84 -46Z','#8b887e',trim,1.7)
  for (const x of [-59,56]) tyre(c,x,-7,.56)
  at(c,-94,-94)
  shade(c,180,'#3b8b81')
  c.restore()
  path(c,'M-28 -35 Q-6 -61 27 -35 Q32 -15 -4 -16 Q-29 -15 -28 -35Z','#f0dbac',trim,1)
  path(c,'M-9 -35 L-5 -34 M6 -35 L11 -35 M-16 -30 Q1 -13 18 -31',null,trim,2)
}

export function dispenser(c,empty) {
  path(c,'M0 -139 L80 -141 L96 -132 L94 -1 L0 2Z','#914e44',trim,2)
  rect(c,-2,-141,81,141,'#bf5341',trim,1.9)
  rect(c,5,-133,67,70,'#9dc9ba',trim,1.65)
  for (let i=0;i<4;i++) for (let j=0;j<3;j++) {
    const x=11+i*15, y=-128+j*22
    rect(c,x,y,10,16,['#d7614f','#6597ab','#d5b255'][(i+j)%3],trim,1)
    rect(c,x-2,y+15,13,3,'#e8dfb5')
  }
  rect(c,12,-27,55,18,'#423b47',trim)
  rect(c,52,-57,16,23,'#766869',trim)
  rect(c,56,-51,8,3,ink)
  line(c,[6,-102,24,-131,18,-125,11,-106],'#fcf9d682',3)
  path(c,'M12 -52 L45 -57 L43 -37 L14 -34Z','#efd58d',trim,1.2)
  path(c,'M16 -42 L27 -47 L26 -41 L37 -48',null,'#ce543b',2)
  if (empty) {
    rect(c,5,-133,67,70,'#2d2a428f')
    path(c,'M5 -96 L22 -104 L35 -100 L48 -107 L59 -103 L72 -116 M36 -100 L44 -81 L36 -68 L38 -63 M36 -100 L27 -116 L30 -132 M28 -113 L18 -111 L11 -124',null,paper,1.45)
    oval(c,59,-37,2.6,2.2,'#df503c',ink,1.1)
  }
}

function rollerDoor(c,w,color) {
  rect(c,0,-159,w,159,color,trim,1.6)
  for (let j=0;j<13;j++) {
    const top=-149+j*12
    line(c,[4,top,w-4,top+1],'#382f3e66',1.6)
    line(c,[4,top+2,w-4,top+3],'#fff6de30',1.6)
  }
  path(c,'M27 -8 L28 -19 L69 -20 L70 -9Z','#605657',trim,1.4)
}

function cables(c) {
  for (let i=0;i<=4;i++) {
    const x=i*440
    line(c,[x+15,-1,x+5,-199],'#524344',7.5)
    line(c,[x-29,-179,x+35,-181],'#524344',4)
    at(c,x+5,-180)
    path(c,'M0 0 Q219 77 441 0 M8 0 Q279 134 456 0 M-12 -10 Q126 75 419 -8',null,'#473a43',1.8)
    if (i%2===0) {
      path(c,'M172 35 Q169 26 181 26 Q179 16 186 14 Q195 13 195 21 L200 22 L195 25 Q196 37 185 39 L180 42 L179 38 L164 39Z',trim,null)
      oval(c,190,19,1.2,1.4,paper)
    }
    c.restore()
  }
}

export function shops(c,cam,t) {
  at(c,-cam,212)
  cables(c)
  for(let i=0;i<4;i++) {
    const x=i*465
    if (x>cam+730 || x<cam-501) continue
    at(c,x,0)
    rect(c,-3,-146,475,146,'#b99477',trim)
    rect(c,-3,-166,480,26,'#99604d',trim)
    for(let j=0;j<10;j++) line(c,[j*48,-164,j*48-5,-142],'#714739',1.1)
    if(i===0 || i===3) {
      at(c,10,0)
      snackBar(c,t)
      c.restore()
      at(c,301,2,0,.84)
      rollerDoor(c,177,'#748982')
      c.restore()
    } else {
      at(c,-18,0,0,1,.88)
      rollerDoor(c,282,i===1 ? '#698387' : '#996560')
      c.restore()
      at(c,329,-14,.12)
      path(c,'M-32 -30 L-32 -97 L19 -92 L30 -43 L24 -16Z','#eddaa2','#91614b',1.25)
      oval(c,-1,-62,15,15,'#d68749','#8d5b38')
      line(c,[-14,-63,-7,-57,4,-66,13,-60],'#f6de7c',2.7)
      line(c,[-14,-36,18,-32],'#9b7859',2.8)
      c.restore()
    }
    c.restore()
  }
  for(const x of [614,1008,1380]) {
    at(c,x,13)
    cart(c,t)
    c.restore()
  }
  c.restore()
  rect(c,-26,231,711,10,'#796f67',trim,1.35)
  for (let i=-1;i<12;i++) {
    const x=i*73-cam%73
    poly(c,[x,231,x+72,231,x+71,239,x-1,239],i%2?'#b7674e':'#dbcca5',trim,1.1)
  }
}
