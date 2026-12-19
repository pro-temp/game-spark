import { combat } from './copy.js'
import { MUZZLE,PIVOT,BASE,SEA,STEP,clamp,gateTypes,breath } from './content.js'
import { loadout,wavePlan,mount,splitCount,cooldown } from './armory.js'
import { targetAt } from './terrain.js'

export const multiplier=g=>g.type==='gold'||g.type==='jade'
export function gatesFor(game){
  const {level,round,team,wind,dir}=game
  const m=team.mods
  const pair=level.gates[(round-1)%level.gates.length]
  const list=pair.concat(level.relays).map((source,id)=>{
    const g={...source,id,factor:0}
    if(multiplier(g)){
      const gold=g.type==='gold'
      const bonus=4*(m.C01||0)+(gold?(m.C03?7:0):(m.C04?9:0))+(m.C12?10:0)+
        (m.L03&&team.colors===3?5:0)+(m.C09&&team.lastGate&&team.lastGate!==g.type?8:0)+
        (m.L09&&team.aim.ammo===4&&wind*dir>0?6:0)
      g.twin=team.surge===0
      const sun=gold&&team.gear.flag===1?3+team.gear.flags[1]:0
      g.factor=Math.min(60,g.value+bonus+team.gear.lens+sun)*(g.twin?2:1)
      g.h+=20*(m.C02||0)+(m.C10&&team.lastGate===g.type?28:0)
      if(team.gun===14&&game.salvo&&game.salvo.openDoor)g.h+=36
    }else if(g.type==='echo')g.factor=2
    else if(g.type==='add')g.value+=6*(m.D01||0)
    return g
  })
  const [a,b]=list
  if(game.bell)list.push(game.bell)
  const overlap=a.h+b.h-2*(Math.abs(a.y-b.y)-2)
  if(overlap>0){a.h-=overlap/2;b.h-=overlap/2}
  return list.sort((a,b)=>dir*(a.x-b.x))
}

// Place a bell on a real, available center line. Prefer the indicated route,
// keep the sprite above the cliffs, and never hide another gate behind it.
export function treasureBell(game){
  const {field,gates,team,level,round}=game
  const kind=!cooldown(team,1)?1:0
  const aim={ammo:kind,reach:clamp(Math.round((level.width-493-game.wind*4)/level.unit),58,99)}
  const preferred=(game.index+round)%2
  for(const id of [preferred,1-preferred]){
    const door=gates.find(g=>g.id===id)
    aim.height=gateHeight(game,door,aim)
    const {points}=preview(game,aim)
    const center=Math.min(door.x-176,level.width*.26)
    let best=Infinity,position
    for(const point of points){
      const {x,y}=point
      if(x<530||x>=door.x-140||y<165||y>452)continue
      const cost=Math.abs(x-center)
      if(cost>=best||gates.some(g=>Math.abs(x-g.x)<144))continue
      if(field.rocks.some(b=>x>b.x-46&&x<b.x+b.w+46&&y>b.y-44&&y<b.y+b.h+46))continue
      position={id:gates.length,type:'bell',x:Math.round(x),y:Math.round(y),h:62,factor:0,value:0}
      best=cost
    }
    if(position)return position
  }
  return null
}

export function gateLabel(g){
  if(g.type==='add')return '+'+g.value
  if(g.type==='warp')return g.value>g.y?combat.warpDown:combat.warpUp
  return g.factor?'×'+g.factor:gateTypes[g.type].label
}

export function trajectory(game,side,aim,plan,wing=0){
  if(!plan)plan=wavePlan(game,aim,{gun:game.players[side].gun,counts:[1],n:1,scatter:1},0,true)
  const {width,unit}=game.level
  const height=11+plan.height*2.94
  const dist=unit*plan.reach
  const time=1.35+height*.00135+dist*.00034-plan.speedup
  const dragon=side&&game.level.dragon
  const y=dragon?breath.y:PIVOT+(plan.gun===4?-42:0)+wing*58
  return {
    x:dragon?width-breath.inset:side?width-MUZZLE:MUZZLE,y,vx:(side?-1:1)*dist/time,vy:(PIVOT-y-4*height)/time,
    ax:plan.wind,ay:8*height/(time*time),kind:aim.ammo,drill:aim.ammo===1||game.players[side].surge===1,blaze:0,
    split:false,next:0,combo:0,depth:0,age:0,shot:plan.i,wing,extra:!!wing,
    seed:0,amplify:0,power:plan.power*(wing?.5:1),color:'',warped:false,
    crossed:0,entering:0,skip:0,pass:0,green:0,tight:1,jumped:false,reborn:false,delayed:0,star:null,
    fragment:-1,passGate:false,dug:0,born:0,glint:false
  }
}
export function advance(p,t){
  p.x+=(p.vx+p.ax*t/2)*t
  p.y+=(p.vy+p.ay*t/2)*t
  p.vx+=p.ax*t
  p.vy+=p.ay*t
}
export function cross(game,p){
  const {gates,dir}=game
  while(p.next<gates.length&&dir*(p.x-gates[p.next].x)>=0){
    const g=gates[p.next++]
    if(Math.abs(p.y-g.y)>g.h/2)continue
    while(p.next<gates.length&&gates[p.next].x===g.x)p.next++
    if(g.type==='drill')p.drill=true
    if(g.type==='blaze')p.blaze++
    if(g.type==='warp'){
      p.y=g.value+(p.y-g.y)*(game.team.mods.D07?.5:1)
      p.warped=true
    }
    if(g.type==='lunar')p.ax=0
    if(multiplier(g)){
      p.color=g.type
      if(g.type==='jade'&&game.team.mods.C08)p.green=35
      if(p.kind===8)p.drill=true
    }
    return g
  }
}
export function factor(m,p,g){
  if(!m.C05||p.depth||Math.abs(p.y-g.y)>g.h/6)return g.factor
  return g.twin?Math.min(120,g.factor+12):Math.min(60,g.factor+6)
}
export const splits=(g,p)=>!p.split&&(p.kind===2||p.kind===9||p.kind===0&&p.seed&&p.seed%10===0&&g.team.mods.F06)&&(p.x-g.splitX)*g.dir>=0
export const landed=(field,p)=>p.y>=SEA||p.y>=BASE&&(p.x<381||p.x>field.shore)
export const subdivisions=(p,dt)=>Math.max(1,Math.ceil(Math.max(Math.abs(p.vx),Math.abs(p.vy))*dt/2.8))

function trace(game,aim,plan,wing,draw,context){
  const {field,side,team}=game
  const p=trajectory(game,side,aim,plan,wing)
  const points=[],route=[]
  let body=null,count=plan.count,additional=0,color='#fff',focused=false
  let through=team.gun===5||!!team.mods.E12||team.bore
  let pass=0
  outer:for(let i=0;i<6/STEP;i++){
    const steps=subdivisions(p,STEP)
    for(let j=0;j<steps;j++){
      advance(p,STEP/steps)
      const g=cross(game,p)
      if(g){
        route.push(g)
        if(g.factor)count*=factor(team.mods,p,g)
        if(g.type==='add'&&!context.added.has(g.id)){
          count+=g.value
          context.added.add(g.id)
        }
        if(team.gun===16&&plan.i===1&&g.id===context.beacon)through=true
        if(multiplier(g)){
          if(plan.i===0)context.rainbow=g.id
          if(team.gun===2&&Math.abs(p.y-g.y)<=g.h/6)focused=true
          if(team.gun===27&&plan.i&&context.rainbow===g.id)p.drill=true
          if(team.gun===25||team.gun===26&&plan.i===1)additional+=count
        }
        if(plan.i===0&&g.type!=='warp')context.beacon=g.id
        color=gateTypes[g.type].color
      }
      if(splits(game,p)){
        p.split=true
        count*=splitCount(team,p.kind)
        additional*=splitCount(team,p.kind)
      }
      if(p.x<0||p.x>=field.width||landed(field,p))break outer
      const b=targetAt(field,side,p.x,p.y)
      if(b){
        if(b.side<0){
          if(p.drill||pass===b.bit)continue
          if(through&&(!pass)&&(team.bore||team.gun!==5||game.dir*(p.x-field.width/2)<0)){
            pass=b.bit;continue
          }
          if(p.green>0){p.green-=Math.hypot(p.vx,p.vy)*STEP/steps;continue}
        }
        body=b
        break outer
      }
    }
    if(draw)points.push({x:p.x,y:p.y,color})
  }
  if(team.gun===29&&p.color)additional=count
  if(aim.ammo===0&&team.mods.F06&&(p.x-game.splitX)*game.dir>=0)count+=2*Math.floor(plan.count/10)*count/plan.count
  return {points,body,x:p.x,y:p.y,route,count:Math.round(count+additional),blaze:p.blaze,shot:plan.i,wing,focused}
}

export function preview(game,aim,draw=true){
  const pending=game.salvo
  const load=pending?pending.load:loadout(game,aim.ammo)
  const start=pending?pending.fired:0
  const manual=game.team.manual&&!game.computer
  const paths=[]
  const context={added:new Set(pending?pending.stats.route.map(g=>g.id):[]),
    beacon:pending?pending.beacon:-1,rainbow:pending?pending.rainbow:-1}
  for(let i=start;i<(manual||!draw?start+1:load.n);i++){
    const plan=wavePlan(game,aim,load,i,manual)
    paths.push(trace(game,aim,plan,0,draw,context))
    if(load.gun===30&&draw)for(const wing of [-1,1])paths.push(trace(game,aim,plan,wing,true,context))
  }
  const primary=paths[0]
  return {...primary,paths,count:paths.reduce((s,p)=>s+p.count,0),
    route:[...new Set(paths.flatMap(p=>p.route))],combo:Math.max(...paths.map(p=>p.route.length))}
}

// March only between gate columns. This also handles a shifted portal and
// switching wind off at a moon gate before the tapped destination.
export function gateHeight(game,gate,aim){
  let chosen=aim.height,error=Infinity
  const start=game.salvo?game.salvo.fired:0
  const load={gun:game.team.gun,n:mount(game.team.gun),counts:[1,1,1],scatter:1}
  for(let height=0;height<=100;height++){
    const sample={...aim,height}
    const plan=wavePlan(game,sample,load,start,game.team.manual)
    const p=trajectory(game,game.side,sample,plan)
    for(const g of game.gates){
      if((g.x-gate.x)*game.dir>0)break
      const dx=g.x-p.x
      const disc=p.vx*p.vx+2*p.ax*dx
      if(disc<0)break
      const dt=2*dx/(p.vx+game.dir*Math.sqrt(disc))
      advance(p,dt)
      p.x=g.x
      if(g.x===gate.x){
        const delta=Math.abs(p.y-gate.y)
        if(delta<error){chosen=height;error=delta}
        break
      }
      cross(game,p)
    }
  }
  return chosen
}
