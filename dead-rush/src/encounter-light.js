import { arc,bolt } from './divine-magic.js'
import { centers,lane } from './gates.js'

const {cos,sin,abs,max,min,PI}=Math
const sides=[-1,1], gold=0xffcf63,red=0xff3016,cyan=0x5ae6ff,purple=0xc780ff
const clamp=x=>max(0,min(1,x))
function foam(l,b,x,s,u,t,low){
  const n=low?7:14
  for(let j=0;j<=n;j++){
    const a=j/n,dx=(a-.5)*3.8,rim=sin(PI*a),wave=1.71+.4*sin(a*16+t*6)
    const y=.24+min(1,u*2)*wave*rim,z=s+.54*cos(a*5+5*t)
    l.trail(x+dx,.16,z+.62,x+dx,y,z,.49,0x1aa7f3,.78)
    l.star(x+dx,y,z,.51,.42,0x9af5ff,.87)
    if(!(j%3))b.add(8,x+dx,y*.7,z,.94,1.5,t+a,0x62ccf2,.34)
    if(!(j%2))l.trail(x+dx,y,z,x+dx*.84,y+.4+rim*.53,z-.7,.09,0xdefffc,.89)
  }
  l.light(x,s,2.05,3.69,0x23aaff,.54)
}
function coils(l,x,s,t,c,n){
  for(let j=0;j<n;j++)l.wave(x,s,(j*.39+.53+t*1.83)%2.13,c,.7,.74+j*.46)
}
function web(l,x,z,t,c,bright){
  for(let i=0;i<4;i++){
    const d=i%2?-1:1,y=i*.43+6.75
    l.line(x+2*d,y,12,x,.41,z,.112,c,.84)
    l.line(x,.41,z,x+d*1.35,2.52,6.32,.085,c,.74)
    if(bright)for(let j=0;j<4;j++){
      const v=(j*.25+t*.62)%1
      const u=x+2*d*v,h=.41+(y-.41)*v,s=z+(12-z)*v
      l.trail(u,h,s,u-d*.53,h-.33,s,.13,0xffb2d8,.86)
    }
  }
}

// Follow the same timestamps and lanes as the gameplay telegraphs. Keep
// travelling fronts clear of the player until just before the impact.
function attack(a,m,t,b,l,low){
  const {x,time,total,tag}=a
  const k=1-time/total,fast=1-clamp(time/.72)
  const s=11.86*(1-fast*fast)
  const pulse=.54+.42*sin(k*16)**2
  switch(m.type){
    case 'wrecker':
      for(const d of sides){
        l.line(x+d*1.13,.13,12,x+d*1.13,.13,.04,.19,gold,.66)
        l.star(m.x+d*1.56,2.12,m.s-1.8,.76,.72,d===Math.sign(x)?gold:0xc85435,pulse)
        l.trail(x+d*1.16,.28,s+3,x+d*1.16,.86,s,.31,0xff8822,.9)
      }
      break
    case 'pylon':{
      const y=6.21*(1-fast*fast)+.16
      for(const d of sides){
        l.line(m.x+d*3.14,5.8,m.s,x+d*1.31,y,1,.15,0xff8449,.88)
        l.line(x+d*1.31,y,1,x+d*1.31,y,11,.15,0xffd28a,pulse)
        if(!low)for(let j=0;j<6;j++)b.add(11,x+d*1.28,y-.14,1+j*1.87,.28,.59,d*.13,gold,pulse)
      }
      if(!x){
        l.line(x-1.31,.11,1,x,.11,10,.13,gold,pulse)
        l.line(x+1.31,.11,1,x,.11,10,.13,gold,pulse)
      }
      break
    }
    case 'ticker':{
      const u=2*PI*k
      arc(l,x,2.43,5.2,1.24,t,.126,gold,.77,PI/2,23)
      l.line(x,2.43,5.2,x+sin(u),2.43+cos(u),5.2,.19,gold,.96)
      for(let j=0;j<9;j++)b.add(11,x+(j%3-1)*1.13,5*(1-fast)+.32,j*1.31,.41,1.34,sin(t*4+j),0xfff1c9,.65)
      break
    }
    case 'newt':
      coils(l,x,2.1,t,0x57ffd5,3)
      if(m.dive>0)l.light(m.x,m.s,5.06,3.82,0x204c84,.8)
      if(fast>0)foam(l,b,x,s,k,t,low)
      break
    case 'gantry':{
      const y=1+7.6*(1-fast*fast),xx=x+3*(1-k)*sin(t*6)
      l.trail(m.x,7,m.s,xx,y,4,.16,gold,.88)
      l.wave(x,1.61,1.83,0xff7414,.93)
      b.add(7,xx,y,3,1.63,1.69,t*3,0xff6800,.85)
      l.fire(xx,y,3,1.65,2.52,t,red,.94)
      break
    }
    case 'centipede':
      for(let j=0;j<3;j++){
        const u=PI*.28+j*PI*.19,v=clamp((m.beat-j*.6)*3)
        l.star(m.x+cos(u)*4.4,1.61+4.32*sin(u),m.s,1.13,1.97,0xff6b22,v*pulse)
        l.wave(x,s+j*.78,1.91,0xff9708,.81,.51)
      }
      for(let j=-2;j<=2;j++)l.fire(x+j*.69,.51,s,.91,1.7,t+j,0xff3e10,k)
      break
    case 'lens':case 'queen':
      for(const d of sides){
        l.line(m.x+2*d,4.6,m.s-.63,x+d*1.55,.22,s,.13+fast*.14,purple,pulse)
        arc(l,x,.29,4,1.83+d*.25,d*t*2.2,.117,0xe299ff,.74,.34,19,PI*1.52)
      }
      break
    case 'whale':{
      const reverse=tag==='return',drawback=tag==='pull'
      const zz=reverse?2+fast*7:s
      l.line(x-1.87,.22,1,x-1.87,.23,11,.14,cyan,.84)
      if(drawback){
        for(let j=-3;j<=3;j++){
          const f=(t*1.86+j*.46)%1
          l.trail(x+j*.61,.15,1+6*f,x+j*.51,.88,3+8*f,.14,cyan,.87)
          b.add(8,x+j*.59,.43,2+9*f,.65,.84,t+j,0x4e7377,.52)
        }
        arc(l,m.x,3.15,m.s-2.42,2.13,t,.18,cyan,.68,PI/2,36)
      }else foam(l,b,x,zz,k,t,low)
      for(let i=0;i<6;i++){
        const f=reverse?5-i:i
        l.line(x+1.42,.29+.36*f,8,x+1.84,.29+.36*f,8,.136,cyan,k*6>i?1:.17)
      }
      break
    }

    case 'conductor':
      for(const d of sides){
        l.line(x+d*1.16,.14,12,x+d*1.16,.14,0,.16,gold,.94)
        l.trail(x+d*1.18,.41,s+3,x+d*1.18,.29,s,.34,gold,k)
        l.star(x+d*.8,.84,s,1.27,1.08,gold,k)
      }
      if(k>.43){
        b.add(9,x,1.7,s,3.44,2.92,0,0xdfffba,k*.56)
        l.line(x-1.44,2.84,s,x+1.44,2.84,s,.27,0xbdfad4,k)
        for(const d of sides)l.line(x+d*1.43,.25,s,x+d*1.43,2.84,s,.18,0xbdfad4,k)
      }
      break
    case 'smelter':{
      const y=7.56*(1-fast*fast)+.44
      for(let i=0;i<4;i++){
        const xx=x+(i-1.5)*.72
        l.trail(xx,y+1.88,1.82,xx,y,1.82,.46,0xff5013,k)
        l.star(xx,y,1.82,.71,.81,0xffca4d,k)
      }
      for(const d of sides)l.line(x+d*1.47,.13,1,x+d*1.47,.13,4.2,.17,gold,.89)
      break
    }
    case 'weaver':
      web(l,x,s*.43,t,0xff9ccf,true)
      if(fast>.3)for(let j=-2;j<=2;j++){
        b.add(11,x+j*.67,1.07,s,.41,2.19,-j*.41,0xff5a8f,.86)
      }
      break
    case 'choir':
      for(let i=0;i<3;i++){
        const u=(k+i*.17)%1
        arc(l,x,1.68,s+u*3.14,.56+u*1.38,0,.081+fast*.1,0x99fffa,.88,PI/2,22)
      }
      l.light(x,s,2.41,1.56,0x53dbc1,.42)
      break
    case 'wolves':{
      const moon=tag==='moon'||tag==='pounce'||!tag&&x>0
      const c=moon?0x508fff:0xff3421
      const dx=moon?1:-1
      for(let i=-1;i<=1;i++){
        l.trail(x+dx*1.61+i*.73,3.12,s+4,x+i*.71,.24,s,.32,c,.91)
        l.line(x+i*.69,.17,11,x+i*.72,.19,.82,.137,c,.93)
      }
      arc(l,m.x+dx*2.43,4.62,m.s,1.23+t%1*.22,t,.148,c,pulse,PI/2,32)
      l.star(x,.87,s,2.13,1.23,c,fast)
    }
  }
}

export function encounterLight(g,b,l,low){
  const m=g.boss
  if(!m||!m.encounter)return
  const t=g.time,x=m.x,z=m.s,beat=m.beat
  if(m.open>0){
    const f=min(1,m.open*3)
    l.wave(x,z,m.r+.44,gold,.77*f)
    for(const sign of sides)for(let i=0;i<4;i++){
      const u=x+sign*(m.r+.27+sin(t*3+i)*.22)
      l.trail(u,.21,z+i*.36,u,.8+2*((t*2+i*.25)%1),z+i*.36,.105,gold,f)
    }
  }
  if(m.reactor){
    const hot=m.loaded,waiting=m.nextRecoil>t
    const r=hot?2.12:1.81
    for(let j=0;j<10;j++){
      const a=t*1.61+j*.628
      const px=g.hero.x+cos(a)*r,pz=.4+sin(a)*r
      l.star(px,.51,pz,hot?.5:.19,hot?.84:.24,gold,waiting?.21:.86,t+a)
    }
    if(hot)l.trail(g.hero.x+.24,2.13,1.51,x,3.32,z,.26,gold,.93)
  }
  if(!m.sequence)return
  for(const a of g.danger)if(a.owner===m&&!a.inferno)attack(a,m,t,b,l,low)
  if(m.type==='smelter'&&m.stage<2&&beat>1.6&&beat<4.2){
    const shade=clamp((4.2-beat)*3)
    b.add(0,m.plate,.34,2.73,3.62,3.45,0,0x3a2016,.92*shade)
    l.wave(m.plate,2.73,1.94,0xff982f,.82*shade)
    if(m.stage===1&&beat<2.41){
      const k=centers[lane(g.hero.x)]
      l.trail(m.x,6,z,k,.12,2,.17,gold,.85)
      l.wave(k,2,1.2,gold,.82)
    }
  }
  if(m.type==='wolves'&&beat>1.42&&beat<2.94){
    const distance=2.76*(1-clamp((beat-1.42)*.92))
    for(const d of sides)arc(l,x+d*distance,3.4,z-2.3,.95,t*d,.142,d<0?red:cyan,.85,PI/2,24)
  }
  if(m.type==='conductor'&&m.skip&&beat<2.98){
    arc(l,-m.aim,2.42,6.5,.71,t,.1,gold,.84,PI/2,26)
  }
  if(m.type==='choir'&&m.windup>0){
    const step=beat<1.67?0:beat<3.1?1:2
    for(const p of centers){
      const high=p===(step===0?m.aim:step===1?-m.aim:0)
      const f=high?.9:.38
      const v=high?clamp((beat-[0,1.67,3.1][step])/1.45):.31
      l.trail(p,.2,5,p,.21+3.63*v,5,.53,high?0xff9925:cyan,f)
      for(let j=0;j<7;j++){
        l.line(p-.31,.3+j*.46,5,p+.31,.3+j*.46,5,.093,cyan,j/7<v?.85:.27)
      }
    }
  }
  if(m.type==='wrecker'){
    for(const n of g.targets)if(n.towed>0)l.line(x,1.42,z,n.x,.83,n.s,.13,0xffd653,.81)
  }
  if(m.type==='queen'&&m.windup>0){
    const dir=m.stage?1:-1
    for(const d of sides){
      const a=beat*dir*(m.stage>0&&d>0&&beat<1?-1:1)
      arc(l,x,4.49,z+.8,3.9+.36*d,a,.127,d===1?gold:purple,.82,.41,46,PI*1.61)
    }
  }
  if(m.type==='lens'&&m.windup>0)bolt(l,m.aim,1.1,7.1,m.x,4,z,.14,cyan,4+Math.floor(t*8),.79,0,8)
}


// Render danger edges in the label pass, after the bloom pass. On bright
// backgrounds the dark keyline remains legible even without colour cues.
export function readability(v,g){
  if(!g.danger.length)return
  const c=v.ctx,m=g.boss,u=v.unit
  const first=g.danger.reduce((p,q)=>p.time<q.time?p:q)
  const danger=g.danger.filter(a=>a.time<=first.time+.27)
  const safe=centers.filter(x=>danger.every(a=>abs(x-a.x)>a.r+.02))
  c.save()
  for(const a of g.danger){
    const ratio=1-a.time/a.total
    const color=a.time<=.48?'#ffe377':'#ff634a'
    const lo=a.x-a.r,hi=a.x+a.r
    const y0=v.py(.029),y1=v.py(7.13)
    const grad=c.createLinearGradient(0,y0,0,y1)
    grad.addColorStop(0,'#f3001459');grad.addColorStop(.43,'#ef02192e');grad.addColorStop(1,'#ec092009')
    c.fillStyle=grad
    c.beginPath()
    c.moveTo(v.px(lo,.029,0),y0);c.lineTo(v.px(hi,.029,0),y0)
    c.lineTo(v.px(hi,7.13,0),y1);c.lineTo(v.px(lo,7.13,0),y1)
    c.closePath();c.fill()
    for(const x of [lo,hi]){
      c.beginPath();c.moveTo(v.px(x,.029,0),y0);c.lineTo(v.px(x,7.13,0),y1)
      c.strokeStyle='#270209a6';c.lineWidth=4*u;c.stroke()
      c.strokeStyle=color;c.lineWidth=1.77*u;c.stroke()
    }
    if(abs(g.hero.x-a.x)<a.r){
      const s=.07,y=v.py(s),x=v.px(g.hero.x,s,0),r=v.scale(s)*.86
      c.beginPath();c.ellipse(x,y,r,r*.27,0,0,2*PI)
      c.strokeStyle='#250d0c';c.lineWidth=6*u;c.stroke()
      c.strokeStyle=color;c.lineWidth=(2+ratio)*u;c.stroke()
    }
  }
  if(safe.length===1){
    const s=1.02
    const x=v.px(safe[0],s,0),y=v.py(s),r=10*u
    c.beginPath();c.moveTo(x-r*1.24,y-r*.62);c.lineTo(x,y);c.lineTo(x+r*1.24,y-r*.62)
    c.strokeStyle='#052521';c.lineWidth=7*u;c.stroke()
    c.strokeStyle='#7dffcf';c.lineWidth=3.1*u;c.stroke()
  }
  if(m&&m.encounter&&(m.type==='conductor'||m.type==='choir')){
    for(const a of m.actions){
      if(!['1','2'].includes(a.tag)||a.at<m.beat)continue
      const x=v.px(a.x,4,.16),y=v.py(4,.16)
      c.fillStyle='#251401e0';c.strokeStyle='#ffe088';c.lineWidth=2*u
      c.beginPath();c.arc(x,y,13*u,0,2*PI);c.fill();c.stroke()
      v.text(a.tag,x,y,18*u,a.fired?'#ffdc78':'#faf5eb',true)
    }
  }
  c.restore()
}
