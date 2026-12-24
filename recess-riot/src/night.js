import { at, line, oval, path, poly, rect, text, ink, paper, random } from './draw.js'
import { hud } from './copy.js'

const dark='#302d43'
const wood='#7b4c45'

function night(c,cam,t) {
  rect(c,-20,-30,693,320,'#48517d')
  const r=random(314)
  for (let i=0;i<71;i++) {
    const x=r()*720-20, y=r()*132
    const a=Math.sin(t*.07+i*.4)*.7+1
    oval(c,x,y,a,a,'#eddbb4')
  }
  oval(c,498-cam*.13,93,46,46,'#f9d191')
  oval(c,482-cam*.13,86,5,8,'#eac184')
  oval(c,509-cam*.13,107,9,9,'#eac184')
  for(let i=0;i<22;i++) {
    const x=i*52-cam*.32-9,y=102+r()*86
    rect(c,x,y,53,215-y,'#353652')
    for(let j=0;j<3;j++) for(let k=0;k<4;k++) {
      if (r()>.49) rect(c,x+5+16*j,y+9+16*k,9,9,'#917675')
    }
  }
}

function pine(c,x,y,size) {
  at(c,x,y,0,size)
  rect(c,-7,-80,15,92,wood,dark)
  path(c,'M-39 -16 L-20 -54 L-35 -51 L-11 -93 L-22 -87 L1 -143 L25 -88 L14 -92 L37 -45 L23 -53 L45 -11 L6 -19 L-4 -11Z','#315650',dark,2)
  path(c,'M-30 -24 L-8 -61 L-12 -60 L4 -86 L3 -25 L-12 -14 L-7 -22Z','#507654',null)
  path(c,'M4 -123 L18 -92 L7 -101 L15 -76 L-7 -94 L-17 -92Z','#67845a',null)
  c.restore()
}

function tent(c,x,y,k) {
  at(c,x,y)
  line(c,[-102,2,-62,-48,9,-90,99,0],dark,2)
  path(c,'M-85 -3 L-40 -91 L13 -108 L81 -4 L18 1Z',k ? '#bc784a' : '#9a9c55',dark,2.1)
  path(c,'M-40 -90 L15 -108 L83 -3 L45 -3Z',k ? '#9b5342' : '#6b764e',dark,1.5)
  path(c,'M-61 -4 L-36 -68 L12 -2Z','#4d3e45',dark,2.1)
  path(c,'M-61 -3 L-36 -68 L-46 -22 L-31 -3Z','#e5bf76',wood,1)
  path(c,'M-82 -2 L-92 2 M74 -3 L97 2 M-38 -81 L-32 -106',null,dark,3)
  oval(c,32,-29,8,9,'#f1c559',dark,1.8)
  c.restore()
}

export function camp(c,cam,t) {
  night(c,cam,t)
  const r=random(33)
  for(let i=0;i<22;i++) {
    const x=i*79-17-cam*.78
    if (x>-105 && x<744) pine(c,x,198,.72+r()*.7)
  }
  rect(c,-34,194,710,326,'#667859')
  rect(c,-34,194,710,46,'#506552')
  for(const x of [69,443,770,1129]) tent(c,x-cam,223,x%2)
  at(c,249-cam,212)
  line(c,[-69,3,-68,-131,64,-132,71,1],dark,9)
  path(c,'M-89 -137 L93 -146 L89 -94 L-90 -92Z','#b17d4b',dark,2.5)
  text(c,hud.signs.camp,1,-114,25,'#ffecaf','center','#6b392c',2.5)
  path(c,'M-10 -146 Q-22 -157 1 -174 Q26 -166 10 -146Z','#bf8b4a',dark,1.8)
  oval(c,0,-165,16,7,'#715142',dark,1.6)
  c.restore()
  for (const x of [575,895,992]) {
    at(c,x-cam,173,.065)
    line(c,[-26,56,0,-11,27,56],dark,6)
    for(let i=3;i>=0;i--) oval(c,0,-5,9+i*10,9+i*10,i%2 ? '#f0d4a0' : '#bd4944',dark,1.1)
    path(c,'M0 -6 L25 -29 L26 -38 L36 -41 L34 -32 L42 -32 L34 -23 L26 -29',null,dark,2)
    c.restore()
  }
  for(let i=-2;i<65;i++) {
    const x=i*14-cam%14
    const y=450+r()*26
    poly(c,[x,y,x-6,y-15,x+1,y-4,x+5,y-25,x+5,y-1,x+13,y-14,x+9,y+7],'#4a6552',null)
  }
  for(let j=-1;j<8;j++) {
    const x=j*144-cam%144,y=258+(j*47)%166
    oval(c,x,y,63,20,'#93795775')
    for(let i=0;i<16;i++) {
      const dx=x-62+r()*119,dy=y-12+r()*23
      line(c,[dx,dy,dx+6,dy-2],'#4f534b66',1.65)
    }
  }
  for(let i=0;i<29;i++) {
    const x=r()*646+Math.cos(t*.019+i)*12, y=107+r()*145+Math.sin(t*.045+i)*7
    if (Math.cos(t*.06+i)<-.45) continue
    oval(c,x,y,5,5,'#fff78930')
    oval(c,x,y,1.8,1.8,'#fff998')
  }
}

function lamp(c,x,y,lean) {
  at(c,x,y,lean)
  path(c,'M-5 0 L-3 -130 Q0 -156 43 -145 L43 -139 Q0 -142 3 -125 L6 0Z','#634f65',dark,1.9)
  path(c,'M25 -137 L-58 0 L143 0 L59 -137Z','#fecd7522',null)
  path(c,'M21 -136 Q42 -152 62 -137 L59 -132 L23 -132Z','#fed880',dark,2)
  oval(c,41,-131,12,3,'#ffe4a1')
  c.restore()
}

export function road(c,cam,t) {
  night(c,cam,t)
  for(let k=0;k<2;k++) {
    at(c,89+k*520-cam,218)
    rect(c,0,-104,256,107,'#436471',dark,2)
    for(let i=0;i<4;i++) {
      const x=i*62
      rect(c,x+6,-100,57,84,'#638395',dark,1.5)
      poly(c,[x+10,-56,x+43,-95,x+57,-94,x+10,-38],'#aed5d162',null)
    }
    path(c,'M-13 -104 L-4 -125 L260 -125 L271 -107 L273 -99 L-13 -97Z','#507976',dark,2)
    rect(c,41,-130,158,31,'#fae5b1',dark,1.6)
    text(c,hud.signs.crossing,120,-115,21,dark)
    path(c,'M46 -4 L46 -31 L184 -32 L186 -2 M36 -29 L196 -29',null,dark,6)
    path(c,'M23 -79 L54 -68 L50 -26 L20 -29Z','#d57657',dark)
    oval(c,36,-55,8,8,'#ffe477',null)
    line(c,[27,-41,43,-39],paper,2)
    c.restore()
    lamp(c,436+k*520-cam,223,-.045)
  }
  rect(c,-40,220,730,283,'#605d72')
  for(let i=0;i<3;i++) {
    const y=[218,325,415][i]
    const h=i===0 ? 48 : i===1 ? 37 : 80
    rect(c,-20,y,684,h,'#878293',dark,1.5)
    for(let k=-1;k<=13;k++){
      const x=62*k-cam%62
      line(c,[x+3,y,x,y+h],'#685e70',1.5)
      rect(c,x,y+h-6,62,7,k%2 ? '#d4bb7e' : '#4b454f',dark,1.1)
    }
  }
  for(let j=0;j<4;j++) {
    const x=239+286*j-cam
    for(let k=0;k<5;k++) {
      rect(c,x+k*15,276,9,40,'#c9bbab')
      rect(c,x+k*15,368,9,38,'#c9bbab')
    }
  }
}

function shopfront(c,x,style,t) {
  at(c,x,221)
  const facade=['#9b695e','#757695','#5a7786'][style]
  rect(c,0,-253,235,254,facade,dark,2)
  for(let j=0;j<3;j++) {
    const x=20+j*71,y=-201
    rect(c,x,y,51,57,'#403546',dark,2)
    rect(c,x+4,y+6,43,48,j===style?'#f2b469':'#707893')
    line(c,[x+23,y+3,x+26,y+54],dark,2)
    line(c,[x-6,y+58,x+56,y+58],dark,5)
    if (j===style) {
      const peek=Math.sin(t*.044+style)
      oval(c,x+23+peek*9,y+43,12,14,'#594254')
      oval(c,x+20+peek*9,y+41,1.3,2,paper)
      oval(c,x+29+peek*9,y+41,1.3,2,paper)
    }
  }
  path(c,'M-6 -118 L238 -119 L240 -83 L-7 -81Z',style===0 ? '#9e4540' : '#416776',dark,2.3)
  text(c,[hud.signs.store,hud.signs.laundry,hud.signs.noodle][style],113,-101,23,'#ffd47c','center','#562d44',2)
  rect(c,12,-79,101,77,'#37364f',dark)
  rect(c,121,-79,105,77,'#775967',dark)
  if (style===1) {
    for(let j=0;j<3;j++){
      rect(c,10+j*37,-48,35,47,'#b0afa5',dark,1.4)
      oval(c,28+j*37,-22,13,14,'#587982',dark)
      at(c,28+j*37,-22,t*.1)
      path(c,'M-8 4 Q-7 -10 7 -7 L4 -5 L2 0Z','#cfba86',null)
      c.restore()
    }
  } else for(let i=0;i<5;i++) rect(c,16+i*19,-71,15,64,i%2 ? '#704950' : '#cb8658')
  for(let j=0;j<7;j++) line(c,[124,-71+j*10,223,-72+j*10],'#584c59',2)
  path(c,'M139 -52 L165 -69 L188 -54 L204 -62 L205 -34 L157 -22Z',null,'#e7b651',3)
  c.restore()
}

export function neighbourhood(c,cam,t) {
  night(c,cam,t)
  for(let i=0;i<8;i++){
    const x=i*268-cam-8
    if(x<-270 || x>660) continue
    shopfront(c,x,i%3,t)
    if(i%2===0) lamp(c,x+243,221,.06)
    at(c,x,0)
    path(c,'M-25 41 Q109 95 240 54 M-28 42 Q92 123 240 54',null,'#252535',2.5)
    c.restore()
  }
  rect(c,-25,222,714,301,'#857686')
  for(let i=-1;i<=10;i++){
    const x=i*86-cam%86
    line(c,[x,232,x-22,491],'#6d6377',1.55)
    rect(c,x,220,86,12,'#a59493',dark,1.4)
  }
  for(let i=0;i<4;i++)line(c,[-25,230+i*72,672,231+i*72],'#615a70',1.25)
  for(let j=0;j<5;j++){
    const x=j*363+103-cam, y=290+j%2*114
    oval(c,x,y,42,16,'#584c65',dark,1.45)
    oval(c,x,y,35,12,null,'#958590')
    for(let i=-2;i<3;i++)line(c,[x+i*9,y-7,x+i*9-4,y+8],dark,2)
  }
}
