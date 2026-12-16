import { guns } from './armory.js'
import { TAU, surface, panel, gradient, oval, dot, star, shape } from './paint.js'

const edge='#112242'
const finishes=[
  ['#fff2b1','#ed7342','#8e203f'],['#bbfbff','#229dd8','#183991'],
  ['#abfff3','#19adb8','#125073'],['#fff8be','#e3a339','#af3c16'],
  ['#ffe2fe','#a567fe','#40268d']
]

// The same painted mount appears in the loadout and on top of the fortress.
// Each tube kicks independently; a change of ammunition only changes the glow.
export function drawMount(c,id,angle,t,pulses,red=false){
  const {mount:n,tier}=guns[id]
  const palette=finishes[tier?2+tier:n-1]
  const brass=gradient(c,-15,17,'#ffffc2','#ffbc2e','#ca6414','#ffe580')
  const enamel=gradient(c,-19,21,...palette)
  const accent=red?'#e94139':'#187cea'
  c.save()
  c.lineJoin='round'
  if(tier){
    c.save()
    c.rotate(t*.65)
    dot(c,0,-1,34,null,tier===2?'#ffe6ff':'#ffe979',2.5)
    for(let i=0;i<8;i++){
      c.rotate(TAU/8)
      star(c,0,-34,6,4,'#fffbb8',0,.4,'#873572',1)
    }
    c.restore()
  }
  panel(c,-40,14,84,14,6,gradient(c,14,28,'#fbd777','#af572c','#633455'),edge,3)
  panel(c,-31,15,68,7,3,'#fff6ae')
  c.save()
  c.rotate(angle)
  const width=n===1?25:n===2?15:11
  for(let i=0;i<n;i++){
    const kick=pulses[i]
    const y=(i-(n-1)/2)*(width+4)
    const x=66-kick*(n===1?19:13)
    const r=width/2
    const steel=gradient(c,y-r,y+r,'#fffbf0','#9cc8ef','#43628c','#233661','#557da7')
    const gold=gradient(c,y-r-3,y+r+2,'#fffac2','#f4be3f','#a94b14','#ffde76')
    panel(c,-9,y-r,x+8,width,3,steel,edge,3.4)
    panel(c,21,y-r,13,width,2,enamel,edge,1.5)
    panel(c,x-15,y-r-2,15,width+4,3,gold,edge,2.6)
    panel(c,x-12,y-r,3,width,1,'#fff9a0')
    oval(c,x,y,4,r+1,'#1a2044',edge,2)
    oval(c,x+1,y-.5,2.2,r*.7,kick?'#ffffb6':palette[1])
    if(n===1)shape(c,[7,y-14,19,y-23,40,y-15,29,y-10],gold,edge,2)
    if(kick){
      c.save()
      c.globalAlpha=kick
      star(c,x+15,y,14+kick*13,8,'#ffbf31',t*3,.44)
      star(c,x+14,y,15,5,'#fffacf',t*3,.41)
      c.restore()
    }
  }
  c.restore()
  for(const dir of [-1,1]){
    shape(c,[-25,8*dir,-40,22*dir,-19,18*dir,-6,9*dir],brass,edge,3)
    shape(c,[-11*dir,-12,-22*dir,-28,-25*dir,-4],enamel,edge,3)
  }
  panel(c,-27,-16,51,36,13,enamel,edge,3)
  panel(c,-21,-13,39,4,2,'#ffffff91')
  dot(c,0,1,20,brass,edge,3)
  dot(c,0,1,15,accent,'#753732',1.5)
  dot(c,-2,-2,12,enamel)
  star(c,0,0,12,id%4+4,'#ffffd1',-Math.PI/2,.5,'#995530',1)
  dot(c,0,0,4,palette[2])
  if(tier){
    shape(c,[-21,-20,-25,-36,-12,-29,0,-42,12,-29,24,-36,20,-20],brass,edge,3)
    panel(c,-21,-23,42,7,2,'#ffdc50',edge,2)
    star(c,0,-26,10,4,tier===2?'#ff90ff':'#f2374d',0,.51,'#fffad5',1.5)
  }
  c.restore()
}

const cache=new Map()
export function mountBadge(id){
  if(!cache.has(id)){
    const c=surface(268,176)
    c.scale(2.1,2.1)
    c.translate(48,52)
    drawMount(c,id,-.23,0,[0,0,0])
    cache.set(id,c.canvas.toDataURL())
  }
  return cache.get(id)
}
