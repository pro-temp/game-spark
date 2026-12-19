import { MUZZLE, BASE, SEA, clamp } from './content.js'
import { TAU, dot, oval, star, shape, panel, gradient, paint, label } from './paint.js'
import { spotFactor } from './treasure.js'
import { treasureText } from './copy.js'
import { trajectory } from './aim.js'
import { drawMount } from './turrets.js'
import { surges } from './harbor.js'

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

function familiar(c,art,fx,team,t,kick){
  const a=surges[team.surge]
  const glow=[fx.show.violet,fx.show.cyan,fx.show.fire][team.surge]
  c.save()
  c.translate(-99,-145+Math.sin(t*4)*6-kick*17)
  c.drawImage(glow,-144,-144,288,288)
  const r=61+kick*17
  dot(c,0,0,r,'#231864a8',a.color,5)
  dot(c,0,0,r+5,null,'#fffcbb',2)
  for(let i=0;i<12;i++){
    const v=i*TAU/12-t
    const x=Math.cos(v),y=Math.sin(v)
    star(c,x*r,y*r,i%3===0?14:6,4,'#fffcce',v,.32,a.color,2)
    const f=(i*.36+t*.78)%1
    star(c,x*(r+f*44),y*(r+f*44),8*(1-f),4,a.color,t,.31)
  }
  c.drawImage(art['mate'+team.surge],-59,-68,118,118)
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
  if(!side&&team.gear.flag>=0){
    const x=b.x+b.w*.27,y=b.y+b.h*.52
    if(b.at(x,y)){
      c.save()
      c.translate(x,y)
      c.rotate(Math.sin(t*3.4)*.045)
      shape(c,[-38,-7,38,-7,38,91,0,71,-38,91],
        gradient(c,0,88,'#7931bc','#2a176a'),'#381438',5)
      shape(c,[-34,-5,34,-5,34,85,0,65,-34,85],null,'#ffce59',4)
      panel(c,-44,-10,88,9,4,'#ffd95d','#51203a',2)
      c.drawImage(art['ruler'+team.gear.flag],-31,2,62,62)
      c.restore()
    }
  }
  const path=trajectory(game,side,team.aim)
  const angle=Math.atan2(path.vy,Math.abs(path.vx))
  const active=game.side===side
  const kick=fx.recoil[side]
  const y=path.y-kick*2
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
  if(active&&team.surge>=0&&(game.phase==='aim'||game.phase==='flight'))familiar(c,art,fx,team,t,kick)
  c.save()
  c.translate(-39-kick*6,-27+Math.sin(t*3+side)*2)
  c.rotate(-kick*.13)
  if (side) c.scale(-1,1)
  c.drawImage(art[game.expression(side)],-46,-48,87,87)
  if (boss&&!game.level.ruler) c.drawImage(art.icon8,-19,-60,40,38)
  c.restore()
  if(team.gun===30){
    for(const wing of [-1,1]){
      c.save()
      c.translate(0,wing*58+2*Math.sin(t*4+wing))
      c.scale(.57,.57)
      c.globalAlpha=.9
      oval(c,0,22,62,16,'#9740f280','#ffef94',4)
      drawMount(c,team.gun,angle,t,fx.kicks[side],side,art)
      c.restore()
    }
  }else if(team.gun===4){
    for(let j=0;j<4;j++)oval(c,-10+j*3,31+7*j,42-j*7,10,'#e7faff','#8fcbea',1.5)
  }
  drawMount(c,team.gun,angle,t,fx.kicks[side],side,art)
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

export function drawCoasts(c,coast,width,theme,openSea) {
  for (const side of [0,1]) {
    if(side&&openSea)break
    c.save()
    if (side) {c.translate(width,0);c.scale(-1,1)}
    if(theme>=6)c.drawImage(coast,-226,BASE-(theme===8?19:15),636,178)
    else if(theme<3)c.drawImage(coast,-133,BASE-54,532,414)
    else c.drawImage(coast,-107,BASE-(theme===4?59:81),515,262)
    oval(c,189,BASE+1,153,9,'#58392d6c')
    c.restore()
  }
}

export function drawGalleon(c,game,t,motion){
  const {raid}=game
  const {image,x,y,w,h}=game.field.forts[1]
  const {top,bottom,target,hits}=raid
  const unlocked=hits>=target.goal
  const middle=(top+bottom)*.5
  const pulse=motion?Math.sin(t*5):0
  const trim=unlocked?'#83ffdf':'#ffdf43'
  c.save()
  c.drawImage(image,x,y,w,h)
  for(let j=0;j<3;j++){
    const wave=x+w*(.2+j*.31)
    oval(c,wave,SEA+1,90+8*Math.sin(j+t*2),5,'#fbf8cbe0')
    oval(c,wave,SEA+6,74,4,'#e8ffffbd')
  }
  const edge=x-12
  c.globalAlpha=game.actionable?.94:.65
  c.fillStyle=gradient(c,top,bottom,trim+'83',trim+'16',trim+'19',trim+'83')
  c.fillRect(edge,top,w+24,bottom-top)
  for(const pos of [top,bottom]){
    panel(c,edge,pos-1.7,w+24,3.4,1.7,trim,'#953812',1.4)
    for(const cx of [edge,x+w+12])star(c,cx,pos,12+pulse,4,'#fffad4',0,.43,'#ae4a12',2)
  }
  c.globalAlpha=1
  if(game.actionable){
    const sign=treasureText.mark(target.name,spotFactor)
    panel(c,x-115,middle-21,139,42,16,'#3b1828eb',trim,3)
    label(c,sign,x-46,middle+1,25,'#fffab7','#6c291a',4)
    for(let k=0;k<2;k++){
      const dx=x+32+6*pulse+18*k
      shape(c,[dx,middle-16,dx+20,middle,dx,middle+16,dx+5,middle],trim,'#923017',2)
    }
  }
  for(let j=0;j<9;j++){
    const u=motion?(t*.69+j*.47)%1:.45
    const v=(.29*j+.1)%1
    star(c,x+w*v,bottom-9-(bottom-top-18)*u,7*Math.sin(u*Math.PI)+1,4,'#ffffcd',t+j*.2,.27)
  }
  c.restore()
}

const seas=[
  ['#23dafccb','#0584c8','#183b70'],['#ffc760ba','#ad5254','#543865'],
  ['#adf7ffbd','#487cd1','#27295c'],['#6bf1dbb5','#1096c8','#1c3762'],
  ['#fa8353b8','#722957','#321a43'],['#5becffb5','#523dab','#170f37'],
  ['#35efe8ba','#0686b0','#234075'],['#4e93d8ad','#184786','#25265e'],['#ed87bfa2','#692894','#210d4f']
]
export function drawWater(c,rocks,t,left,right,theme) {
  // A shallow band of refraction covers the feet of both piers and cliffs.
  c.fillStyle=gradient(c,SEA,SEA+244,...seas[theme])
  c.beginPath()
  for (let i=Math.floor(left/10)*10-30;i<=right+30;i+=10) c.lineTo(i,SEA+Math.sin(i*.037+t*2.1)*3)
  c.lineTo(right+30,2000)
  c.lineTo(left-30,2000)
  c.closePath()
  c.fill()
  for (const rock of rocks) {
    if (rock.floating || rock.dormant || rock.x>right || rock.x+rock.w<left) continue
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
  if(theme===4||theme===5){
    const night=theme===5
    for(let j=0;j<8;j++){
      const x=(j*473.11+t*3)%(width+180)-90
      const y=100+j*97%260
      for(let k=0;k<6;k++){
        const a=(k*3.11+j*7)
        const dx=Math.cos(a)*k*21,dy=Math.sin(a)*42
        const f=Math.sin(t*2+a)
        c.globalAlpha=night?.68+.27*f:.20+.18*f
        star(c,x+dx,y+dy,4+f*2,4,night?'#dceaff':'#ffc79a',0,.18)
        if(night&&k){
          c.beginPath();c.moveTo(x+dx,y+dy)
          c.lineTo(x+Math.cos(a-3.11)*(k-1)*21,y+Math.sin(a-3.11)*42)
          paint(c,null,'#c7dbff5e',1)
        }
      }
    }
  }else if(theme<3){
  c.globalAlpha=.72
  balloon(c,391+Math.sin(t*.12)*32,251,.61,t)
  c.globalAlpha=.64
  balloon(c,width*.66+Math.sin(4+t*.09)*38,189,.41,t+2)
  c.globalAlpha=.87
  }
  if(theme<4||theme===6)for (let j=0;j<6;j++) {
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
  for (let j=0;j<(winter?92:theme===1?30:62);j++) {
    const a=j*42.37
    const phase=(t*(.08+.04*Math.cos(a))+j*.386)%1
    const x=((j*143.1+phase*460+Math.sin(phase*19+a)*33)%(width+100))-40
    const y=-100+phase*800
    c.globalAlpha=.38+.29*Math.sin(phase*5+a)
    if (winter) {
      dot(c,drift>0?x:width-x,y,1.9+Math.sin(a*11),'#f0fdff')
    } else if(theme===4||theme===8){
      c.save()
      c.translate(drift>0?x:width-x,SEA-phase*635)
      c.rotate(a+phase*4)
      oval(c,0,0,3,6,'#ff6e344a')
      oval(c,0,0,1.4,3,'#ffe76d')
      c.restore()
    } else if(theme===7){
      shape(c,[x,y,x+wind*.08,y+19,x+2,y],'#c1e9ff')
    } else if(theme===5||theme===6){
      star(c,x,SEA-phase*615,3.5+2*Math.sin(a+t*2),4,j%2?'#b2eeff':'#ffe882',a+phase*3,.2)
    } else if(theme===3){
      c.save()
      c.translate(drift>0?x:width-x,y)
      c.rotate(a+phase*17)
      c.scale(.3+Math.sin(t*2+a),1)
      c.beginPath();c.moveTo(0,7)
      c.quadraticCurveTo(-9,-3,-2,-7)
      c.lineTo(0,-4);c.lineTo(3,-7)
      c.quadraticCurveTo(7,0,0,7)
      paint(c,j%2?'#fff2ee':'#ff91b3','#ff789c',.8)
      c.restore()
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

export function drawCrystals(c,field,t,spotlight) {
  if(spotlight)for(const b of field.rocks){
    if(!b.floating||!b.anchor())continue
    const x=b.x+b.w*.5,y=b.y+b.h*.76
    dot(c,x,y,29+4*Math.sin(t*5),'#72f8ff40','#b5ffff',2)
    star(c,x,y,20,4,'#e1ffff',0,.24)
  }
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
  for(const path of game.guide.paths.slice(1)){
    const col=path.wing?'#f2bcff':path.shot===1?'#74faff':'#ffeb87'
    c.globalAlpha=.66
    for(let i=8;i<path.points.length;i+=4){
      const p=path.points[i]
      if(i<points.length&&Math.abs(points[i].y-p.y)<7&&Math.abs(points[i].x-p.x)<20)continue
      dot(c,p.x,p.y,3.5,col,'#13235f',1.3)
    }
    dot(c,path.x,path.y,8,null,col,2.8)
  }
  c.globalAlpha=1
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
