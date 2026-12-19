import { combat } from './copy.js'
import { MAX_VIEW, H, SEA, themes, clamp, gateTypes } from './content.js'
import { PaintedBody, makeGate, drawGate, panel, dot, oval, shape, label, star } from './paint.js'
import { gateLabel } from './aim.js'
import { Effects } from './effects.js'
import { drawSurge } from './surge.js'
import { drawReef, drawDragon, drawCrest, drawTempest, spellFront } from './dragon.js'
import { drawCoasts, drawSky, drawCrew, drawGuide, drawWeather, drawWater, drawCrystals, drawGalleon } from './scenery.js'

export class View {
  constructor(canvas,sky,chart,art) {
    this.canvas=canvas
    this.sky=sky
    this.chart=chart.getContext('2d')
    this.art=art
    this.ctx=canvas.getContext('2d')
    this.fx=new Effects(art)
    this.gateCache=new Map()
    this.clock=0
    this.resize()
  }

  resize() {
    const {canvas}=this
    const onLeft=this.game && this.center===this.span/2
    const onRight=this.game && this.center===this.game.level.width-this.span/2
    const w=canvas.clientWidth,h=canvas.clientHeight
    this.portrait=w/h<=.9
    this.resolution(this.game&&this.game.phase==='flight')
    // The panel occupies its own band on phones. The same transform applies
    // to terrain, gate hit tests and shots over the full length of the map.
    this.span=this.portrait ? clamp(w/h*1450,640,1080) : clamp(w/h*H,1100,MAX_VIEW)
    this.sx=w/this.span
    this.sy=Math.min(this.sx*1.15,h/H*(this.portrait ? .62 : .95))
    this.top=(this.portrait ? h*.45 : h*.47)-365*this.sy
    if (this.game) {
      this.backdrop()
      this.scout(onLeft ? 0 : onRight ? this.game.level.width : this.center)
    }
  }

  resolution(flying){
    const {canvas}=this
    const w=canvas.clientWidth,h=canvas.clientHeight
    // High-DPI phones need fewer backing pixels while the camera is flying.
    // The DOM, the artwork and every world-space coordinate stay unchanged.
    const pixels=flying?Math.min(1800000,Math.max(720000,w*h)):3750000
    const ratio=Math.min(2.25,window.devicePixelRatio,Math.sqrt(pixels/(w*h)))
    const width=Math.round(w*ratio),height=Math.round(h*ratio)
    if(canvas.width!==width)canvas.width=width
    if(canvas.height!==height)canvas.height=height
    this.ratio=ratio
  }

  backdrop() {
    const {theme}=this.game
    const key=this.portrait&&theme<6 ? 'sky'+theme : themes[theme]
    this.sky.classList.toggle('tall',this.portrait)
    this.sky.style.backgroundImage='url("'+this.art[key].src+'")'
    this.sky.style.backgroundPosition=this.portrait&&theme===8?'24% center':''
    this.sky.style.backgroundSize=theme>=6?'cover':''
    this.sky.style.height=this.portrait ? '75%' : '100%'
  }

  reset(game) {
    this.game=game
    this.resolution(false)
    this.scout(game.phase==='arrival'?game.level.width:0)
    this.backdrop()
    this.fx.reset()
    this.gateCache.clear()
    this.prepareTerrain()
  }

  scout(x) {
    this.center=clamp(x,this.span/2,this.game.level.width-this.span/2)
  }

  pan(dir) {
    const {level,gates}=this.game
    const stations=[0,...gates.map(g=>g.x),level.width]
    const next=stations.filter(x=>(x-this.center)*dir>this.span*.28)
    this.scout(dir>0 ? Math.min(...next,level.width) : Math.max(...next,0))
  }

  // Show the nearest off-screen station when the launcher occupies most of
  // a phone screen. A tap scouts that station without adjusting the shot.
  drawMarker(c,left,right) {
    this.marker=null
    const {game}=this
    if (!game.actionable) return
    const {gates,dir}=game
    const edge=dir>0 ? right : left
    if (gates.some(g=>Math.abs(g.x-edge)<194)) return
    const next=gates.find(g=>(g.x-edge)*dir>0)
    if (!next && (dir>0 ? game.level.width-right : left)<360) return
    const target=next ? next.x : dir>0 ? game.level.width : 0
    const list=next ? gates.filter(g=>g.x===target) : []
    const x=edge-63*dir,y=298
    this.marker={x,y,target}
    c.save()
    c.translate(x,y)
    const h=list.length===2 ? 79 : 51
    panel(c,-50,-h/2,100,h,16,'#112857d9','#ffde77',3)
    shape(c,[22*dir,-11,39*dir,0,22*dir,11],'#ffda58')
    if (!next) label(c,game.raid?game.raid.target.name:combat.enemy,-10*dir,1,24,'#fff')
    for (const [i,g] of list.entries()) {
      label(c,gateLabel(g),-10*dir,(i-(list.length-1)/2)*33+2,25,gateTypes[g.type].color)
    }
    c.restore()
  }

  tap(x,y) {
    const {left,top,sx,sy}=this.camera
    const {tide,gates}=this.game
    if(tide&&tide.door&&!tide.broken){
      const g=gates.find(g=>g.type===tide.door)
      if(Math.abs(x-left-(g.x-94)*sx)<=55*sx&&Math.abs(y-top-g.y*sy)<=39*sy)return g
    }
    const p=this.marker
    if (p && Math.abs(x-left-p.x*sx)<54*sx && Math.abs(y-top-p.y*sy)<45*sy) {
      this.scout(p.target)
      return
    }
    return this.game.gates.find(g=>Math.abs(x-(left+g.x*sx))<Math.max(22,58*sx) &&
      Math.abs(y-(top+g.y*sy))<(g.h/2+14)*sy)
  }

  prepareTerrain() {
    const {field}=this.game
    this.bodies=new Map()
    for (const b of field.rocks.concat(field.forts)){
      if(b.side===1&&(this.game.raid||this.game.level.dragon))continue
      this.bodies.set(b,new PaintedBody(b))
    }
  }

  drawBell(c,g,selected,motion){
    const {game,fx,clock:t,art}=this
    const stats=game.salvo?game.salvo.stats:game.last
    const hit=stats&&stats.bell&&(game.salvo!==null||game.phase==='settle'||game.phase==='collapse')
    const count=(game.port.bells+(hit&&game.salvo?1:0))%3
    const flash=fx.gates[g.id]||0
    const rare=hit?stats.lucky:count===2
    c.save()
    c.translate(g.x,g.y)
    if(hit&&!flash)c.globalAlpha=.46
    if(selected||flash||rare)c.drawImage(fx.halo,-101,-88,202,176)
    if(selected)oval(c,0,0,63,43,null,'#ffffd2',3)
    c.save()
    if(motion)c.rotate(Math.sin(6*t)*(.056+flash*.45))
    const w=rare?148:130
    const sprite=rare?'bell2':motion&&Math.cos(t*11)<0?'bell1':'bell0'
    c.drawImage(art[sprite],-w/2,-w*.35,w,w*.65)
    c.restore()
    for(let i=0;i<3;i++)dot(c,(i-1)*18,43,6,i<count||hit&&rare?'#ffe74e':'#34305e','#fff8c1',2)
    c.restore()
  }

  restore(motion) {
    this.chartGuide=null
    this.gateCache.clear()
    this.fx.prepareSprites()
    this.prepareTerrain()
    this.draw(motion)
  }

  event(type,value,detail) {
    const {game}=this
    if (type==='fall') {
      const defeated=value.side>=0 && game.players[value.side].hp===0
      this.bodies.get(value).fragments(detail,this.fx,defeated)
    } else {
      if(type==='phase'&&['aim','draft','flight'].includes(value))this.resolution(value==='flight')
      if (type==='phase' && ['aim','cpu','draft','flight'].includes(value)) {
        this.scout(game.side ? game.level.width : 0)
      }
      if(type==='phase'&&value==='tide')this.scout(game.level.tide.x)
      this.fx.event(game,type,value,detail)
    }
  }

  step(dt,motion) {
    this.clock+=dt
    const {game,fx,span}=this
    fx.step(dt)
    if(game.phase==='tide'&&game.tide.changed&&game.elapsed>.73){
      this.scout(motion?this.center+(game.level.width-this.center)*dt*6:game.level.width)
    }
    const flying=game.phase==='flight'
    if (!flying && game.phase!=='settle' && game.phase!=='collapse') return
    let front=flying ? game.salvo.front : game.last.front
    if(game.level.dragon&&game.phase==='collapse'&&!game.side)front=game.level.width
    if(flying&&game.computer&&game.tide&&game.tide.spell&&!game.tide.broken)front=Math.min(front,spellFront(game))
    const dir=game.dir
    // Track the leading edge without jumping back to the last straggler.
    if (motion) {
      const target=front-dir*span*(flying ? .066 : 0)
      this.scout(this.center+(target-this.center)*dt*11)
    } else if ((front-this.center)*dir>span*.35) {
      this.scout(front+dir*span*.2)
    }
  }

  draw(motion) {
    const {canvas,ctx:c,fx,game,art,clock:t,ratio,sx,sy,span,center}=this
    const {field,theme,phase}=game
    const opening=phase==='arrival'||phase==='tide'&&game.tide.changed&&game.elapsed>.85
    const {width,rocks,forts}=field
    const left=center-span/2,right=left+span
    const visible=b=>b.x+b.w>left-60 && b.x<right+60
    c.setTransform(1,0,0,1,0,0)
    c.clearRect(0,0,canvas.width,canvas.height)
    const shake=motion ? fx.tremor : 0
    const tx=sx*(-left+Math.cos(t*147)*shake)
    const ty=this.top+sy*(Math.sin(t*119)*shake-(game.raid&&!this.portrait?48:0))
    this.camera={left:tx,top:ty,sx,sy}
    if(this.skyLeft!==left||this.skySpan!==span||this.skyWidth!==width){
      this.skyLeft=left;this.skySpan=span;this.skyWidth=width
      this.sky.style.transform='translateX('+(-14*left/(width-span))+'%)'
    }
    c.setTransform(sx*ratio,0,0,sy*ratio,tx*ratio,ty*ratio)
    c.lineJoin='round'
    c.lineCap='round'
    c.save()
    c.translate(left*.48,0)
    drawSky(c,t,theme,width*.52+span*.48)
    c.restore()
    drawCoasts(c,art['coast'+theme],width,theme,game.raid||game.level.dragon)
    if(!opening)for (const b of rocks) if (visible(b)){
      if(b.form)drawReef(c,game,this.bodies.get(b),motion)
      else this.bodies.get(b).draw(c)
    }
    if(!opening)drawCrystals(c,field,t,game.team.mods.E10)
    drawWater(c,opening?[]:rocks,t,left,right,theme)
    for (const b of forts) {
      if (!visible(b)) continue
      if(game.raid&&b.side===1){
        drawGalleon(c,game,t,motion)
        continue
      }
      if(game.level.dragon&&b.side===1){
        drawDragon(c,game,fx.show,t,motion)
        continue
      }
      const shift=motion ? fx.blink[b.side]*3*Math.sin(t*74) : 0
      c.save()
      c.translate(shift,0)
      this.bodies.get(b).draw(c)
      drawCrew(c,game,b.side,art,fx,t)
      c.restore()
    }
    fx.drawBack(c)
    if (theme) {
      c.save()
      c.translate(left*.72,0)
      drawWeather(c,motion?t:0,theme,game.wind,width*.28+span*.72)
      c.restore()
    }
    fx.show.backdrop(c,left,span,motion)
    if (phase==='aim' || phase==='cpu') drawGuide(c,game,t)
    if(!opening)for (const g of game.gates) {
      if (g.x<left-90 || g.x>right+90) continue
      if(g.type==='bell'){
        this.drawBell(c,g,phase==='aim'&&game.guide.route.includes(g),motion)
        continue
      }
      const key=g.type+'-'+g.h+'-'+g.value+'-'+g.factor
      if (!this.gateCache.has(key)) this.gateCache.set(key,makeGate(g))
      drawGate(c,g,this.gateCache.get(key),t,fx.gates[g.id] || 0,phase==='aim' && game.guide.route.includes(g))
    }
    if(game.tide)drawCrest(c,game,art,t,motion)
    fx.drawShots(c,game,left,right)
    fx.show.draw(c,span)
    if(game.tide)drawTempest(c,game,fx.show,t,left,span,motion)
    fx.drawFront(c,motion,left,right)
    if(phase==='flight'&&game.salvo.surge>=0&&game.salvo.time<1.38){
      drawSurge(c,canvas,art,game.salvo,motion)
    }
    this.drawMarker(c,left,right)
    this.drawChart(left)
  }

  drawChart(left) {
    const {chart:c,game,span}=this
    const {field,guide,gates,salvo}=game
    if(game.actionable&&this.chartGuide===guide&&left===this.chartLeft&&span===this.chartSpan)return
    this.chartGuide=game.actionable?guide:null
    this.chartLeft=left
    this.chartSpan=span
    const scale=400/field.width
    const y=v=>2+v*36/SEA
    c.setTransform(2,0,0,2,0,0)
    c.clearRect(0,0,400,42)
    c.fillStyle='#388bb9'
    c.fillRect(0,38,400,4)
    for (const b of field.rocks) {
      if(b.dormant)continue
      const sprite=this.bodies.get(b)
      if (sprite.revision!==b.revision) sprite.rebuild()
      if (!sprite.empty) c.drawImage(sprite.drawing.canvas,b.x*scale,y(b.y),b.w*scale,b.h*36/SEA)
    }
    const route=salvo ? salvo.stats.route :
      game.phase==='settle' || game.phase==='collapse' ? game.last.route : guide.route
    for (const g of gates) {
      const color=gateTypes[g.type].color
      const lit=route.some(p=>p.id===g.id)
      panel(c,g.x*scale-3,y(g.y)-4,6,8,1,color,lit ? '#fff' : '#082553',lit ? 1.6 : 1)
      if(game.tide&&!game.tide.broken&&g.type===game.tide.door)star(c,g.x*scale-9,y(g.y),6,4,'#b9ffff',0,.38,'#07274e',1)
    }
    for (const side of [0,1]) {
      if(side&&game.level.dragon){
        c.drawImage(this.art.ruler8,363,4,33,33)
        continue
      }
      if(side&&game.raid){
        const {x,y:top,w,h,image}=field.forts[1]
        c.drawImage(image,x*scale,y(top),w*scale,h*36/SEA)
        panel(c,x*scale,y(game.raid.top),w*scale,y(game.raid.bottom)-y(game.raid.top),2,'#ffe64875','#ffe84a',1.8)
        continue
      }
      c.save()
      c.translate(side ? 390 : 10,13)
      if (side) c.scale(-1,1)
      shape(c,[0,0,16,5,0,10],side ? '#ff5344' : '#47bcff','#fff',1.3)
      c.fillStyle='#fff'
      c.fillRect(-1,0,2,22)
      c.restore()
    }
    panel(c,left*scale+1,1,span*scale-2,40,4,'#c4f4ff24','#ffe68e',2)
    if(game.actionable){
      // The chart uses the very same paths as the dotted world-space guide.
      // Leave a gap at a warp so it never looks like a solid vertical shot.
      for(let i=guide.paths.length-1;i>=0;i--){
        const path=guide.paths[i]
        const color=path.body?path.body.side<0?'#ff9255':'#65ffbb':'#ffd96a'
        c.beginPath()
        let last
        for(const p of path.points){
          if(!last||Math.abs(last.y-p.y)>86)c.moveTo(p.x*scale,y(p.y))
          else c.lineTo(p.x*scale,y(p.y))
          last=p
        }
        c.globalAlpha=i?.66:1
        c.strokeStyle='#07234f'
        c.lineWidth=i?1.8:2.8
        c.stroke()
        c.strokeStyle=i?color:'#fff'
        c.lineWidth=i?.85:1.4
        c.stroke()
        dot(c,clamp(path.x*scale,4,396),clamp(y(path.y),5,37),i?2.1:3.5,color,'#182047',1.1)
      }
      c.globalAlpha=1
    }else if(salvo)dot(c,clamp(salvo.front*scale,3,397),5,3,'#fff','#ff951c',2)
  }
}
