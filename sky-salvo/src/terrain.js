import { BASE, SEA, clamp, fortRank } from './content.js'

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
    if (this.floating) {
      // A sky island hangs from its central crystal. Cutting through its
      // base removes this anchor, so even the part above the cut can fall.
      for (let y=.71;y<.81;y+=.02) add(Math.floor(y*rows)*cols+Math.floor(cols*.5))
    } else {
      for (let i=(rows-3)*cols;i<cells.length;i++) add(i)
    }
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

function island(coast) {
  const canvas=document.createElement('canvas')
  canvas.width=600
  canvas.height=360
  const c=canvas.getContext('2d')
  c.beginPath()
  c.moveTo(0,0)
  for (const [x,y] of [[600,0],[588,115],[529,133],[518,188],[474,183],[434,255],
    [403,220],[367,245],[340,315],[297,350],[239,281],[225,228],[187,274],
    [147,191],[96,202],[66,129],[25,120]]) c.lineTo(x,y)
  c.closePath()
  c.save()
  c.clip()
  c.drawImage(coast,-22,-2,644,398)
  c.globalCompositeOperation='source-atop'
  c.strokeStyle='#192444b3'
  c.lineWidth=12
  c.stroke()
  c.restore()
  c.translate(300,273)
  for (const dir of [-1,1]) {
    c.scale(dir,1)
    c.beginPath()
    c.moveTo(0,-62)
    c.lineTo(39,0)
    c.lineTo(0,76)
    c.fillStyle=dir<0?'#abffff':'#1caffc'
    c.fill()
    c.strokeStyle='#1c4683'
    c.lineWidth=7
    c.stroke()
    c.scale(dir,1)
  }
  return canvas
}

const STRIP=160
export function createArena(art,level,theme) {
  const {width}=level
  const forts = [0,1].map(side=>{
    const rank=fortRank(side ? level.hp : level.home)
    const w=292+rank*12, h=306+rank*17
    const front=337+rank*6
    const image=art['fort'+rank+'-'+side]
    const body=new Body(image,side ? width-front : front-w,BASE-h,w,h,side)
    body.rank=rank
    return body
  })
  const strips=Array.from({length:Math.ceil(width/STRIP)},()=>[])
  const floating=level.rocks.some(rock=>rock[3]) && island(art['coast'+theme])
  const rocks=level.rocks.map(([x,y,w,h],i)=>{
    const image=h ? floating : art['crag'+theme+(i%2?'b':'a')]
    const rock=new Body(image,x-w/2,y,w,h || SEA-y+18)
    rock.floating=Boolean(h)
    for (let k=Math.floor(rock.x/STRIP); k<=Math.floor((rock.x+w)/STRIP); k++) strips[k].push(rock)
    return rock
  })
  const crystals=(level.crystals || []).map(([x,y])=>({x,y,active:true}))
  return { forts, rocks, strips, crystals, width }
}

export function targetAt(arena,side,x,y) {
  const fort = arena.forts[1-side]
  if (fort.at(x,y)) return fort
  for (const rock of arena.strips[Math.floor(x/STRIP)]) if (rock.at(x,y)) return rock
  return null
}

export function wallRadius(strength,damage) {
  return clamp(4.5 + 102*Math.sqrt(damage/strength),6,21)
}
