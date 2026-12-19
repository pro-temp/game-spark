import { SEA, breath, clamp } from './content.js'
import { TAU, dot, oval, star, shape, paint } from './paint.js'
import { ring, shine, clockwork, spray, rnd } from './spectacle.js'
import { lampCount, spellTime } from './tides.js'

const limit=n=>clamp(n,0,1)
const smooth=t=>{const f=limit(t);return f*f*(3-2*f)}
const accents=['#51fffb','#fff585','#ff8745']
const aura=['cyan','violet','fire']
const colors={swell:'#4affff',stone:'#ff9958',bolt:'#fff17f',sun:'#ff5c3b'}

// Seeded branches have no connection to the random stream used by the guns.
function lightning(c,x,y,X,Y,t,color,scale=1){
  const seed=Math.floor(t*22)*73
  const w=X-x,h=Y-y,len=Math.hypot(w,h)||1
  c.beginPath()
  c.moveTo(x,y)
  for(let i=1;i<=13;i++){
    const f=i/13
    const bend=i===13?0:scale*(rnd(seed+i)-.5)*78
    const u=x+w*f+bend*h/len,v=y+h*f-bend*w/len
    c.lineTo(u,v)
    if(i%4===2){
      const d=(i===6?-1:1)*scale
      c.lineTo(u+h/len*43*d,v-w/len*43*d)
      c.lineTo(u+h/len*59*d+w*.11,v-w/len*59*d+h*.11)
      c.moveTo(u,v)
    }
  }
  paint(c,null,color+'47',17*scale)
  paint(c,null,color,6.8*scale)
  paint(c,null,'#ffffee',3.1*scale)
}

function rays(c,x,y,f,color,count=24){
  if(f<0||f>=1)return
  c.save()
  c.translate(x,y)
  c.globalAlpha*=1-f*f
  for(let i=0;i<count;i++){
    c.rotate(TAU/count)
    const r=32+f*238
    const w=(1-f)*15+2
    shape(c,[r,-w,r+f*(117+209*rnd(i)),0,r,w],i%3?color:'#fff6bf')
  }
  c.restore()
}

// The rocks are already in the physics grid when the interlude begins.
// No projectile is in flight until the whole column is visible and at rest.
export function drawReef(c,game,sprite,motion){
  const b=sprite.body
  if(b.form!==game.tide.form)return
  if(game.phase!=='tide'||!motion){sprite.draw(c);return}
  const f=smooth((game.elapsed-.08)/.58)
  c.save()
  if(b.floating)c.translate(0,-(1-f)*(b.y+b.h+50))
  else c.translate(0,(1-f)*(SEA-b.y+15))
  sprite.draw(c)
  c.restore()
}

function quake(c,fx,game){
  const x=game.level.tide.x
  const t=game.elapsed
  if(game.tide.form!=='cloud')spray(c,fx,x,SEA,t/1.04,310,225,1)
  const top=game.tide.form==='cloud'?245:SEA-15
  for(let i=0;i<31;i++){
    const f=t*1.07-rnd(i+34)*.23
    if(f<=0||f>=1)continue
    const a=(i%2?-1:1)*(60+(90+146*rnd(i))*f)
    const y=top-4*f*(1-f)*(84+174*rnd(i+11))+f*124
    c.save()
    c.translate(x+a,y)
    c.rotate(i+t*(2+8*rnd(i)))
    c.globalAlpha=limit((1-f)*4)
    const r=4+rnd(i+122)*12
    shape(c,[0,-r,r,0,r*.6,r,-r*.9,r*.4,-r,-r*.67],'#38254c','#ffbd64',1.6)
    shape(c,[0,-r,r,0,-r*.3,r*.5],'#a0595c')
    c.restore()
  }
}

export function drawCrest(c,g,art,t,motion){
  const d=g.tide
  if(!d.door||d.broken||g.computer||g.interlude)return
  const gate=g.gates.find(a=>a.type===d.door)
  const {x,y}=gate
  c.save()
  c.translate(x-94,y+(motion?Math.sin(t*4)*4:0))
  oval(c,0,0,46,18,'#1b2476bd')
  c.drawImage(art.eye,-55,-35,110,70)
  star(c,-6,-7,9,4,'#fff',t,.2)
  c.restore()
}

function crown(c,fx,t,stage,full,motion){
  const accent=accents[stage]
  shine(c,fx[aura[stage]],0,0,378)
  c.save()
  c.globalAlpha*=.76
  ring(c,0,0,243,accent,3)
  ring(c,0,0,249,'#ffcb62',1.6)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6+t*.14
    ring(c,0,0,257,j%2?'#ffea81':accent,5,a,.31)
  }
  if(full||stage===2)clockwork(c,278,-t*.33,'#ffe597',30)
  if(motion&&stage===1)for(let i=0;i<3;i++){
    const a=t*.6+i*2.1
    lightning(c,235*Math.cos(a),235*Math.sin(a),235*Math.cos(a+1.5),235*Math.sin(a+1.5),t+i,'#cfabff',.83)
  }
  if(stage===2){
    for(let i=0;i<30;i++){
      const a=i*TAU/30+t*.35
      const r=273+18*Math.sin(a*9+t*4)
      shape(c,[251*Math.cos(a),251*Math.sin(a),r*Math.cos(a+.12),r*Math.sin(a+.12),
        251*Math.cos(a+.16),251*Math.sin(a+.16)],i%2?'#ff7b2a':'#ffe37b')
    }
  }
  c.restore()
}

function lanterns(c,fx,d,t){
  // The lit lanterns are tied to actual remaining lives, including during
  // a staggered volley. Sockets remain visible after the lamp is broken.
  for(let i=0;i<lampCount;i++){
    const a=-2.68+i*.28
    const x=253*Math.cos(a),y=249*Math.sin(a)+12+Math.sin(t*2+i)*4
    if(i<d.extinguished){
      dot(c,x,y,10,'#220f3d','#ef985b',2.4)
      continue
    }
    shine(c,fx.fire,x,y,53)
    shine(c,fx.art.lamp,x,y,22,32)
    if(i===d.extinguished)star(c,x+9,y-13,12+3*Math.sin(t*8),4,'#fffacd',t,.24)
  }
}

function charge(c,fx,type,size,t){
  const color=colors[type]
  c.save()
  const glow=type==='swell'?fx.cyan:type==='bolt'?fx.violet:fx.fire
  shine(c,glow,0,0,size*2.3)
  clockwork(c,size,t*-1.3,color,12)
  ring(c,0,0,size*.84,'#fff9dc',2,t*2,4.2)
  dot(c,0,0,size*.38,color)
  dot(c,0,0,size*.26,'#fff')
  if(type==='sun')shine(c,fx.art.blackSun,0,0,size*.84,size*.76)
  if(type==='stone')shine(c,fx.art.meteorite,0,0,size*.68,size*.65)
  for(let i=0;i<21;i++){
    const f=(i*.39+t*1.34)%1
    const r=size*(1.49-f*1.35)
    const a=i*2.39+t*.7
    star(c,Math.cos(a)*r,Math.sin(a)*r,7*f+1,4,i%2?'#fff':color,a,.22)
  }
  c.restore()
}

export function drawDragon(c,game,fx,t,motion){
  const d=game.tide,b=game.field.forts[1]
  const x=b.x+b.w*.5,y=b.y+b.h*.5
  const intro=game.phase==='arrival'
  const defeat=game.players[1].hp===0&&game.phase==='collapse'
  const age=game.elapsed
  const rise=intro&&motion?1-smooth((age-.14)/.88):0
  const sink=defeat&&motion?smooth((age-.86)/1.24):0
  const lift=(rise+sink)*507
  const full=intro||game.phase==='tide'&&d.changed
  const stage=d.stage
  if(!motion)t=0
  c.save()
  c.beginPath()
  c.rect(b.x-200,-280,b.w+400,SEA+284)
  c.clip()
  c.translate(x,y+lift)
  if(intro&&motion&&age>.77&&age<1.63)rays(c,0,0,(age-.77)/.86,'#ffdc94')
  crown(c,fx,t,stage,full,motion)
  c.drawImage(b.image,-b.w*.5,-b.h*.5,b.w,b.h)
  const mouth=game.level.width-breath.inset-x
  const accent=accents[stage]
  shine(c,fx[aura[stage]],mouth,breath.y-y,61+9*Math.cos(t*6))
  for(const i of [0,1]){
    const xx=-164+i*47,yy=-132-i*6
    shine(c,fx.fire,xx,yy,i?26:15,12)
    star(c,xx,yy,i?14:8,4,'#fffacd',0,.12)
  }
  const energy=motion?.5+.5*Math.cos(t*4.3):.45
  c.save()
  c.globalAlpha*=.4+.18*energy
  shine(c,fx[aura[stage]],-113,31,71+energy*23)
  c.restore()
  ring(c,-113,31,43+3*energy,accent,2.2,t,4.8)
  lanterns(c,fx,d,t)
  if(game.phase==='cpu'&&!d.broken){
    c.translate(mouth,breath.y-y)
    charge(c,fx,d.spell,45+63*smooth(age),t)
  }
  c.restore()
  for(let i=0;i<4;i++){
    const px=x-203+i*132
    oval(c,px,SEA+2,84+12*Math.cos(t*3+i),4,'#d0faff')
    oval(c,px+12,SEA+7,76,3,'#67dffd')
  }
  if(!motion)return
  if(intro){
    spray(c,fx,x,SEA,age/1.28,411,364,-1)
  }
  if(defeat){
    rays(c,x-65,y,age/.94,'#ffbd5e',32)
    if(age<1.57){
      const f=age/1.57
      for(let i=0;i<9;i++){
        const a=TAU*i/9
        const r=54+f*358
        const xx=x-44+Math.cos(a)*r,yy=y+Math.sin(a)*r-174*f+181*f*f
        const s=1-f*.88
        shine(c,fx.fire,xx,yy,90*s)
        star(c,xx,yy,41*s,5,'#ffe043',a+f*5,.43,'#fff9cc',3)
      }
    }
    spray(c,fx,x,SEA,(age-1.16)/1.49,418,374,-1)
    spray(c,fx,x-121,SEA,(age-1.59)/1.08,246,261,1,true)
  }
}

// Follow the skill to the player's walls before the slower cannon shells arrive.
export function spellFront(game){
  const t=limit((game.salvo.time-.12)/(spellTime-.12))
  const x=game.level.width-breath.inset
  return x-(x-253)*t
}

function breathBeam(c,fx,t,r,len){
  for(const [width,fill] of [[1.7,'#ff188039'],[1.21,'#7b03477d'],[.94,'#ff431cce'],[.56,'#ffd64b'],[.28,'#fffbdb'],[.09,'#ffffff']]){
    c.beginPath()
    for(const side of [-1,1]){
      for(let j=0;j<=32;j++){
        const k=side===1?32-j:j,x=len*k/32
        const swell=1+.21*Math.sin(k*2.6+t*32)+.14*Math.cos(x*.03+t*18)
        c.lineTo(x,side*r*width*swell*(1-k*.012))
      }
    }
    c.closePath()
    paint(c,fill)
  }
  for(let i=0;i<7;i++){
    const k=(i+.99-(t*2.43)%1)/7
    const h=r*(1.7-k)
    oval(c,k*len,0,14,h,null,i%2?'#ffc920db':'#fff391bf',4.5)
  }
  for(let i=0;i<33;i++){
    const f=1-(i*.357+t*1.75)%1
    const x=f*len,y=r*(.37+.95*rnd(i))*(i%2?1:-1)
    shape(c,[x,y-2,x+37+101*rnd(i+96),y*.86,x,y+3],i%3?'#fff793':'#fff')
  }
  shine(c,fx.fire,0,0,3.1*r)
  c.save()
  c.rotate(-t*2.63)
  shine(c,fx.art.blackSun,0,0,1.96*r,1.77*r)
  c.restore()
}

function attack(c,game,fx,t,left,span,motion){
  const d=game.tide,age=game.salvo.time
  const after=age-spellTime
  if(after>.77)return
  const target=spellFront(game)
  const f=limit(age/spellTime)
  const y=breath.y+38*f-111*Math.sin(f*Math.PI)
  const color=colors[d.spell]
  const w=game.level.width-breath.inset
  c.save()
  c.globalAlpha*=limit((.77-after)*2.2)
  if(!motion){
    dot(c,target,y,36,color,'#23214a',4)
    star(c,target,y,27,5,'#fff')
    c.restore()
    return
  }
  if(d.spell==='swell'){
    const wave=target+34
    const height=251+f*211
    c.save()
    c.translate(wave,SEA)
    c.scale(-1,1)
    c.drawImage(fx.art.surf2,-height*.87,-height*.94,height*1.5,height)
    c.drawImage(fx.art.surf3,-height*1.53,-145,height*1.4,176)
    c.restore()
    for(let i=0;i<32;i++){
      const a=(rnd(i)+t*1.27)%1
      const x=wave+425*a+68*rnd(i+37)
      const y=SEA-height*.8-121*a+370*a*a
      oval(c,x,y,4+12*a,3+4*a,i%2?'#afffff':'#ffffff')
    }
    if(after>-.09)spray(c,fx,264,SEA,(after+.09)/.92,490,310,-1,true)
  }else if(d.spell==='bolt'){
    lightning(c,target+64,-170,target,y,t,color,1.5)
    lightning(c,target-156,-80,target,y,t+.26,'#b7adff',.9)
    if(after>-.035){
      lightning(c,232,-90,160,578,t,'#fff786',2)
      lightning(c,178,-90,271,511,t+.3,'#f9ffff',1.2)
    }
  }else if(d.spell==='stone'){
    for(let j=5;j>=0;j--){
      const x=target+j*116
      const v=y-57*j+Math.sin(j*2.62)*94
      const size=j?35+22*rnd(j):98
      c.save()
      c.translate(x,v)
      c.rotate(-.43-j*.01)
      const tail=c.createLinearGradient(0,0,4*size,0)
      tail.addColorStop(0,'#ffed6e')
      tail.addColorStop(.26,'#fc6b19c6')
      tail.addColorStop(1,'#ff282900')
      shape(c,[0,-size*.81,4*size,0,0,size*.85],tail)
      for(let k=0;k<9;k++){
        const u=(k*.258+t*1.81)%1
        const a=size*(.51+u*3),b=size*(rnd(k+17)*1.95-1)
        shape(c,[a,b-4,a+42,b+7,a,b+4],k%2?'#ffaf3b':'#fff18e')
      }
      shine(c,fx.fire,0,0,size*1.6)
      c.rotate(age*5+j)
      shine(c,fx.art.meteorite,0,0,size,size*.95)
      c.restore()
    }
  }else{
    const end=Math.min(w,left+span+223)
    c.save()
    c.translate(target,y)
    c.rotate(Math.atan2(breath.y-y,w-target))
    const r=(.82+.2*Math.sin(t*37))*(46+32*f)
    const len=Math.max(0,end-target)
    breathBeam(c,fx,t,r,len)
    c.restore()
  }
  if(after<.26&&d.spell==='bolt'){
    c.save()
    c.translate(target,y)
    charge(c,fx,d.spell,52+36*f,t)
    c.restore()
  }
  if(after>=0)rays(c,target,378,after/.76,color,29)
  c.restore()
}

export function drawTempest(c,game,fx,t,left,span,motion){
  const d=game.tide
  if(game.phase==='tide'&&motion){
    quake(c,fx,game)
    if(d.changed&&game.elapsed>.74){
      const f=(game.elapsed-.74)/1.22
      rays(c,game.level.width-317,394,f,accents[d.stage],31)
    }
  }
  if(game.phase==='flight'&&game.computer&&d.spell&&!d.broken){
    attack(c,game,fx,t,left,span,motion)
  }
  if(game.phase==='flight'&&game.computer&&game.salvo.tap===2&&left<620){
    const x=370,y=381
    c.save()
    c.globalAlpha=motion?.55+.14*Math.sin(t*10):.62
    oval(c,x,y,66,199,'#00cfff6a','#9ffaff',5)
    oval(c,x,y,81,224,null,'#fff59c',2)
    shine(c,fx.cyan,x,y,169)
    c.globalAlpha=.95
    shine(c,fx.art.aegis,x,y,103,101)
    c.restore()
  }
  if(!motion)return
  if(game.phase==='cpu'&&d.broken){
    const f=limit(game.elapsed/.92)
    const x=game.level.width-(d.lamp?breath.inset:212),y=d.lamp?breath.y:327
    c.save()
    c.globalAlpha=limit((1-f)*1.7)
    const r=70+160*Math.sqrt(f)
    shine(c,fx.art.fracture,x,y,r)
    ring(c,x,y,33+230*f,'#9bfffa',5)
    c.restore()
  }
  if(d.flash!==undefined&&game.phase==='flight'&&!game.computer){
    const f=(game.salvo.time-d.flash)/.67
    if(f<1){
      const x=d.point.x,y=d.point.y
      c.save()
      c.globalAlpha=limit(1.5-f*1.5)
      const r=70+f*185
      ring(c,x,y,r,'#c2ffff',7)
      ring(c,x,y,r+13,'#fdea6d',3)
      shine(c,fx.cyan,x,y,201)
      shine(c,fx.art.fracture,x,y,110+f*128)
      shine(c,fx.art.eye,x,y,105,67)
      for(let j=0;j<9;j++){
        const a=j/9*TAU-f
        const ax=x+Math.cos(a)*r,ay=y+Math.sin(a)*r
        star(c,ax,ay,18,4,'#ffed8d',a,.3,'#fff',2)
      }
      c.restore()
    }
  }
  if(game.level.dragon&&!game.side&&game.phase==='collapse'){
    const f=limit(game.elapsed/2.48)
    c.save()
    c.globalAlpha=.52*Math.max(0,1-Math.abs(f-.47)*5)
    c.fillStyle='#ffecb6'
    c.fillRect(left,-440,span,1800)
    c.restore()
  }
}
