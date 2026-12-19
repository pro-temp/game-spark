import { BASE, SEA, clamp, fortRank } from './content.js'

// The same cells cut holes in the displayed art and drive collisions. Image
// alpha is sampled once on creation, never from the screen during flight.
const CELL = 3
// Cells nearest the hit go first. Reuse this order across the whole volley.
const offsets=[]
for(let y=-12;y<=12;y++)for(let x=-12;x<=12;x++)offsets.push({x,y,d:x*x+y*y})
offsets.sort((a,b)=>a.d-b.d)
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
    if(side>=0){
      this.bricks=this.cells.reduce((sum,c)=>sum+Number(c===1),0)
      this.missing=0
      this.allowance=0
      if(import.meta.DEV)this.brace=[]
    }
    this.revision = 0
    this.chipped = false
  }

  // Damage applies immediately, but a burst of light hits cannot hollow out
  // the entire façade while the fort still has most of its health.
  damage(x,y,r,lost,player) {
    if(import.meta.DEV && this.brace.length && player.hp<=player.max*.5){
      for(const i of this.brace)this.cells[i]=1
      this.brace.length=0
      this.chipped=true
    }
    this.allowance=Math.min(32,this.allowance+lost*this.bricks/player.max)
    if(this.allowance<1)return
    const cx=Math.floor((x-this.x)/this.dx),cy=Math.floor((y-this.y)/this.dy)
    const radius2=(r/CELL)**2
    let removed=0
    for(const o of offsets){
      if(o.d>radius2||this.allowance<1)break
      const col=cx+o.x,row=cy+o.y
      if(col<0||col>=this.cols||row<0||row>=this.rows)continue
      const i=col+row*this.cols
      if(this.cells[i]!==1)continue
      this.cells[i]=0
      this.allowance--
      removed++
    }
    if(removed){
      this.missing+=removed
      this.chipped=true
      this.revision++
    }
  }

  repair(portion) {
    let amount=Math.min(this.missing,Math.round(portion*this.bricks))
    if(!amount)return
    for(let i=this.cells.length-1;i>=0 && amount;i--){
      if(!this.cells[i] && this.original[i]===1){
        this.cells[i]=1
        this.missing--
        amount--
      }
    }
    this.revision++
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
    if (loose.length) {
      this.revision++
      if(this.side>=0){
        this.missing+=loose.length
        this.allowance-=loose.length
      }
    }
    return loose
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

export const STRIP=80
export function createArena(art,level,theme) {
  const {width}=level
  const forts = [0,1].map(side=>{
    if(side&&level.dragon){
      const dragon=new Body(art.dragon,width-542,SEA-505,521,521,side)
      dragon.rank=5
      return dragon
    }
    if(side&&level.galleon){
      const ship=new Body(art.galleon,width-518,SEA-466,492,477,side)
      ship.rank=0
      return ship
    }
    const rank=fortRank(side ? level.hp : level.home)
    const w=292+rank*12, h=306+rank*17
    const front=337+rank*6
    const image=art['fort'+rank+'-'+side]
    const body=new Body(image,side ? width-front : front-w,BASE-h,w,h,side)
    body.rank=rank
    if(import.meta.DEV && level.training && side){
      // Keep a spine of support in the practice target for the first half.
      body.restore=()=>{
        body.cells.set(body.original)
        body.missing=0
        body.allowance=0
        const col=Math.floor(body.cols*.68)
        body.brace=[]
        for(let row=Math.floor(body.rows*.93);row>=0;row--){
          const i=row*body.cols+col
          if(!body.cells[i])break
          if(body.cells[i]===1){body.cells[i]=2;body.brace.push(i)}
        }
        body.revision++
        body.chipped=false
      }
      body.restore()
    }
    return body
  })
  const strips=Array.from({length:Math.ceil(width/STRIP)},()=>[])
  const layout=level.rocks.slice()
  if(level.tide){
    // Index every possible silhouette once, before computing the air
    // bounds. Only their cells change as the tide moves between volleys.
    const {x}=level.tide
    layout.push([x,308,203,0,'reef'],[x,112,250,193,'cloud'],
      [x,96,239,148,'pass'],[x,407,191,0,'pass'],[x,144,232,0,'wall'])
  }
  const floating=layout.some(rock=>rock[3]) && island(art['coast'+theme])
  const rocks=layout.map(([x,y,w,h,form],i)=>{
    const image=h ? floating : art['crag'+theme+(i%2?'b':'a')]
    const rock=new Body(image,x-w/2,y,w,h || SEA-y+18)
    rock.floating=Boolean(h)
    if(form)rock.form=form
    rock.bit=1<<i
    rock.anchor=()=>rock.at(x,y+rock.h*.76)
    for (let k=Math.floor(rock.x/STRIP); k<=Math.floor((rock.x+w)/STRIP); k++) strips[k].push(rock)
    return rock
  })
  const crystals=(level.crystals || []).map(([x,y])=>({x,y,active:true}))
  // Air above these conservative bounds never contains a cell. A hit removes
  // cells, so the bounds also remain valid after drilling and repairs.
  const sky=strips.map((bodies,i)=>{
    const shore=i*STRIP<381||(i+1)*STRIP>width-381
    let y=shore?BASE:SEA
    for(const b of bodies)y=Math.min(y,b.y)
    for(const f of forts)if(i*STRIP<f.x+f.w&&(i+1)*STRIP>f.x)y=Math.min(y,f.y)
    return y
  })
  // Near the ramparts a whole 80-unit strip can be marked solid by one
  // spire. Cache a finer upper bound for the substeps under that skyline.
  // Include every cell a repair could restore and both sides of pixel edges.
  const roof=skyline(rocks.concat(forts),width)
  return {forts,rocks,strips,sky,roof,crystals,width,shore:level.galleon||level.dragon?width:width-381}
}

export function shiftReef(field,form){
  for(const body of field.rocks){
    if(!body.form)continue
    body.dormant=body.form!==form
    if(body.form===form)body.cells.set(body.original)
    else body.cells.fill(0)
    body.chipped=false
    body.revision++
  }
}

export function skyline(bodies,width,roof=new Float64Array(width)) {
  roof.fill(SEA)
  roof.fill(BASE,0,381)
  roof.fill(BASE,width-381)
  for(const b of bodies){
    for(let col=0;col<b.cols;col++){
      let row=0
      while(row<b.rows&&!b.cells[col+row*b.cols])row++
      if(row===b.rows)continue
      const left=Math.floor(b.x+col*b.dx)-1
      const right=Math.ceil(b.x+(col+1)*b.dx)
      const top=b.y+row*b.dy-1
      for(let x=left;x<=right;x++)if(top<roof[x])roof[x]=top
    }
  }
  return roof
}

export function targetAt(arena,side,x,y) {
  const fort = arena.forts[1-side]
  const i=Math.floor(x/STRIP)
  if(y<arena.sky[i])return null
  if (x>=fort.x&&x<fort.x+fort.w&&y>=fort.y&&fort.at(x,y)) return fort
  const rocks=arena.strips[i]
  for(let j=0;j<rocks.length;j++){
    const rock=rocks[j]
    if(y>=rock.y&&rock.at(x,y))return rock
  }
  return null
}

export function wallRadius(strength,damage) {
  return clamp(4.5 + 102*Math.sqrt(damage/strength),6,21)
}
