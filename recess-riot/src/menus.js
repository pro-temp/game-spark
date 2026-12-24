import { at, line, rect, poly, path, text, oval, burst, ink, paper } from './draw.js'
import { page, menu, zones } from './copy.js'
import { alien } from './alien.js'
import { kid } from './kids.js'
import { cylinder, ball, key, saucer } from './props.js'
import { scenery } from './scenery.js'
import { matchResult } from './view.js'
import { route } from './levels.js'
import { schoolBus } from './travelArt.js'
import { basketball } from './gym.js'
import { toy } from './playgroundArt.js'
import { attraction } from './yard.js'

function logo(c,t) {
  at(c,19,86,-.082)
  const colors=['#ffdc4b','#fff1ac','#70f1cb','#ffde48','#fff1ac']
  for (let i=0;i<page.title.length;i++) {
    at(c,48+i*77,[5,-5,3,0,9][i]+Math.sin(t*.058+i)*1.4,[-.17,.08,-.04,.15,-.05][i],1,1.13)
    text(c,page.title[i],2,6,75,'#70383b','center',ink,11)
    text(c,page.title[i],0,0,75,colors[i],'center',ink,8)
    c.restore()
  }
  at(c,178,62,.025)
  path(c,'M-122 -12 L120 -16 L112 -6 L124 13 L-121 14 L-115 0Z',ink,ink,1)
  for (let i=0;i<menu.latin.length;i++) {
    at(c,(i-5)*18,0,-.09+Math.sin(i*15)*.1)
    text(c,menu.latin[i],0,0,23,i<6?paper:'#ffbc36')
    c.restore()
  }
  c.restore()
  c.restore()
}

function title(c,t,save) {
  scenery(c,'yard',18,t,true)
  at(c,463,79+8*Math.sin(t*.061),-.25,.54)
  saucer(c)
  c.restore()
  at(c,517,171+6*Math.sin(t*.09),.98,-1.18,1.18)
  kid(c,{kind:'cap',flying:true},t)
  c.restore()
  at(c,551,118+6*Math.sin(t*.09),t*.04)
  key(c,0,0,1.63)
  c.restore()
  at(c,291,346+Math.abs(Math.sin(t*.047))*65,0,1.5)
  ball(c,t*.035)
  c.restore()
  oval(c,427,415,103,18,'#17141947')
  at(c,426,414,-.089,2.56)
  alien(c,{action:null,walk:false,stride:0},t+19)
  c.restore()
  at(c,573,431,.127,1.63)
  cylinder(c,false)
  c.restore()
  logo(c,t)
  if (save.best>0) {
    text(c,menu.high({score:save.best}),27,452,15,'#fff5c6','left',ink,3.8)
  }
}

function sheet(c,x,y,w,h) {
  at(c,x,y)
  poly(c,[-w/2-3,5,w/2+4,-5,w/2+9,h-4,w/2-4,h-9,w/2-13,h-1,-w/2+3,h+6],ink,ink,3)
  poly(c,[-w/2-7,-4,w/2,-9,w/2+5,h-10,w/2-11,h-14,w/2-17,h-7,-w/2,h], '#eee4bd',ink,2.5)
  for(let i=0;i<2;i++) {
    at(c,(w/2-16)*(i===0?-1:1),-3,i===0?-.45:.46)
    rect(c,-28,-7,59,17,'#c6aa6bd4','#59422d9a',.8)
    c.restore()
  }
  c.restore()
}

const cellX=i=>i%2 ? 443 : 188
const cellY=i=>122+Math.floor(i/2)*47

export function list(screen,save,fromGame) {
  const choices=[]
  function push(id,label,x,y,w,h,style='paper') {
    choices.push({id,label,x,y,w,h,style})
  }
  if (screen==='title') {
    push('play',menu.play,133,209,202,49,'main')
    push('match',menu.match,130,268,174,39)
    push('hoops',menu.hoops,127,316,174,39)
    push('help',menu.help,121,364,158,37)
    push('levels',menu.levels,114,411,143,37)
  } else if (screen==='levels') {
    route.forEach(({id},i)=>{
      if (i<=save.open) push('stage'+i,menu.chapter({index:i+1,name:zones[id]}),cellX(i),cellY(i),194,34)
    })
    push('back',menu.back,320,412,145,36)
  } else if (screen==='help' || screen==='activities') {
    push('back',menu.back,205,418,137,36)
    const help=screen==='help'
    push(help ? 'activities' : 'help',help ? menu.activities : menu.help,416,418,168,36)
  } else if (screen==='pause') {
    push('resume',menu.next,320,132,201,43,'main')
    push('help',menu.help,320,185,180,38)
    push('quality',menu.toggle({label:menu.quality,value:save.hd ? menu.hd : menu.sd}),320,235,176,37)
    push('shake',menu.toggle({label:menu.effects,value:save.shake ? menu.on : menu.off}),320,284,176,37)
    push('retry',menu.retry,320,336,180,38)
    push('home',menu.exit,320,388,180,38)
  } else if (fromGame) {
    const again=screen==='lost' ? menu.retry : screen==='won' ? menu.replay : menu.again
    push(screen==='won' ? 'play' : 'retry',again,320,326,216,46,'main')
    push('home',menu.exit,320,389,185,42)
  }
  return choices
}

function drawChoice(c,b,selected,i,t) {
  const {w,h,style}=b
  const base=style==='main' ? '#ffda3f' : '#fbf1cb'
  const tone=selected ? (style==='main'?'#ffcc24':'#fdd355') : base
  const slope=[-.036,.02,-.016,.014][i%4]
  at(c,b.x-(selected?2:0),b.y-(selected?2:0),slope)
  const x=w*.5, y=h*.5
  poly(c,[-x+1,-y+6,x+3,-y+3,x+5,y+4,-x+6,y+6],ink,ink,2)
  poly(c,[-x,-y+1,x,-y-1,x-2,y-1,-x+2,y+1],tone,ink,2.35)
  const size=style==='main' ? h*.63 : h*.56
  text(c,b.label,0,1,size,ink)
  if (selected) {
    at(c,x+14+Math.sin(t*.18)*3,0,.05)
    path(c,'M-8 0 L9 -12 L9 -6 L23 -7 L23 5 L9 5 L10 12Z','#eb432d',ink,2.15)
    c.restore()
  }
  c.restore()
}

function stats(c,g) {
  const rows=[
    [menu.score,g.score],[menu.combo,menu.recordCombo({value:g.bestCombo})],
  ]
  if (!g.matchOnly) rows.push([menu.opponents,menu.defeated({count:g.knockouts})])
  for (const [place,label] of [['gym',menu.medal],['pitch',menu.goals]]) {
    if (g.results[place]) {
      const [us,them]=g.results[place]
      rows.push([label,menu.recordGoals({us,them})])
    }
  }
  rows.push([menu.time,menu.beatTime({min:Math.floor(g.elapsed/3600),sec:Math.floor(g.elapsed/60)%60})])
  const step=rows.length===6 ? 30 : rows.length===5 ? 35 : 38
  const top=rows.length>4 ? 126 : 144
  rows.forEach(([label,value],i)=>{
    const y=top+i*step
    text(c,label,208,y,17,ink,'left')
    text(c,value,433,y,19,'#843939','right')
    line(c,[206,y+14,438,y+13],'#bea877',1.1)
  })
}

function controlsList(c,touch) {
  menu.how({touch}).forEach(([key,action],i)=>{
    const x=i<5 ? 140 : 396, y=123+(i%5)*57
    at(c,x,y,i%2 ? .016 : -.015)
    path(c,'M-52 -17 L50 -19 L53 17 L-49 20Z','#89553d',ink,2)
    path(c,'M-52 -18 L50 -19 L49 13 L-50 15Z','#ffdb6a',ink,1.9)
    text(c,key,0,-2,19)
    c.restore()
    text(c,action,x+72,y,21,ink,'left')
  })
}

function sceneIcon(c,type) {
  if (type==='ball') ball(c,-.23)
  else if (type==='basket') basketball(c,.53)
  else if (type==='gas') {
    c.translate(0,24)
    c.scale(.69,.69)
    cylinder(c,false)
  } else if (type==='bag') {
    path(c,'M-10 -4 Q-9 -31 0 -27 Q10 -27 10 -7',null,ink,4)
    path(c,'M-20 19 L-22 -2 Q-20 -18 0 -15 Q22 -18 21 4 L19 19Z','#559c94',ink,2)
    path(c,'M-14 3 L14 1 L14 14 L-14 15Z','#ed923e',ink,1.7)
    line(c,[-13,7,14,6],ink,1.5)
    rect(c,4,5,3,6,'#ffdf52',ink,1)
  } else {
    const [scale,y]={castle:[.42,15],pony:[.47,20],kart:[.44,14],signal:[.71,20]}[type]
    c.translate(0,y)
    c.scale(scale,scale)
    toy(c,attraction(type,0,0),0)
  }
}

function scenesList(c) {
  const icons=['ball','basket','bag','gas','castle','pony','kart','signal']
  icons.forEach((type,i)=>{
    const x=i<4 ? 100 : 357, y=129+(i%4)*73
    const [name,action]=menu.activitiesList[type]
    at(c,x,y,-.07)
    sceneIcon(c,type)
    c.restore()
    text(c,name,x+36,y-12,16,'#964132','left')
    text(c,action,x+36,y+12,18,ink,'left')
    if (i%4!==3) line(c,[x-22,y+36,x+200,y+34],'#cbb988',1.3)
  })
}

export function menuView(c,screen,g,save,choices,focus,t,touch) {
  if (screen==='title') title(c,t,save)
  else {
    if (!g) title(c,36,save)
    rect(c,0,0,640,480,'#13101a80')
    if (screen==='help' || screen==='activities') {
      const extra=screen==='activities'
      sheet(c,320,36,532,421)
      text(c,extra ? menu.activities : menu.help,320,66,30)
      line(c,[317,99,319,375],'#cbb988',1.5)
      if (extra) scenesList(c)
      else controlsList(c,touch)
    } else {
      sheet(c,320,43,screen==='levels' ? 510 : 342,403)
      const heading={pause:menu.pause,lost:menu.lose,levels:menu.levels,won:menu.ending}
      const label=screen==='result' ? matchResult(g) : heading[screen]
      text(c,label,320,84,30,screen==='lost' ? '#aa3031' : ink)
      if (screen==='levels') {
        for(let i=save.open+1;i<route.length;i++) {
          at(c,cellX(i),cellY(i),i%2 ? .018 : -.018)
          const shade='#826f53'
          line(c,[-90,0,-90,-7,-88,-10,-84,-10,-82,-7,-82,0],shade,2)
          rect(c,-94,-3,16,12,shade)
          oval(c,-86,2,2,2,'#e8dcb4')
          text(c,menu.chapter({index:i+1,name:zones[route[i].id]}),0,0,18,shade)
          c.restore()
        }
      } else if (screen!=='pause') stats(c,g)
    }
  }
  choices.forEach((b,i)=>drawChoice(c,b,focus===i,i,t))
}

export function outro(c,g,t) {
  const p=g.hero
  const fly=Math.max(0,t-200)
  const y=366-fly*fly*.034
  const x=257-443*Math.max(0,1-t/61)**2+fly*fly*.074
  if (fly>0) {
    for(const offset of [-87,80]) {
      burst(c,x+offset,y+6,26,24+Math.sin(t*.8)*7,9,'#f8b432','#492730')
      oval(c,x+offset,y+13,12,11,'#fffaa3')
    }
  }
  schoolBus(c,x,y,1,t,t>=154)
  if (t<154) {
    const walk=Math.min(1,t/55)
    const jump=Math.max(0,(t-115)/39)
    const from=p.x-g.cam
    const px=from+(418-from)*walk-182*jump
    const arc=4*jump*(1-jump)
    const py=p.y+(376-p.y)*walk-37*jump-116*arc
    const dir=walk<1 && from<418 ? 1 : -1
    const size=1-.3*jump
    at(c,px,py,.23*arc,dir*size,size)
    alien(c,{...p,walk:walk<1,win:walk===1 && jump===0,stride:t*.4,h:arc},t)
    key(c,-24,-112,1.1)
    c.restore()
  }
}
