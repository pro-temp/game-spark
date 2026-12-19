import { notices } from './copy.js'
import { el } from './hud.js'
import { ammo } from './content.js'
import { cooldown } from './armory.js'
import { gateHeight } from './aim.js'
import { ammoInfo, gateInfo } from './descriptions.js'

const arrows={ArrowUp:['height',1],ArrowDown:['height',-1],ArrowLeft:['reach',-1],ArrowRight:['reach',1]}

export class Controls {
  constructor(view,hud,dialogs,sound,action,takeOver) {
    this.view=view
    this.hud=hud
    this.dialogs=dialogs
    this.sound=sound
    this.action=action
    this.takeOver=takeOver
    this.reset()
    this.bindCanvas()
    this.bindKeys()
    this.bindPanel()
  }
  get game() { return this.view.game }
  get enabled() { return !this.dialogs.current && this.game.actionable }
  reset() {
    this.drag=null
    this.repeat=null
    el('world').classList.remove('aiming')
  }

  setAim(height,reach,kind) {
    this.takeOver()
    if (this.enabled && this.game.aim(height,reach,kind)) {
      this.hud.clearHint()
      this.hud.updateAim()
    }
  }

  pick(i) {
    if (!this.enabled||!this.game.canEquip||i<0) return
    const {team}=this.game
    const cd=cooldown(team,i)
    if (cd>0) {
      this.hud.tip(notices.cooldown(ammo[i].name,cd))
      return
    }
    this.setAim(team.aim.height,team.aim.reach,i)
    this.hud.tip(ammoInfo(team,i))
    this.sound.play('change')
  }

  fire() {
    if(!this.dialogs.current&&this.game.interlude){
      this.game.transition('draft')
      return
    }
    if(!this.dialogs.current&&this.game.phase==='flight'){
      this.game.salvo.assist()
      return
    }
    if (!this.enabled) return
    this.reset()
    this.takeOver()
    this.game.fire()
  }

  nudge(key,by) {
    const {aim}=this.game.team
    this.setAim(aim.height+(key==='height' ? by : 0),aim.reach+(key==='reach' ? by : 0))
  }

  adjust(dt) {
    if (!this.repeat || !this.enabled) return
    this.repeat.in-=dt
    if (this.repeat.in<=0) {
      this.nudge(this.repeat.key,this.repeat.by)
      this.repeat.in+=.048
    }
  }

  centerGate(gate) {
    const {team}=this.game
    this.setAim(gateHeight(this.game,gate,team.aim),team.aim.reach)
    const {guide}=this.game
    if (!guide.route.some(g=>g.id===gate.id)) {
      const blocked=guide.body && guide.body.side<0
      this.hud.tip(blocked ? notices.blocked : notices.outOfRange)
    } else this.hud.tip(gateInfo(this.game,gate),3.8)
    this.sound.play('click')
  }

  followGuide(){
    if(!this.enabled)return
    this.takeOver()
    const {view,game}=this
    const end=game.guide.x,w=view.span
    const target=Math.max(w*.5,Math.min(game.level.width-w*.5,end))
    view.scout(Math.abs(target-view.center)<1?game.side?game.level.width:0:end)
    this.sound.play('click')
  }

  bindCanvas() {
    const node=el('world')
    node.addEventListener('pointerdown',e=>{
      if (!this.enabled || this.drag || e.button!==0) return
      this.takeOver()
      node.setPointerCapture(e.pointerId)
      this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,aim:this.game.team.aim,moved:false}
      node.classList.add('aiming')
    })
    node.addEventListener('pointermove',e=>{
      const {drag,view}=this
      if (!this.enabled || !drag || e.pointerId!==drag.id) return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if (!drag.moved && Math.abs(dx)+Math.abs(dy)<4) return
      drag.moved=true
      const f=this.game.side ? -1 : 1
      this.setAim(drag.aim.height-dy/(2.94*view.sy),drag.aim.reach+f*dx/(this.game.level.unit*view.sx))
    })
    node.addEventListener('pointerup',e=>{
      if (!this.drag || e.pointerId!==this.drag.id) return
      if (!this.drag.moved && this.enabled) {
        const gate=this.view.tap(e.clientX,e.clientY)
        if (gate) this.centerGate(gate)
      }
      this.reset()
    })
    node.addEventListener('pointercancel',()=>this.reset())
    node.addEventListener('lostpointercapture',()=>this.reset())
    node.addEventListener('contextmenu',e=>e.preventDefault())
  }

  bindPanel() {
    const chart=el('chart')
    const scout=e=>{
      if (!this.enabled) return
      this.takeOver()
      const rect=chart.getBoundingClientRect()
      this.view.scout((e.clientX-rect.left)/rect.width*this.game.level.width)
      this.hud.clearHint()
    }
    chart.addEventListener('pointerdown',e=>{
      if (!this.enabled || e.button!==0) return
      chart.setPointerCapture(e.pointerId)
      scout(e)
    })
    chart.addEventListener('pointermove',e=>{
      if (chart.hasPointerCapture(e.pointerId)) scout(e)
    })
    for (const btn of document.querySelectorAll('[data-pan]')) {
      btn.addEventListener('click',()=>{this.takeOver();this.view.pan(Number(btn.dataset.pan))})
    }
    const fire=el('fire')
    el('reveal').querySelector('button').addEventListener('click',()=>this.fire())
    el('forecast').addEventListener('click',()=>this.followGuide())
    el('intent').addEventListener('click',()=>{
      if(!this.enabled)return
      const {tide,gates}=this.game
      if(tide.door&&!tide.broken){
        const target=gates.find(g=>g.type===tide.door)
        this.view.scout(target.x)
        this.centerGate(target)
      }else this.action('tactics')
    })
    fire.addEventListener('click',()=>this.fire())
    el('assist').addEventListener('pointerdown',e=>{
      if(e.button===0&&this.game.phase==='flight')this.fire()
    })
    el('assist').addEventListener('click',e=>{
      if(e.detail===0&&this.game.phase==='flight')this.fire()
    })
    this.hud.buttons.forEach((btn,i)=>btn.addEventListener('click',()=>this.pick(i)))
    for (const {key,input} of this.hud.ranges) {
      input.addEventListener('input',()=>this.nudge(key,input.valueAsNumber-this.game.team.aim[key]))
    }
    for (const button of document.querySelectorAll('[data-by]')) {
      const key=button.parentElement.dataset.stat
      const by=Number(button.dataset.by)
      button.addEventListener('pointerdown',e=>{
        if (!this.enabled || e.button!==0) return
        button.setPointerCapture(e.pointerId)
        this.nudge(key,by)
        this.repeat={key,by,in:.36}
        this.sound.play('click')
      })
      button.addEventListener('lostpointercapture',()=>{this.repeat=null})
      button.addEventListener('click',e=>{if (e.detail===0) this.nudge(key,by)})
    }
    if (import.meta.DEV) el('change-range').addEventListener('click',()=>this.action('change-range'))
    for (const [id,task] of [['atlas','map'],['speed','speed'],['pause','pause'],['mount','armory'],['pace','pace'],['bonus','bonus'],['buffs','inventory'],['port','port'],['surge','surge']]) {
      el(id).addEventListener('click',()=>this.action(task))
    }
    el('dialog').addEventListener('click',e=>{
      const btn=e.target.closest('button[data-act]')
      if (btn && !btn.disabled) this.action(btn.dataset.act,Number(btn.dataset.n))
    })
    el('dialog').addEventListener('input',e=>{
      const knob=e.target
      if(!knob.dataset.volume)return
      knob.style.setProperty('--percent',knob.value+'%')
      knob.nextElementSibling.textContent=knob.value+'%'
      this.action(knob.dataset.volume,knob.valueAsNumber)
    })
    el('dialog').addEventListener('change',e=>{
      if(e.target.id==='archive-file')this.dialogs.inspectFile(e.target)
      if(e.target.dataset.volume==='soundVolume')this.sound.play('perk')
    })
    el('shade').addEventListener('click',e=>{
      if (e.target===el('shade') && this.dialogs.node.querySelector('.close')) this.action('close')
    })
  }

  bindKeys() {
    // Browsers grant activation on mouse down or touch/pen up.
    window.addEventListener('pointerdown',e=>{
      if (e.pointerType==='mouse') this.sound.wake()
    },{capture:true})
    window.addEventListener('pointerup',e=>{
      if (e.pointerType!=='mouse') this.sound.wake()
    },{capture:true})
    window.addEventListener('blur',()=>this.reset())
    window.addEventListener('keydown',e=>{
      if (e.ctrlKey || e.altKey || e.metaKey) return
      this.sound.wake()
      const key=e.key
      const modal=this.dialogs.current
      if(e.target.tagName==='SELECT')return
      if(!e.repeat&&(!modal||modal==='draft')&&this.game.port&&this.game.canEquip){
        if(key.toLowerCase()==='b'){this.action('port');return}
        if(key.toLowerCase()==='s'){this.action('surge');return}
      }
      if (key==='Escape' || key==='p' || key==='P') {
        e.preventDefault()
        if (e.repeat) return
        if (!modal) this.action('pause')
        else if(modal==='draft')this.action(key==='Escape'&&this.dialogs.expanded?'explain':'pause')
        else if (modal!=='result') this.action('close')
        return
      }
      if(!e.repeat&&(!modal||modal==='draft'||modal==='armory')&&/^[qwer]$/i.test(key)&&this.game.canEquip){
        const id=this.game.team.hand['qwer'.indexOf(key.toLowerCase())]
        if(id)this.action('gun',id)
        return
      }
      if (modal) {
        if (modal==='draft' && /^[1-8]$/.test(key) && !e.repeat) this.action('pick',Number(key)-1)
        return
      }
      if (key===' ') {
        e.preventDefault()
        if (!e.repeat) this.fire()
      } else if (this.enabled && Object.hasOwn(arrows,key)) {
        e.preventDefault()
        const [stat,step]=arrows[key]
        this.nudge(stat,step)
      } else if (this.enabled && !e.repeat && /^[ad]$/i.test(key)) {
        this.takeOver()
        this.view.pan(key.toLowerCase()==='a' ? -1 : 1)
      } else if (/^[1-6]$/.test(key) && !e.repeat) this.pick(key==='6'?this.game.team.rare:Number(key)-1)
      else if(this.enabled&&!e.repeat&&/^[fF]$/.test(key))this.action('pace')
      else if(this.enabled&&!e.repeat&&/^[gG]$/.test(key))this.followGuide()
    })
  }
}
