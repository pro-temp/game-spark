import { at, line, oval, path, poly, rect, ink, paper, text, random } from './draw.js'
import { hud } from './copy.js'
import { basketX, rimHeight, threeLine } from './basketball.js'
import { midfield } from './levels.js'

export function basketball(c,spin) {
  at(c,0,0,spin)
  oval(c,0,0,16,16,'#ef8128',ink,1.9)
  path(c,'M-14 4 Q-2 18 14 3 Q8 17 -2 15 Q-11 14 -14 4Z','#b44928',null)
  path(c,'M-15 -1 Q-3 2 15 -2 M-1 -15 Q2 0 1 15 M-11 -11 Q-3 1 -10 12 M11 -11 Q3 -1 11 11',null,'#452a30',1.55)
  path(c,'M-8 -7 L-5 -10 L-4 -8 L-8 -6Z','#ffca7d',null)
  c.restore()
}

function wallArt(c,x,y,dir) {
  at(c,x,y,0,dir,1)
  path(c,'M-86 11 L-88 -49 Q-65 -44 -58 -50 Q-46 -74 -30 -58 L5 -80 L11 -56 L61 -67 L46 -41 L71 -19 L39 -16 L42 4Z','#63777c',null)
  path(c,'M-80 -14 L-71 -43 L-62 -29 L-49 -47 L-46 -23 L-35 -38 L-15 -10 L-48 -7Z','#e5bf59','#7e5038',2)
  path(c,'M-29 -38 L-16 -53 L-11 -40 M-2 -63 L8 -53 L9 -42 M21 -34 L36 -50 L47 -43 L38 -21',null,'#f7c270',3.9)
  for(let j=0;j<4;j++) line(c,[-51+17*j,-11,-52+17*j,2+6*(j%2)],'#875c49',1.65)
  at(c,-1,-24,.3,1.45)
  basketball(c,.4)
  c.restore()
  c.restore()
}

export function gym(c,t) {
  const rng=random(303)
  rect(c,-32,-25,710,257,'#789199')
  for (let i=0;i<8;i++) {
    const x=i*93-15
    rect(c,x,-1,78,88,'#b0d9d8','#54616a',4)
    for (let k=1;k<=2;k++) line(c,[x+k*26,0,x+k*26-2,87],'#758392',2)
    line(c,[x,42,x+78,45],'#626f7a',3)
    poly(c,[x+3,5,x+15,5,x-3,36,x-3,23],'#e6ebe192',null)
    rect(c,x-7,89,92,5,'#667279','#50535d')
  }
  rect(c,-20,178,715,41,'#387980','#4a555f',2)
  for (const x of [25,196,436,613]) {
    at(c,x,0)
    path(c,'M-11 -15 L14 -15 L11 206 L-8 205Z','#8e7271','#5a4951',2)
    path(c,'M-7 92 L181 86 L187 95 L-4 101Z','#b68872','#705653')
    c.restore()
  }
  for (let i=0;i<16;i++) {
    const x=i*45-20
    const y=82+Math.sin(i/15*Math.PI)*25
    line(c,[x,y,x+46,82+Math.sin((i+1)/15*Math.PI)*25],'#3a3e47',1.5)
    poly(c,[x+4,y,x+35,y+2,x+23,y+25+Math.sin(t*.05+i)*2],['#d85649','#eee0a4','#3397a0'][i%3],'#503b45',1.45)
  }
  for (const x of [136,494]) {
    wallArt(c,x,198,x===136 ? 1 : -1)
    for(let j=0;j<8;j++) {
      const px=x+j*19-66
      const cheering=Math.sin(j*.89+t*.07)
      const py=178+cheering*3
      if (cheering<-.4) line(c,[px-10,py-5,px-7,py+10,px+7,py+10,px+10,py-5],'#423741',2)
      oval(c,px,py,7,9,rng()>.5 ? '#c99873' : '#f4c6a2','#4b4648',1)
      at(c,px,py,0,j%2 ? 1 : -1,1)
      if (j%3===0) path(c,'M-7 -2 Q-5 -16 6 -6 L11 -3 L10 -1Z','#cf5748',ink,1.1)
      else path(c,'M-7 1 L-9 -9 L-4 -8 L-3 -13 L3 -8 L9 -8 L6 -4 L3 -5 L-5 -2Z',j%2 ? '#785148' : '#38313b',ink,1)
      if (cheering<-.4) oval(c,0,4,1.6,2,ink)
      else line(c,[-2,4,1,5,3,4],ink,1)
      c.restore()
      oval(c,px-2,py,1,1,ink)
      oval(c,px+2,py,1,1,ink)
      rect(c,px-7,py+7,15,12,j%2 ? '#3f659a' : '#ca554b','#3c3840',1)
    }
    rect(c,x-77,196,157,10,'#8f6054','#624d4c',1.35)
    rect(c,x-82,205,166,12,'#be7959','#624d4c',1.5)
  }
  rect(c,-20,217,692,308,'#d7a769','#765044')
  for(let j=0;j<13;j++) {
    const y=217+j*22
    for(let i=-1;i<7;i++) {
      const x=i*112+(j%3)*42
      if (rng()>.55) rect(c,x,y,112,21,'#ad6a452b')
      line(c,[x,y,x-1,y+22],'#b98054',1.1)
      const a=x+12+rng()*48
      line(c,[a,y+6,a+11,y+5,a+28,y+6],'#a6724d57',.88)
    }
    line(c,[-20,y,675,y+1],'#ae784e',1.1)
    line(c,[0,y+1,653,y+2],'#e6bc7e',1.4)
  }
  path(c,'M24 237 L614 236 L636 450 L7 452Z M320 237 L319 450',null,'#fff0bd',3)
  oval(c,320,338,61,37,'#62908b','#fbedbf',3)
  oval(c,320,338,9,5,'#fbedbf')
  for (const d of [1,-1]) {
    at(c,d===1 ? 0 : 640,0,0,d,1)
    path(c,'M23 287 L170 287 L167 392 L13 392Z','#b65d47','#ffebbf',2.8)
    oval(c,168,340,42,52,null,'#fceaaf',2.4)
    path(c,'M58 237 C310 242 293 442 61 450',null,'#ffefbd',2.5)
    c.restore()
  }
  text(c,hud.signs.wall,640-basketX-threeLine,427,14,'#8f5d43')
}

export function hoops(c,front,g) {
  for (const d of [1,-1]) {
    at(c,d===1 ? basketX : 640-basketX,midfield-rimHeight,0,d,1)
    if (!front) {
      oval(c,-40,132,35,9,'#4c27213c')
      path(c,'M-66 130 L-57 107 L-22 112 L-19 127Z','#53637b','#3e4654',2)
      path(c,'M-53 118 L-52 -26 L-26 -30 L-26 -19 L-39 -14 L-46 119Z','#838891','#474553',2)
      path(c,'M-58 -72 L-1 -54 L-2 12 L-59 -2Z','#e9eddf','#413b43',2)
      path(c,'M-42 -37 L-10 -28 L-10 -4 L-43 -11Z',null,'#da5548',3)
      line(c,[-34,-6,-22,-2],'#973827',6)
      oval(c,0,0,24,8,null,'#793231',4)
      for (let i=-2;i<=2;i++) {
        const dx=9*i
        line(c,[dx,-4,dx*.61,24],'#faedcc',1.65)
      }
    } else {
      const bounce=g.state==='goal' && (d===-1)===g.scored ? Math.max(0,g.delay-50)*.26 : 0
      for (let i=-2;i<=2;i++) {
        const dx=10*i
        const end=dx*.62
        line(c,[dx,5,end+5,17+bounce,end,25+bounce],'#fffce9',1.8)
        line(c,[dx,5,end-4,16+bounce,end,25+bounce],'#fffce9',1.45)
      }
      path(c,'M-24 0 Q-4 17 24 0',null,'#773932',5)
      path(c,'M-24 -1 Q-4 15 24 -1',null,'#ed5f35',2.8)
    }
    c.restore()
  }
}
