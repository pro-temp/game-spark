import { advance } from '../aim.js'
import { Fan, dx, dy } from '../fans.js'

// Keep one physical state per projectile. Explicitly inherit the cursor,
// per-family bonuses and original barrel when a gate replaces its parent.
// Keep launch seeds, fan fragments and replayed shots in the same layout.
// The hot flight loop can then read every trajectory in the same way.
export function child(p,depth=p.depth+1){
  return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,ax:p.ax,ay:p.ay,kind:p.kind,
    drill:p.drill,blaze:p.blaze,split:p.split,next:p.next,combo:p.combo,
    depth,age:0,shot:p.shot,wing:p.wing,extra:p.extra,seed:p.seed,
    amplify:p.amplify,power:p.power,color:p.color,warped:p.warped,
    crossed:p.crossed,entering:p.entering,skip:p.skip,pass:p.pass,green:p.green,tight:p.tight,
    jumped:p.jumped,reborn:p.reborn,delayed:p.delayed,star:p.star,
    fragment:p.fragment,passGate:p.passGate,dug:p.dug,born:p.born,glint:p.glint}
}

export function fireSeeds(salvo){
  const {game,m,team,kind,gun}=salvo
  for(const w of salvo.queue){
    if(w.index>=w.count||salvo.time<w.at)continue
    const first=w.index===0
    while(w.index<w.count&&salvo.time>=w.at+.12*w.index/Math.max(1,w.count-1)){
      const j=w.index++,serial=++salvo.released
      const lead=m.F02&&kind===0?j-j%2:j
      const f=2*lead/Math.max(1,w.count-1)-1
      const k=w.scatter*(kind===4?.34:1)
      for(const path of w.paths){
        const p=child(path,0)
        p.born=salvo.time
        p.glint=j%8===0
        if(gun===2&&game.guide.focused)p.tight=.5
        p.seed=serial
        p.vx*=1+f*.014*k
        p.vy+=(Math.sin(lead*2.4)*9+f*8)*k
        if(gun===23&&w.i<2)p.vy+=w.i===0?-19:19
        if(gun===3&&!game.wind)p.vy+=j%2?11:-11
        if(m.A08&&serial%5===0)p.amplify+=.7
        if(m.F02&&kind===0&&j%2)p.amplify+=.2
        if(team.bore||gun===5||m.E12&&serial<=4||
           m.L06&&team.prevKind===1&&kind===0&&serial<=.3*salvo.load.counts.reduce((a,b)=>a+b,0))p.pass=1
        advance(p,67/Math.hypot(path.vx,path.vy))
        salvo.live.push(p)
        salvo.count(p.shot,1)
        if(!j)game.emit('release',p,salvo.load.n)
      }
    }
    if(first)salvo.launched++
  }
}

export function spread(salvo,p,n,star=false,reinforce=false){
  const {game,m,kind,gun,live,stats}=salvo
  const simple=p.kind===9||p.kind===2&&!m.G04&&!m.L07
  const compact=simple&&(star||n===2&&p.split&&!reinforce&&!m.D03)&&
    stats.total>=3600&&!p.entering&&!salvo.probeHoles&&gun!==14
  if(compact){
    const last=live[live.length-1]
    if(!salvo.batch||last!==salvo.batch||!salvo.batch.accepts(p,n)){
      salvo.batch=new Fan(p,child)
      salvo.hasFans=true
      live.push(salvo.batch)
      salvo.added--
    }
    salvo.added+=n
  }
  const tight=reinforce||kind===4
  const firstStar=star&&kind===2&&m.L07?{hits:0,mask:0}:null
  const width=tight?15:star?72:p.drill?46:89
  const offset=game.random()
  let scale=p.tight
  if(m.L01&&stats.total>=2000&&!star)scale*=.7
  if(m.G05&&star)scale*=.5
  if(m.C07&&p.color==='gold'&&!star&&n>2&&!reinforce)scale*=.65
  if(m.D04&&n===2&&!star)scale*=.5
  if(gun===6&&!star&&n>2&&p.color&&!reinforce)scale*=.5
  if(m.F10&&kind===1&&p.dug)scale*=.5
  scale=Math.max(.2,scale)
  for(let j=0;j<n;j++){
    const radial=2*(j+offset)/n-1
    const glint=(stats.total+j)%41===0
    const v=1+(game.random()-.5)*(tight?.042:star?.083:.125)*scale
    const fixed=star&&kind===9
    const vx=fixed?p.vx*dx[j]:m.D04&&n===2&&!star?p.vx:p.vx*v
    const vy=fixed?p.vy+dy[j]:p.vy*v+width*radial*scale
    if(compact){
      salvo.batch.add(p,vx,vy,star?j:p.fragment,glint)
      continue
    }
    const q=child(p)
    q.glint=glint
    q.vx=vx;q.vy=vy
    // A fan unfurls from the centre of the gate outwards. Spacing siblings
    // in time avoids one opaque block while preserving the muzzle cadence.
    if(n>3&&!tight&&!star&&kind!==8&&!p.extra&&!p.delayed){
      q.delayed=(.168*radial*radial+.075*((offset+j*.618)%1))*(salvo.load.n===1?.67:1)
    }
    if(star){
      q.split=true
      q.fragment=j
      q.star=firstStar
      if(kind===0)q.power*=.8
      if(kind===2&&m.G04&&j===Math.floor(n/2)){q.vx=p.vx;q.vy=p.vy;q.amplify+=.6}
    }else{
      if(m.D02&&reinforce&&j)q.pass=1
      if(m.D03&&n===2&&j&&!reinforce)q.amplify+=.4
      if(m.F04&&kind===0&&!reinforce&&n>2&&(j+1)%6===0)q.pass=1
      if(m.H02&&kind===4&&(j+1)%4===0)q.vy+=j%8===3?25:-25
    }
    live.push(q)
  }
  salvo.count(p.shot,n-1)
}
