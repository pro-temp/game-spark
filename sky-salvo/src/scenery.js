import { MUZZLE, BASE, SEA, PIVOT, clamp } from './content.js'
import { TAU, dot, oval, star, shape, panel, gradient, paint } from './paint.js'
import { trajectory } from './flight.js'

const outline='#172342'

function pennant(c,side,x,y,t,boss) {
  const dir=side?1:-1
  c.save()
  c.translate(x,y+10)
  c.scale(dir,1)
  const h=boss?58:49
  panel(c,-2,-h,4,h,2,'#ffbc3f','#56334d',2)
  dot(c,0,-h-3,5,'#ffda3a','#713b29',2)
  dot(c,1,-h-4,1.7,'#fff8ad')
  const v=Math.sin(t*5+2*side)*4
  c.beginPath()
  c.moveTo(0,-h+1)
  c.bezierCurveTo(18,-h-5+v,28,-h+9-v,56,-h+v)
  c.lineTo(44,-h+11+v)
  c.lineTo(56,-h+23+v)
  c.bezierCurveTo(31,-h+28-v,24,-h+18+v,0,-h+26)
  c.closePath()
  paint(c,gradient(c,-h,-h+26,...(side?['#ff8558','#f22e38','#ba0924']:['#45d9ff','#1176f0','#0a329e'])),outline,2)
  star(c,18,-h+13,8,5,'#fff1a1')
  c.restore()
}

export function drawCrew(c,game,side,art,fx,t) {
  const team=game.players[side]
  const b=game.field.forts[side]
  const sign=side?-1:1
  const boss=side && game.level.boss
  const pole=b.x+b.w*(side ? .806 : .194)
  if (b.rank<4 && b.at(pole,b.y+25)) pennant(c,side,pole,b.y,t,boss)
  if (b.rank>=2) {
    const x=b.rank===5 ? b.x+b.w*.5 : pole
    const y=b.y+b.h*(b.rank===5 ? .24 : b.rank===4 ? .115 : .056)
    if (b.at(x,y)) {
      for (let i=0;i<b.rank+2;i++) {
        const f=(t*.48+i*.327)%1
        star(c,x+Math.cos(i*8)*42,y+22-f*69,Math.sin(f*Math.PI)*7,4,'#fff6ae',t,.25)
      }
    }
  }
  if (team.hp<=0 && game.phase!=='flight') return
  const path=trajectory(game,side,team.aim)
  const angle=Math.atan2(path.vy,Math.abs(path.vx))
  const active=game.side===side
  const kick=fx.recoil[side]
  const y=PIVOT-kick*2
  const x=side ? game.level.width-MUZZLE : MUZZLE
  c.save()
  c.translate(x,y)
  c.scale(sign,1)
  if (team.shield) {
    const cx=-(MUZZLE-190)
    const r=185+b.rank*8
    c.save()
    c.globalAlpha=.45+Math.sin(t*3)*.09
    const g=c.createRadialGradient(cx,-3,r*.77,cx,-3,r)
    g.addColorStop(0,'#38d8ff00')
    g.addColorStop(1,'#8dedff8c')
    oval(c,cx,-3,r,r*.96,g,'#c1ffff',4)
    c.restore()
  }
  c.save()
  c.translate(-39-kick*6,-27+Math.sin(t*3+side)*2)
  c.rotate(-kick*.13)
  if (side) c.scale(-1,1)
  c.drawImage(art[game.expression(side)],-46,-48,87,87)
  if (boss) c.drawImage(art.icon8,-19,-60,40,38)
  c.restore()
  // Enamel pivot, animated tube and brass rings.
  c.lineJoin='round'
  panel(c,-50,8,73,21,6,gradient(c,8,29,'#efb767','#97451e','#602b20'),outline,3)
  c.save()
  c.rotate(angle)
  c.translate(-kick*11,0)
  const metal=gradient(c,-22,21,'#90b3e1','#486294','#1e284d','#0e1833','#4a5575')
  const rim=gradient(c,-21,21,'#fff6ae','#ffbf34','#bb6315','#ffdb58')
  panel(c,-21,-22,40,44,19,metal,outline,3.5)
  shape(c,[-4,-20,58,-15,58,15,-4,20],metal,outline,3)
  panel(c,8,-11,43,4,2,'#93caf0a1')
  panel(c,13,-21,9,42,4,rim,outline,2.5)
  panel(c,50,-21,15,42,4,rim,outline,3)
  oval(c,64,0,5,19,rim,outline,2.5)
  oval(c,66,0,3.3,14,'#121329')
  if (kick) oval(c,66,0,3,14,'rgba(255,207,62,'+kick+')')
  c.restore()
  dot(c,-7,9,20,'#763d28',outline,3)
  dot(c,-7,8,17,gradient(c,-8,24,'#ffe480','#ce771d','#ffb329'),'#85461f',1.5)
  dot(c,-7,8,11,side?'#d82234':'#126ae0','#6e361e',2)
  star(c,-7,8,8,5,'#ffec97')
  if (active && game.phase==='aim') {
    const bob=Math.sin(t*4)*3
    shape(c,[-14,-99+bob,0,-84+bob,14,-99+bob,9,-103+bob,0,-96+bob,-9,-103+bob],'#fff049','#6a3611',2.5)
  }
  c.restore()
  if (team.hp<team.max*.52) {
    const n=team.hp<team.max*.22 ? 5 : 3
    for (let i=0;i<n;i++) {
      const x=b.x+b.w*(.21+.145*i)
      let y=b.y
      while (y<BASE && !b.at(x,y)) y+=5
      if (y>=BASE) continue
      c.save()
      c.translate(x,y+6)
      c.rotate(.17*Math.sin(i+t*7))
      const h=27+Math.sin(t*12+i*8)*7
      shape(c,[-11,0,-15,-h*.6,-6,-h*.4,0,-h,7,-h*.5,13,-h*.7,11,0],gradient(c,-h,0,'#ffb431','#fb3b0d','#b2282366'))
      shape(c,[-7,0,-6,-h*.32,0,-h*.7,6,0],'#ffe356')
      for (let s=0;s<3;s++) {
        const k=(t*.68+s*.334+i*.577)%1
        c.globalAlpha=.43*(1-k)
        dot(c,15*k,-h-73*k,6+11*k,'#423646')
      }
      c.restore()
    }
  }
}

export function drawCoasts(c,coast,width) {
  for (const side of [0,1]) {
    c.save()
    if (side) {c.translate(width,0);c.scale(-1,1)}
    c.drawImage(coast,-133,BASE-54,532,414)
    oval(c,189,BASE+1,153,9,'#58392d6c')
    c.restore()
  }
}

export function drawWater(c,rocks,t,left,right) {
  // A shallow band of refraction covers the feet of both piers and cliffs.
  c.fillStyle=gradient(c,SEA,SEA+244,'#23dafccb','#0584c8','#183b70')
  c.beginPath()
  for (let i=Math.floor(left/10)*10-30;i<=right+30;i+=10) c.lineTo(i,SEA+Math.sin(i*.037+t*2.1)*3)
  c.lineTo(right+30,2000)
  c.lineTo(left-30,2000)
  c.closePath()
  c.fill()
  for (const rock of rocks) {
    if (rock.floating || rock.x>right || rock.x+rock.w<left) continue
    const x=rock.x+rock.w*.5
    const y=SEA+Math.sin(x*.037+t*2.1)*2
    oval(c,x,y+1,rock.w*.59,5,'#98f5ffd1')
    oval(c,x,y+1,rock.w*.54,3.1,'#1bb6d5cc')
    oval(c,x+Math.sin(t*2)*19,y+7,rock.w*.36,1.5,'#ddfdffbd')
  }
  for (let i=0;i<73;i++) {
    const x=left+(i*143.71+Math.sin(i+t)*16)%(right-left)
    const y=SEA+(i*23%104)+4*Math.sin(t*2+i)
    oval(c,x,y,6+5*Math.cos(i+t*2),1,'#cbffff8b')
  }
}

function balloon(c,x,y,scale,t) {
  c.save()
  c.translate(x,y+5*Math.sin(t*.79))
  c.scale(scale,scale)
  c.rotate(.067*Math.sin(t*.81))
  for (const i of [-1,1]) {
    shape(c,[14*i,23,7*i,49,6*i,49,12*i,23],'#7e574b')
  }
  panel(c,-8,45,16,11,3,'#bd6d32','#755267',1.7)
  c.beginPath()
  c.moveTo(-9,34)
  c.bezierCurveTo(-60,-18,-17,-43,0,-39)
  c.bezierCurveTo(28,-39,54,-13,9,34)
  c.closePath()
  paint(c,gradient(c,-36,33,'#ffdc87','#ff874b','#cb4039'),'#c9685b',1.6)
  c.beginPath()
  c.moveTo(-5,34)
  c.bezierCurveTo(-30,-16,-17,-39,0,-39)
  c.bezierCurveTo(13,-39,30,-16,5,34)
  c.closePath()
  paint(c,gradient(c,-39,34,'#fff9db','#ffda82','#f49150'))
  shape(c,[-8,2,0,-8,8,2,0,12],'#ff6b34')
  panel(c,-10,30,20,6,2,'#884631')
  oval(c,-15,-24,5,3,'#fff6b6')
  c.restore()
}

export function drawSky(c,t,theme,width) {
  c.save()
  c.globalAlpha=.72
  balloon(c,391+Math.sin(t*.12)*32,251,.61,t)
  c.globalAlpha=.64
  balloon(c,width*.66+Math.sin(4+t*.09)*38,189,.41,t+2)
  c.globalAlpha=.87
  for (let j=0;j<6;j++) {
    const x=(t*11+j*31+915)%(width+210)-110
    const y=281+Math.sin(j)*15+Math.sin(t*1.7+j)*5
    const a=6*Math.sin(t*4+j)
    c.beginPath()
    c.moveTo(x-10,y-a)
    c.quadraticCurveTo(x-4,y-4,x,y+1)
    c.quadraticCurveTo(x+4,y-4,x+10,y-a)
    paint(c,null,'#ffffff',2)
  }
  for (let i=0;i<35;i++) {
    const a=(t*.1+i*.397)%1
    const x=(i*99+t*10)%width,y=630-i*71%415-a*125
    c.globalAlpha=Math.sin(a*Math.PI)*.79
    star(c,x,y,2.3+Math.cos(t*3+i),4,theme===2?'#b3efff':'#fffde6',t+i,.28)
  }
  c.restore()
}

export function drawWeather(c,t,theme,wind,width) {
  const winter=theme===2
  c.save()
  const drift=wind<0 ? -1 : 1
  for (let j=0;j<(winter?92:30);j++) {
    const a=j*42.37
    const phase=(t*(.08+.04*Math.cos(a))+j*.386)%1
    const x=((j*143.1+phase*460+Math.sin(phase*19+a)*33)%(width+100))-40
    const y=-100+phase*800
    c.globalAlpha=.38+.29*Math.sin(phase*5+a)
    if (winter) {
      dot(c,drift>0?x:width-x,y,1.9+Math.sin(a*11),'#f0fdff')
    } else {
      c.save()
      c.translate(drift>0?x:width-x,y)
      c.rotate(a+phase*16)
      c.scale(Math.cos(a+t*4),1)
      shape(c,[-6,0,-2,-4,1,-7,5,2,1,6],j%2?'#ff6b08':'#ffe751','#ba490c',1)
      c.restore()
    }
  }
  c.restore()
}

export function drawCrystals(c,field,t) {
  for (const gem of field.crystals) {
    if (!gem.active) continue
    c.save()
    c.translate(gem.x,gem.y)
    const r=27+Math.sin(t*4+gem.x)*3
    dot(c,0,0,r,'#ff591d47','#ffdb659a',2)
    star(c,0,0,r-2,8,'#ff9535',0,.73,'#71283c',3)
    shape(c,[-14,0,0,-22,15,0,0,22],gradient(c,-20,20,'#ffd845','#ff3226','#ae0b44'),'#fff6b3',2.5)
    shape(c,[-12,-1,0,-18,0,9],'#ffec82')
    star(c,6,-8,6,4,'#fff')
    c.restore()
  }
}

export function drawGuide(c,game,t) {
  const {points,x,y,body}=game.guide
  const computer=game.computer
  const danger=!body || body.side<0
  let next=84+(t*36)%23
  c.save()
  let length=0,prev=points[0]
  for (const p of points) {
    const step=Math.hypot(p.x-prev.x,p.y-prev.y)
    if (step<90) length+=step
    prev=p
    if (length<next) continue
    dot(c,p.x,p.y+1.4,6.5,'#0635775c')
    dot(c,p.x,p.y,4.9,computer ? '#ffddcd' : p.color,computer ? '#b83b46b8' : '#193561b0',1.6)
    next+=23
  }
  const r=14+Math.sin(t*4)*1.6
  c.translate(clamp(x,25,game.level.width-25),y)
  const color=danger?'#ff783f':computer?'#ff4448':'#ffc829'
  for (let i=0;i<2;i++) {
    c.lineWidth=i===0?6:3
    c.strokeStyle=i===0?'#743426':color
    c.beginPath()
    c.arc(0,0,r,0,TAU)
    for (let j=0;j<4;j++) {
      c.moveTo(r-4,0)
      c.lineTo(r+7,0)
      c.rotate(Math.PI/2)
    }
    c.stroke()
  }
  dot(c,0,0,3,'#fff','#86281d',1.7)
  c.restore()
}
