import { at, rect, line, oval, poly, path, text, burst, ink, paper } from './draw.js'
import { scenery } from './scenery.js'
import { alien, alienHead } from './alien.js'
import { kid, kidHead } from './kids.js'
import { prop, ball, key, tyre } from './props.js'
import { hud, names } from './copy.js'
import { goal, scoreboard } from './field.js'
import { height, sportBall } from './objects.js'
import { dispenser } from './shops.js'
import { quad, schoolBus, taxi } from './travelArt.js'
import { basketball, hoops } from './gym.js'
import { isFixture } from './yard.js'
import { toy, localKid, bench, mower } from './playgroundArt.js'

function mech(c,f,tick) {
  const active=f.mode==='swing'
  const wind=f.mode==='wind'
  const quake=f.move==='quake'
  const launch=(wind || active) && f.move==='bomb'
  const low=f.hp<f.maxHp*.5
  const arm=wind ? (quake ? -47 : -27) : active ? 47 : 0
  const fistY=wind && quake ? -91 : active && quake ? -13 : -48
  const bob=Math.sin(tick*.16)*1.75
  for (const i of [-1,1]) {
    at(c,i*20,-17,f.x*.078+(wind && f.move==='charge' ? tick*.42 : 0))
    tyre(c,0,0,i===1 ? .8 : .86)
    c.restore()
  }
  if (low && !f.down) {
    for(let i=0;i<3;i++) {
      const k=(tick+i*8)%24
      oval(c,-37-k*.75+Math.sin(k*.6)*2,-71-k*2,3+k*.31,4+k*.41,'#57434f80')
    }
  }
  const tilt=wind && f.move==='charge' ? .24 : active && quake ? .23 : .02
  at(c,0,bob,f.stun ? -.16 : tilt)
  if (launch) {
    path(c,'M13 -49 L33 -85 L64 -82 L58 -50Z','#6c7381',ink,2)
    for (let j=0;j<3;j++) {
      const y=-77+j*11
      oval(c,58,y,7,6,'#29293f',ink,1.35)
      oval(c,58,y,3,3,wind ? '#e95831' : '#fed957')
    }
  }
  path(c,'M-32 -62 L-28 -94 L28 -97 L38 -57Z','#84778d',ink,2.2)
  at(c,3,-91,.035)
  kidHead(c,'pilot',f.stun ? 'hurt' : active ? 'yell' : 'smirk',tick)
  c.restore()
  path(c,'M-38 -67 Q-36 -122 0 -122 Q38 -120 32 -60Z','#88e7df40',ink,2)
  path(c,'M-28 -91 Q-23 -113 -7 -114 L-23 -98Z',paper,null)
  path(c,'M-38 -74 L38 -75 L41 -35 L29 -22 L-31 -26 L-43 -38Z','#965bae',ink,2.2)
  path(c,'M-39 -39 L38 -37 L31 -25 L-31 -26Z','#583b77',ink,1.5)
  rect(c,-17,-66,47,19,'#28223c',ink,1.6)
  path(c,'M-14 -63 L0 -58 L0 -53 L-13 -56Z M9 -57 L26 -64 L23 -56 L10 -53Z',low && tick%14<9 ? '#ff472a' : '#ffe044',null)
  const sleeve=[-30,-65,wind && quake ? -53 : -24,-39,arm+6,fistY]
  line(c,sleeve,ink,17)
  line(c,sleeve,'#838d94',12)
  at(c,arm+9,fistY,wind && quake ? -.45 : 0)
  path(c,'M-15 -13 L15 -16 L20 -8 L15 13 L-12 12Z','#cb523e',ink,2.2)
  path(c,'M-10 -9 L-3 7 M-2 -9 L5 7 M6 -9 L13 7',null,'#752937',2.5)
  c.restore()
  c.restore()
}

function streak(c,f) {
  const a=f.action
  if (!a || a.id==='shot' || a.time<a.hit-1 || a.time>a.hit+5 && a.id!=='spin') return
  const color=f.rush ? '#fff470' : '#fff9dbce'
  if (a.id==='upper') {
    path(c,'M14 -20 Q85 -21 45 -138 Q108 -39 14 -20Z',color,null)
    path(c,'M47 -35 Q90 -70 61 -122',null,color,2)
  } else if (a.id==='spin') {
    path(c,'M-91 -55 Q-20 -26 92 -62 Q75 -40 32 -35 Q-55 -29 -91 -55Z M-78 -37 Q-48 -21 12 -31 Q-44 -17 -78 -37Z',color,null)
  } else if (a.id==='crush' || a.id==='dunk') {
    path(c,'M1 -126 Q92 -106 67 -13 Q72 -88 1 -126Z',color,null)
  } else if (a.id!=='stomp') {
    at(c,0,a.id==='slide' ? -14 : -53)
    path(c,'M-1 -9 L69 -6 L10 -1 L29 -5Z M11 8 L84 1 L52 8Z',color,null)
    c.restore()
  }
}

function fighter(c,f,hero,tick) {
  if (f.vanish>20 && f.vanish%6<3) return
  const ground=f.down>0
  const scale=hero ? 1 : f.scale
  const tumble=f.thrown ? -.7-(7-f.vh)*.39 : -1.05+Math.max(-.43,Math.min(.63,f.vh*.10))
  const flip=f.flying ? tumble : ground ? -1.49 : f.lifted*1.5
  at(c,f.x,f.y-f.h,0,f.dir*scale,scale)
  if (flip) {
    c.translate(0,-(ground?20:41))
    c.rotate(flip)
    c.translate(0,hero ? 44 : 38)
  }
  if (hero && f.rush) {
    const color=tick%8<4?'#fb6b2dbb':'#ffba36bb'
    burst(c,0,-50,53,78,16,color,null,0,tick*.05)
    for(let i=0;i<5;i++) {
      const h=(i*21+tick*2)%105
      oval(c,Math.sin(i*8+tick*.05)*30,-h,6,11,'#ffdf584e')
    }
  }
  if (f.inv && !ground && f.inv%6<2) c.globalAlpha=.57
  if (f.flash>2) c.globalAlpha=.72
  if (!ground && f.flash>0) {
    const squash=f.flash*.022
    c.scale(1+squash,1-squash)
  }
  if (hero) {
    streak(c,f)
    if (f.action && f.action.id==='spin' && f.action.time>=f.action.hit) {
      const phase=(f.action.time-f.action.hit)*.65
      c.scale(Math.cos(phase)<0 ? -1 : 1,1)
    }
    alien(c,f,tick)
    if (f.carry) {
      const a=f.action
      const lean=a && a.time>=a.hit-2 ? .45 : 0
      at(c,3,-102+Math.sin(tick*.14)*2,lean)
      drawItem(c,f.carry,tick)
      c.restore()
    }
  } else if (f.kind==='pilot') mech(c,f,tick)
  else if (f.kind==='drone') {
    at(c,0,-50+6*Math.sin(tick*.12),.12*Math.cos(tick*.09))
    kidHead(c,'drone','idle',tick)
    path(c,'M-31 -2 L30 0 L20 8 L-25 7Z','#e6a542')
    for(let i=-1;i<=1;i++) oval(c,i*13,3,2,2,'#ffed85')
    path(c,'M-10 9 L-7 18 L0 11 L6 20 L11 9Z','#ff9542',null)
    c.restore()
  }
  else if (f.rideHp>0) {
    const tint=f.kind==='pilotRed' ? 'red' : 'blue'
    quad(c,tint,f.stride,false,f.mode==='race')
    at(c,0,-23,.04)
    kid(c,f,tick)
    c.restore()
    quad(c,tint,f.stride,true)
  } else {
    kid(c,f,tick+f.id*31)
    if (f.kind==='marshal' && f.hp>0) key(c,-19,-26,.68)
  }
  c.restore()
  if (ground && f.hp>0) {
    const x=f.x-f.dir*19*scale
    for(let i=0;i<3;i++) {
      const a=tick*.19+i*2.094
      burst(c,x+23*Math.cos(a),f.y-46*scale+6*Math.sin(a),7,7,5,'#ffdc34',ink,.9,a)
    }
  }
  if (hero || f.hp<=0 || f.held || f.stun || f.flying || ground) return
  if (f.mode==='pit' && f.prepare-f.age<=38) {
    at(c,f.x+f.dir*67,f.y-39,0,f.dir,1)
    for(let j=0;j<3;j++) {
      const x=j*20
      poly(c,[x,-13,x+9,-13,x+19,0,x+8,12,x,12,x+10,0],tick%14<7?'#ff4b32':'#ffdc30',ink,1.7)
    }
    c.restore()
  }
  if (f.mode==='wind') {
    if (f.move==='charge' || f.move==='slide') {
      at(c,f.x,f.y-4,0,f.dir,1)
      for(let i=0;i<3;i++) {
        const x=35+i*31
        const color=(Math.floor(tick/5)+i)%3===0 ? '#ffe561' : '#e05038'
        poly(c,[x,-6,x+11,-6,x+23,0,x+12,7,x,7,x+10,0],color,'#6b3830',1.2)
      }
      c.restore()
    }
    const y=f.y-(f.kind==='pilot'?138:101)*scale
    const k=f.age/f.prepare
    at(c,f.x,y,.13,1+k*.35)
    text(c,hud.warn,0,0,24,'#ef4036','center',ink,3)
    c.restore()
  }
}

function drawItem(c,o,tick) {
  if (o.type==='basket') {
    at(c,0,-16)
    basketball(c,o.spin)
    c.restore()
  } else if (o.type==='bench') bench(c)
  else if (o.type==='mower') mower(c)
  else if (o.type==='dart') {
    line(c,[-12,-6,12,-6],ink,4)
    line(c,[-12,-6,12,-6],'#eec446',2)
    path(c,'M7 -6 L13 -13 L15 -1Z','#eb4d35',ink,1.1)
    path(c,'M-9 -6 L-16 -11 L-15 -3Z','#fbd563',ink,1.1)
  } else if (o.type==='pellet') {
    path(c,'M-5 -10 L-24 -6 L-4 -3Z','#ffe071',null)
    oval(c,0,-6,7,7,'#76e9d5',ink,1.35)
    oval(c,2,-9,2,2,paper)
  } else prop(c,o,tick)
}

function propView(c,o,tick) {
  if (o.carried || o.removed) return
  if (isFixture(o.type)) {
    toy(c,o,tick)
    return
  }
  if (o.type==='swing') {
    const rope=[o.anchor,o.y-178,o.x,o.y-o.h-28]
    line(c,rope,ink,4.5)
    line(c,rope,'#c8aa77',2.6)
    tyre(c,o.x,o.y-o.h-28,1.26)
    return
  }
  if (o.type==='machine') {
    at(c,o.x-42,o.y,.005*o.rattle*Math.sin(o.rattle*1.8))
    dispenser(c,o.empty)
    c.restore()
    return
  }
  const cy=height[o.type]/2
  const bob=o.type==='drink' || o.type==='key' ? 3+Math.sin(tick*.13)*2 : 0
  if (o.type==='key') {
    const y=o.y-o.h-18-bob
    burst(c,o.x,y,36,36,9,'#ffdd414c',null,0,tick*.052)
  }
  at(c,o.x,o.y-o.h-cy-bob,sportBall(o) ? 0 : o.spin,o.type==='mower' && o.vx<0 ? -1 : 1,1)
  c.translate(0,cy)
  drawItem(c,o,tick)
  if (o.fuse) {
    burst(c,0,-72,9,12,8,'#ffbb29',null,1,tick*.4)
    oval(c,0,-72,4,4,paper)
  }
  c.restore()
}

// The first input dismisses the fly-by. No separate cutscene or loading gate.
function theft(c,t) {
  const u=Math.max(0,t/127)
  const x=141+645*u*u-196*Math.min(0,t/37)**2
  const y=160-10*Math.sin(t*.09)-Math.sin(u*Math.PI)*42
  at(c,x,y,-.1+Math.cos(t*.09)*.06)
  path(c,'M-20 -17 Q-19 -51 0 -51 Q19 -51 22 -17Z','#a3e4dd',ink,1.7)
  at(c,-1,-29,0,.61)
  kidHead(c,'pilot','smirk',t)
  c.restore()
  path(c,'M-33 -18 L30 -19 L37 -12 L25 0 L-20 0 L-37 -11Z','#955bae',ink,2)
  rect(c,-21,-12,40,6,'#48384e')
  for(let i=-1;i<=1;i++) oval(c,i*14,-9,4,3,Math.floor(t/6)%3===i+1 ? '#f53925':'#ffcd48',ink,1)
  path(c,'M-18 -3 L-30 13 L-10 5 M14 -1 L23 10 L6 4','#ffb64c',ink,1.5)
  at(c,0,3,t<0 ? 0 : .54*Math.sin(t*.13)+.26*u)
  line(c,[0,0,0,21],ink,2)
  if (t>=0) key(c,0,31,1.35)
  else oval(c,0,22,3,4,'#d7dae0',ink,1.3)
  c.restore()
  c.restore()
}

function fx(c,e) {
  const t=1-e.left/e.life
  at(c,e.x,e.y)
  if (e.type==='scrap') {
    c.rotate(.45*e.left)
    poly(c,[-3,-5,2,-3,4,3,-5,5],e.value,ink,.75)
  } else if (e.type==='dust') {
    c.globalAlpha=.52*(1-t)
    for (let i=-1;i<=1;i++) oval(c,i*(7+t*14),-4-t*8,8+t*4,4+t*7,'#f8edcf')
  } else if (e.type==='nova') {
    c.globalAlpha=(1-t)*.85
    const r=36+Math.sqrt(t)*156
    burst(c,0,0,r,r*.75,19,'#ffa12c8f','#f6b63c',4,t*.4)
    oval(c,0,0,r*.82,r*.53,null,paper,13*(1-t)+1)
    for(let i=0;i<15;i++) {
      c.rotate(.419)
      const x=r*(.7+Math.sin(4*i)*.14)
      poly(c,[x-33,4,x+35,-8,x+18,1,x+39,8],'#fff7a6',null)
    }
  } else if (e.type==='shock') {
    c.globalAlpha=1-t
    oval(c,0,0,14+t*135,6+t*65,null,'#fff5dc',5*(1-t)+1)
    oval(c,0,0,10+t*111,5+t*51,null,'#f6cb56',2)
  } else if (e.type==='signal') {
    c.globalAlpha=1-t
    oval(c,-14,31,8+27*t,8+27*t,null,'#82ffd3',4*(1-t))
  } else if (e.type==='heal' || e.type==='block') {
    text(c,e.type==='block' ? hud.block : hud.heal({hp:e.value}),0,-t*28,18,'#f4f064','center',ink,3.5)
  } else if (e.type==='boom') {
    for(let i=0;i<8;i++) {
      const a=i*.785
      c.globalAlpha=1-t*t
      oval(c,Math.cos(a)*75*t,Math.sin(a)*52*t-18-46*t,10+27*t,12+31*t,t>.47?'#62606b':'#ed642b','#402933',2)
    }
    c.globalAlpha=1-t
    burst(c,0,-25,97,91,13,'#f37832',ink,2,t*.26)
    burst(c,0,-19,72,71,11,'#ffe456',null,0,-t*.65)
    text(c,hud.blast,5,-26,32,paper,'center',ink,5)
  } else {
    const big=e.type==='smack'
    const size=(big?37:22)*(1.2-.64*t)
    c.globalAlpha=Math.min(1,e.left*.31)
    burst(c,0,0,size*1.22,size,9,big?'#ffda32':'#fffeda',big?'#b63722':null,1.7,t)
    burst(c,0,0,size*.72,size*.62,7,big?paper:'#fed02e',null,1,t+.4)
    for(let i=0;i<5;i++) {
      c.rotate(1.28)
      line(c,[size+3+t*23,0,size+11+t*29,1],paper,2.6)
    }
  }
  c.restore()
}

export function playfield(c,g,shake) {
  const t=g.tick
  const dx=shake && g.shake ? Math.round(Math.sin(t*47.5)*g.shake*.7) : 0
  const dy=shake && g.shake ? Math.round(Math.cos(t*27.4)*g.shake*.55) : 0
  at(c,dx,dy)
  scenery(c,g.place,g.cam,t)
  if (g.sport) scoreboard(c,g)
  if (g.hoops) hoops(c,false,g)
  if (g.soccer) {
    goal(c,1,false)
    goal(c,-1,false)
  }
  at(c,-g.cam,0)
  const p=g.hero
  if (g.state==='fight' && g.place==='garage' && g.stop<2 && !g.waveWait && g.tyreTimer<=63) {
    const y=g.tyreLane
    const x=g.base+(g.tyreDir>0 ? 38 : 602)
    for (let i=0;i<17;i++) {
      const stripe=g.base+i*40+g.tyreDir*(t*3%40)
      line(c,[stripe,y,stripe+22,y],'#ce422d',2)
    }
    at(c,x,y-25,0,g.tyreDir,1)
    path(c,'M-20 -13 L5 -13 L4 -24 L31 0 L5 23 L5 13 L-20 13Z',t%16<8 ? '#ee6541' : '#fdd752',ink,2)
    tyre(c,-7,-1,.61)
    c.restore()
  }
  const intro=!g.hasStarted && g.place==='yard'
  const age=t-g.startedAt
  const actors=g.state==='won' ? [] : [...g.foes,...g.approaching,...g.locals,...g.visitors]
  if (g.soccer) actors.push(g.partner)
  if (g.state!=='won' && (!intro || age>=107)) actors.push(p)
  const ground=g.things.filter(o=>!o.carried && !o.removed)
  for (const f of actors) {
    const r=f.boss ? 42 : f===p ? 36 : 27
    oval(c,f.x,f.y+2,r*(1-f.h*.002),r*.21,'#21182840')
    if (f.mode==='wind' && f.move==='quake') oval(c,f.x,f.y,149,89,'#dd38271a','#e34233',2.4)
    if (f.mode==='wind' && ['dart','quickdraw','fan','salvo'].includes(f.move)) {
      const slopes=f.move==='fan'||f.move==='salvo' ? [-.22,0,.22] : [0]
      for (const slope of slopes) {
        for (let i=41;i<540;i+=25) {
          const y=f.y+i*slope
          if (y>247 && y<442) line(c,[f.x+f.dir*i,y,f.x+f.dir*(i+14),y+slope*14],'#eb4239a6',2.2)
        }
      }
    }
  }
  for (const o of ground) oval(c,o.x,o.y,Math.max(7,height[o.type]*.37),5,'#21182838')
  const cars=g.state==='fight' ? g.traffic.filter(lane=>lane.active) : []
  for (const lane of g.traffic) if (lane.warn && g.state==='fight') {
    const x=g.base+(lane.dir===1 ? 43 : 596)
    at(c,x,lane.y-32,0,lane.dir,1)
    path(c,'M-30 -13 L6 -14 L6 -27 L35 0 L6 26 L6 12 L-30 13Z',t%12<6 ? '#ffce39' : '#ec6640',ink,2)
    c.restore()
    text(c,hud.warn,x,lane.y-30,23)
  }
  const all=[...ground,...actors,...cars].sort((a,b)=>a.y-b.y)
  for (const o of all) {
    if (o.type) {
      if (!o.shot) propView(c,o,t)
    } else if (o.local) localKid(c,o,t)
    else if (o.active) taxi(c,o,t)
    else {
      fighter(c,o,o===p,t)
      if (o===p && p.ride && p.ride.type==='kart') {
        at(c,p.x,p.y,0,p.dir,1)
        quad(c,'gold',p.ride.spin,true)
        c.restore()
      }
    }
  }
  if (g.hoops && g.ball.shot) propView(c,g.ball,t)
  if (g.state!=='won') for (const e of g.effects) fx(c,e)
  if (intro) {
    if (age<140) {
      const x=197-375*Math.max(0,1-age/38)**2+Math.max(0,age-67)**2*.132
      schoolBus(c,x,359,1,age,age<54)
      if (age<56) key(c,x-56,198,1.35)
    }
    if (age>=19 && age<186) theft(c,age-56)
    if (age>=54 && age<107) {
      const jump=Math.min(1,(age-54)/31)
      const arc=4*jump*(1-jump)
      at(c,175-4*jump-36*arc,327+23*jump-72*arc,-.21*arc,.72+.28*jump)
      alien(c,{...p,h:arc},age)
      c.restore()
    }
  }
  c.restore()
  if (g.hoops) hoops(c,true,g)
  if (g.soccer) {
    goal(c,1,true)
    goal(c,-1,true)
  }
  c.restore()
}

function plate(c,w,h,color) {
  poly(c,[0,1,w,-1,w-1,h-1,2,h+1],color,ink,2.1)
}
function meter(c,x,y,w,h,v,color) {
  rect(c,x-1,y-1,w+2,h+2,'#443842',ink,1.85)
  if (v>0) {
    rect(c,x,y,w*v,h,color)
    line(c,[x+1,y+1,x+w*v-1,y+1],'#ffffff69',1.25)
  }
}

function portrait(c,x,y,f,tick,hero) {
  at(c,x,y,hero?-.035:.024)
  plate(c,51,50,hero?'#ef933d':'#bf4440')
  c.save()
  c.beginPath()
  c.rect(1,2,49,47)
  c.clip()
  burst(c,24,32,58,50,12,hero?'#ffe66a':'#e1934b',null)
  at(c,25,27,hero ? .24 : -.17,hero ? 1.08 : -1.17,1.14)
  const mood=f.hp<=0 ? 'floor' : f.stun ? 'hurt' : 'mad'
  if (hero) alienHead(c,mood,tick,f.rush)
  else kidHead(c,f.kind,mood,tick)
  c.restore()
  c.restore()
  c.restore()
}

export function banner(c,title,y=198,size=31,color='#ffe340') {
  at(c,320,y,-.04)
  const w=title.length*size*.52+20
  poly(c,[-w-9,-size*.62,w,-size*.7,w-7,1,w+5,size*.72,-w,size*.69,-w+4,3],ink,ink,1.5)
  text(c,title,0,0,size,color)
  c.restore()
}

export function status(c,g) {
  const p=g.hero
  portrait(c,10,10,p,g.tick,true)
  at(c,63,10,-.008)
  plate(c,127,19,ink)
  text(c,names.hero,7,10,14,paper,'left')
  text(c,hud.score({value:g.score}),119,10,14,'#ffed7a','right')
  meter(c,3,22,120,12,p.hp/p.maxHp,p.hp>33?'#f7e32d':'#f04b33')
  rect(c,1,37,124,12,ink)
  text(c,p.rush ? hud.rush : hud.rage,3,43,10,p.rush?'#ffeb55':'#f9dfb8','left')
  meter(c,36,39,86,8,p.rush ? p.rush/430 : p.rage/100,p.rush ? '#ffee50' : '#f15428')
  c.restore()
  const f=g.target
  if (f && g.targetTime>0) {
    portrait(c,470,10,f,g.tick,false)
    at(c,365,11,.007)
    plate(c,102,21,ink)
    text(c,names[f.kind],51,11,14,paper)
    meter(c,3,25,96,11,f.hp/f.maxHp,'#fb684a')
    c.restore()
  }
  if (g.combo>=2 && g.streak>2) {
    at(c,77,82,-.093,1+Math.max(0,g.streak-69)*.019)
    text(c,hud.hit({n:g.combo}),0,0,21,g.combo>=8?'#ff8442':'#fff344','center',ink,4.1)
    c.restore()
  }
  if (g.traffic.length && g.state==='fight') {
    const lamps=g.things.filter(o=>o.type==='signal').sort((a,b)=>a.y-b.y)
    rect(c,286,11,65,31,'#443842',ink,2.4)
    lamps.forEach((lamp,i)=>{
      const x=304+i*29
      oval(c,x,26,11,11,lamp.lit ? '#82ffd3' : '#ec9635',ink,1.8)
      if (lamp.lit) line(c,[x-5,26,x-1,30,x+6,21],ink,3)
    })
  }
  if (p.ride && p.ride.type==='kart') {
    meter(c,236,28,94,12,p.ride.fuel/360,'#ff9a32')
    path(c,'M211 42 L212 22 L225 21 L225 42Z M225 35 Q235 45 229 26','#f5b33d',ink,2)
    rect(c,215,25,7,6,ink)
  } else if (g.bag.length && !g.sport) {
    g.bag.forEach((type,i)=>{
      at(c,28+i*30,110,0,.78)
      if (type==='ball') ball(c,.34)
      else basketball(c,.42)
      c.restore()
    })
  }
  if (g.state==='route') {
    const x=562+Math.sin(g.tick*.21)*5
    at(c,x,175,-.07)
    path(c,'M-44 -16 L-1 -17 L-2 -32 L49 0 L1 32 L0 17 L-42 15Z','#ffde3e',ink,2.8)
    text(c,hud.next,-9,0,21)
    c.restore()
  }
  if (g.state==='goal') {
    const win=g.hoops ? g.dunk ? hud.dunk : hud.bucket({points:g.lastPoints}) : hud.goal
    banner(c,g.scored ? win : hud.theirGoal)
  }
  if (g.state==='clear') {
    banner(c,g.sport ? matchResult(g) : hud.clear)
  }
}

export function matchResult(g) {
  return g.matchScore[0]===g.matchScore[1] ? hud.tie : g.matchScore[0]>g.matchScore[1] ? hud.success : hud.defeat
}
