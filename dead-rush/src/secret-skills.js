import { lane, centers, gateDepth } from './gates.js'
import { skillTarget, skillReach, ringDepth, ringOffset, ringWidth } from './combat-range.js'

const red=0xff6640, jade=0x54f4b7, cyan=0x47dbff, ice=0x99e7ff, gold=0xffdf80, rose=0xff5385
const sides=[-1,1]
function chargeMine(f,x,s,token){
  const a=f.field('charge',{x,s},3,2.5,red,obj=>{
    if(obj.age>=obj.life){
      f.area(obj,2.5,2,red)
      f.state.mines=f.state.mines.filter(m=>m!==obj)
    }
  })
  a.shot=token.index
  f.state.mines.push(a)
  f.g.fx.sound('clang',1.21)
}
const fireline={
  begin(f){f.state.mines=[]},
  pellet(f,m,b,critical){
    if(critical&&!f.state.mines.length&&!b.volley.ignited){
      chargeMine(f,m.x,m.s,b.volley)
    }
  },
  cross(f,k,t){
    const list=f.state.mines
    if(!list.length||!f.g.gates.s&&!f.formed||list.some(m=>m.shot===t.index))return
    const repeat=list.some(m=>lane(m.x)===k)
    if(f.weapon&&list.length===1&&!repeat){
      const aim=f.inLane(k)
      chargeMine(f,centers[k],aim?aim.s:list[0].s,t)
      return
    }
    if(repeat&&(!f.weapon||list.length>1))return
    let hits=0
    for(const p of list){
      p.expired=true
      let touched=false
      f.area(p,p.r,4,red,()=>{touched=true})
      f.g.fx.explode(p.x,p.s,p.r)
      if(touched)hits++
    }
    if(hits===2&&f.weapon)f.master()
    if(f.seal&&!repeat){
      const a=centers.findIndex((_,i)=>i!==k&&!list.some(m=>lane(m.x)===i))
      f.burn({x:centers[a<0?k:a],s:list[0].s},2,2.6,.5)
    }
    if(f.full&&list.length===2)f.strip(list[0],list[1],1.47,5,red)
    t.ignited=true;list.length=0
  }
}
function patrol(f,x){
  for(const d of sides){
    const u={x:x+d*.84,s:4.1}
    const aim=f.inLane(lane(x))
    if(aim)f.zap(aim,.7,jade,u)
  }
}
const hangar={
  begin(f){if(f.g.activeSkill)hangar.open(f)},
  open(f){
    f.state.hangar=f.center
    f.state.departed=false
    f.state.supportUntil=0
    f.state.swoop=null
    f.set('hangar',0)
    f.g.fx.sound('soar')
  },
  move(f){if(f.g.activeSkill)f.state.departed=true},
  tick(f){
    const s=f.state
    if((f.g.activeSkill||s.supportUntil>f.now)&&f.ready('hangar',.5))patrol(f,s.hangar)
  },
  close(f){
    const s=f.state
    if(s.hangar===undefined)return
    let kills=0
    const end=f.x,lines=[]
    for(const d of sides){
      const start={x:s.hangar+d*1.16,s:12}
      const finish={x:end+d*.4,s:.8}
      if(f.strip(start,finish,.86,2,jade))kills++
      lines.push({start,finish})
    }
    if(f.weapon)for(const {start} of lines){
      const fast=f.target(end,m=>m.speed>=2.9&&m.s<=8)
      f.zap(fast||f.target(end),2,0xffb455,start,'seek')
    }
    if(kills===2&&s.departed)f.master()
    if(f.seal)s.supportUntil=f.now+3
    if(f.full){s.swoop=lines;f.set('returning',.34)}
    f.g.fx.sound('soar',.82)
  },
  fired(f,b){
    const s=f.state
    if(!s.swoop||!f.until('returning'))return
    for(const {start,finish} of s.swoop){
      const far=b.x+(start.s-b.s)*b.slope-start.x
      const near=b.x+(finish.s-b.s)*b.slope-finish.x
      if(far*near>0)continue
      const t=near===far?0:near/(near-far)
      const x=centers[lane(finish.x+(start.x-finish.x)*t)]
      s.swoop=null
      f.strip({x,s:skillReach},{x,s:1},1.9,5,jade)
      return
    }
  }
}
function startFence(f,first){
  const s=f.state,v=f.stats
  if(!v.best)v.best=[0,0]
  const side=first===0?0:1
  let count=0
  s.start=null
  f.set('fence',5)
  f.set('conduct',3)
  f.g.fx.sound('thunder')
  f.field('net',{x:0,s:14},3,6.25,cyan,a=>{
    for(const m of f.g.targets){
      if(!skillTarget(m)||Math.abs(m.s-14)>m.r+.38||a.seen.has(m))continue
      a.seen.add(m)
      if(!m.boss)m.stasis=Math.max(.7,m.stasis)
      f.harm(m,3)
      v.best[side]=Math.max(v.best[side],++count)
      if(v.best[0]&&v.best[1]&&v.best[0]+v.best[1]>=10)f.master()
    }
    if(a.age>=a.life&&f.seal){
      for(const m of f.g.targets)if(skillTarget(m)&&m.s>=13.4&&m.s<20)f.harm(m,2)
      f.g.fx.ring(0,14,6.3,cyan,.64,6)
    }
  })
  if(f.full)for(const dt of [.38,1.86])f.later(dt,()=>{
    f.strip({x:centers[first]*1.47,s:14},{x:-centers[first]*1.47,s:14},2.2,3,cyan)
  })
}
const circuit={
  travel(f,b,to){
    if(!b.original||b.split)return
    const s=f.state
    if(f.weapon&&f.until('conduct')&&b.s<14&&to>=14&&f.ready('current',1)){
      const start={x:b.x+(14-b.s)*b.slope,s:14}
      for(const d of sides)f.strip(start,{x:d*6,s:14},.37,1.5,cyan,m=>(m.x<start.x?-1:1)===d)
    }
    if(b.s>=ringDepth||to<ringDepth||f.until('fence'))return
    const x=b.x+(ringDepth-b.s)*b.slope
    if(Math.abs(Math.abs(x)-ringOffset)>ringWidth)return
    f.awake.bonus(.13,.44)
    const k=lane(x)
    if(s.start&&s.start.k!==k&&s.start.seq!==b.volley.index&&s.start.until>f.now){
      startFence(f,s.start.k)
    }else if(!s.start||s.start.until<=f.now||s.start.k===k){
      s.start={k,until:f.now+4,seq:b.volley.index}
    }
  }
}
const loneBoss=f=>f.live(f.g.boss)&&!f.target(f.x,m=>!m.boss)
function wall(f,x,boss=false){
  const s=f.state
  if(f.until('wall')&&(boss||!f.seal||!f.ready('second',6)))return
  if(!boss)s.raised=true
  f.set('wall',3)
  f.g.fx.sound('whiteout')
  f.field('wall',{x,s:boss?f.g.boss.s:8.2},1.6,2.02,ice,z=>{
    for(const m of f.g.targets){
      if(skillTarget(m)&&!m.boss&&Math.abs(m.x-x)<2.1&&m.s>=z.s-.25&&m.s<z.s+.89)
        m.halt=Math.max(m.halt||0,.1)
    }
    if(z.age<z.life)return
    f.g.fx.sound('breakIce')
    s.count+=f.area(z,3.8,4,ice)
    if(s.raised&&s.count>=5&&s.dodged)f.master()
    if(f.weapon) {
      let bossHits=0
      for(const j of [-1,0,1]) {
        f.strip(z,{x:x+j*3.1,s:skillReach},.54,1.5,ice,m=>!m.boss||++bossHits<=2)
      }
    }
    if(f.full&&s.previous) {
      if(loneBoss(f))f.zap(f.g.boss,6,ice,z)
      else f.strip(z,s.previous,1.62,6,ice)
      s.previous=null
    }else s.previous=f.full?{x,s:z.s}:null
  })
}
const rampart={
  shatter(f,s){
    for(const wall of f.objects){
      if(wall.kind!=='wall'||wall.expired||Math.abs(wall.s-s)>wall.r+2.9)continue
      wall.age=wall.life
      wall.update(wall)
      wall.expired=true
    }
  },
  tick(f,dt){
    const nearby=f.g.targets.some(m=>skillTarget(m)&&!m.boss&&lane(m.x)===f.lane&&m.s<=12&&(m.slow||m.stasis))
    f.state.chill=nearby?(f.state.chill||0)+dt:0
    if(f.state.chill>=.5)f.set('primed',.48)
  },
  move(f,old){
    if(f.until('primed'))wall(f,centers[old])
    f.state.chill=0;f.set('primed',0)
  },
  dodge(f){
    f.state.dodged=true
    if(loneBoss(f))wall(f,f.g.boss.x,true)
    if(f.state.raised&&f.state.count>=5)f.master()
  }
}

function lightBeat(f,k){
  const s=f.state
  if(k!==s.lit||s.onset>f.now||f.now>s.limit)return
  f.awake.bonus(.44)
  const extra=f.now>s.onset+.5
  s.combo++;s.previous=k
  s.ticksHit=extra?0:(s.ticksHit||0)+1
  if(extra){s.retry=false;s.moves=0}
  if(s.ticksHit>=6&&s.moves>=2)f.master()
  const x=centers[k],p=f.inLane(k)||f.target(),z=p?p.s:11
  f.strip({x:-6.25,s:z},{x:6.25,s:z},1.9,4,gold)
  f.g.fx.sound('prism',1+.1*(s.combo%3))
  s.lit=-1
  if(f.weapon)f.field('track',{x,s:12},1.5,1.66,gold,a=>{
    for(const m of f.g.targets)if(skillTarget(m)&&lane(m.x)===k&&!a.seen.has(m)){
      a.seen.add(m);f.harm(m,2)
    }
  })
  if(f.full&&s.combo%3===0){
    const count=new Map()
    for(const i of [0,1,2])f.later(i*.13,()=>{
      f.line({x:centers[i],s:skillReach},{x:centers[i],s:0},gold,'blade')
      for(const m of f.g.targets)if(skillTarget(m)&&Math.abs(m.x-centers[i])<m.r+2&&(count.get(m)||0)<2){
        f.harm(m,3);count.set(m,(count.get(m)||0)+1)
      }
    })
  }
}
const rhythm={
  begin(f){Object.assign(f.state,{lit:-1,retry:true,moves:0,next:.35})},
  tick(f){
    const s=f.state
    if(s.clock>=s.next){
      if(s.turn%3===0)s.retry=true
      s.lit=s.combo%3===2?s.previous:[0,1,2,1][s.turn%4]
      s.onset=f.now+.9
      s.limit=s.onset+(f.seal&&s.retry?1:.5)
      s.turn++;s.next+=2.4
      f.g.fx.sound('click',1.25)
    }
    if(s.lit>=0&&f.now>s.limit){
      s.lit=-1;s.combo=0;s.ticksHit=0;s.moves=0;s.retry=false
    }
  },
  move(f){if(f.state.ticksHit)f.state.moves++},
  travel(f,b,to){
    if(b.s<gateDepth&&to>=gateDepth)rhythm.gate(f,b,b.x+(gateDepth-b.s)*b.slope)
  },
  gate(f,b,x){if(b.original&&!b.split&&Math.abs(x)<=6.15)lightBeat(f,lane(x))}
}
const lotus={
  begin(f){f.state.picks=[]},
  seam(f,x){
    if(!f.ready('flower',1))return
    const s=f.state
    const a=f.field('flower',{x,s:.51},3,.62,rose,(q,dt)=>{
      if(q.age>1&&f.seal)q.x+=clamp(f.x-q.x,-9.6*dt,9.6*dt)
      if(Math.abs(f.x-q.x)>.49){
        if(q.age>=q.life)s.picks=[]
        return
      }
      q.expired=true
      f.g.fx.sound('prism',1.54)
      if(!f.heal(2)){f.shield=Math.min(8,f.shield+2);f.set('petal',5)}
      if(f.weapon){
        for(const d of sides)f.strip({x:d*5,s:1},{x:0,s:14},.8,1.5,rose)
      }
      if(q.age<=1){
        if(f.seal)f.strip(q,{x:f.x,s:20},.87,2,rose)
        s.picks.push(x)
        if(s.picks.length>3)s.picks.shift()
        if(s.picks.length===3&&s.picks[0]!==s.picks[2])f.master()
      }else s.picks=[]
      if(f.full&&++s.count%3===0){
        f.set('petal',5)
        for(const m of f.g.targets)f.harm(m,5)
        f.g.fx.ring(0,.4,8,rose,.78,24)
      }
    })
    f.g.fx.ring(a.x,.5,1,rose)
  },
  tick(f){if(!f.until('petal'))f.shield=0}
}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const secretSkills={fireline,hangar,circuit,rampart,rhythm,lotus}
