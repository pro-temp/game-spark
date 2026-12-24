const actions = {
  ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left',
  KeyA:'light', KeyS:'heavy', Space:'jump', KeyD:'jump',
}

export class Input {
  constructor(pad, onKey, active, touch) {
    this.pad=pad
    this.clear()
    this.pointers=new Map()
    const stick=pad.querySelector('#stick')
    const knob=stick.querySelector('i')
    this.resetStick=()=>{
      this.stickId=null
      this.ax=0
      this.ay=0
      this.far=false
      knob.style.transform=''
    }
    this.resetStick()
    const setStick=e=>{
      const r=stick.getBoundingClientRect()
      const x=(e.clientX-r.x-r.width*.5)/(r.width*.38)
      const y=(e.clientY-r.y-r.height*.5)/(r.height*.38)
      const len=Math.hypot(x,y)
      const dist=r.width*.26/Math.max(1,len)
      knob.style.transform='translate('+x*dist+'px,'+y*dist+'px)'
      this.ax=Math.abs(x) > Math.max(.22,Math.abs(y)*.44) ? Math.sign(x) : 0
      this.ay=Math.abs(y) > Math.max(.22,Math.abs(x)*.44) ? Math.sign(y) : 0
      this.far=len>.92
    }
    stick.addEventListener('pointerdown',e=>{
      if (this.stickId!==null) return
      this.stickId=e.pointerId
      stick.setPointerCapture(e.pointerId)
      setStick(e)
    })
    stick.addEventListener('pointermove',e=>{
      if (e.pointerId===this.stickId) setStick(e)
    })
    stick.addEventListener('lostpointercapture',e=>{
      if (e.pointerId===this.stickId) this.resetStick()
    })
    for (const button of pad.querySelectorAll('button')) {
      button.addEventListener('pointerdown',e=>{
        e.preventDefault()
        button.setPointerCapture(e.pointerId)
        const action=button.dataset.pad
        this.pointers.set(e.pointerId,action)
        this.press(action)
        button.classList.add('pressed')
      })
      button.addEventListener('lostpointercapture',e=>{
        this.pointers.delete(e.pointerId)
        if (![...this.pointers.values()].includes(button.dataset.pad)) button.classList.remove('pressed')
      })
    }
    window.addEventListener('pointerdown',e=>{
      if (e.pointerType==='touch') touch()
    },true)
    window.addEventListener('keydown',e=>{
      if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return
      const action=actions[e.code]
      if (action || ['Enter','Escape','KeyP','KeyM','KeyQ','KeyF'].includes(e.code)) e.preventDefault()
      if (e.repeat) return
      if (active() && action) {
        this.keys.set(e.code,action)
        this.press(action)
      } else onKey(e.code)
    })
    window.addEventListener('keyup',e=>{
      const a=this.keys.get(e.code)
      if (a===this.fast) this.fast=''
      this.keys.delete(e.code)
    })
    pad.addEventListener('contextmenu',e=>e.preventDefault())
  }

  clear() {
    this.keys=new Map()
    this.pressed=new Set()
    this.fast=''
    this.tap={left:-1000,right:-1000}
    if (this.resetStick) {
      this.resetStick()
      this.pointers.clear()
      for(const b of this.pad.querySelectorAll('.pressed')) b.classList.remove('pressed')
    }
  }

  press(action) {
    if (action==='left' || action==='right') {
      const now=performance.now()
      if (now-this.tap[action]<288) this.fast=action
      this.tap[action]=now
    }
    this.pressed.add(action)
  }

  sample() {
    const held=new Set([...this.keys.values(),...this.pointers.values()])
    const x=this.ax || +held.has('right')-held.has('left')
    const y=this.ay || +held.has('down')-held.has('up')
    const input={
      x,y,fast:this.far || (this.fast==='right' && x>0) || (this.fast==='left' && x<0),
      light:held.has('light'),heavy:held.has('heavy'),jump:this.pressed.has('jump'),
      pressA:this.pressed.has('light'),pressS:this.pressed.has('heavy'),
    }
    this.pressed.clear()
    return input
  }
}
