import { W, H, BASE, PIVOT, themes, clamp } from './content.js'
import { PaintedBody, makeGate, drawGate } from './paint.js'
import { Effects } from './effects.js'
import { drawCoasts, drawSky, drawCrew, drawGuide, drawWeather, drawWater } from './scenery.js'

export class View {
  constructor(canvas,sky,art) {
    this.canvas=canvas
    this.sky=sky
    this.art=art
    this.ctx=canvas.getContext('2d')
    this.fx=new Effects()
    this.gateCache=new Map()
    this.clock=0
    this.resize()
  }

  resize() {
    const {canvas}=this
    const w=canvas.clientWidth,h=canvas.clientHeight
    this.portrait=w/h<.9
    const ratio=Math.min(2.25,window.devicePixelRatio,Math.sqrt(3750000/(w*h)))
    const width=Math.round(w*ratio),height=Math.round(h*ratio)
    if (canvas.width!==width) canvas.width=width
    if (canvas.height!==height) canvas.height=height
    this.ratio=ratio
    const sx=Math.min(w/W,h/H*1.23)*(this.portrait?1.055:1)
    const sy=Math.min(h/H,sx*(this.portrait?1.18:1.1))
    this.sx=sx
    this.sy=sy
    this.left=(w-W*sx)*.5
    this.top=this.portrait ? h*.60-BASE*sy : h*.475-H*sy*.475
    this.width=w
    this.height=h
    // A taller field of view over the strait keeps both forts on screen on
    // phones. The simulation and entry/exit points stay in world coordinates.
    this.baseRise=this.portrait ? Math.max(0,((this.top+PIVOT*sy)-h*.327)/(222*sy)-1) : 0
    this.rise=this.baseRise
    this.gateScale=this.portrait ? 1.58 : 1
    if (this.game) this.backdrop()
  }

  backdrop() {
    const {theme}=this.game
    const key=this.portrait ? 'sky'+theme : themes[theme]
    this.sky.classList.toggle('tall',this.portrait)
    this.sky.style.backgroundImage='url("'+this.art[key].src+'")'
    this.sky.style.height=this.portrait ? '70%' : '100%'
  }

  altitude(x,y) {
    if (!this.rise || y>=PIVOT) return y
    const f=clamp((Math.min(x,W-x)-345)/340,0,1)
    return y-(PIVOT-y)*this.rise*f*(2-f)
  }

  reset(game) {
    this.game=game
    this.backdrop()
    this.fx.reset()
    this.prepareTerrain()
  }

  prepareTerrain() {
    const {field}=this.game
    this.bodies=new Map()
    for (const b of field.rocks.concat(field.forts)) this.bodies.set(b,new PaintedBody(b))
  }

  restore(motion) {
    this.gateCache.clear()
    this.fx.prepareSprites()
    this.prepareTerrain()
    this.draw(motion)
  }

  gateAt(x,y) {
    const {left,top,sx,sy}=this.camera
    if (Math.abs(x-(left+W/2*sx))>Math.max(22,61*sx*this.gateScale)) return null
    return this.game.gates.find(g=>Math.abs(y-(top+this.altitude(W/2,g.y)*sy))<(g.h/2+15)*sy*this.gateScale)
  }

  event(type,value,detail) {
    if (type==='fall') {
      const defeated=value.side>=0 && this.game.players[value.side].hp===0
      this.bodies.get(value).fragments(detail,this.fx,defeated,this)
    } else if (this.rise && typeof value==='object') {
      this.fx.event(this.game,type,{x:value.x,y:this.altitude(value.x,value.y)},detail)
    } else this.fx.event(this.game,type,value,detail)
  }

  step(dt) {
    this.clock+=dt
    this.fx.step(dt,this.game)
  }

  draw(motion) {
    const {canvas,ctx:c,fx,game,art,clock:t,ratio,sx,sy}=this
    c.setTransform(1,0,0,1,0,0)
    c.clearRect(0,0,canvas.width,canvas.height)
    const zoom=motion ? 1+fx.zoom*(this.portrait ? .95 : .105) : 1
    this.rise=Math.max(0,(1+this.baseRise)/zoom-1)
    this.gateScale=this.portrait ? Math.max(1,1.58/Math.sqrt(zoom)) : 1
    const shake=motion ? fx.tremor : 0
    const focus=this.portrait ? clamp((fx.focus-384)*W/(W-768),0,W) : clamp(fx.focus,142,W-142)
    const tx=this.left+sx*((1-zoom)*focus+Math.cos(t*147)*shake)
    const ty=this.top+sy*((1-zoom)*(this.portrait ? PIVOT : 365)+Math.sin(t*119)*shake)
    this.camera={left:tx,top:ty,sx:sx*zoom,sy:sy*zoom}
    c.setTransform(sx*zoom*ratio,0,0,sy*zoom*ratio,tx*ratio,ty*ratio)
    c.lineJoin='round'
    c.lineCap='round'
    drawSky(c,t,game.theme,this.rise)
    const coast=art['coast'+game.theme]
    if (this.left>0) {
      c.drawImage(coast,-580,BASE-48,532,414)
      c.drawImage(coast,W+48,BASE-48,532,414)
    }
    drawCoasts(c,coast)
    for (const b of game.field.rocks) this.bodies.get(b).draw(c,this)
    drawWater(c,game.field.rocks,t)
    for (const b of game.field.forts) {
      const shift=motion ? fx.blink[b.side]*3*Math.sin(t*74) : 0
      c.save()
      c.translate(shift,0)
      this.bodies.get(b).draw(c)
      drawCrew(c,game,b.side,art,fx,t)
      c.restore()
    }
    fx.drawBack(c)
    if (game.theme) drawWeather(c,t,game.theme,game.wind)
    if (game.phase==='aim' || game.phase==='cpu') drawGuide(c,game,t,this)
    for (const g of game.gates) {
      const key=g.id+'-'+g.h+'-'+g.factor
      if (!this.gateCache.has(key)) this.gateCache.set(key,makeGate(g))
      drawGate(c,g,this.gateCache.get(key),t,fx.gates[g.id],game.phase==='aim' && game.guide.gate===g,this)
    }
    fx.drawShots(c,game,this)
    fx.drawFront(c)
  }
}
