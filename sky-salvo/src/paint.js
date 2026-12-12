import { PIVOT } from './content.js'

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
export function label(c,s,x,y,size,fill='#fff',stroke='#192449',w=5) {
  c.font='1000 '+size+'px '+font
  c.textAlign='center'
  c.textBaseline='middle'
  c.lineJoin='round'
  c.lineWidth=w
  c.strokeStyle=stroke
  if (w) c.strokeText(s,x,y)
  c.fillStyle=fill
  c.fillText(s,x,y)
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

  draw(c,view) {
    const {body}=this
    if (this.revision!==body.revision) this.rebuild()
    if (this.empty) return
    const {x,y,w,h}=body
    const sprite=this.drawing.canvas
    if (body.side<0 && view.rise) {
      const top=view.altitude(x+w/2,y)
      const split=PIVOT-y
      c.drawImage(sprite,0,0,w*2,split*2,x,top,w,PIVOT-top+.5)
      c.drawImage(sprite,0,split*2,w*2,(h-split)*2,x,PIVOT,w,h-split)
    } else c.drawImage(sprite,x,y,w,h)
  }

  // Split the actual unsupported pieces into textured chunks. Empty and
  // previously destroyed cells never return as rectangular pieces of sky.
  fragments(loose,effects,defeat,view) {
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
      effects.chunk(tile.canvas,cx,view.altitude(cx,b.y+y*b.dy+h/2),w,h,defeat)
    }
  }
}

const gold=['#fffbc7','#ffdc48','#e8740b','#fff188']
const jade=['#eaffcd','#78ff71','#08a86b','#97ff9b']
export function makeGate(gate) {
  const c=surface(296,440)
  c.scale(2,2)
  c.translate(74,110)
  c.lineJoin='round'
  const g=gate.id===0
  const hh=gate.h/2
  const dark=g?'#954005':'#075955', bright=g?'#ffef76':'#b3ff89'
  const w=47
  const edge=gradient(c,-hh,hh,...(g ? gold : jade))
  const glass=gradient(c,-hh,hh,...(g
    ? ['#ffef61e8','#ffae13f2','#ff8700f5','#ffc717f0','#ffed67ed']
    : ['#a2fc5bd9','#2bdd6deb','#05b86ef2','#2fdd63ec','#c2ff62de']))
  const corners=[-w+10,-hh,w-10,-hh,w,-hh+11,w,hh-11,w-10,hh,-w+10,hh,-w,hh-11,-w,-hh+11]
  c.shadowColor=g?'#fff273':'#52ffbd'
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
  const size=gate.factor>9?42:52
  c.translate(0,3)
  c.scale(.95,1)
  const value='×'+gate.factor
  label(c,value,0,3,size,dark,dark,9)
  label(c,value,0,0,size,'white',g?'#a64908':'#07583d',7)
  return c.canvas
}

export function drawGate(c,gate,img,time,flash,selected,view) {
  const x=720,y=view.altitude(x,gate.y)
  c.save()
  c.translate(x,y)
  const scale=(1+flash*.13)*view.gateScale
  c.scale(scale,scale)
  if (selected || flash>0) {
    c.shadowColor=gate.id===0?'#ffeb36':'#71ffb6'
    c.shadowBlur=16
  }
  c.drawImage(img,-74,-110,148,220)
  c.shadowBlur=0
  if (flash>0) {
    c.globalAlpha=flash*.6
    panel(c,-47,-gate.h/2,94,gate.h,10,'white')
    c.globalAlpha=1
  }
  for (let j=0;j<12;j++) {
    const a=(time*.46+j*.313)%1
    const px=(j%2?1:-1)*(47+Math.sin(j*1.9+time)*13)
    const py=(.5-a)*(gate.h+45)
    const r=Math.sin(a*Math.PI)*(j%4===1?6:3.2)
    star(c,px,py,r,4,j%3?'white':(gate.id?'#cbff71':'#fff264'),Math.PI/2,.27)
  }
  c.restore()
}
