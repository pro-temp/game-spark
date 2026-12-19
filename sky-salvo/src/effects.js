import { combat } from './copy.js'
import { Spectacle } from './spectacle.js'
import { sample } from './fans.js'
import { SEA, clamp, gateTypes, ammo } from './content.js'
import { TAU, dot, oval, star, shape, gradient, glowSprite, surface, label } from './paint.js'

const rareTrail=[
  ['#1649ed','#47f3ff','#f6fcff'],['#4714c9','#c678ff','#ffe850'],['#d92715','#ff772a','#ffef39'],
  ['#380693','#ce57ff','#fff8a9'],['#712afa','#24fcff','#fff78a'],['#1e3ad8','#19d7f5','#ffec89']
]

function bolt(kind,red,charge,art) {
  const c=surface(264,76)
  c.scale(2,2)
  c.translate(113,19)
  const purple=kind===2
  const tail=rareTrail[kind-5]
  const colors=tail&&!charge?[tail[0]+'00',tail[0]+'ad',tail[1],tail[2]]:charge===2 ? ['#ec142100','#ff3516b0','#ff9a10','#ffec53'] :
    charge===1 ? ['#00bfff00','#00c2e5ab','#14ffd7','#e2ffff'] :
    kind===4 ? ['#2c87ff00','#098bff88','#44ffff','#ffffff'] :
    kind===3 ? ['#e8191700','#ff291e88','#ff8614','#fff399'] :
    purple ? ['#6225ff00','#b928ff77','#ff8fff','#ffffff'] :
    red ? ['#ff3d1000','#ff4b1280','#ff9827','#fff989'] : ['#ff800000','#ff8a17a0','#ffe340','#fffeac']
  const flame=c.createLinearGradient(-110,0,-4,0)
  colors.forEach((col,j)=>flame.addColorStop(j/3,col))
  shape(c,[-113,0,-38,-7,-43,-4,-5,-12,2,0,-5,12,-35,5,-31,7],flame)
  shape(c,[-77,0,-3,-6,1,0,-3,6],gradient(c,-6,6,'#fffcc170','#fffed0','#fffcc170'))
  if(kind>=5){
    for(const d of [-1,1]){
      shape(c,[-106,d*4,-31,d*9,-39,d*5,0,d*9,-11,d*6],tail[1]+'bf')
      star(c,-45,d*5,4.6,4,'#fffde8',0,.19)
    }
    c.drawImage(art['icon'+ammo[kind].icon],-18,-18,36,36)
  }else if (purple) {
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
  // Fragments get a luminous core instead of a repeated full-size item icon.
  const stream=surface(132,38)
  stream.translate(113,19)
  const streak=stream.createLinearGradient(-111,0,1,0)
  colors.forEach((col,j)=>streak.addColorStop(j/3,col))
  shape(stream,[-113,0,-11,-6,6,0,-10,6],streak)
  shape(stream,[-75,0,-2,-2,4,0,-2,2],colors[3])
  dot(stream,0,0,5,colors[2],'#fff7b8',1.2)
  dot(stream,1,0,3,'#fff')
  if(kind===9||kind===2)star(stream,0,0,10,4,'#fffff2',0,.28)
  return {full:c.canvas,small:small.canvas,stream:stream.canvas}
}

// At peak density thousands of the small fragments share a size. Rasterize
// those short trails in advance so each one is just a native-size blit.
function denseBolts(sprites,sx,sy,dir) {
  const w=Math.ceil(132*sx)+2,h=Math.ceil(119*sy)+2
  const atlas=surface(w*3,h*25)
  atlas.globalAlpha=.55
  const dx=dir>0 ? w-19*sx-1 : 19*sx+1,dy=h/2
  for (let angle=-12;angle<=12;angle++) {
    for (const [i,bolt] of sprites.entries()) {
      atlas.setTransform(sx*dir,0,0,sy,w*i+dx,h*(angle+12)+dy)
      atlas.rotate(angle*.044)
      atlas.drawImage(bolt.stream,-113,-19,132,38)
    }
  }
  return {image:atlas.canvas,w,h,dx,dy,sx,sy,sprites}
}

const rand=(min,max)=>min+Math.random()*(max-min)
const randomAngle=()=>rand(0,TAU)
const decay=(v,dt)=>Math.max(0,v-dt)
export class Effects {
  constructor(art) {
    this.show=new Spectacle(art)
    this.prepareSprites()
    this.reset()
  }
  prepareSprites() {
    this.dense=null
    this.bolts=Array.from({length:ammo.length*2},(_,i)=>
      [0,1,2].map(charge=>bolt(i%ammo.length,i>=ammo.length,charge,this.show.art)))
    this.bursts=Array.from({length:6},(_,i)=>this.show.art['burst'+i])
    this.halo=glowSprite('255,182,30')
    this.flash=glowSprite('255,251,205')
  }
  reset() {
    this.show.reset()
    this.kicks=[[0,0,0],[0,0,0]]
    this.slow=0
    this.bits=[]
    this.clouds=[]
    this.flashes=[]
    this.texts=[]
    this.coins=[]
    this.chunks=[]
    this.gates=[]
    this.recoil=[0,0]
    this.blink=[0,0]
    this.tremor=0
    this.shock=null
    this.nextBurst=0
    this.nextSmoke=0
    this.nextSpark=0
    this.nextDamage=0
    this.damage=0
    this.pending=null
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
    this.flashes.push({x,y,r,a:randomAngle(),mode,t:0,life:r>70 ? .51 : mode==='muzzle'?.17:.34})
  }
  message(x,y,text,color,size=28) {
    this.texts.push({x,y,text,color,size,t:0})
  }

  scatterCoins(p,n){
    for(let i=0;i<n&&this.coins.length<34;i++){
      this.coins.push({x:p.x,y:p.y,vx:rand(-345,244),vy:rand(-635,-320),
        spin:rand(11,19),r:rand(11,21),t:0,life:rand(.6,.98)})
    }
  }
  flush(){
    if(!this.pending)return
    const {x,y,shield,heavy}=this.pending
    const delta=this.damage-this.shownDamage
    if(delta>0)this.message(x,y,'−'+this.battle.damageDigits(delta),shield?'#98ffff':'#fff0a4',heavy?39:28)
    this.pending=null
    this.shownDamage=this.damage
  }
  event(game,type,p,detail) {
    const {side}=game
    this.show.event(game,type,p,detail)
    switch(type) {
      case 'over':
        this.shock={x:p.x,y:p.y,t:0}
        this.slow=Math.max(this.slow,.105)
        this.tremor=Math.max(this.tremor,9)
        this.bitsAt(p.x,p.y,72,561,['#ff984a','#fff975','#fff','#fc5311'])
        this.burst(p.x,p.y,149,'fire')
        break
      case 'dispel':
        this.burst(p.x,p.y,152,'star')
        this.bitsAt(p.x,p.y,58,414,['#32edff','#baffff','#edfff2','#ffe09b'])
        this.slow=.071
        this.tremor=6
        break
      case 'extinguish':
        this.scatterCoins(p,12)
        this.bitsAt(p.x,p.y,72,509,['#ff7317','#ffe841','#fff7cd','#f32c50'],true)
        this.burst(p.x,p.y,135,'fire')
        this.tremor=9
        break
      case 'spell':
        this.message(p.x,p.y-132,'−'+game.damageDigits(detail),'#ffdf78',43)
        this.burst(p.x,p.y,178,'star')
        this.bitsAt(p.x,p.y,81,505,['#fff','#ffecc1','#fb602e','#f43477'])
        this.blink[0]=1
        this.slow=.095
        this.tremor=11
        // Spell damage has its own readout. The next pellet starts fresh.
        this.flush()
        this.shownDamage=game.salvo.stats.damage
        this.damage=this.shownDamage
        break
      case 'weak':
        this.message(p.x-88,p.y-147,combat.weak,'#ffdf55',40)
        this.burst(p.x,p.y,134,'star')
        this.bitsAt(p.x,p.y,51,430,['#ffc028','#ffe4a2','#ff718f','#fff'],true)
        this.slow=.095
        this.tremor=8
        break
      case 'unlock':
        this.scatterCoins(p,22)
        this.burst(p.x,p.y,118,'star')
        this.bitsAt(p.x,p.y,55,424,['#ffffe8','#ffb22b','#ffef3d','#ff7610'],true)
        this.tremor=7
        this.slow=.086
        break
      case 'treasure':
        this.scatterCoins(p,6)
        break
      case 'fortune':
        this.scatterCoins(p,detail?22:8)
        this.bitsAt(p.x,p.y,detail?46:19,308,['#ffac1e','#fff9cc','#ff6161','#fff'])
        this.message(p.x+110,p.y+(detail?108:-69),detail?combat.lucky:combat.bell,'#ffe25f',detail?38:29)
        if(detail)this.slow=.085
        break
      case 'release':
        this.recoil[side]=1
        this.kicks[side][p.shot]=1
        if(p.wing)break
        this.burst(p.x,p.y,detail===1?64:42,'muzzle')
        this.puff(p.x,p.y,18,'white')
        this.bitsAt(p.x,p.y,6,148,['#fff399','#ff9c1f','#fff'])
        this.tremor=Math.max(this.tremor,detail===1?5.5:detail===2?3.4:2.8)
        break
      case 'break':
        this.message(p.x-40*game.dir,p.y-83,combat.shieldBreak,'#88fcff',37)
        this.bitsAt(p.x,p.y,40,338,['#51dcff','#fff','#abfcff'],true)
        this.tremor=7
        this.slow=.068
        break
      case 'saved':
        this.message(p.x-30*game.dir,p.y-75,combat.survive,'#ffef8e',31)
        break
      case 'boon':
        this.message(p.x,p.y-65,detail,'#ffc6f1',28)
        break
      case 'bonus':
        if(detail>=100)this.message(p.x,p.y-115,combat.bonus(game.damageDigits(Math.floor(detail))),'#ffc68b',25)
        break
      case 'crack':
        this.tremor=7.5
        this.slow=.046
        this.bitsAt(p.x,p.y,24,369,['#fff0b5','#efa12c','#642638','#412b3a'],true)
        break
      case 'breaker':
      case 'pawHit':
      case 'thunderHit':
      case 'eclipseHit':{
        this.tremor=10
        this.slow=.082
        this.blink[1-side]=1
        this.flush()
        const amount=game.salvo.stats.damage-this.shownDamage
        if(amount>0){
          const damage=game.damageDigits(amount)
          const title=type==='thunderHit'?combat.thunder(damage):type==='pawHit'?combat.paw(damage):'−'+damage
          this.message(p.x-18*game.dir,p.y-90,title,type==='breaker'?'#85faff':'#ffe164',43)
        }
        if(type==='breaker'&&detail>0)this.message(p.x-game.dir*182,p.y+33,combat.shield(detail),'#cfffff',29)
        this.bitsAt(p.x,p.y,82,470,type==='breaker'?['#e6ffff','#89f5ff','#fffbc1']:['#fff6c7','#ff9639','#e83125'],true)
        this.shownDamage=game.salvo.stats.damage
        break
      }
      case 'rock':
      case 'ground':
      case 'hit': {
        const hit=type==='hit'
        const shield=hit && detail
        const first=hit && !this.hits
        if(first){
          this.slow=game.salvo.load.n===1?.064:.037
          this.tremor=game.salvo.load.n===1?7.4:5
        }
        if (hit) {
          this.blink[1-side]=1
          this.damage=game.salvo.stats.damage
          this.hits++
          if(game.port&&!side&&game.salvo.stats.hits>=this.nextCoins){
            this.scatterCoins(p,first?6:3)
            this.nextCoins=Math.max(90,Math.ceil(game.salvo.stats.hits*1.55))
          }
        }
        if (first || this.nextBurst<=0) {
          const heavy=hit&&game.salvo.load.n===1
          this.burst(p.x,p.y,first?(heavy?122:82):rand(41,68),shield?'shield':'fire')
          this.bitsAt(p.x,p.y,9,278,shield?['#68eaff','#fff']:['#ffe121','#ffc477','#fff8d0','#653138','#fe8616'])
          this.nextBurst=heavy?.059:.035
          if(this.tremor<4.5)this.tremor=Math.min(4.5,this.tremor+1.4)
          if (this.nextSmoke<=0) {
            this.puff(p.x,p.y,rand(19,36),hit?'smoke':'dust')
            this.nextSmoke=.055
          }
        }
        if(hit&&this.damage>this.shownDamage&&!this.pending){
          const heavy=game.salvo.load.n===1
          this.pending={x:clamp(p.x+rand(-38,38),85,game.level.width-85),y:p.y-49,shield,heavy}
          this.nextDamage=heavy?.35:.155
        }
        break
      }
      case 'combo':
        this.message(p.x+game.dir*74,p.y+104,combat.combo(detail),gateTypes[p.type].color,33)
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
      case 'whale':
      case 'paw':
      case 'thunder':
      case 'eclipse':
        this.flush()
        break
      case 'phase':
        if(p!=='flight')this.flush()
        if(p==='tide'){
          this.tremor=game.tide.changed?10:6
          this.bitsAt(game.level.tide.x,SEA,48,502,['#a4fff9','#fff','#99678f'],true)
        }
        if (p==='flight'&&game.salvo.launched===0) {
          this.battle=game
          this.gates=game.gates.map(()=>0)
          this.hits=0
          this.damage=0
          this.shownDamage=0
          this.nextDamage=0
          this.nextCoins=1
        }
        if (p==='collapse') {
          const b=game.field.forts[1-side]
          if(game.port&&!side)this.scatterCoins({x:b.x+b.w*.5,y:b.y+b.h*.55},18)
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
    if(this.shock&&(this.shock.t+=dt)>.53)this.shock=null
    this.show.step(dt)
    this.slow=decay(this.slow,dt)
    this.nextBurst=decay(this.nextBurst,dt)
    this.nextSmoke=decay(this.nextSmoke,dt)
    this.nextDamage=decay(this.nextDamage,dt)
    if(!this.nextDamage)this.flush()
    this.nextSpark=decay(this.nextSpark,dt)
    this.tremor=decay(this.tremor,dt*21)
    for (let i=0;i<this.gates.length;i++) this.gates[i]=decay(this.gates[i],dt*3.3)
    for (let i=0;i<2;i++) {
      this.recoil[i]=decay(this.recoil[i],dt*7)
      for(let j=0;j<3;j++)this.kicks[i][j]=decay(this.kicks[i][j],dt*4.8)
      this.blink[i]=decay(this.blink[i],dt*6)
    }
    let live=0
    for(const coin of this.coins){
      coin.t+=dt
      if(coin.t<coin.life)this.coins[live++]=coin
    }
    this.coins.length=live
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
    const {kind,dir,load,packed}=game.salvo
    const total=game.salvo.live.length+packed
    const detail=right-left<1000?610:870
    const live=game.salvo.hasFans?sample(game.salvo.live,total,detail):game.salvo.live
    const sprites=this.bolts[game.side*ammo.length+kind]
    const m=c.getTransform()
    const spacing=Math.max(.61,Math.min(1,Math.sqrt(175/live.length)))
    const sx=m.a*.93*spacing,sy=m.d*.79*spacing
    let dense=this.dense
    if (live.length>500 && (!dense || dense.sprites!==sprites || dense.sx!==sx || dense.sy!==sy)) {
      dense=this.dense=denseBolts(sprites,sx,sy,dir)
    }
    let flat=false
    const heads=[]
    const companions=this.show.beacons.length>0||load.n===1
    // Thin detail at high density only. Every fragment stays in the simulation.
    const stride=Math.max(1,live.length/detail)
    for (let j=0;j<live.length;j+=stride) {
      const p=live[Math.floor(j)]
      if(p.delayed>0||p.x<left-100||p.x>right+100)continue
      if(companions&&!p.extra&&(!heads[p.shot]||dir*(p.x-heads[p.shot].x)>0))heads[p.shot]=p
      if(!p.depth&&load.n===1)continue
      const charge=p.blaze ? 2 : p.drill && kind!==1 ? 1 : 0
      const x=m.e+p.x*m.a,top=m.f+p.y*m.d
      const highlight=p.glint
      if (live.length>500 && p.depth>0 && !highlight && Math.abs(p.vy)<dir*p.vx*.58) {
        if (!flat){c.resetTransform();c.globalAlpha=1}
        flat=true
        const {image,w,h,dx,dy}=dense
        const angle=clamp(Math.round(Math.atan2(p.vy,dir*p.vx)/.044),-12,12)
        c.drawImage(image,w*charge,h*(angle+12),w,h,Math.round(x-dx),Math.round(top-dy),w,h)
        continue
      }
      flat=false
      const point=highlight
      const s=point?(p.depth===0?(p.wing?.67:1.04):.48+(p.seed%9)*.023):.94*spacing
      const {vy}=p
      const v=Math.hypot(p.vx,vy)
      const cosine=dir*p.vx/v, sine=dir*vy/v
      const trail=Math.min(1,.15+p.age*9)*(point?1:1.1+.48*((p.seed%7)/6))
      c.setTransform(dir*cosine*m.a,dir*sine*m.d,-sine*m.a,cosine*m.d,x,top)
      const sprite=sprites[charge]
      c.globalAlpha=point?1:.55
      const img=point?(s*m.a<.55?sprite.small:sprite.full):sprite.stream
      c.drawImage(img,-113*trail*s,-19*s,(113*trail+19)*s,38*s)
    }
    c.globalAlpha=1
    c.setTransform(m)
    const lead=heads[0]
    if(load.n===1&&lead&&!lead.depth){
      c.save()
      c.translate(lead.x,lead.y)
      c.scale(dir,1)
      c.rotate(Math.atan2(lead.vy,dir*lead.vx))
      const r=load.gun===8?39:31
      c.drawImage(this.halo,-163,-66,238,132)
      c.drawImage(sprites[0].full,-r*6.6,-r*1.35,r*8,r*2.7)
      for(let i=0;i<3;i++){
        const x=(game.salvo.time*5+i*.33)%1
        c.globalAlpha=1-x
        oval(c,-x*130,0,9+x*8,r*(1+x*.33),null,i%2?'#ffa62d':'#fff198',3.3)
      }
      c.restore()
    }
    this.show.leaders(c,game,heads)
  }

  drawFront(c,motion,left,right) {
    if(motion&&this.shock){
      const {x,y,t}=this.shock
      const f=t/.53,r=35+Math.sqrt(f)*203
      c.save()
      c.globalAlpha=(1-f)**2
      oval(c,x,y,r,r*.9,null,'#fff9a8',13)
      oval(c,x,y,r+19,r*.9+17,null,'#ffae32',4)
      for(let i=0;i<16;i++){
        const a=TAU*i/16+.21,d=r*(1.02+.17*(i%3))
        star(c,x+Math.cos(a)*d,y+Math.sin(a)*d,16+6*(i%3),4,'#fff9c1',a+f,.27,'#ff9905',3)
      }
      c.restore()
    }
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
        const frame=Math.min(5,Math.floor(f*6))
        c.drawImage(this.bursts[frame],-s,-s,s*2,s*2)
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
    if(motion)for(const p of this.coins){
      const {t,r}=p
      const x=p.x+p.vx*t,y=p.y+p.vy*t+521*t*t
      const w=r*(.22+.78*Math.abs(Math.cos(t*p.spin)))
      c.globalAlpha=Math.min(1,(p.life-t)*5)
      c.drawImage(this.show.art.coin,x-w,y-r,w*2,r*2)
      if(w>.94*r)star(c,x+w*.6,y-r*.55,r*.64,4,'#fff7ac',t,.2)
    }
    for (const p of this.texts) {
      c.globalAlpha=Math.min(1,(.8-p.t)*3.5)
      const size=p.size*(1+.21*Math.sin(Math.min(1,p.t*6)*Math.PI))
      label(c,p.text,p.x,p.y-p.t*97,size,p.color,'#602436',5,left,right)
    }
    c.globalAlpha=1
  }
}
