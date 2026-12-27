import { combat } from '../copy.js'
import { factor, multiplier } from '../aim.js'
import { shield } from '../rewards.js'
import { child, spread } from './projectiles.js'
import { blast } from './collisions.js'

function mirror(salvo,p,n){
  const {game}=salvo
  const above=salvo.gun===25
  const end=salvo.impact.wall
  const q=child(p)
  q.extra=true
  q.next=game.gates.length
  q.ax=0
  q.born=salvo.time
  if(above){
    q.power*=.60
    q.x=end.x+end.w*(.2+.6*game.random())
    q.y=82;q.vx=salvo.dir*10;q.vy=305;q.ay=534
    q.delayed=.55
  }else{
    q.x=salvo.side?3:game.level.width-3
    q.y=end.y+end.h*(.47+.39*game.random())
    q.vx=-salvo.dir*580;q.vy=-29;q.ay=135
    q.delayed=.72
  }
  if(salvo.see('mirror'))game.emit(above?'crown':'mirror',q)
  salvo.count(p.shot,1)
  spread(salvo,q,n)
}

function multiply(salvo,p,g){
  const {game,team:t,m,gun,missions,wells,live}=salvo
  if(!salvo.firstGate)salvo.firstGate=g.type
  salvo.gateFamilies[g.type].add(p.seed)
  t.colors|=g.type==='gold'?1:2
  if(!missions[p.shot].includes(g.type))missions[p.shot].push(g.type)
  if(m.I08&&salvo.manual&&p.shot&&missions[p.shot-1].length&&!missions[p.shot-1].includes(g.type))p.amplify+=.25
  if(m.C06&&Math.abs(p.y-g.y)>g.h/2-10)p.amplify+=.35
  if(m.C12)p.power*=.9
  if(gun===27){
    if(salvo.rainbow<0&&p.shot===0){salvo.rainbow=g.id;game.emit('bridge',p)}
    if(g.id===salvo.rainbow&&p.shot>0){p.drill=true;p.power*=1+p.shot*.5}
  }
  if(salvo.kind===8){
    const key=p.shot*game.gates.length+g.id
    if(!wells.has(key)){
      wells.set(key,{until:salvo.time+.30,y:p.y,vy:p.vy})
      game.emit('blackhole',p)
    }
    const well=wells.get(key)
    p.y=well.y+(p.y-well.y)*.2
    p.vy=well.vy+(p.vy-well.vy)*.2
    p.delayed=Math.max(0,well.until-salvo.time)
    p.tight=.2;p.power*=1.6
  }
  const n=factor(m,p,g)
  if(!p.extra){
    if(gun===25||gun===26&&p.shot===1)mirror(salvo,p,n)
  }
  const from=live.length
  spread(salvo,p,n)
  if(gun===29&&!p.extra){
    // Store the actual fan, including per-child scatter, so a replay
    // re-enters the same course against the newly excavated terrain.
    const log=salvo.snapshots[p.shot]
    for(let i=from;i<live.length;i++)log.push(child(live[i],live[i].depth))
  }
}

// A true result consumes the parent. Its children start on the next tick.
export function passGate(salvo,p,g){
  const {stats:s,game,team:t,m}=salvo
  const first=!salvo.passed.has(g.id)
  if(first){salvo.passed.add(g.id);s.route.push(g)}
  if(g.type==='add'&&!first)return false
  if(g.type==='bell'&&first){
    s.bell=true
    s.lucky=game.port.bells%3===2
    if(s.lucky)salvo.load.unit*=1.5
    game.emit('fortune',g,s.lucky)
  }
  if(g.type==='drill'){p.passGate=true;p.dug=0}
  if(g.type==='petal'&&salvo.see('petal')){
    shield(t,.06);game.emit('boon',p,combat.petal)
  }
  if(first&&g.type==='magma')blast(salvo,p,g.x,g.y,184)
  if(m.H12&&Math.abs(game.wind)>=60&&salvo.see('wind'))shield(t,.06)
  if(salvo.gun===16){
    if(!p.shot&&g.type!=='warp')salvo.beacon=g.id
    if(p.shot===1&&salvo.beacon===g.id)p.pass=1
  }
  p.combo++
  if(p.combo>s.combo){
    s.combo=p.combo
    if(s.combo>1)game.emit('combo',g,s.combo)
    if(s.combo===3&&m.D11)shield(t,.08)
  }
  if(salvo.see('gate'+g.id+'-'+p.shot))game.emit('gate',p,g)
  if(multiplier(g)){
    multiply(salvo,p,g)
    return true
  }
  if(g.factor||g.type==='add'){
    spread(salvo,p,g.factor||g.value+1,false,g.type==='add')
    return true
  }
  return false
}

export function replay(salvo){
  salvo.rewound=true
  salvo.front=salvo.snapshots[1].length?salvo.snapshots[1][0].x:salvo.snapshots[0][0].x
  salvo.game.emit('rewind',{x:salvo.front,y:285})
  for(const i of [1,0])for(const p of salvo.snapshots[i]){
    p.extra=true;p.power*=.8
    p.delayed+=i===1?.46:.93
    p.born=salvo.time
    salvo.count(i,1)
    salvo.live.push(p)
  }
}
