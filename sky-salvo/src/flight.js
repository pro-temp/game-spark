import { combat } from './copy.js'
import { SEA, BASE, MUZZLE, stream } from './content.js'
import { advance,cross,factor,gatesFor,landed,multiplier,splits,subdivisions,trajectory } from './aim.js'
import { loadout,splitCount,wavePlan } from './armory.js'
import { shield } from './rewards.js'
import { targetAt, STRIP } from './terrain.js'
import { Impacts,score } from './impact.js'
import { Fan, dx, dy } from './fans.js'

const beats=[500,1000,3000,5000,10000,20000,50000,100000]

// Keep one physical state per projectile. Explicitly inherit the cursor,
// per-family bonuses and original barrel when a gate replaces its parent.
// Keep launch seeds, fan fragments and replayed shots in the same layout.
// The hot flight loop can then read every trajectory in the same way.
function child(p,depth=p.depth+1){
  return {x:p.x,y:p.y,vx:p.vx,vy:p.vy,ax:p.ax,ay:p.ay,kind:p.kind,
    drill:p.drill,blaze:p.blaze,split:p.split,next:p.next,combo:p.combo,
    depth,age:0,shot:p.shot,wing:p.wing,extra:p.extra,seed:p.seed,
    amplify:p.amplify,power:p.power,color:p.color,warped:p.warped,
    crossed:p.crossed,entering:p.entering,skip:p.skip,pass:p.pass,green:p.green,tight:p.tight,
    jumped:p.jumped,reborn:p.reborn,delayed:p.delayed,star:p.star,
    fragment:p.fragment,passGate:p.passGate,dug:p.dug,born:p.born,glint:p.glint}
}

export class Salvo{
  constructor(game){
    this.game=game
    this.team=game.team
    this.m=game.team.mods
    this.side=game.side
    this.dir=game.dir
    this.load=loadout(game)
    this.surge=game.team.surge
    this.beatTarget=.47+.28*stream(game.seed,game.round,12+game.side)()
    this.tap=0
    const {gun,n,kind}=this.load
    this.kind=kind;this.gun=gun
    this.divides=kind===2||kind===9||kind===0&&this.m.F06
    this.probeHoles=!!this.m.E05
    this.probeGems=kind===1&&this.m.F11
    this.stats=score(n)
    this.beat=0
    this.passed=new Set()
    this.impact=new Impacts(game,this.load,this.stats)
    this.live=[]
    this.packed=0
    this.batch=null
    this.time=0
    this.queue=[]
    this.fired=0
    this.launched=0
    this.released=0
    this.front=0
    this.firstGate=''
    this.beacon=-1
    this.rainbow=-1
    this.gateFamilies={gold:new Set(),jade:new Set()}
    this.missions=Array.from({length:n},()=>[])
    this.snapshots=[[],[]]
    this.wells=new Map()
    this.beforeDig=new Map()
    this.rewound=false
    this.ending=''
    this.pierced=new Set()
    this.drilled=new Set()
    this.detonations=new Map()
    this.seen=new Set()
    this.manual=game.team.manual&&!game.computer
    this.queueShots()
  }

  get cursor(){return this.time/1.9}
  get inZone(){return Math.abs(this.cursor-this.beatTarget)<=.106}

  assist(){
    const {game}=this
    if(!game.port||this.tap||this.time<.14||this.cursor>1||this.impact.stopped)return
    const perfect=this.inZone
    this.tap=perfect?2:1
    this.tapTime=this.time
    if(game.computer){
      this.guard=shield(game.players[0],perfect?.065:.02)
    }else{
      this.load.unit*=perfect?1.25:1.08
      this.stats.perfect=perfect
    }
    game.emit(perfect?'perfect':'assist',this.tap)
  }

  queueShots(){
    const g=this.game
    const start=this.fired
    this.manual=g.team.manual&&!g.computer
    const end=this.manual?start+1:this.load.n
    this.front=this.side?g.level.width-MUZZLE:MUZZLE
    const gap=this.load.n===2?.64:.42
    for(let i=start;i<end;i++){
      const wave=wavePlan(g,this.team.aim,this.load,i,this.manual)
      if(this.gun===2&&g.guide.focused)wave.scatter*=.5
      if(start)wave.at=(i-start)*gap
      wave.at+=this.time
      const wings=this.gun===30?[0,-1,1]:[0]
      wave.paths=wings.map(wing=>trajectory(g,g.side,g.team.aim,wave,wing))
      wave.index=0
      this.queue.push(wave)
    }
    this.fired=end
  }

  see(name){
    if(this.seen.has(name))return false
    this.seen.add(name)
    return true
  }

  count(shot,n){
    this.stats.total+=n
    this.stats.parts[shot].total+=n
    if(this.stats.total>=beats[this.beat]){
      while(this.stats.total>=beats[this.beat])this.beat++
      this.game.emit('milestone',beats[this.beat-1])
    }
  }

  fireSeeds(){
    for(const w of this.queue){
      if(w.index>=w.count||this.time<w.at)continue
      const first=w.index===0
      const {m,game}=this
      while(w.index<w.count&&this.time>=w.at+.12*w.index/Math.max(1,w.count-1)){
        const j=w.index++,serial=++this.released
        const lead=m.F02&&this.kind===0?j-j%2:j
        const f=2*lead/Math.max(1,w.count-1)-1
        const k=w.scatter*(this.kind===4?.34:1)
        for(const path of w.paths){
          const p=child(path,0)
          p.born=this.time
          p.glint=j%8===0
          if(this.gun===2&&game.guide.focused)p.tight=.5
          p.seed=serial
          p.vx*=1+f*.014*k
          p.vy+=(Math.sin(lead*2.4)*9+f*8)*k
          if(this.gun===23&&w.i<2)p.vy+=w.i===0?-19:19
          if(this.gun===3&&!game.wind)p.vy+=j%2?11:-11
          if(m.A08&&serial%5===0)p.amplify+=.7
          if(m.F02&&this.kind===0&&j%2)p.amplify+=.2
          if(this.team.bore||this.gun===5||m.E12&&serial<=4||
             m.L06&&this.team.prevKind===1&&this.kind===0&&serial<=.3*this.load.counts.reduce((a,b)=>a+b,0))p.pass=1
          advance(p,67/Math.hypot(path.vx,path.vy))
          this.live.push(p)
          this.count(p.shot,1)
          if(!j)game.emit('release',p,this.load.n)
        }
      }
      if(first)this.launched++
    }
  }

  spread(p,n,star=false,reinforce=false){
    const {game,m}=this
    const simple=p.kind===9||p.kind===2&&!m.G04&&!m.L07
    const compact=simple&&(star||n===2&&p.split&&!reinforce&&!m.D03)&&
      this.stats.total>=3600&&!p.entering&&!this.probeHoles&&this.gun!==14
    if(compact){
      const last=this.live[this.live.length-1]
      if(!this.batch||last!==this.batch||!this.batch.accepts(p,n)){
        this.batch=new Fan(p,child)
        this.hasFans=true
        this.live.push(this.batch)
        this.added--
      }
      this.added+=n
    }
    const tight=reinforce||this.kind===4
    const firstStar=star&&this.kind===2&&m.L07?{hits:0,mask:0}:null
    const width=tight?15:star?72:p.drill?46:89
    const offset=game.random()
    let scale=p.tight
    if(m.L01&&this.stats.total>=2000&&!star)scale*=.7
    if(m.G05&&star)scale*=.5
    if(m.C07&&p.color==='gold'&&!star&&n>2&&!reinforce)scale*=.65
    if(m.D04&&n===2&&!star)scale*=.5
    if(this.gun===6&&!star&&n>2&&p.color&&!reinforce)scale*=.5
    if(m.F10&&this.kind===1&&p.dug)scale*=.5
    scale=Math.max(.2,scale)
    for(let j=0;j<n;j++){
      const radial=2*(j+offset)/n-1
      const glint=(this.stats.total+j)%41===0
      const v=1+(game.random()-.5)*(tight?.042:star?.083:.125)*scale
      const fixed=star&&this.kind===9
      const vx=fixed?p.vx*dx[j]:m.D04&&n===2&&!star?p.vx:p.vx*v
      const vy=fixed?p.vy+dy[j]:p.vy*v+width*radial*scale
      if(compact){
        this.batch.add(p,vx,vy,star?j:p.fragment,glint)
        continue
      }
      const q=child(p)
      q.glint=glint
      q.vx=vx;q.vy=vy
      // A fan unfurls from the centre of the gate outwards. Spacing siblings
      // in time avoids one opaque block while preserving the muzzle cadence.
      if(n>3&&!tight&&!star&&this.kind!==8&&!p.extra&&!p.delayed){
        q.delayed=(.168*radial*radial+.075*((offset+j*.618)%1))*(this.load.n===1?.67:1)
      }
      if(star){
        q.split=true
        q.fragment=j
        q.star=firstStar
        if(this.kind===0)q.power*=.8
        if(this.kind===2&&m.G04&&j===Math.floor(n/2)){q.vx=p.vx;q.vy=p.vy;q.amplify+=.6}
      }else{
        if(m.D02&&reinforce&&j)q.pass=1
        if(m.D03&&n===2&&j&&!reinforce)q.amplify+=.4
        if(m.F04&&this.kind===0&&!reinforce&&n>2&&(j+1)%6===0)q.pass=1
        if(m.H02&&this.kind===4&&(j+1)%4===0)q.vy+=j%8===3?25:-25
      }
      this.live.push(q)
    }
    this.count(p.shot,n-1)
  }

  mirror(p,n){
    const {game}=this
    const above=this.gun===25
    const end=this.impact.wall
    const q=child(p)
    q.extra=true
    q.next=game.gates.length
    q.ax=0
    q.born=this.time
    if(above){
      q.power*=.60
      q.x=end.x+end.w*(.2+.6*game.random())
      q.y=82;q.vx=this.dir*10;q.vy=305;q.ay=534
      q.delayed=.55
    }else{
      q.x=this.side?3:game.level.width-3
      q.y=end.y+end.h*(.47+.39*game.random())
      q.vx=-this.dir*580;q.vy=-29;q.ay=135
      q.delayed=.72
    }
    if(this.see('mirror'))game.emit(above?'crown':'mirror',q)
    this.count(p.shot,1)
    this.spread(q,n)
  }

  gate(p,g){
    const {stats:s,game,team:t,m}=this
    const first=!this.passed.has(g.id)
    if(first){this.passed.add(g.id);s.route.push(g)}
    if(g.type==='add'&&!first)return false
    if(g.type==='bell'&&first){
      s.bell=true
      s.lucky=game.port.bells%3===2
      if(s.lucky)this.load.unit*=1.5
      game.emit('fortune',g,s.lucky)
    }
    if(g.type==='drill'){p.passGate=true;p.dug=0}
    if(g.type==='petal'&&this.see('petal')){
      shield(t,.06);game.emit('boon',p,combat.petal)
    }
    if(first&&g.type==='magma')this.blast(p,g.x,g.y,184)
    if(m.H12&&Math.abs(game.wind)>=60&&this.see('wind'))shield(t,.06)
    if(this.gun===16){
      if(!p.shot&&g.type!=='warp')this.beacon=g.id
      if(p.shot===1&&this.beacon===g.id)p.pass=1
    }
    p.combo++
    if(p.combo>s.combo){
      s.combo=p.combo
      if(s.combo>1)game.emit('combo',g,s.combo)
      if(s.combo===3&&m.D11)shield(t,.08)
    }
    if(this.see('gate'+g.id+'-'+p.shot))game.emit('gate',p,g)
    if(multiplier(g)){
      if(!this.firstGate)this.firstGate=g.type
      this.gateFamilies[g.type].add(p.seed)
      t.colors|=g.type==='gold'?1:2
      if(!this.missions[p.shot].includes(g.type))this.missions[p.shot].push(g.type)
      if(m.I08&&this.manual&&p.shot&&this.missions[p.shot-1].length&&!this.missions[p.shot-1].includes(g.type))p.amplify+=.25
      if(m.C06&&Math.abs(p.y-g.y)>g.h/2-10)p.amplify+=.35
      if(m.C12)p.power*=.9
      if(this.gun===27){
        if(this.rainbow<0&&p.shot===0){this.rainbow=g.id;game.emit('bridge',p)}
        if(g.id===this.rainbow&&p.shot>0){p.drill=true;p.power*=1+p.shot*.5}
      }
      if(this.kind===8){
        const key=p.shot*game.gates.length+g.id
        if(!this.wells.has(key)){
          this.wells.set(key,{until:this.time+.30,y:p.y,vy:p.vy})
          game.emit('blackhole',p)
        }
        const well=this.wells.get(key)
        p.y=well.y+(p.y-well.y)*.2
        p.vy=well.vy+(p.vy-well.vy)*.2
        p.delayed=Math.max(0,well.until-this.time)
        p.tight=.2;p.power*=1.6
      }
      const n=factor(m,p,g)
      if(!p.extra){
        if(this.gun===25||this.gun===26&&p.shot===1)this.mirror(p,n)
      }
      const from=this.live.length
      this.spread(p,n)
      if(this.gun===29&&!p.extra){
        // Store the actual fan, including per-child scatter, so a replay
        // re-enters the same course against the newly excavated terrain.
        const log=this.snapshots[p.shot]
        for(let i=from;i<this.live.length;i++)log.push(child(this.live[i],this.live[i].depth))
      }
      return true
    }
    if(g.factor||g.type==='add'){
      this.spread(p,g.factor||g.value+1,false,g.type==='add')
      return true
    }
    return false
  }

  mine(body,x,y,r){
    if(this.probeHoles&&!this.beforeDig.has(body))this.beforeDig.set(body,body.cells.slice())
    const n=body.carve(x,y,r)
    this.stats.mined+=n
    if(n)this.drilled.add(body)
    return n
  }

  blast(p,x,y,r){
    let hits=0
    for(const b of this.game.field.rocks){
      if(x+r<b.x||x-r>=b.x+b.w||y+r<b.y||y-r>=b.y+b.h)continue
      if(this.mine(b,x,y,r))hits++
    }
    if(hits>=2&&this.m.G09&&this.kind===3)this.impact.scorch=Math.min(.3,this.impact.scorch+.1)
    this.game.emit('blast',{x,y},r)
    this.ignite(p,x,y,r)
  }

  ignite(p,x,y,r){
    const extra=this.m.E06?65:25
    for(const gem of this.game.field.crystals){
      if(!gem.active||(gem.x-x)**2+(gem.y-y)**2>(r+extra)**2)continue
      gem.active=false
      this.stats.gems++
      if(this.game.port&&!this.side)this.game.emit('treasure',gem)
      if(this.m.L05&&this.see('crystal')){
        const copy=child(p)
        copy.x=gem.x;copy.y=gem.y;copy.extra=true
        this.count(p.shot,1)
        this.spread(copy,12,false,true)
      }
      this.blast(p,gem.x,gem.y,this.m.E07?215:171)
    }
  }

  revive(p,body){
    p.reborn=true;p.power*=.8
    if(body)p.skip|=body.bit
    const end=this.impact.wall
    const flight=Math.max(.32,Math.abs(end.x+end.w*.5-p.x)/1130)
    p.y=body?Math.max(90,body.y-35):SEA-60
    p.vx=(end.x+end.w*.5-p.x)/flight
    p.vy=(435-p.y-310)/flight
    p.ay=620/(flight*flight)
    p.ax=0
    if(this.see('bird'+p.shot))this.game.emit('rebirth',p)
  }

  rock(p,b){
    if(p.skip&b.bit)return false
    const first=!(p.crossed&b.bit)
    const {stats:s,m,game}=this
    if(first){p.crossed|=b.bit;p.dug++}
    s.rockHits++
    if(p.shot===0)s.firstRock=true
    let r=(this.kind===3?(m.G07?130:99):p.drill?(m.F08&&this.kind===1?48:32):19)
    r*=(1+.45*p.blaze)*(1+.07*this.team.gear.drill)
    if(m.E01)r*=1+.2*m.E01
    if(m.E02){
      if(!this.firstCliff){this.firstCliff=b;this.digs=0}
      if(this.firstCliff===b&&this.digs++<8)r*=2
    }
    if(m.E03&&game.team.aim.height<=25)r*=1.45
    if(m.E10&&b.floating&&(p.x-b.x-b.w/2)**2+(p.y-b.y-b.h*.76)**2<42**2)r*=1.6
    if(m.D06&&p.blaze)r*=1.35
    if(this.gun===11&&!p.shot)r*=2
    const breach=this.surge===1&&this.see('breaker'+p.shot)
    if(breach){
      r=Math.max(148,r)
      game.emit('breach',p)
    }
    if(this.kind===3||breach){
      this.blast(p,p.x,p.y,r)
      if(this.kind===3&&this.load.awakened&&this.see('melt'+p.shot)){
        for(const d of [108,211])this.blast(p,p.x+this.dir*d,p.y,83)
      }
      if(this.kind===3&&m.G08&&this.see('secondBlast'))this.blast(p,p.x+this.dir*80,p.y,70)
      if(this.kind===3&&m.G10){
        const n=this.detonations.get(b)||0
        if(n<3&&(s.padded||0)<4){
          shield(this.team,.02)
          this.detonations.set(b,n+1)
          s.padded=(s.padded||0)+1
        }
      }
    }else{
      this.mine(b,p.x,p.y,r)
      this.ignite(p,p.x,p.y,r)
      game.emit('rock',p)
    }
    if(p.drill||p.green>0){
      p.entering|=b.bit
      if(!p.drill)p.green-=r
      return false
    }
    if(p.pass&&first&&(this.team.bore||this.gun!==5||this.m.E12||this.m.F04||this.m.L06||this.dir*(p.x-game.level.width/2)<0)){
      p.pass--;p.skip|=b.bit
      p.entering|=b.bit
      return false
    }
    if(this.kind===7&&!p.reborn){this.revive(p,b);return false}
    return true
  }

  checkExit(p){
    const {field}=this.game
    if(this.probeHoles){
      // Count an existing tunnel only if a cell at this point existed when
      // the round began. A tunnel from a previous turn must not pay again.
      for(const b of field.strips[Math.floor(p.x/STRIP)]){
        if(!this.drilled.has(b)||this.pierced.has(b)||p.x<b.x||p.x>=b.x+b.w||p.y<b.y||p.y>=b.y+b.h)continue
        const cell=Math.floor((p.y-b.y)/b.dy)*b.cols+Math.floor((p.x-b.x)/b.dx)
        if(this.beforeDig.get(b)[cell]&&!b.cells[cell])p.entering|=b.bit
      }
    }
    let mask=p.entering
    while(mask){
      const bit=mask&-mask
      const body=field.rocks[31-Math.clz32(bit)]
      if(this.dir>0?p.x>=body.x+body.w:p.x<body.x){
        this.pierced.add(body)
        p.entering&=~bit
      }
      mask&=~bit
    }
  }

  move(p,dt){
    if(p.delayed>0){p.delayed=Math.max(0,p.delayed-dt);return true}
    const {game}=this
    const {field}=game
    if(this.time-p.born>7)return false
    p.age+=dt
    const checkSplit=this.divides&&!p.split
    if(!p.entering){
      const x=p.x+(p.vx+p.ax*dt/2)*dt
      const y=p.y+(p.vy+p.ay*dt/2)*dt
      // Integrate an empty arc in one step. Use the original sub-steps if
      // the segment could cross a gate, a split point or any solid cell.
      if(x>=0&&x<field.width&&Math.abs(x-p.x)<STRIP&&
        (p.next>=game.gates.length||this.dir*(x-game.gates[p.next].x)<0)&&
        (!checkSplit||this.dir*(x-game.splitX)<0)&&
        Math.max(y,p.y)<Math.min(field.sky[Math.floor(x/STRIP)],field.sky[Math.floor(p.x/STRIP)])){
        p.x=x;p.y=y;p.vx+=p.ax*dt;p.vy+=p.ay*dt
        if(this.probeGems)this.ignite(p,p.x,p.y,this.m.E06?15:55)
        return true
      }
    }
    return this.trace(p,dt,checkSplit)
  }

  trace(p,dt,checkSplit){
    const {game}=this,{field}=game
    const steps=subdivisions(p,dt),h=dt/steps
    for(let j=0;j<steps;j++){
      advance(p,h)
      if(p.next<game.gates.length&&(p.x-game.gates[p.next].x)*this.dir>=0){
        const door=game.gates[p.next]
        if(this.gun===14&&p.shot&&!this.openDoor&&!this.firstGate&&multiplier(door)&&
          (p.x-door.x)*this.dir>=0){
          this.openDoor=true
          game.gates=gatesFor(game)
        }
        const g=cross(game,p)
        if(g&&this.gate(p,g))return false
      }
      if(checkSplit&&splits(game,p)){
        this.spread(p,p.kind===0?3:splitCount(this.team,this.kind),true)
        if(this.see('star'+p.shot))game.emit('star',p)
        return false
      }
      if(p.x<0||p.x>=field.width)return false
      if(p.y<field.roof[Math.floor(p.x)])continue
      if(landed(field,p)){
        if(this.kind===7&&!p.reborn){this.revive(p,null);return true}
        if(this.gun===24&&!p.jumped){
          p.jumped=true
          p.vy=-Math.sqrt(2*p.ay*40*(p.shot+1))
          p.y=(p.y>=SEA?SEA:BASE)-1
          return true
        }
        this.stats.missed++
        if(this.stats.missed%15===1)game.emit(p.y>=SEA?'splash':'ground',p)
        return false
      }
      const body=targetAt(field,this.side,p.x,p.y)
      if(body){
        if(body.side>=0){this.impact.hit(p);return false}
        if(this.rock(p,body))return false
      }
    }
    if(this.probeGems)this.ignite(p,p.x,p.y,this.m.E06?15:55)
    if(p.entering||this.probeHoles)this.checkExit(p)
    return true
  }

  replay(){
    this.rewound=true
    this.front=this.snapshots[1].length?this.snapshots[1][0].x:this.snapshots[0][0].x
    this.game.emit('rewind',{x:this.front,y:285})
    for(const i of [1,0])for(const p of this.snapshots[i]){
      p.extra=true;p.power*=.8
      p.delayed+=i===1?.46:.93
      p.born=this.time
      this.count(i,1)
      this.live.push(p)
    }
  }

  complete(){
    const {impact:hit,game,stats:s}=this
    if(!hit.stopped&&this.fired<this.load.n){
      if(this.gun===14&&!this.firstGate)this.openDoor=true
      return 'aim'
    }
    if(this.gun===29&&!this.rewound&&!hit.stopped&&this.snapshots.some(a=>a.length)){
      this.replay()
      return
    }
    if(!hit.first)return 'done'
    const p=hit.first
    if(this.ending){
      if(this.time<this.deadline)return
      if(this.ending==='thunder'||this.ending==='paw'){
        const before=s.damage
        const chase=this.ending==='paw'?.25:.4+.25*s.combo
        for(const [shot,part] of s.parts.entries()){
          if(part.direct)hit.take({...p,shot},part.direct*chase)
        }
        s[this.ending]=s.damage-before
        game.emit(this.ending+'Hit',p,s.damage-before)
      }else if(this.ending==='eclipse'){
        hit.take(p,hit.primary*.9)
        game.emit('eclipseHit',p)
      }else if(this.ending==='whale'){
        let gained=0
        if(!hit.stopped){
          hit.take(p,hit.direct*.65)
          const lo=Math.min(p.x,game.level.width/2),hi=Math.max(p.x,game.level.width/2)
          for(const b of this.game.field.rocks)if(b.x<hi&&b.x+b.w>lo){
            for(let x=b.x;x<=b.x+b.w;x+=24)this.mine(b,x,p.y,42)
          }
          gained=shield(this.team,.08)
        }
        game.emit('breaker',p,gained)
      }
      this.ending=''
    }
    if(this.m.I01&&this.load.n===1&&this.see('one'))hit.bonus(p,hit.primary*.15)
    if(this.load.awakened&&this.kind===0&&s.hits>=500&&!hit.stopped&&this.see('paw')){
      this.ending='paw'
      this.deadline=this.time+.29
      game.emit('paw',p)
      return
    }
    if(this.surge===2&&!hit.stopped&&this.see('thunder')){
      this.ending='thunder'
      this.deadline=this.time+.38
      game.emit('thunder',p)
      return
    }
    if(this.gun===28&&this.see('eclipse')){
      this.ending='eclipse'
      this.deadline=this.time+.35
      game.emit('eclipse',p)
      return
    }
    if(this.kind===10&&this.see('whale')){
      this.ending='whale'
      this.deadline=this.time+1.16
      game.emit('whale',p)
      return
    }
    if((this.kind===10||this.gun===28||s.thunder||s.paw)&&this.see('recovery')){
      this.ending='recovery';this.deadline=this.time+.28;return
    }
    return 'done'
  }

  step(dt){
    this.time+=dt
    this.batch=null
    this.added=0
    if(!this.impact.stopped)this.fireSeeds()
    const {live}=this
    const n=live.length
    let next=0,packed=0
    for(let i=0;i<n;i++){
      const p=live[i]
      if(this.hasFans&&p instanceof Fan){
        const size=p.step(this,dt)
        if(size){
          packed+=size-1
          live[next++]=p
        }
        continue
      }
      if(this.impact.stopped){
        if(!p.delayed){advance(p,dt);live[next++]=p}
      }else if(this.move(p,dt)){
        if(next!==i)live[next]=p
        next++
      }
      if(!p.delayed&&(p.x-this.front)*this.dir>0)this.front=p.x
    }
    // A freshly split child gets its own first simulation step on the next tick.
    if(next===n)next=live.length
    else for(let i=n;i<live.length;i++)live[next++]=live[i]
    live.length=next
    this.packed=packed+this.added
    if(next+this.packed>this.stats.peak)this.stats.peak=next+this.packed
    if(this.impact.stopped){
      if(!this.fade)this.fade=this.time+.15
      if(this.time<this.fade&&next)return
      live.length=0
      this.packed=0
    }else if(next||this.queue.some(w=>w.index<w.count))return
    return this.complete()
  }
}
