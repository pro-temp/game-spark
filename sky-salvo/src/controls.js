import { el } from './hud.js'
import { ammo, gateTypes } from './content.js'
import { cooldown, splitCount } from './armory.js'
import { gateHeight } from './aim.js'

const arrows={ArrowUp:['height',1],ArrowDown:['height',-1],ArrowLeft:['reach',-1],ArrowRight:['reach',1]}

export class Controls {
  constructor(view,hud,dialogs,sound,action) {
    this.view=view
    this.hud=hud
    this.dialogs=dialogs
    this.sound=sound
    this.action=action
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
      this.hud.tip(ammo[i].name+'还要冷却 '+cd+' 轮')
      return
    }
    this.setAim(team.aim.height,team.aim.reach,i)
    this.hud.tip(i===2 && splitCount(team,i)===5 ? '星屑风暴已生效，每颗流星弹分裂成 5 颗。' : ammo[i].info)
    this.sound.play('change')
  }

  fire() {
    if (!this.enabled) return
    this.reset()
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
      this.hud.tip(blocked ? '岩层挡路，试试钻地弹或爆破弹' : '当前射程难以穿过这扇门，请调整射程')
    } else this.hud.tip(gateTypes[gate.type].info)
    this.sound.play('click')
  }

  bindCanvas() {
    const node=el('world')
    node.addEventListener('pointerdown',e=>{
      if (!this.enabled || this.drag || e.button!==0) return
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
      btn.addEventListener('click',()=>this.view.pan(Number(btn.dataset.pan)))
    }
    const fire=el('fire')
    fire.addEventListener('click',()=>this.fire())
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
    for (const [id,task] of [['atlas','map'],['speed','speed'],['pause','pause'],['mount','armory'],['pace','pace'],['bonus','bonus']]) {
      el(id).addEventListener('click',()=>this.action(task))
    }
    el('dialog').addEventListener('click',e=>{
      const btn=e.target.closest('button[data-act]')
      if (btn && !btn.disabled) this.action(btn.dataset.act,Number(btn.dataset.n))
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
      if (key==='Escape' || key==='p' || key==='P') {
        e.preventDefault()
        if (e.repeat) return
        if (!modal) this.action('pause')
        else if(modal==='draft')this.action('pause')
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
        this.view.pan(key.toLowerCase()==='a' ? -1 : 1)
      } else if (/^[1-6]$/.test(key) && !e.repeat) this.pick(key==='6'?this.game.team.rare:Number(key)-1)
      else if(this.enabled&&!e.repeat&&/^[fF]$/.test(key))this.action('pace')
    })
  }
}
