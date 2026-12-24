import { at, rect, line, poly, path, oval, random, ink } from './draw.js'
import { pitch } from './field.js'
import { shops } from './shops.js'
import { garage, roof } from './rooftops.js'
import { gym } from './gym.js'
import { park, raceway, theatre } from './fair.js'
import { camp, road, neighbourhood } from './night.js'

const day = [
  ['#a8d6dd','#839eaf','#688e94','#769d62','#68915a','#93b171'],
  ['#c1d7d7','#9c9fa6','#7a8f90','#b8aa90','#9e947d','#ccba98'],
  ['#afd7db','#85a2ac','#698e91','#6b995b','#5c854e','#87ac66'],
  ['#ffcf8f','#bd8f7c','#9a7775','#a78772','#937665','#c49c79'],
  ['#ef966e','#a86d74','#765973','#80747d','#6d616d','#99838a'],
]

function tree(c, x, y, s, tint) {
  at(c,x,y,0,s)
  path(c,'M-9 1 L-6 -28 L-29 -67 L-12 -56 L-4 -48 L-6 -89 L10 -91 L7 -42 L33 -70 L28 -51 L8 -23 L14 0Z','#886850','#55453d',1.7)
  path(c,'M-24 -57 Q-66 -45 -64 -81 Q-80 -100 -54 -118 Q-61 -140 -34 -143 Q-20 -176 6 -154 Q41 -174 47 -132 Q72 -124 58 -104 Q83 -62 42 -65 Q23 -40 3 -63 Q-9 -50 -24 -57Z',tint ? '#658452' : '#668f4a','#385f42',1.65)
  path(c,'M-64 -82 Q-41 -70 -22 -92 Q-8 -77 10 -87 Q44 -74 59 -103 Q72 -66 41 -69 Q19 -44 2 -66 Q-13 -52 -24 -61 Q-57 -46 -64 -82Z','#487450',null)
  path(c,'M-52 -117 Q-55 -139 -31 -138 Q-16 -167 5 -151 Q33 -166 42 -131 Q29 -142 18 -132 Q3 -140 -17 -124 Q-45 -133 -52 -117Z','#95ae5f',null)
  path(c,'M-36 -97 Q-30 -107 -26 -101 Q-23 -110 -14 -110 M25 -103 L31 -109 L35 -106 M-2 -30 L3 -22 L2 -8',null,'#4a6541',1.35)
  c.restore()
}

function school(c, x, y) {
  at(c,x,y)
  path(c,'M-181 0 L-182 -136 L172 -141 L174 0Z','#d2b486','#826958',1.6)
  path(c,'M-181 -137 L-6 -136 L-4 -117 L-180 -118Z M37 -137 L171 -137 L173 -117 L36 -115Z','#ad865b',null)
  for (let i=-5;i<=4;i++) {
    const x = i*35
    for (let j=0;j<3;j++) {
      const y = -111 + j*38
      rect(c,x,y,26,29,'#7a9295','#6b6664',1.5)
      line(c,[x+1,y+1,x+1,y+27,x+26,y+27],'#eedba9',2)
      line(c,[x+13,y,x+13,y+26,x+13,y+12,x+26,y+12,x,y+12],'#535861',1)
      if ((i+j)%3 === 0) rect(c,x+1,y+1,24,15,'#bf8a5e')
    }
  }
  path(c,'M-193 -138 L-195 -149 L180 -154 L181 -141Z','#ae674c','#614840',1.6)
  path(c,'M-34 0 L-38 -162 L-6 -186 L40 -160 L34 0Z','#ecc58f','#886c4e',1.6)
  path(c,'M-51 -157 L-7 -198 L51 -164 L45 -151 L-6 -181 L-42 -147Z','#a84c3f','#603d3b',1.65)
  oval(c,0,-135,23,23,'#f4e9c5','#735342',2.3)
  for (let i=0;i<12;i++) oval(c,18*Math.sin(i*.524),-135+18*Math.cos(i*.524),1.1,1.6,'#775846')
  line(c,[0,-151,0,-135,9,-135],'#534141',2.7)
  for (let i=-1;i<=1;i++) rect(c,i*17-5,-101,11,79,'#8b9695','#856554',1)
  c.restore()
}

function skyline(c, zone, cam, t) {
  const rng = random(79+zone)
  rect(c,-40,-40,730,285,day[zone][0])
  for (let i=0;i<6;i++) {
    const x = ((i*195 + 2400 - cam*.1 - t*.08) % 1200)-200
    at(c,x,47+(i%4)*25,0,.68+rng()*.55)
    path(c,'M-67 4 Q-47 0 -39 -8 Q-40 -24 -24 -22 C-7 -63 36 -31 30 -14 Q44 -24 58 0 L83 2Z',zone < 3 ? '#dcece1' : '#ffdb9d',null)
    c.restore()
  }
  if (zone >= 3) oval(c,513-cam*.09,99,56,56,'#ffd681')
  for (let lane=1;lane<=2;lane++) {
    for (let x=-45;x<1120;) {
      const w = 28+rng()*49
      const y = 65+rng()*80+lane*14
      const left = x-cam*.1*lane
      if (left > -95 && left < 670) {
        poly(c,[left,227,left-2,y,left+w,y-4,left+w,226],day[zone][lane],null)
        if (w<58) rect(c,left+4,y-13,15,17,day[zone][lane])
        for (let k=0;k<3;k++) for(let l=0;l<3;l++) rect(c,left+6+k*w*.27,y+7+l*14,w*.13,7,zone===4?'#ecae6d':'#ffffff36')
      }
      x+=w-2
    }
  }
  if (zone === 0 || zone === 2) {
    school(c,377-cam*.32,234)
    school(c,1175-cam*.32,230)
    for (let i=0;i<10;i++) {
      const x = i*164+38-cam*.53
      if (x > -110 && x < 760) tree(c,x,220,.66 + rng()*.63,i%2)
    }
  }
}

function patch(c, x, y, s, color, seed) {
  const rng = random(seed)
  at(c,x,y,0,s,s*.47)
  const outline=[]
  for(let i=0;i<29;i++) {
    const a=i*Math.PI*2/29, r=35+rng()*18
    outline.push(Math.cos(a)*r*1.65,Math.sin(a)*r)
  }
  poly(c,outline,color,null)
  for(let i=0;i<15;i++) {
    const x=rng()*90-45, y=rng()*44-22
    line(c,[x,y,x+3,y-2,x+8+rng()*9,y-1],'#6e513c37',2)
  }
  c.restore()
}

function ground(c, zone, cam) {
  const [,,,base,shadow,lit] = day[zone]
  const grass = zone === 0 || zone === 2
  const rand = random(zone*21+3)
  rect(c,-40,188,730,345,base)
  rect(c,-40,186,730,53,shadow)
  at(c,-cam,0)
  for (let j=0;j<21;j++) {
    const x=j*133
    if (x > cam+710 || x < cam-210) continue
    const r=random(j+zone+998)
    poly(c,[x-1,230,x+135,229,x+137,236+r()*9,x+70,249,x+15,238,x,240],shadow,null)
    if (zone === 0) patch(c,x,261+r()*202,r()*.8+.51,'#b5a069',320+j)
    if (!grass) {
      line(c,[x+35,235, x+15,346, x-10,490],shadow,1.3)
      line(c,[x+30,235,x+12,346,x-12,490],lit,.8)
      line(c,[x-15,348,x+134,348],shadow,1.6)
      if (j%2 === 0) line(c,[x+24,320,x+39,331,x+44,328,x+59,345,x+65,364],shadow,1.8)
    }
    for (let i=0;i<(grass?81:42);i++) {
      const xp=x+r()*137, y=220+r()*263, w=r()*5
      const color = r()<.5 ? shadow : lit
      if (grass && i%3 === 0) {
        poly(c,[xp,y,xp-w,y-3-w,xp+2,y-2,xp+5,y-7-w,xp+4,y],color,null)
      } else line(c,[xp,y,xp+w,y-r()*2],color,.7+r()*1.1)
    }
    if (grass) for(let i=0;i<48;i++) {
      const px=x+rand()*131
      line(c,[px,480,px+rand()*8-3,480-rand()*39],r()<.5 ? shadow : lit,1+rand()*2)
    }
  }
  c.restore()
}

function bricks(c, cam) {
  const start = Math.floor(cam / 157)-1
  for(let i=start;i<start+7;i++) {
    const x=i*157-cam
    at(c,x,220)
    const r=random(i+550)
    path(c,'M-2 0 L-2 -87 L155 -88 L159 1Z','#be9b7c','#705a51',1.25)
    for(let k=0;k<28;k++) {
      const x=r()*154, y=-r()*85
      rect(c,x,y,r()*8+1,1.3,'#98745666')
    }
    const b = 8 + r()*62
    at(c,b,-41,0,.89)
    path(c,'M-7 1 L-7 -9 L9 -9 L8 -16 L34 -16 L34 -8 L42 -8 L42 3 L24 3 L24 9 L2 9 L2 2Z','#9a594b',null)
    path(c,'M0 1 L40 1 M0 -8 L35 -8 M14 -8 L14 1 M28 -7 L28 0 M8 1 L8 9 M21 -15 L21 -7',null,'#d3ac91',1.1)
    c.restore()
    path(c,'M-5 -87 L-5 -96 L158 -98 L158 -86Z M-4 1 L-7 -94 L5 -95 L9 -2Z','#977568','#644f4b',1.3)
    if (i%3!==2) {
      at(c,r()*56,0,0,i%2 ? .7 : 1,1)
      path(c,'M55 -87 L57 -78 L51 -70 L55 -66 L52 -54 M52 -70 L43 -73 L41 -69',null,'#796655',1.1)
      c.restore()
    }
    path(c,'M-3 1 L17 -1 L20 -5 L21 0 L61 -4 L88 0 L100 -5 L102 -2 L140 -4 L157 -2 L159 3 L-3 4Z','#68915a',null)
    if (i%4===0) {
      at(c,87,-48,-.28)
      path(c,'M-33 4 Q-39 -24 -4 -24 Q26 -25 28 -3 Q29 23 3 20 L-8 33 L-10 20 Q-27 19 -33 4Z',null,'#755963',3)
      path(c,'M-23 -10 L-15 1 M-23 2 L-14 -11 M6 -10 L12 -3 L6 1 M-18 9 Q-7 14 14 6',null,'#755963',3.5)
      c.restore()
    }
    c.restore()
  }
}

function hoop(c, x) {
  at(c,x,223,-.052)
  oval(c,6,1,40,5,'#0003')
  path(c,'M-6 1 L-7 -167 L4 -167 L8 1Z','#718586','#424a50',1.8)
  path(c,'M-55 -187 L42 -184 L43 -121 L-57 -122Z','#dfd9c6','#594f4a',2)
  path(c,'M-24 -132 L-24 -161 L12 -160 L13 -132Z',null,'#bc5945',3.3)
  path(c,'M15 -184 L22 -176 L16 -170 L25 -158 L25 -149 M17 -171 L6 -168 L3 -170',null,'#99786a',1.15)
  path(c,'M-28 -127 L-12 -96 M-18 -125 L-4 -98 M-10 -126 L4 -99 M1 -126 L9 -111 M13 -129 L0 -94 M5 -127 L-11 -100 M-8 -126 L-20 -109 M-14 -125 L-24 -110 M-26 -128 L-18 -97 L6 -98 L13 -129',null,'#f5e6cb',1.55)
  oval(c,-7,-129,23,5,'#743e35','#9d392a',3.4)
  c.restore()
}

function busStop(c,x) {
  at(c,x,235,-.045)
  oval(c,-9,-1,37,6,'#52434d50')
  path(c,'M-4 -111 L5 -111 L4 -5 L-3 -5Z','#9e9c92','#53444a',2)
  path(c,'M-18 -2 L-14 -12 L13 -12 L19 -1Z','#777376','#53444a',2)
  at(c,0,-115,-.08)
  rect(c,-32,-27,65,55,'#eaac35','#4e3940',2.3)
  rect(c,-27,-22,55,45,'#ffdf65','#846044',1.5)
  path(c,'M-17 10 L-16 -12 Q0 -18 16 -12 L17 10Z M-14 9 L-13 15 L-8 15 L-8 8 M8 8 L8 15 L14 15 L14 8','#483741','#483741',1.8)
  rect(c,-13,-9,25,8,'#ffdf65')
  oval(c,-10,5,2.5,2.5,'#ffdf65')
  oval(c,10,5,2.5,2.5,'#ffdf65')
  c.restore()
  c.restore()
}

const palettes={yard:0,alley:1,pitch:2,garage:3,roof:4,park:0,track:1}
export function scenery(c, place, cam, t, menu=false) {
  if (place==='gym') return gym(c,t)
  if (place==='theatre') return theatre(c,cam,t)
  if (place==='camp') return camp(c,cam,t)
  if (place==='crossing') return road(c,cam,t)
  if (place==='block') return neighbourhood(c,cam,t)
  const zone=palettes[place]
  skyline(c,zone,cam,t)
  ground(c,zone,cam)
  if (place==='park') park(c,cam,t)
  else if (place==='track') raceway(c,cam,t)
  else if (place==='alley') shops(c,cam,t)
  else if (place==='pitch') pitch(c)
  else if (place==='garage') garage(c,cam)
  else if (place==='roof') roof(c,cam,t)
  else {
    bricks(c,cam)
    if (!menu) busStop(c,66-cam)
    hoop(c,538-cam)
    hoop(c,1335-cam)
    at(c,704-cam,227)
    path(c,'M-7 0 L-5 -151 L7 -156 L9 0Z','#967454','#4b3633',2)
    path(c,'M-37 -127 L-8 -99 L-8 -110 L-23 -128Z M-44 -140 L41 -143 L43 -128 L-45 -126Z','#bf8860','#573c34',2)
    oval(c,0,-135,4,4,'#909598',ink,1.2)
    c.restore()
  }
}
