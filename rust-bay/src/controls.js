import { BACK, FRONT, HALF_WIDTH, BREACH, clamp } from './harbor.js'

const moveKeys = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']

export class Controls {
  constructor(canvas, view, session) {
    this.frame = view.frame
    this.keys = new Set()
    this.clear()
    window.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || session.modal()) return
      if (e.target.closest('button, a') && (e.code === 'Enter' || e.code === 'Space')) return
      if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) session.command(e.code === 'Space' && session.ready() ? 'start' : 'pause')
        return
      }
      if (e.code === 'Enter' && session.ready()) {
        e.preventDefault()
        session.command('start')
      }
      if (/^Digit[1-6]$/.test(e.code) && session.playing() && !e.repeat) {
        const gun=session.game().armory[Number(e.code.slice(5))-1]
        if(gun)session.command('gun-'+gun)
        return
      }
      if (!moveKeys.includes(e.code)) return
      e.preventDefault()
      if (session.ready() && !e.repeat) session.command('start')
      if (!session.playing()) return
      session.take()
      this.keys.add(e.code)
      this.goal = null
      this.keyboard()
    })
    window.addEventListener('keyup', e => {
      if (this.keys.delete(e.code)) this.keyboard()
    })

    canvas.addEventListener('pointerdown', e => {
      if (this.stick || e.button !== 0 || session.modal()) return
      const destination = this.destination(e.clientX, e.clientY, session.game())
      if (session.ready()) session.command('start')
      if (!session.playing()) return
      session.take()
      canvas.setPointerCapture(e.pointerId)
      // Upgrading is an action, not a new destination. Preserve the active
      // ground order and any held keys until the player actually steers.
      if(!destination.tower)this.clear()
      this.stick = {
        id: e.pointerId, x: e.clientX, y: e.clientY, radius: clamp(innerWidth * 0.118, 36, 58),
        mx: e.clientX, my: e.clientY, moving: false, destination
      }
    })
    canvas.addEventListener('pointermove', e => {
      const stick = this.stick
      if (!stick || stick.id !== e.pointerId) return
      let dx = e.clientX - stick.x, dy = e.clientY - stick.y
      const len = Math.hypot(dx, dy)
      if (len < 4 && !stick.moving) return
      if(!stick.moving)this.goal=null
      stick.moving = true
      if (len > stick.radius) {
        dx *= stick.radius / len
        dy *= stick.radius / len
        stick.x = e.clientX - dx
        stick.y = e.clientY - dy
      }
      stick.mx = e.clientX
      stick.my = e.clientY
      this.steer(dx, dy, clamp((len - 2) / (stick.radius * 0.77), 0, 1))
    })
    const release = e => {
      const s = this.stick
      if (!s || s.id !== e.pointerId) return
      if (!s.moving && e.type === 'pointerup') {
        if (s.destination.tower) session.command('promote-'+s.destination.tower)
        else this.goal = s.destination
      }
      this.stick = null
      this.keyboard()
    }
    for (const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event, release)
    canvas.addEventListener('contextmenu', e => e.preventDefault())
  }

  destination(x, y, g) {
    const f = this.frame
    for (const [i,pad] of g.pads.entries()) {
      if(!pad.level)continue
      const gun=pad.turret, at=f.project(gun.x,1.37,gun.z)
      const price=f.project(pad.x,0.11,pad.z)
      if (Math.hypot(x-at.x,y-at.y)<Math.max(23,f.unit*1.26) ||
        (Math.abs(x-price.x)<Math.max(34,f.unit) && Math.abs(y-price.y)<Math.max(16,0.46*f.unit)))return {tower:i+1}
    }
    // Test the projected parallelogram of each upright gate. Their bounding boxes
    // overlap on a phone, so an axis-aligned hit can select the preceding row.
    let selected = null, depth = Infinity
    for (const gate of g.gates) {
      if (gate.taken) continue
      const d = f.project(gate.x,0.75,gate.z+0.075)
      const u = (x-d.x)/(f.unit*f.cos)
      const v = (y-d.y-u*f.sin*f.slope*f.unit)/(f.unit*f.up)
      if (Math.abs(u) > 1.16 || Math.abs(v) > 0.916) continue
      if (Math.abs(v) < depth) {
        depth = Math.abs(v)
        selected = gate
      }
    }
    if (selected) return {x:selected.x,z:clamp(selected.z,0.86,BACK)}
    const p = f.ground(x,y)
    for (const tile of g.pads) {
      if (!tile.level && Math.max(Math.abs(tile.x-p.x),Math.abs(tile.z-p.z)) < 1.09) {
        return {x:tile.x,z:tile.z}
      }
    }
    p.x = clamp(p.x, -HALF_WIDTH, HALF_WIDTH)
    p.z = clamp(p.z, FRONT, BACK)
    if (Math.abs(p.x) > BREACH - 0.45 && Math.abs(p.z) < 0.71) p.z = p.z < 0 ? -0.71 : 0.71
    return p
  }

  clear() {
    this.stick = null
    this.keys.clear()
    this.goal = null
    this.x = this.z = 0
  }

  steer(x, y, speed) {
    if (x === 0 && y === 0) {
      this.x = this.z = 0
      return
    }
    const d = this.frame.direction(x, y)
    const factor = speed / Math.hypot(d.x, d.z)
    this.x = d.x * factor
    this.z = d.z * factor
  }

  keyboard() {
    const down = (a,b) => this.keys.has(a) || this.keys.has(b)
    this.steer(down('KeyD','ArrowRight') - down('KeyA','ArrowLeft'),
      down('KeyS','ArrowDown') - down('KeyW','ArrowUp'), 1)
  }
}
