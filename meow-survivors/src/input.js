import { $ } from './widgets.js'

const directions = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0]
}

export class Input {
  keys = new Set()
  pointer = null

  constructor(active, takeover) {
    const board = $('arena')
    const pad = $('pad'), knob = pad.querySelector('i')
    this.reset()
    board.addEventListener('contextmenu', event => event.preventDefault())
    board.addEventListener('pointerdown', event => {
      if (!active() || this.pointer !== null || event.button > 0) return
      takeover()
      this.pointer = event.pointerId
      board.setPointerCapture(this.pointer)
      this.cx = event.clientX
      this.cy = event.clientY
      pad.style.display = 'block'
      pad.style.left = this.cx + 'px'
      pad.style.top = this.cy + 'px'
      knob.style.transform = 'none'
    })
    board.addEventListener('pointermove', event => {
      if (this.pointer !== event.pointerId) return
      const dx = event.clientX - this.cx, dy = event.clientY - this.cy
      const d = Math.hypot(dx, dy)
      const size = Math.max(d, 34)
      this.x = d < 4 ? 0 : dx / size
      this.y = d < 4 ? 0 : dy / size
      knob.style.transform = `translate(${this.x * 34}px,${this.y * 34}px)`
      if (d > 65) {
        this.cx += dx * (1 - 65 / d)
        this.cy += dy * (1 - 65 / d)
        pad.style.left = this.cx + 'px'
        pad.style.top = this.cy + 'px'
      }
    })
    const end = event => {
      if (event.pointerId !== this.pointer) return
      this.pointer = null
      this.x = this.y = 0
      pad.style.display = 'none'
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) board.addEventListener(type, end)
    window.addEventListener('keydown', e => {
      if (!active() || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code in directions) {
        e.preventDefault()
        takeover()
        this.keys.add(e.code)
      }
    })
    window.addEventListener('keyup', e => this.keys.delete(e.code))
  }

  reset() {
    this.keys.clear()
    this.pointer = null
    this.x = this.y = 0
    $('pad').style.display = 'none'
  }

  read() {
    const result = { x: this.x, y: this.y }
    if (this.keys.size) {
      result.x = result.y = 0
      for (const code of this.keys) {
        result.x += directions[code][0]
        result.y += directions[code][1]
      }
    }
    return result
  }
}
