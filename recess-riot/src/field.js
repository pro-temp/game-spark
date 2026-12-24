import { at, path, poly, line, oval, rect, ink, paper, text } from './draw.js'
import { hud } from './copy.js'
import { midfield } from './levels.js'
import { goalX, goalHalf } from './objects.js'

export function fence(c,cam,top,bottom) {
  const dx=cam%115
  rect(c,-30,top,700,bottom-top,'#6a87833c')
  for(let i=-12;i<52;i++) {
    const x=i*19-dx
    line(c,[x,top,x+87,bottom],'#4652529a',1.05)
    line(c,[x,top,x-87,bottom],'#4652529a',1.05)
  }
  for(let i=0;i<8;i++) {
    const x=i*115-dx
    line(c,[x,top-5,x+3,bottom],'#3b4748',6.4)
    line(c,[x,top-4,x+3,bottom],'#8a9a90',3.4)
  }
  for(const y of [top,bottom]) {
    line(c,[-80,y,752,y+1],'#45444b',6)
    line(c,[-80,y,752,y+1],'#88928d',3.1)
  }
}

export function pitch(c) {
  fence(c,14,94,208)
  for (let i=0;i<8;i+=2) rect(c,i*80,218,80,262,'#26391d0f')
  const white='#ebe8c8'
  path(c,'M49 236 L587 238 L606 448 L35 449Z M321 238 L318 449',null,white,3.7)
  oval(c,320,339,69,52,null,white,3.2)
  oval(c,320,339,5,4,white)
  for (const d of [1,-1]) {
    at(c,d===1?0:640,0,0,d,1)
    path(c,'M48 253 L142 253 L132 417 L38 416 M45 287 L95 288 L89 382 L41 382 M140 297 C182 308 178 364 136 371',null,white,3.2)
    oval(c,121,334,4.5,3.6,white)
    path(c,'M14 252 L14 217 L38 225 L14 232Z','#d64037',ink,1.15)
    c.restore()
  }
}

export function goal(c,dir,front) {
  at(c,dir>0 ? goalX : 640-goalX,midfield,0,dir,1)
  const top=-goalHalf, bottom=goalHalf
  const edge=[-43,top-58,0,top-70,0,top,-42,top+8,-43,top-58]
  const base=[-43,bottom-60,0,bottom-70,0,bottom,-44,bottom+8,-43,bottom-60]
  if (!front) {
    poly(c,[-44,top+8,0,top,10,bottom,-44,bottom+8],'#15171d40',null)
    poly(c,edge,'#f9f9de33','#46424a',2)
    for(let i=0;i<8;i++) line(c,[-42,top-58+i*9,0,top-70+i*10],paper,1.2)
    for(let i=0;i<6;i++) line(c,[-42+i*8,top-57-i*2,-42+i*8,top+7-i],paper,1.1)
    for(let i=0;i<=12;i++) line(c,[-43,top-58+i*9.7,0,top-70+i*9.7],paper,1.4)
    for(let i=0;i<5;i++) line(c,[-43+i*8,top-57-i*2,-43+i*8,bottom-59-i*2],paper,1.2)
    line(c,[-43,top-58,-44,bottom+8],paper,3.8)
    line(c,[0,top,0,top-70],ink,7)
    line(c,[0,top,0,top-70],paper,4)
  } else {
    poly(c,base,'#fffcd634',null)
    for(let i=0;i<8;i++) line(c,[-42,bottom-59+i*9,0,bottom-69+i*9.8],paper,1.15)
    for(let i=0;i<6;i++) line(c,[-42+i*8,bottom-57-i*2,-42+i*8,bottom+8-i],paper,1.15)
    line(c,base,ink,4.8)
    line(c,base,paper,2.9)
    line(c,[0,top-69,0,bottom-70,0,bottom],ink,7.5)
    line(c,[0,top-69,0,bottom-70,0,bottom],paper,4.75)
  }
  c.restore()
}

export function scoreboard(c,g) {
  at(c,320,133,-.017)
  path(c,'M-58 22 L-48 22 L-50 78 L-57 78Z M46 22 L57 22 L57 78 L48 78Z','#70717a')
  path(c,'M-95 -41 L90 -40 L96 37 L-93 39Z','#65616c',ink,2.7)
  rect(c,-86,-31,172,62,'#222029',ink,2)
  text(c,hud.us,-54,-19,13,paper)
  text(c,hud.them,54,-19,13,paper)
  text(c,g.matchScore[0],-54,8,36,'#ffe15a')
  text(c,g.matchScore[1],54,8,36,'#fa624d')
  text(c,hud.versus,0,-18,13,'#bcafa7')
  text(c,hud.time({sec:Math.ceil(g.timeLeft/60)}),0,7,16,paper)
  c.restore()
}
