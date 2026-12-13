import { SEA, clamp, gateTypes, ammo } from './content.js'
import { TAU, dot, oval, star, shape, gradient, glowSprite, surface, label } from './paint.js'

function bolt(kind,red,charge) {
  const c=surface(264,76)
  c.scale(2,2)
  c.translate(113,19)
  const purple=kind===2
  const colors=charge===2 ? ['#ec142100','#ff3516b0','#ff9a10','#ffec53'] :
    charge===1 ? ['#00bfff00','#00c2e5ab','#14ffd7','#e2ffff'] :
    kind===4 ? ['#2c87ff00','#098bff88','#44ffff','#ffffff'] :
    kind===3 ? ['#e8191700','#ff291e88','#ff8614','#fff399'] :
    purple ? ['#6225ff00','#b928ff77','#ff8fff','#ffffff'] :
    red ? ['#ff3d1000','#ff4b1280','#ff9827','#fff989'] : ['#ff800000','#ff8a17a0','#ffe340','#fffeac']
  const flame=c.createLinearGradient(-110,0,-4,0)
  colors.forEach((col,j)=>flame.addColorStop(j/3,col))
  shape(c,[-113,0,-38,-7,-43,-4,-5,-12,2,0,-5,12,-35,5,-31,7],flame)
  shape(c,[-77,0,-3,-6,1,0,-3,6],gradient(c,-6,6,'#fffcc170','#fffed0','#fffcc170'))
  if (purple) {
    c.lineJoin='round'
    star(c,0,0,13,5,'#fa8eff',0,.54,'#481581',2.5)
    star(c,0,-1,9.4,5,'#fff6ff',0,.5)
  } else if (kind===3) {
    star(c,0,0,14,8,'#ff9e00',0,.7,'#982436',2)
    dot(c,0,0,8,'#fa3311','#ffec8a',2)
    star(c,1,-1,6,4,'#fff')
  } else if (kind===4) {
    shape(c,[-17,-10,5,-10,-1,-3,16,-3,-11,12,-5,3,-13,3], '#fff596','#1855a3',2.6)
    shape(c,[-12,-8,0,-8,-6,0,9,-1,-6,7,-2,1,-10,1],'#fff')
  } else if (kind===1) {
    shape(c,[-10,-10,17,0,-10,10],gradient(c,-10,10,'#89ceff','#fff','#4163aa'),'#17203e',2.5)
    shape(c,[-4,-8,1,-6,-4,8,-8,10],'#495880')
    shape(c,[5,-5,9,-3,4,5,1,6],'#495880')
    oval(c,-10,0,3,11,'#ffc437','#69302a',2.5)
  } else {
    dot(c,0,0,10.5,'#fff3bc','#ff8726',2)
    dot(c,0,0,9,gradient(c,-9,9,...(red ? ['#ffbf53','#e34319','#440e21','#ff7128']:['#9befff','#3764ce','#061139','#273873'])),'#161126',2.4)
    oval(c,-2,-5,4,2.1,'#fff')
    dot(c,5,-1,1.2,'#ffffffc0')
  }
  // Pre-filter the tiny fragments once and keep the full-size seed.
  const small=surface(66,19)
  small.imageSmoothingQuality='high'
  small.drawImage(c.canvas,0,0,66,19)
  return {full:c.canvas,small:small.canvas}
}

function explosion() {
  const c=surface(192,192)
  c.translate(96,96)
  const ring=(r,fill,stroke,w)=>{
    c.beginPath()
    for (let i=0;i<16;i++) {
      const a=i*TAU/16
      const size=r*(i%2 ? .54 : .86+Math.cos(i*3)*.13)
      c.lineTo(Math.cos(a)*size,Math.sin(a)*size)
    }
    c.closePath()
    c.fillStyle=fill
    c.fill()
    if (stroke) {
      c.strokeStyle=stroke
      c.lineWidth=w
      c.stroke()
    }
  }
  c.lineJoin='round'
  ring(94,'#ff8118','#d44307',4)
  ring(75,'#ffdf39')
  ring(54,'#fffeb7')
  dot(c,0,0,21,'#fff')
  return c.canvas
}

// At peak density thousands of the small fragments share a size. Rasterize
// those short trails in advance so each one is just a native-size blit.
function denseBolts(sprites,sx,sy,dir) {
  const w=Math.ceil(132*sx)+2,h=Math.ceil(100*sy)+2
  const atlas=surface(w*3,h*17)
  const dx=dir>0 ? w-19*sx-1 : 19*sx+1,dy=h/2
  for (let angle=-8;angle<=8;angle++) {
    for (const [i,bolt] of sprites.entries()) {
      atlas.setTransform(sx*dir,0,0,sy,w*i+dx,h*(angle+8)+dy)
      atlas.rotate(angle*.044)
      atlas.drawImage(bolt.small,-113,-19,132,38)
    }
  }
  return {image:atlas.canvas,w,h,dx,dy,sx,sy,sprites}
}

const rand=(min,max)=>min+Math.random()*(max-min)
const randomAngle=()=>rand(0,TAU)
const decay=(v,dt)=>Math.max(0,v-dt)
export class Effects {
  constructor() {
    this.prepareSprites()
    this.reset()
  }
  prepareSprites() {
    this.dense=null
    this.bolts=Array.from({length:ammo.length*2},(_,i)=>
      [0,1,2].map(charge=>bolt(i%ammo.length,i>=ammo.length,charge)))
    this.explosion=explosion()
    this.halo=glowSprite('255,182,30')
    this.flash=glowSprite('255,251,205')
  }
  reset() {
    this.bits=[]
    this.clouds=[]
    this.flashes=[]
    this.texts=[]
    this.chunks=[]
    this.gates=[]
    this.recoil=[0,0]
    this.blink=[0,0]
    this.tremor=0
    this.nextBurst=0
    this.nextSmoke=0
    this.nextSpark=0
    this.nextDamage=0
    this.damage=0
    this.t=0
    this.hits=0
  }
  chunk(image,x,y,w,h,defeat) {
    this.chunks.push({image,x,y,w,h,a:0,spin:rand(-7,7),vx:rand(-1,1)*(defeat?302:108),vy:defeat?rand(-495,-112):rand(-196,22)})
  }
  bitsAt(x,y,n,speed,palette,above=false) {
    const limit=Math.min(700-this.bits.length,n)
    for (let i=0;i<limit;i++) {
      const a=above?rand(-2.97,-.16):randomAngle()
      const s=speed*rand(.28,1.3)
      this.bits.push({
        x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.25,.8),
        r:rand(1.8,5.5), color:palette[i%palette.length], a, spin:rand(-11,11)
      })
    }
  }
  puff(x,y,size,kind) {
    if (this.clouds.length<85) this.clouds.push({x,y,r:size,t:0,life:rand(.35,.64),vx:rand(-78,78),vy:rand(-100,-52),kind})
  }
  burst(x,y,r,mode='fire') {
    this.flashes.push({x,y,r,a:randomAngle(),mode,t:0,life:r>70 ? .42 : .22})
  }
  message(x,y,text,color,size=28) {
    this.texts.push({x,y,text,color,size,t:0})
  }
  event(game,type,p,detail) {
    const {side}=game
    switch(type) {
      case 'release':
        this.recoil[side]=1
        this.burst(p.x,p.y,39,'muzzle')
        this.puff(p.x,p.y,18,'white')
        this.bitsAt(p.x,p.y,6,148,['#fff399','#ff9c1f','#fff'])
        this.tremor=Math.max(this.tremor,1.9)
        break
      case 'rock':
      case 'ground':
      case 'hit': {
        const hit=type==='hit'
        const shield=hit && detail
        const first=hit && !this.hits
        if (hit) {
          this.blink[1-side]=1
          this.damage=game.salvo.stats.damage
          this.hits++
        }
        if (first || this.nextBurst<=0) {
          this.burst(p.x,p.y,first?68:rand(33,60),shield?'shield':'fire')
          this.bitsAt(p.x,p.y,9,278,shield?['#68eaff','#fff']:['#ffe121','#ffc477','#fff8d0','#653138','#fe8616'])
          this.nextBurst=.019
          this.tremor=Math.min(first?6:4.5,this.tremor+1.4)
          if (this.nextSmoke<=0) {
            this.puff(p.x,p.y,rand(19,36),hit?'smoke':'dust')
            this.nextSmoke=.055
          }
        }
        if (hit && this.nextDamage<=0 && this.damage>0) {
          const delta=this.damage-this.shownDamage
          if (delta>0) this.message(clamp(p.x+rand(-38,38),75,game.level.width-75),p.y-34,'−'+delta,shield?'#98ffff':'#fff0a4',25)
          this.shownDamage=this.damage
          this.nextDamage=.18
        }
        break
      }
      case 'combo':
        this.message(p.x+game.dir*74,p.y+104,detail+' 连穿',gateTypes[p.type].color,33)
        this.bitsAt(p.x,p.y,30,256,[gateTypes[p.type].color,'#fff','#ffde34'])
        break
      case 'gate': {
        const color=gateTypes[detail.type].color
        if (!(this.gates[detail.id]>.8)) {
          this.bitsAt(p.x,p.y,21,213,[color,'#fff'])
          this.burst(p.x,p.y,38,'star')
          if (detail.type==='warp') this.bitsAt(detail.x,detail.y,15,172,[color,'#fff'])
        }
        this.gates[detail.id]=1
        break
      }
      case 'blast':
        if (detail>150 || this.nextBurst<=0) {
          this.burst(p.x,p.y,detail,'fire')
          this.bitsAt(p.x,p.y,30,380,['#ff6533','#fff388','#fff','#712636'])
          this.tremor=6
          this.nextBurst=.04
        }
        break
      case 'star':
        if (this.nextSpark<=0) {
          this.bitsAt(p.x,p.y,9,136,['#ffcaff','#fff','#e5a9ff'])
          this.burst(p.x,p.y,23,'star')
          this.nextSpark=.027
        }
        break
      case 'splash':
        if (this.nextBurst<=0) {
          this.bitsAt(p.x,SEA,10,259,['#eafcff','#b8efff','#71eaff'],true)
          this.nextBurst=.032
        }
        break
      case 'phase':
        if (p==='flight') {
          this.gates=game.gates.map(()=>0)
          this.hits=0
          this.damage=0
          this.shownDamage=0
          this.nextDamage=0
        }
        if (p==='collapse') {
          const b=game.field.forts[1-side]
          this.tremor=12
          for (let j=0;j<9;j++) {
            const x=b.x+rand(.13,.87)*b.w,y=b.y+rand(.34,.94)*b.h
            this.burst(x,y,rand(62,155))
            this.puff(x,y,72,'smoke')
            this.bitsAt(x,y,24,478,['#ffd346','#ff8228','#fffbc7'],true)
          }
        }
        break
    }
  }

  step(dt) {
    this.t+=dt
    this.nextBurst=decay(this.nextBurst,dt)
    this.nextSmoke=decay(this.nextSmoke,dt)
    this.nextDamage=decay(this.nextDamage,dt)
    this.nextSpark=decay(this.nextSpark,dt)
    this.tremor=decay(this.tremor,dt*21)
    for (let i=0;i<this.gates.length;i++) this.gates[i]=decay(this.gates[i],dt*3.3)
    for (let i=0;i<2;i++) {
      this.recoil[i]=decay(this.recoil[i],dt*10.5)
      this.blink[i]=decay(this.blink[i],dt*6)
    }
    for (const list of [this.bits,this.chunks,this.flashes,this.clouds,this.texts]) {
      let j=0
      for (const p of list) {
        if (list===this.bits || list===this.chunks) {
          p.x+=p.vx*dt
          p.y+=p.vy*dt
          p.vy+=966*dt
          p.a+=p.spin*dt
          if (list===this.bits) {
            p.life-=dt
            if (p.life<=0) continue
          }
          if (p.y>SEA+45) continue
        } else {
          p.t+=dt
          if (list===this.clouds) {
            p.x+=p.vx*dt
            p.y+=p.vy*dt
          }
          if (p.t>(list===this.texts ? .8 : p.life)) continue
        }
        list[j++]=p
      }
      list.length=j
    }
  }

  drawBack(c) {
    for (const p of this.chunks) {
      c.save()
      c.translate(p.x,p.y)
      c.rotate(p.a)
      c.drawImage(p.image,-p.w/2,-p.h/2,p.w,p.h)
      c.restore()
    }
    for (const p of this.clouds) {
      const q=p.t/p.life
      c.globalAlpha=.56*(1-q)
      const r=p.r*(1+q)
      const color=p.kind==='smoke'?'#4d465d':p.kind==='dust'?'#c09059':'#fff5da'
      dot(c,p.x,p.y,r*.83,color)
      dot(c,p.x-r*.48,p.y+r*.3,r*.6,color)
      dot(c,p.x+r*.52,p.y-r*.22,r*.57,color)
    }
    c.globalAlpha=1
  }

  drawShots(c,game,left,right) {
    if (!game.salvo) return
    const {live,kind,dir}=game.salvo
    const sprites=this.bolts[game.side*ammo.length+kind]
    const m=c.getTransform()
    const spacing=Math.max(.56,Math.min(1,Math.sqrt(175/live.length)))
    const sx=m.a*.48*spacing,sy=m.d*.48*spacing
    let dense=this.dense
    if (live.length>1100 && (!dense || dense.sprites!==sprites || dense.sx!==sx || dense.sy!==sy)) {
      dense=this.dense=denseBolts(sprites,sx,sy,dir)
    }
    let flat=false
    for (let i=0;i<live.length;i++) {
      const p=live[i]
      if (p.x<left-100 || p.x>right+100) continue
      const charge=p.blaze ? 2 : p.drill && kind!==1 ? 1 : 0
      const x=m.e+p.x*m.a,top=m.f+p.y*m.d
      if (live.length>1100 && p.depth>1 && p.age>=.1 && Math.abs(p.vy)<dir*p.vx*.38) {
        if (!flat) c.resetTransform()
        flat=true
        const {image,w,h,dx,dy}=dense
        const angle=clamp(Math.round(Math.atan2(p.vy,dir*p.vx)/.044),-8,8)
        c.drawImage(image,w*charge,h*(angle+8),w,h,Math.round(x-dx),Math.round(top-dy),w,h)
        continue
      }
      flat=false
      const s=p.depth===0 ? .98 : (p.depth===1 ? .69 : .48)*spacing
      const {vy}=p
      const v=Math.hypot(p.vx,vy)
      const cosine=dir*p.vx/v, sine=dir*vy/v
      const trail=Math.min(1,.2+p.age*8)
      c.setTransform(dir*cosine*m.a,dir*sine*m.d,-sine*m.a,cosine*m.d,x,top)
      const sprite=sprites[charge]
      c.drawImage(s*m.a<.55 ? sprite.small : sprite.full,-113*trail*s,-19*s,(113*trail+19)*s,38*s)
    }
    c.setTransform(m)
  }

  drawFront(c) {
    for (const p of this.flashes) {
      const f=p.t/p.life
      const s=p.r*(Math.min(1,.28+f*4))*(1-f*.13)
      c.save()
      c.translate(p.x,p.y)
      c.rotate(p.a)
      c.globalAlpha=1-f*f
      if (p.mode==='shield' || p.mode==='star') {
        star(c,0,0,s,6,p.mode==='shield'?'#98ffff':'#ff89ff',0,.34)
        dot(c,0,0,s*.45,'#fff')
      } else {
        c.drawImage(this.halo,-s*1.5,-s*1.5,s*3,s*3)
        c.drawImage(this.explosion,-s,-s,s*2,s*2)
        if (f<.4) {
          c.globalAlpha=1-f*2
          c.drawImage(this.flash,-s,-s,s*2,s*2)
        }
      }
      if (p.r>50) dot(c,0,0,s*(.55+f*.8),null,'#ffffb5',3*(1-f))
      c.restore()
    }
    for (const p of this.bits) {
      c.globalAlpha=clamp(p.life*5,0,1)
      const v=p.r*Math.cos(p.a), w=p.r*Math.sin(p.a)
      shape(c,[p.x+v,p.y+w,p.x-w*.57,p.y+v*.57,p.x-v,p.y-w,p.x+w*.57,p.y-v*.57],p.color)
    }
    c.globalAlpha=1
    for (const p of this.texts) {
      c.globalAlpha=Math.min(1,(.8-p.t)*3.5)
      const size=p.size*(1+.21*Math.sin(Math.min(1,p.t*6)*Math.PI))
      label(c,p.text,p.x,p.y-p.t*97,size,p.color,'#602436',5)
    }
    c.globalAlpha=1
  }
}
