import { clamp } from './content.js'
import { surges } from './harbor.js'
import { TAU, shape, dot, star, gradient, font } from './paint.js'

// Full-body static key art with an independently drawn panel, energy trails
// and typography. Use the first barrel's running clock, including in manual
// mode. The input surface and the assist timer remain live the whole time.
const palettes=[
  ['#401079','#e12a96','#ff9bdd','#ffe675'],
  ['#0b327f','#008be2','#49ffff','#c4ffff'],
  ['#351163','#d45212','#ffa50a','#fff667']
]
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}

function sparks(c,id,t,color){
  for(let i=0;i<22;i++){
    const a=i*2.4+t*.45
    const f=(t*1.4+i*.137)%1
    const r=153+128*f
    const x=Math.cos(a)*r*1.09,y=Math.sin(a)*r*.84
    const size=(4+12*(i%4)/3)*Math.sin(f*Math.PI)
    if(id===0)star(c,x,y,size,i%3?4:5,i%3?color:'#fff',a+t,.31)
    if(id===1){
      dot(c,x,y,size,'#7affff77','#d4ffff',1.7)
      dot(c,x-size*.31,y-size*.32,size*.29,'#ffffff')
    }
    if(id===2){
      c.save()
      c.translate(x,y)
      c.rotate(a+.45)
      shape(c,[-size*2,0,0,-size*.55,-size*.24,0,size*1.8,-size*.21,-size*.59,size*.51,-size*.52,size*.19],color)
      c.restore()
    }
  }
}

function nameplate(c,title,edge){
  c.save()
  c.translate(4,165)
  c.rotate(-.076)
  c.transform(1,0,-.13,1,0,0)
  shape(c,[-226,10,-143,-31,200,-27,165,8,208,17,99,44,-185,39,-139,11],'#180d3baa')
  c.textAlign='center'
  c.textBaseline='middle'
  c.lineJoin='round'
  c.font='1000 76px '+font
  for(const [stroke,w,y] of [['#2b1337',24,7],[edge,18,3],['#341335',11,0]]){
    c.strokeStyle=stroke;c.lineWidth=w
    c.strokeText(title,0,y)
  }
  c.fillStyle=gradient(c,-33,35,'#fff','#fff6ce','#ffd033','#ffff9d')
  c.fillText(title,0,0)
  star(c,148,-29,26,4,'#fff9d6',.13,.15)
  star(c,-160,31,16,4,'#fff9d6',-.26,.18)
  c.restore()
}

export function drawSurge(c,canvas,art,salvo,motion){
  const {width:w,height:h}=canvas
  const tall=w/h<=.9
  const id=salvo.surge,image=art['surge'+id]
  const t=motion?salvo.time:.58
  const entry=smooth(t/.17),exit=smooth((t-1.05)/.33)
  const size=tall?Math.min(w*.72,h*.35):Math.min(h*.59,w*.37)
  const scale=size/480
  const [dark,base,light,accent]=palettes[id]
  c.save()
  const x=size*(.51-.86*(1-entry)-.75*exit)
  c.setTransform(scale,0,0,scale,x,h*(tall?.46:.515))
  c.globalAlpha=entry*(1-exit)
  c.save()
  c.rotate(-.165)
  const grad=c.createLinearGradient(-300,0,365,0)
  grad.addColorStop(0,dark)
  grad.addColorStop(.52,base)
  grad.addColorStop(.8,base+'8c')
  grad.addColorStop(1,base+'00')
  c.fillStyle=grad
  c.fillRect(-540,-146,930,302)
  for(let i=0;i<26;i++){
    const f=(i*.39+t*1.61)%1
    const x=400-f*640,y=(i*83)%306-150
    shape(c,[x-255,y,x,y-6,x+48,y+3],i%2?light+'99':'#ffffff88')
  }
  for(const sign of [-1,1]){
    const y=154*sign
    shape(c,[-500,y-12,386,y,-500,y+12],accent)
    shape(c,[-500,y-5,344,y,-500,y+5],'#fff')
    shape(c,[-500,y+18*sign,229,y+17*sign,-500,y+26*sign],light)
  }
  c.restore()
  for(let j=0;j<2;j++){
    c.save()
    c.rotate(t*(j?1.22:-1.56))
    c.strokeStyle=j?light:'#fff6b5'
    c.lineWidth=j?6:2.5
    c.beginPath()
    for(let k=0;k<8;k++){
      const a=k*TAU/8,r=j?201:220
      c.moveTo(r*Math.cos(a),r*Math.sin(a))
      c.arc(0,0,r,a,a+.57)
    }
    c.stroke()
    c.restore()
  }
  const ih=475,iw=ih*image.naturalWidth/image.naturalHeight
  c.drawImage(image,-iw/2,-260,iw,ih)
  sparks(c,id,t,accent)
  nameplate(c,surges[id].name,light)
  c.restore()
}
