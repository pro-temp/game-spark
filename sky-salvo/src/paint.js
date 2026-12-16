import { gateTypes } from './content.js'
import { gateLabel } from './aim.js'

export const TAU=Math.PI*2
export const font='"Arial Black","Microsoft YaHei","PingFang SC",system-ui,sans-serif'

export function surface(w,h) {
  const node=document.createElement('canvas')
  node.width=w
  node.height=h
  // Keep reusable sprite pixels in system memory. Rapid viewport changes can
  // evict GPU-backed canvases together, including the static masks and gates.
  return node.getContext('2d',{willReadFrequently:true})
}

export function gradient(c,y1,y2,...colors) {
  const g=c.createLinearGradient(0,y1,0,y2)
  colors.forEach((value,i)=>g.addColorStop(i/(colors.length-1),value))
  return g
}

export function paint(c,fill,stroke,width=1) {
  if (fill) { c.fillStyle=fill; c.fill() }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke() }
}
export function oval(c,x,y,w,h,fill,stroke,width) {
  c.beginPath()
  c.ellipse(x,y,w,h,0,0,TAU)
  paint(c,fill,stroke,width)
}
export function dot(c,x,y,r,fill,stroke,width) {
  c.beginPath()
  c.arc(x,y,r,0,TAU)
  paint(c,fill,stroke,width)
}
export function panel(c,x,y,w,h,r,fill,stroke,width) {
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  paint(c,fill,stroke,width)
}
export function shape(c,pts,fill,stroke,width) {
  c.beginPath()
  c.moveTo(pts[0],pts[1])
  for (let i=2;i<pts.length;i+=2) c.lineTo(pts[i],pts[i+1])
  c.closePath()
  paint(c,fill,stroke,width)
}
export function star(c,x,y,r,n,color,a=-Math.PI/2,ratio=.48,edge,line) {
  c.beginPath()
  for (let i=0;i<n*2;i++) {
    const rad=i%2 ? r*ratio : r
    const t=i*Math.PI/n+a
    c.lineTo(x+Math.cos(t)*rad,y+Math.sin(t)*rad)
  }
  c.closePath()
  paint(c,color,edge,line)
}
export function label(c,s,x,y,size,fill='#fff',stroke='#192449',w=5,left,right) {
  c.font='1000 '+size+'px '+font
  c.textAlign='center'
  c.textBaseline='middle'
  c.lineJoin='round'
  c.lineWidth=w
  c.strokeStyle=stroke
  const width=left===undefined?Number.MAX_SAFE_INTEGER:right-left-36
  if(left!==undefined){
    const pad=Math.min(width,c.measureText(s).width)/2+18
    x=Math.max(left+pad,Math.min(right-pad,x))
  }
  if (w) c.strokeText(s,x,y,width)
  c.fillStyle=fill
  c.fillText(s,x,y,width)
}
export function glowSprite(rgb) {
  const c=surface(128,128)
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for (const [t,a] of [[0,1],[.24,.78],[.5,.36],[.82,.08],[1,0]]) {
    g.addColorStop(t,'rgba('+rgb+','+a+')')
  }
  dot(c,64,64,64,g)
  return c.canvas
}

// A full resolution color layer with a low-resolution, live alpha mask.
// Ledges get a dark charred edge at the cut and a thin sunlit rim.
export class PaintedBody {
  constructor(body) {
    this.body=body
    this.revision=-1
    this.base=surface(body.w*2,body.h*2)
    this.cut=surface(body.cols,body.rows)
    this.drawing=surface(body.w*2,body.h*2)
    this.base.drawImage(body.image,0,0,body.w*2,body.h*2)
    this.mask=this.cut.createImageData(body.cols,body.rows)
    this.empty=false
  }

  rebuild() {
    const { body:b, drawing:c,base,cut,mask }=this
    const {cells,original,cols,rows}=b
    this.revision=b.revision
    c.clearRect(0,0,b.w*2,b.h*2)
    c.drawImage(base.canvas,0,0)
    if (!b.revision) return
    let left=0
    for (let i=0;i<cells.length;i++) {
      let erased=original[i] && !cells[i]
      // Also remove antialiased fringes around detached leaves and roof tiles.
      if (!original[i]) {
        for (let k=i-cols-1;k<=i+cols-1 && !erased;k+=cols) {
          erased=(original[k] && !cells[k]) || (original[k+1] && !cells[k+1]) ||
            (original[k+2] && !cells[k+2])
        }
      }
      mask.data[i*4+3]=erased ? 255 : 0
      if (cells[i]) left++
    }
    this.empty=left===0
    if (this.empty) return
    cut.putImageData(mask,0,0)
    c.save()
    c.globalCompositeOperation='source-atop'
    for (let i=0;i<cells.length;i++) {
      if (!cells[i]) continue
      const above=i>=cols && original[i-cols] && !cells[i-cols]
      const below=i<cols*(rows-1) && original[i+cols] && !cells[i+cols]
      const side=(original[i-1] && !cells[i-1]) || (original[i+1] && !cells[i+1])
      if (!(side || above || below)) continue
      const x=i%cols*b.dx*2, y=Math.floor(i/cols)*b.dy*2
      c.fillStyle=above ? '#ffcd8188' : '#291526b8'
      c.fillRect(x-1,y-1,b.dx*2+2,b.dy*2+2)
    }
    c.globalCompositeOperation='destination-out'
    c.drawImage(cut.canvas,0,0,b.w*2,b.h*2)
    c.restore()
  }

  draw(c) {
    const {body}=this
    if (this.revision!==body.revision) this.rebuild()
    if (this.empty) return
    const {x,y,w,h}=body
    const sprite=this.drawing.canvas
    c.drawImage(sprite,x,y,w,h)
  }

  // Split the actual unsupported pieces into textured chunks. Empty and
  // previously destroyed cells never return as rectangular pieces of sky.
  fragments(loose,effects,defeat) {
    const {body:b}=this
    const cellsPerTile=defeat ? 12 : 9
    const chunks=new Map()
    for (const i of loose) {
      const col=i%b.cols,row=Math.floor(i/b.cols)
      const x=Math.floor(col/cellsPerTile)*cellsPerTile
      const y=Math.floor(row/cellsPerTile)*cellsPerTile
      const index=y*b.cols+x
      let group=chunks.get(index)
      if (!group) {
        group={x,y,cells:[]}
        chunks.set(index,group)
      }
      group.cells.push(i)
    }
    for (const {x,y,cells} of chunks.values()) {
      if (cells.length<3) continue
      const w=cellsPerTile*b.dx,h=cellsPerTile*b.dy
      const tile=surface(Math.ceil(w*1.5),Math.ceil(h*1.5))
      tile.scale(1.5,1.5)
      tile.fillStyle='#fff'
      for (const i of cells) {
        tile.fillRect(((i%b.cols)-x)*b.dx,(Math.floor(i/b.cols)-y)*b.dy,b.dx+.4,b.dy+.4)
      }
      tile.globalCompositeOperation='source-in'
      tile.drawImage(this.base.canvas,-x*b.dx,-y*b.dy,b.w,b.h)
      const cx=b.x+x*b.dx+w/2
      effects.chunk(tile.canvas,cx,b.y+y*b.dy+h/2,w,h,defeat)
    }
  }
}

const palettes={
  gold:['#954005','#ffc717','#ff8700'],
  jade:['#075955','#40e35b','#05b86e'],
  add:['#083e90','#13ceff','#197af7'],
  echo:['#631087','#e569ff','#a42ade'],
  drill:['#064f72','#0ce6d4','#008caa'],
  blaze:['#981937','#ff8123','#f32e24'],
  petal:['#8c2667','#ff92c2','#df4380'],
  magma:['#7b213a','#ff5c2f','#9e2e2a'],
  lunar:['#271d83','#75cfff','#7452dd'],
  warp:['#341989','#987bff','#5026d9']
}
export function makeGate(gate) {
  const c=surface(296,440)
  c.scale(2,2)
  c.translate(74,110)
  c.lineJoin='round'
  const hh=gate.h/2
  const [dark,base,low]=palettes[gate.type]
  const bright=gateTypes[gate.type].color
  const w=47
  const edge=gradient(c,-hh,hh,'#fffbc7',bright,low,bright)
  const glass=gradient(c,-hh,hh,bright,base,low,base,bright)
  if (gate.type==='petal') {
    for (let i=0;i<8;i++) {
      const a=TAU*i/8
      c.save()
      c.translate(Math.cos(a)*44,Math.sin(a)*hh)
      c.rotate(a)
      oval(c,7,0,21,11,gradient(c,-11,11,'#fff7f7','#ff9fd9','#d53187'),dark,3)
      c.restore()
    }
  }
  if (gate.type==='lunar') {
    star(c,0,0,68,8,bright,Math.PI/4,.37,dark,3)
    oval(c,0,0,61,hh+19,null,edge,4)
  }
  if (gate.type==='magma') {
    for(const dir of [-1,1])star(c,dir*43,-hh*.55,28,6,gradient(c,-hh,0,'#ffe084','#fe302d'),0,.54,dark,3)
  }
  if (gate.type==='warp') {
    oval(c,0,0,52,hh,glass,dark,7)
    oval(c,0,0,52,hh,null,edge,5)
    oval(c,0,0,45,hh-6,'#37117499','#f9ceff',2)
    for (let j=0;j<3;j++) {
      c.rotate(TAU/3)
      c.beginPath()
      c.moveTo(-36,0)
      c.bezierCurveTo(-32,-37,21,-24,24,-9)
      c.bezierCurveTo(11,-21,-21,-21,-36,0)
      c.fillStyle='#ddbbff'
      c.fill()
    }
    label(c,gateLabel(gate),0,3,33,'white',dark,6)
    return c.canvas
  }
  if (gate.type==='blaze') {
    shape(c,[-39,-hh+10,-51,-hh-18,-24,-hh-8,-28,-hh-31,-4,-hh-16,12,-hh-42,19,-hh-14,43,-hh-28,40,-hh+9],
      gradient(c,-hh-40,-hh,'#fff768','#ff7314','#ef3318'),dark,3)
    shape(c,[-26,-hh,0,-hh-8,10,-hh-24,18,-hh-1,34,-hh-9,24,-hh+7],'#fff18a')
  }
  if (gate.type==='add' || gate.type==='echo' || gate.type==='drill') {
    for (const dir of [-1,1]) {
      c.save()
      c.scale(dir,1)
      if (gate.type==='add') {
        shape(c,[36,7,70,-24,67,-7,60,0,66,-1,61,11,40,19],'#f8ffff',dark,3)
        shape(c,[44,5,66,-9,42,15],bright)
      } else if (gate.type==='echo') {
        for (const d of [13,3]) shape(c,[41+d,-25,55+d,0,41+d,25,36+d,0],edge,dark,2)
      } else {
        shape(c,[43,-21,69,0,43,21],gradient(c,-15,15,'#fff','#4de2ff','#3870bb'),dark,3)
        shape(c,[49,-12,56,-9,53,10,47,15],dark)
      }
      c.restore()
    }
  }
  const corners=[-w+10,-hh,w-10,-hh,w,-hh+11,w,hh-11,w-10,hh,-w+10,hh,-w,hh-11,-w,-hh+11]
  c.shadowColor=bright
  c.shadowBlur=23
  shape(c,corners,glass,dark,7)
  c.shadowBlur=0
  shape(c,corners,glass,edge,5)
  c.save()
  c.clip()
  for (let j=0;j<4;j++) {
    const y=-hh+j*gate.h*.38
    shape(c,[-w,y,w,y-46,w,y-34,-w,y+12],'#ffffff21')
  }
  panel(c,-w+5,-hh+5,w*2-10,hh*2-10,6,null,'#fffedca8',2)
  c.restore()
  for (const k of [-1,1]) {
    c.save()
    c.scale(1,k)
    const y=-hh
    shape(c,[-w-3,y+16,-w-3,y+7,-w+9,y-5,-16,y-5,0,y-11,16,y-5,w-9,y-5,w+3,y+7,w+3,y+16,w-8,y+4,14,y+4,0,y+12,-14,y+4,-w+8,y+4],edge,dark,2)
    shape(c,[0,y-9,10,y,0,y+10,-10,y],bright,dark,2)
    shape(c,[0,y-7,6,y,0,y+1,-6,y],'#fffff2')
    c.restore()
  }
  const size=gate.factor>99 ? 33 : gate.factor>9 ? 42 : gate.factor ? 50 : 37
  c.translate(0,3)
  c.scale(.95,1)
  const value=gateLabel(gate)
  label(c,value,0,3,size,dark,dark,9)
  label(c,value,0,0,size,'white',dark,7)
  return c.canvas
}

export function drawGate(c,gate,img,time,flash,selected) {
  const {x,y}=gate, color=gateTypes[gate.type].color
  c.save()
  c.translate(x,y)
  if (gate.type==='warp') {
    for (let j=0;j<3;j++) {
      const a=time*1.8+j*TAU/3
      c.beginPath()
      c.ellipse(0,0,60,gate.h/2+9,0,a,a+1.6)
      paint(c,null,'#e8caff',3)
      dot(c,60*Math.cos(a), (gate.h/2+9)*Math.sin(a),4,'#fff','#8951fb',2)
    }
  }
  if (gate.type==='warp' && gate.value>y) {
    c.save()
    c.setLineDash([7,8])
    c.lineDashOffset=-time*30
    c.beginPath()
    c.moveTo(0,0)
    c.lineTo(0,gate.value-y)
    paint(c,null,'#e1baff',6)
    paint(c,null,'#7346ff',3)
    c.restore()
  }
  const scale=1+flash*.13
  c.scale(scale,scale)
  if (selected || flash>0) {
    c.shadowColor=color
    c.shadowBlur=16
  }
  c.drawImage(img,-74,-110,148,220)
  c.shadowBlur=0
  if (flash>0) {
    c.globalAlpha=flash*.6
    panel(c,-47,-gate.h/2,94,gate.h,gate.type==='warp' ? 44 : 10,'white')
    c.globalAlpha=1
  }
  for (let j=0;j<12;j++) {
    const a=(time*.46+j*.313)%1
    const px=(j%2?1:-1)*(47+Math.sin(j*1.9+time)*13)
    const py=(.5-a)*(gate.h+45)
    const r=Math.sin(a*Math.PI)*(j%4===1?6:3.2)
    star(c,px,py,r,4,j%3?'white':color,Math.PI/2,.27)
  }
  c.restore()
}
