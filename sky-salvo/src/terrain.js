import { W, BASE, SEA, clamp } from './content.js'

// The same cells cut holes in the displayed art and drive collisions. Image
// alpha is sampled once on creation, never from the screen during flight.
const CELL = 3
export class Body {
  constructor(image, x, y, width, height, side = -1) {
    this.image = image
    this.x = x
    this.y = y
    this.w = width
    this.h = height
    this.side = side
    this.cols = Math.ceil(width/CELL)
    this.rows = Math.ceil(height/CELL)
    this.dx = width / this.cols
    this.dy = height / this.rows
    const s = document.createElement('canvas')
    s.width = this.cols
    s.height = this.rows
    const ctx = s.getContext('2d', { willReadFrequently:true })
    ctx.drawImage(image,0,0,s.width,s.height)
    const data = ctx.getImageData(0,0,s.width,s.height).data
    this.cells = new Uint8Array(this.cols * this.rows)
    for (let i=0; i<this.cells.length; i++) {
      if (data[i*4+3] < 125) continue
      const row = Math.floor(i/this.cols) / this.rows
      const col = (i%this.cols) / this.cols
      const front = side === 0 ? col : 1-col
      // The keep around the door and the column holding up the launcher
      // can still take damage even after the outer walls are gone.
      const keep = side >= 0 && ((front > .30 && front < .72 && row > .68) ||
        (front > .815 && front < .952 && row > .584) || row > .96)
      this.cells[i] = keep ? 2 : 1
    }
    this.original = this.cells.slice()
    this.revision = 0
    this.chipped = false
  }

  at(x,y) {
    const col = Math.floor((x-this.x)/this.dx)
    const row = Math.floor((y-this.y)/this.dy)
    if (col<0 || col>=this.cols || row<0 || row>=this.rows) return 0
    return this.cells[row*this.cols+col]
  }

  carve(x,y,r) {
    const cx = (x-this.x)/this.dx - .5
    const cy = (y-this.y)/this.dy - .5
    const bottom = Math.min(Math.floor(cy+r/this.dy),this.rows-1)
    let n=0
    for (let row=Math.max(0,Math.ceil(cy-r/this.dy)); row<=bottom; row++) {
      const spread = Math.sqrt(Math.max(0,r*r-((row-cy)*this.dy)**2))/this.dx
      const end = Math.min(this.cols-1,Math.floor(cx+spread)) + row*this.cols
      for (let i=Math.max(0,Math.ceil(cx-spread))+row*this.cols;i<=end;i++) {
        if (this.cells[i] === 1) {
          this.cells[i]=0
          n++
        }
      }
    }
    if (n) {
      this.revision++
      this.chipped=true
    }
    return n
  }

  // Check support once after a barrage, so pellets in the same volley can
  // actually pass through a newly dug tunnel before the top starts falling.
  detach() {
    if (!this.chipped) return []
    this.chipped=false
    const { cells, cols, rows } = this
    const seen = new Uint8Array(cells.length)
    const todo = new Int32Array(cells.length)
    let start=0, end=0
    const add = i => {
      if (cells[i] && !seen[i]) {
        seen[i]=1
        todo[end++]=i
      }
    }
    for (let i=(rows-3)*cols;i<cells.length;i++) add(i)
    for (let i=0;i<cells.length;i++) if (cells[i]===2) add(i)
    while (start < end) {
      const i=todo[start++]
      if (i%cols) add(i-1)
      if (i%cols<cols-1) add(i+1)
      if (i>=cols) add(i-cols)
      if (i<cells.length-cols) add(i+cols)
    }
    const loose = []
    for (let i=0;i<cells.length;i++) {
      if (cells[i] && !seen[i]) {
        cells[i]=0
        loose.push(i)
      }
    }
    if (loose.length) this.revision++
    return loose
  }

  restore() {
    this.cells.set(this.original)
    this.revision++
    this.chipped=false
  }

  shatter() {
    const loose=[]
    for (let i=0;i<this.cells.length;i++) if (this.cells[i]) loose.push(i)
    this.cells.fill(0)
    this.revision++
    return loose
  }
}

export function createArena(art,level,theme) {
  const forts = [0,1].map(side=>{
    const boss = side===1 && level.boss
    const w = boss ? 341 : 292
    const h = boss ? 360 : 306
    const royal=boss || (theme>0 && (side===0 || level.cpu===0))
    return new Body(art[(royal?'citadel':'castle')+side], side===0 ? 45 : W-45-w, BASE-h,w,h,side)
  })
  const rocks = level.rocks.map(([x,y,w],i)=>new Body(art['crag'+theme+(i%2?'b':'a')],x-w/2,y,w,SEA-y+18))
  return { forts, rocks }
}

export function targetAt(arena,side,x,y) {
  const fort = arena.forts[1-side]
  if (fort.at(x,y)) return fort
  for (const rock of arena.rocks) if (rock.at(x,y)) return rock
  return null
}

export function wallRadius(strength,damage) {
  return clamp(4.5 + 102*Math.sqrt(damage/strength),6,21)
}
