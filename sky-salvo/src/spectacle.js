import { SEA, clamp } from './content.js'
import { TAU, dot, oval, star, shape, gradient, paint, glowSprite } from './paint.js'

const limit=n=>clamp(n,0,1)
export const rnd=i=>Math.sin(i*117.73+53.19)*.5+.5
const gold='#ffdd72'
const colors=['#ff3e7a','#ff8839','#ffe473','#3fffda','#3885ff','#cb83ff']
const lifetimes={
  release:.23,gate:.42,whale:1.52,breaker:1.05,eclipse:.45,eclipseHit:.87,mirror:1.75,
  lightning:.27,blackhole:.67,crown:1.86,bridge:2.28,rebirth:.8,rewind:1.28,
  break:.73,crack:.39,frost:.75,star:.7,mark:.94,wing:.74,
  blossom:.65,breach:.75,thunder:.38,thunderHit:.62,fortune:.8,paw:.29,pawHit:.58
}

export function ring(c,x,y,r,color,width=2,start=0,len=TAU){
  c.beginPath()
  c.arc(x,y,r,start,start+len)
  paint(c,null,color,width)
}

export function shine(c,img,x,y,w,h=w){
  c.drawImage(img,x-w,y-h,w*2,h*2)
}

export function clockwork(c,r,t,color,steps){
  ring(c,0,0,r,color,1.9)
  ring(c,0,0,r*.93,color,1.3)
  for(let i=0;i<steps;i++){
    const a=i/steps*TAU+t
    const x=Math.cos(a),y=Math.sin(a)
    const z=r*(i%3?.89:.80)
    c.beginPath();c.moveTo(x*z,y*z);c.lineTo(x*r*.928,y*r*.928)
    paint(c,null,color,i%3?1.5:3)
    if(i%6===0)star(c,x*r,y*r,r*.09,4,'#fffbe0',a,.41,color,1.9)
  }
}

// World-space spray. A fan of ballistic streamers breaks into loose droplets.
export function spray(c,fx,x,y,t,height,width,dir,crest=false){
  if(t<0||t>=1)return
  c.save()
  c.translate(x,y)
  c.scale(dir,1)
  const peak=Math.sin(Math.PI*Math.pow(t,.7))
  c.globalAlpha*=limit((1-t)*4)
  const frame=t<.13?0:t<.57?(crest?2:1):3
  const img=fx.art['surf'+frame]
  const w=width*2.38,h=w*img.height/img.width
  const drop=(1-peak)*h*.47
  c.save()
  c.beginPath();c.rect(-w,-h,w*2,h+9);c.clip()
  c.drawImage(img,-w*.5,drop-h*.906,w,h)
  c.restore()
  for(const side of [-1,1]){
    c.save()
    c.scale(side,1)
    for(let i=0;i<53;i++){
      const f=t*(.98+.65*rnd(i+90))-.22*rnd(i+33)
      if(f<=0||f>=1)continue
      const dx=width*(.06+rnd(i+2)*1.57)*f
      const dy=-height*(.24+rnd(i+180)*1.04)*4*f*(1-f)
      const r=(1.4+4*rnd(i+89))*(1-f*.66)
      if(i%9===0)star(c,dx,dy,r*2,4,'#fffde7',f,.24)
      else oval(c,dx,dy,r,r*1.54,i%3?'#e7ffff':'#5de1ff','#0a92ff8a',.85)
    }
    c.restore()
  }
  oval(c,0,0,width*(.4+t*.7),8+12*peak,'#4af5ff73','#ddffff',4)
  oval(c,0,2,width*(.25+t*.54),7,null,'#fff',2.7)
  c.restore()
}

// The four poses are drawn independently, with their nose and tail positions
// matched to the rising, gliding, diving and submerged phases of the leap.
function tide(c,fx,e,span){
  const {dir,t}=e
  const u=limit((t-.1)/1.06)
  const length=clamp(span*.59,336,459)
  const travel=Math.min(470,span*.41)
  const start=e.x-dir*travel
  const x=start+dir*u*(travel-length*.417)
  const apex=clamp((SEA+e.y+3)*.5-263,199,310)
  const y=SEA+75+(e.y-SEA-147)*u-Math.sin(u*Math.PI)*apex
  const at=SEA-24
  const s=limit((1.52-t)/.34)
  c.save()
  c.globalAlpha*=s
  const radius=97+Math.min(t,.5)*268
  for(let i=0;i<4;i++){
    const q=(t*1.8+i*.25)%1
    oval(c,start,at+3,radius*q,16*q,'#14caff23','#cffdffb0',1+4*(1-q))
  }
  shine(c,fx.cyan,start,at-40,radius,124)
  spray(c,fx,start,at,(t-.012)/.86,201,178,dir)
  c.save()
  c.beginPath();c.rect(x-560,-500,1120,at+510);c.clip()
  const index=u<.36?0:u<.68?1:u<1?2:3
  const img=fx.art['tidewhale'+index]
  const h=length*img.height/img.width
  const angle=index===0?-.29+u*1.42:index===1?-.27+(u-.36)*1.68:index===2?-.29+(u-.68)*1.4:.17
  const plunge=limit((t-1.16)/.36)
  const cy=y+plunge*plunge*395
  // Curving streams of foam and starlight connect the splash to the tail.
  for(let j=0;j<19;j++){
    const q=(j-9)*3
    const xx=x-dir*length*.23
    c.beginPath();c.moveTo(start-dir*(j*5),at)
    c.bezierCurveTo(start-dir*171+q,at-137+q,xx-dir*106,cy+78+q,xx,cy+26+q)
    paint(c,null,j%5===0?'#fff0acb8':j%2?'#41eaff52':'#d2ffff91',j%2?7:1.7)
  }
  c.translate(x,cy)
  c.scale(dir,1)
  c.rotate(angle)
  shine(c,fx.cyan,0,0,length*.69,h*.65)
  c.drawImage(img,-length*.5,-h*.5,length,h)
  for(let i=0;i<49;i++){
    const phase=(i*.413+t*1.65)%1
    const px=length*(.42-phase)
    const py=h*(rnd(i)*.84-.42)
    if(i%6===0)star(c,px,py,8*Math.sin(Math.PI*phase),4,'#fff7b9',t*3+.25,.17)
    else dot(c,px,py,1+1.64*rnd(113+i),'#fffde6')
  }
  c.restore()
  spray(c,fx,start+dir*65,at,(t-.16)/.9,129,127,dir)
  c.restore()
}

function breaker(c,fx,e,span){
  const {x,y,t,dir}=e
  spray(c,fx,x-dir*85,SEA-27,t/.92,357,269,dir,true)
  c.save()
  c.translate(x,y)
  c.scale(dir,1)
  const u=limit(t/.71)
  const reach=span*.86
  c.globalAlpha*=limit((1-t)*3)
  shine(c,fx.cyan,0,0,261*(1-u)+16)
  for(let i=0;i<4;i++)ring(c,0,0,14+u*(145+i*36),i%2?'#53caff':'#e0ffff',1+(1-u)*(i%2?12:6),-1.2+i*1.4+t,1.1)
  // The returning current runs back to the attacker's side.
  for(let i=0;i<36;i++){
    const q=limit(t*1.46-rnd(i+15)*.3)
    const dy=133*(rnd(i)-.5),px=-q*q*reach
    const py=dy+Math.sin(q*9+i%4)*21-Math.sin(Math.PI*q)*121
    const col=i%4?'#94ffff':gold
    c.beginPath();c.moveTo(px,py)
    c.quadraticCurveTo(px*.62,py+71,0,dy*.33)
    paint(c,null,col+'8b',1.6)
    if(i%4===0)star(c,px,py,12,4,'#ffffad',t,.29)
    else dot(c,px,py,2.5,'#f4ffff')
  }
  c.restore()
}

function vortex(c,fx,e,f){
  const eclipse=e.type==='eclipse'
  const r=(eclipse?114:70)*Math.sin(Math.pow(f,.85)*Math.PI)**.58
  const col=eclipse?'#ffa021':'#ec63ff'
  shine(c,eclipse?fx.fire:fx.violet,0,0,2*r)
  c.save()
  c.rotate(e.t*1.8)
  for(let i=0;i<25;i++){
    c.rotate(TAU/25)
    const a=r*(1.32+.75*rnd(i))
    c.beginPath();c.moveTo(r*.65,0)
    c.quadraticCurveTo(a,r*.8,a,-r*.56)
    paint(c,null,i%4?col+'a4':'#fff9da',1.5+rnd(i)*3)
    star(c,a,-r*.56,r*.052,4,'#fff2bb',e.t*2,.22)
  }
  c.restore()
  dot(c,0,0,r,'#160c2d',col,8)
  dot(c,0,0,r,null,'#fffeda',3)
  if(!eclipse){
    c.rotate(-.4)
    oval(c,0,0,r*1.93,r*.26,null,'#d181ff',8)
    oval(c,0,0,r*1.83,r*.22,null,'#fff',2)
  }else{
    c.save()
    c.rotate(-1.28*e.t)
    shine(c,fx.art.crest28,0,0,r*1.89)
    c.restore()
    clockwork(c,r*1.42,-e.t,'#ffeba9',36)
    shine(c,fx.ivory,Math.cos(f*6)*r,Math.sin(f*6)*r,r*.68)
  }
}

function fracture(c,e,f,frost){
  const tint=frost?'#79cefc':'#4bfcff'
  const r=76+f*115
  if(!frost)ring(c,0,0,r,'#9ef8ff',5-4*f)
  for(let j=0;j<19;j++){
    const a=TAU/19*j,dx=Math.cos(a),dy=Math.sin(a)
    const d=r*(.36+.71*rnd(j))
    c.save()
    c.translate(d*dx,d*dy+(frost?0:f*f*137))
    c.rotate(a+(!frost?f*j*.8:0))
    const h=(30+rnd(j+15)*54)*(.92-f*.52)
    shape(c,[-h*.6,0,-h*.12,-h*.17,h*.77,0,h*.02,h*.24],gradient(c,-h*.23,h*.24,'#defdff',tint,'#1663da'),'#d6fdff',1.6)
    shape(c,[-h*.6,0,-h*.12,-h*.12,h*.4,0],'#ffffffdb')
    if(j%2)star(c,h*.77,0,7,4,'#ffffff',a,.25)
    c.restore()
  }
}

function storm(c,t){
  for(let i=0;i<4;i++){
    const spread=(i-1.5)*.36
    const seed=13*i+Math.floor(t*26)
    c.beginPath()
    c.moveTo(0,0)
    for(let j=1;j<=22;j++){
      const y=-j*25,x=spread*j*18+64*rnd(j+seed)-32
      c.lineTo(x,y)
      if(j%4===0){c.lineTo(x+42,y-10);c.lineTo(x+53,y-51);c.moveTo(x,y)}
    }
    paint(c,null,'#7350ff8e',i===1?19:9)
    paint(c,null,i===1?'#67eeff':'#95ceff',i===1?10:4)
    paint(c,null,'#ffffff',i===1?5:1.6)
  }
}

function starburst(c,r,t,prism){
  for(let i=0;i<6;i++){
    c.save();c.rotate(i*TAU/6+t*.41)
    const length=r*(1.14+.12*Math.cos(i))
    shape(c,[0,-10,length*.62,-13,length,0,length*.68,13,0,7],prism?colors[i]+'bb':'#ff7c2080','#fffacc',2)
    star(c,length,0,r*.13,5,prism?colors[i]:gold,t,.6,'#fff',2)
    shape(c,[0,-3,length*.91,0,0,3],'#fffed9')
    c.restore()
  }
  star(c,0,0,r*.65,6,'#fff3bc',t*.41,.4,'#ffaa38',3)
}

function firebird(c,fx,t,size){
  const i=[0,1,2,1,0,3][Math.floor(t*9)%6]
  const img=fx.art['firebird'+i]
  const h=size*img.height/img.width
  shine(c,fx.fire,-.19*size,0,size*.64,h*.6)
  c.drawImage(img,-size*.65,-h*[.51,.51,.38,.38][i],size,h)
  for(let i=0;i<25;i++){
    const f=(t*2.2+i*.238)%1
    const px=-size*(.28+f*.62)
    const py=(rnd(i)*2-1)*size*.19+14*Math.sin(f*8)-37*f*f
    star(c,px,py,(1-f)*(4+7*rnd(i)),4,i%2?'#ffb528':'#fff6ae',f*2,.32)
  }
}

function crown(c,fx,e,f){
  const r=127+Math.sin(f*9)*7
  c.translate(0,32*Math.sin(Math.PI*f))
  shine(c,fx.fire,0,8,r*1.4,r*.91)
  c.save()
  c.scale(1,.25)
  clockwork(c,r,e.t,gold,36)
  c.restore()
  shine(c,fx.art.crest25,0,-22,112,96)
  for(let i=0;i<20;i++){
    const q=(e.t*1.2+i*.71)%1
    const x=(rnd(i)-.5)*204
    const y=25+q*277
    shape(c,[x-2,y,x,y-113,x+2,y],'#ffeb8291')
    star(c,x,y,6,4,'#ffefad',0,.36)
  }
}

function portal(c,fx,e,f){
  for(const a of [-1,1]){
    c.save()
    c.translate(a*96,a*22)
    shine(c,fx.cyan,0,0,134)
    clockwork(c,85,a*e.t,'#c7fcff',24)
    dot(c,0,0,79,'#114c9f92','#9efbff',1.5)
    c.scale(-a,1)
    c.rotate(Math.sin(e.t*3)*.15)
    shine(c,fx.art.crest26,0,0,82,72)
    for(let i=0;i<8;i++){
      const a=TAU*i/8
      star(c,44*Math.cos(a),44*Math.sin(a),5*Math.sin(f*Math.PI),4,'#ffffff',a,.26)
    }
    c.restore()
  }
}

function rainbow(c,fx,e,span){
  const r=Math.min(980,span)
  const dx=r*limit(e.t*1.2)
  for(let i=0;i<6;i++){
    const y=7*(i-2.5)
    c.beginPath();c.moveTo(0,y)
    c.quadraticCurveTo(dx*.5,y-58,dx,y+(435-e.y)*dx/r)
    paint(c,null,colors[i]+'bf',7)
  }
  shine(c,fx.ivory,0,0,132)
  shine(c,fx.art.crest27,0,0,108,94)
  for(let k=0;k<26;k++){
    const s=(e.t*.75+k*.292)%1
    star(c,dx*s,(435-e.y)*s-116*s*(1-s)+(rnd(k)-.5)*72,7,4,'#fffce5',s,.19)
  }
}

function rewind(c,fx,e,f){
  shine(c,fx.violet,0,0,185)
  const r=114
  clockwork(c,r*1.14,-e.t*.62,gold,48)
  shine(c,fx.art.crest29,0,0,r*1.03,r*1.06)
  for(const i of [1,2]){
    const a=-f*7*i
    c.save();c.rotate(a)
    shape(c,[-10,0,0,-5,i===1?63:88,0,0,5],gold,'#fff',1)
    c.restore()
  }
  dot(c,0,0,9,'#fffdf6','#bc7737',3)
  for(let i=0;i<38;i++){
    const u=(i*.46+e.t*1.66)%1
    const x=93+490*(1-u)
    const y=240*(rnd(i)-.5)
    shape(c,[x-16,y-3,x+113,y,x-16,y+3,x-21,y],'#e6adff81')
    star(c,x-13,y,8,4,'#fff8c2',2*u,.27)
  }
}

function shockwave(c,fx,t,f){
  const r=Math.sqrt(f)*317
  for(let i=0;i<28;i++){
    const a=i*TAU/28
    const dx=Math.cos(a),dy=Math.sin(a)
    const len=r*(.73+rnd(i)*.58)
    shape(c,[dx*.37*r-dy*6,dy*.37*r+dx*6,dx*len,dy*len,dx*.37*r+dy*6,dy*.37*r-dx*6],i%2?'#ff6732c2':'#fff5c9b3')
  }
  shine(c,fx.fire,0,0,r*1.17)
  ring(c,0,0,r,'#fff2af',6)
  ring(c,0,0,r*.87,'#ff6518',11)
  ring(c,0,0,r*.92,'#fffcd9',3)
  starburst(c,r*.72,t,false)
  shine(c,fx.ivory,0,0,r*.66)
}

export class Spectacle{
  constructor(art){
    this.art=art
    this.fire=glowSprite('255,140,23')
    this.cyan=glowSprite('47,226,255')
    this.violet=glowSprite('192,72,255')
    this.ivory=glowSprite('255,255,235')
    this.reset()
  }
  reset(){
    this.scenes=[]
    this.beacons=[]
    this.thunder=0
  }
  step(dt){
    this.thunder-=dt
    let i=0
    for(const e of this.scenes){
      e.t+=dt
      if(e.t<lifetimes[e.type])this.scenes[i++]=e
    }
    this.scenes.length=i
  }
  event(game,type,p,detail){
    if(type==='phase'){
      if(p==='flight'&&game.salvo.launched===0){
        this.beacons=[]
        this.frozen=false
      }
      return
    }
    const dir=game.dir
    const salvo=game.salvo
    if(type==='hit'){
      if(p.kind===5&&!this.frozen){
        this.frozen=true
        type='frost'
      }else if(salvo.gun===7&&salvo.stats.hits===1)type='mark'
      else if(salvo.gun===30&&salvo.stats.parts[p.shot].hits===1)type='wing'
      else return
    }
    if(!(type in lifetimes))return
    if(type==='fortune'&&!detail)return
    if(type==='lightning'){
      if(this.thunder>0)return
      this.thunder=.125
    }
    const e={type,t:0,x:p.x,y:p.y,dir,kind:p.kind,shot:p.shot}
    if(type==='release'){
      e.charge=detail
      e.angle=Math.atan2(p.vy,dir*p.vx)
      e.wing=p.wing
      if(!p.wing&&(p.kind===7||salvo.gun===19&&p.shot===2||salvo.gun===28)){
        this.beacons.push({shot:p.shot,kind:p.kind,gun:salvo.gun})
      }
    }else if(type==='gate'){
      e.tint=detail.type==='gold'?gold:detail.type==='jade'?'#6cffba':'#b8eeff'
      if(detail.twin)this.scenes.push({...e,type:'blossom'})
    }else if(type==='eclipse'){
      e.y=264
      e.x-=dir*60
    }else if(type==='crown'||type==='mirror'){
      const wall=salvo.impact.wall
      e.x=wall.x+wall.w*.5
      e.y=type==='crown'?177:360
    }
    this.scenes.push(e)
  }

  backdrop(c,left,span,motion){
    let shade=0
    for(const e of this.scenes){
      const f=e.t/lifetimes[e.type]
      if(e.type==='eclipse')shade=Math.max(shade,.69*Math.sin(f*2))
      if(e.type==='eclipseHit')shade=Math.max(shade,.59*(1-f))
      if(e.type==='whale')shade=Math.max(shade,.27*Math.sin(f*Math.PI))
      if(e.type==='rewind')shade=Math.max(shade,.32*Math.sin(f*Math.PI))
      if(e.type==='thunder')shade=Math.max(shade,.48*f)
      if(e.type==='thunderHit')shade=Math.max(shade,.48*(1-f))
    }
    if(shade>0){
      c.save();c.globalAlpha=shade*(motion?1:.55)
      c.fillStyle='#0d083c';c.fillRect(left-34,-520,span+68,1850)
      c.restore()
    }
  }

  // Keep the companion at the front of its own real wave. It never substitutes
  // for ballistics: delayed copies and floating turrets are separate shots.
  leaders(c,game,heads){
    const {salvo,dir}=game
    if(!salvo||game.phase!=='flight')return
    if(!salvo.launched&&salvo.load.n===1){
      const p=salvo.queue[0].paths[0]
      const f=limit(salvo.time/.32)
      c.save()
      c.translate(p.x,p.y);c.scale(dir,1);c.rotate(Math.atan2(p.vy,dir*p.vx))
      c.translate(68,0)
      c.globalAlpha=f
      clockwork(c,55-23*f,5*f,gold,24)
      shine(c,this.fire,0,0,60*f)
      star(c,0,0,24*f,8,'#fffcd7',f*2,.24)
      c.restore()
    }
    for(const b of this.beacons){
      const p=heads[b.shot]
      if(!p||p.delayed>0)continue
      c.save();c.translate(p.x,p.y);c.scale(dir,1)
      c.rotate(Math.atan2(p.vy,dir*p.vx)*.64)
      if(b.gun===28){
        shine(c,this.fire,0,0,74)
        dot(c,0,0,31,'#210c38','#ffb146',5)
        clockwork(c,42,salvo.time*4,'#ffe79e',18)
      }
      if(b.kind===7)firebird(c,this,salvo.time,187)
      else if(b.gun===19){
        c.globalAlpha=.84
        shine(c,this.cyan,-69,0,122,56)
        c.drawImage(this.art.tidewhale1,-165,-64,206,133)
      }
      c.restore()
    }
  }
  draw(c,span){
    for(const e of this.scenes){
      const f=e.t/lifetimes[e.type]
      if(e.type==='whale'){tide(c,this,e,span);continue}
      if(e.type==='breaker'){breaker(c,this,e,span);continue}
      c.save()
      c.translate(e.x,e.y);c.scale(e.dir,1)
      c.globalAlpha=limit((1-f)*2.6)
      switch(e.type){
        case 'paw':
          shine(c,this.fire,-82*(1-f),-301*(1-f*f),127)
          shine(c,this.art.evo0,-82*(1-f),-301*(1-f*f),98,98)
          break
        case 'pawHit':
          ring(c,0,0,34+139*Math.sqrt(f),gold,11*(1-f))
          shine(c,this.fire,0,0,182)
          shine(c,this.art.crest30,0,0,124,111)
          break
        case 'fortune':{
          const r=98*limit(f*4)
          c.translate(f*325,-44-45*Math.sin(f*Math.PI))
          shine(c,this.fire,0,0,165)
          clockwork(c,r,f*TAU,gold,18)
          shine(c,this.art.bell3,0,0,r*1.42,r)
          break
        }
        case 'blossom':{
          const r=58+106*Math.sqrt(f)
          c.globalAlpha=1-f
          shine(c,this.violet,0,0,168)
          for(let j=0;j<10;j++){
            const a=j*TAU/10+f*1.6,x=Math.cos(a)*r,y=Math.sin(a)*r
            oval(c,x,y,26*(1-f),26*(1-f),colors[j%6]+'75','#fff8eb',2)
            star(c,x,y,19*(1-f),5,'#fff6c9',a,.46,'#9c49d9',2)
          }
          starburst(c,86*limit(f*5),e.t,true)
          break
        }
        case 'breach':
          spray(c,this,0,57,f,172,108,1,true)
          shine(c,this.cyan,94*f,0,126)
          for(let j=0;j<3;j++)oval(c,120*f-j*32,0,20,78-14*j,null,'#daffff',5*(1-f))
          break
        case 'thunder':
          clockwork(c,153-96*f,4*f,gold,24)
          shine(c,this.fire,0,0,120*f)
          shine(c,this.art.crest30,0,0,49+f*22)
          break
        case 'thunderHit':
          if(f<.54)storm(c,e.t)
          for(let j=-1;j<2;j++){
            const length=258*limit(f*7)
            const x=j*32
            shape(c,[x+124,-161,x+89,-83,x+123,-95,x+102-length*.85,-143+length,x+77,-65,x+59,-59],
              '#fff9b0','#ffae17',4)
          }
          ring(c,0,0,42+Math.sqrt(f)*160,gold,9*(1-f))
          shine(c,this.ivory,0,0,150*(1-f))
          break
        case 'release':{
          c.rotate(e.angle)
          const sz=e.wing?.53:e.charge===1?1.35:e.charge===2?.99:.86
          c.scale(sz,sz)
          c.globalAlpha=1-f
          shine(c,this.fire,20,0,96,66)
          const l=80+f*127
          shape(c,[0,0,29,-28,53,-14,l*.75,-24,l*.57,-6,l,0,l*.42,13,l*.6,29,25,16],
            gradient(c,-18,19,'#ff6a19','#fffca1','#ff9e30'),'#ffe370',2)
          shape(c,[-3,0,22,-13,l*.83,0,16,9],'#ffffea')
          oval(c,f*95,0,6+20*f,16+f*49,null,'#fff5be',4)
          break
        }
        case 'gate':
          c.globalAlpha=1-f
          oval(c,0,0,20+f*43,41+f*101,null,e.tint,9*(1-f))
          oval(c,0,0,20+f*44,46+f*110,null,'#fff',3*(1-f))
          for(let j=0;j<7;j++){
            const y=(j-3)*27
            shape(c,[11,y*.18,1,y*.28,f*(169+43*rnd(j)),f*y],e.tint+'ae')
          }
          break
        case 'lightning':storm(c,e.t);shine(c,this.violet,0,0,110);break
        case 'blackhole':
        case 'eclipse':vortex(c,this,e,f);break
        case 'eclipseHit':shockwave(c,this,e.t,f);break
        case 'rebirth':shine(c,this.fire,0,0,137);starburst(c,149*Math.sqrt(f),e.t,false);break
        case 'crown':crown(c,this,e,f);break
        case 'mirror':portal(c,this,e,f);break
        case 'bridge':rainbow(c,this,e,span);break
        case 'rewind':rewind(c,this,e,f);break
        case 'frost':
        case 'break':fracture(c,e,f,e.type==='frost');break
        case 'crack':
          ring(c,0,0,21+Math.sqrt(f)*129,'#fff3af',6*(1-f))
          shine(c,this.fire,0,0,85)
          break
        case 'mark':
          ring(c,0,0,60,gold,6,-2,4)
          star(c,42,-47,13,4,'#fff06c',f,.35)
          break
        case 'wing':{
          const r=60+f*79
          clockwork(c,r,e.t*3,'#f7c9ff',24)
          for(let j=0;j<3*(e.shot+1);j++){
            const a=TAU*j/9-e.t*4
            shine(c,this.art.crest30,Math.cos(a)*r,Math.sin(a)*r,31)
          }
          if(e.shot===2&&f>.3)shine(c,this.art.crest25,0,-51,102,88)
          break
        }
        case 'star':
          if(e.kind===9)starburst(c,Math.sqrt(f)*122,e.t,true)
          else star(c,0,0,33+f*61,5,null,e.t,.5,'#f6bbff',4)
          break
      }
      c.restore()
    }
  }
}
