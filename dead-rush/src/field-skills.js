import { skillTarget,skillReach } from './combat-range.js'
import { centers,gateDepth,lane } from './gates.js'

const rose=0xff4768,cyan=0x50edff,amethyst=0xd08aff,steel=0xffc373,green=0x98ff73,fire=0xff6b27
const d2=(m,p)=>(m.x-p.x)**2+(m.s-p.s)**2
const living=f=>f.g.targets.filter(skillTarget)
const armored=m=>m.heavy||m.armor>0||m.boss||m.marked
const front=(x,s=1)=>({x,s})
const slow=(m,t)=>{if(!m.boss)m.slow=Math.max(m.slow,t)}
const crowd=(f,k)=>living(f).filter(n=>lane(n.x)===k)
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
function lowBlades(f,revived=false){
  const start=f.x,protect=f.full&&(revived||!f.state.locked)
  if(protect){f.state.locked=true;f.set('berserk',8)}
  const a=f.field('saws',front(start),protect?2.4:1.2,0,rose,p=>{
    const t=p.age/1.2,stage=Math.min(protect?3:1,Math.floor(t*2))
    p.s=1+22*Math.abs(Math.sin(Math.PI*t));p.r=.6+2.76*Math.abs(Math.sin(t*Math.PI))
    if(p.stage!==stage){p.stage=stage;p.seen.clear()}
    for(const m of f.g.targets){
      if(!skillTarget(m)||Math.abs(m.s-p.s)>m.r+1)continue
      const dx=Math.abs(m.x-start)
      if(Math.abs(dx-p.r)<m.r+.72&&!p.seen.has(m)){
        p.seen.add(m);f.harm(m,2.3)
      }else if(f.path===1&&dx<p.r&&!p.linked.has(m)){
        p.linked.add(m);f.harm(m,1.3)
      }
    }
  })
  a.linked=new Set()
  f.g.fx.sound('prism',.83)
}
function thaw(f){
  if(f.bank&&f.g.hero.hp>0){f.heal(f.bank);f.bank=0}
}
const rage={
  begin(f){f.state.armed=true},
  revive(f){
    const s=f.state
    s.recovered=s.low=s.armed=false
    f.bank=0
    if(f.full)lowBlades(f,true)
  },
  move(f){if(f.path===0)thaw(f)},
  recover(f,amount){
    if(f.path===0&&f.g.hero.hp<40){
      if(!f.bank)f.set('escrow',3)
      f.bank=Math.min(6,f.bank+amount)
      return true
    }
  },
  tick(f){
    if(f.path===0&&!f.until('escrow'))thaw(f)
    const s=f.state,hp=f.g.hero.hp
    if(hp>s.hp&&f.seal){
      s.memory=Math.max(f.until('memory')?s.memory:0,Math.min(6,Math.floor((100-s.hp)/10)))
      f.set('memory',4)
    }
    if(hp<40&&s.armed){
      s.low=true;s.armed=false;s.old=f.center
      if(f.formed){lowBlades(f);if(s.recovered)f.master()}
    }
    if(hp>=60){
      s.armed=true
      if(s.low){
        s.recovered=true;s.low=false
        if(f.path===2)f.field('current',front(s.old,12),2,1.75,cyan,a=>{
          for(const m of f.g.targets)if(skillTarget(m)&&Math.abs(a.x-m.x)<a.r+m.r&&!a.seen.has(m)){
            a.seen.add(m);f.harm(m,2)
          }
        })
      }
    }
  }
}
function collapse(f,a,pop){
  if(a.expired)return
  a.expired=true
  f.state.well=null
  if(pop){
    f.area(a,4,f.path===1?2:4,amethyst)
    if(f.path===1)f.later(.6,()=>f.area(a,4,2,fire))
    if(f.path===2&&a.age<a.life)f.burn(a,a.life-a.age,4,.66)
  }
  if(f.full){
    const dest=front(a.x,skillReach)
    f.strip(front(a.x),dest,1.25,3,amethyst)
    f.later(.26,()=>f.strip(dest,front(a.x),1.25,1.5,cyan))
  }
}
const well={
  beam(f){f.state.lastBeam=null},
  beamHit(f,m){
    if(f.path===1&&(!f.state.lastBeam||f.state.lastBeam.s<m.s))f.state.lastBeam=front(m.x,m.s)
  },
  beamEnd(f,x){
    const a=f.state.well
    if(a&&f.path===0&&Math.abs(a.x-x)<=a.r&&a.primed)collapse(f,a,true)
  },
  void(f,a){
    if(!a.extended){
      a.life+=.6;a.extended=true
      f.g.fx.ring(a.x,a.s,a.r,amethyst,.6)
    }
  },
  tick(f){
    const s=f.state
    if(f.until('gravity'))return
    const p=f.path===1&&s.lastBeam||f.inLane()
    if(!p)return
    f.set('gravity',3)
    s.well=f.field('well',p,1.5,4,amethyst,a=>{
      let boss=false,count=0
      for(const m of f.g.targets){
        if(!skillTarget(m)||d2(m,a)>16)continue
        if(m.boss){boss=true;continue}
        if(f.path===0||f.path===2&&a.age<.8)slow(m,.65)
        if(f.path!==0||a.age>=.3){
          f.g.pull(m,a.x,a.s,4)
          if(f.seal)m.drag=f.now+1.5
        }
        if(d2(m,a)<2.56)count++
        if(f.path===2&&a.age>.8&&d2(m,a)>4&&!a.seen.has(m)){
          a.seen.add(m);f.harm(m,1.2)
        }
      }
      if(count>=4&&!a.gathered){a.gathered=true;if(++s.count>=3)f.master()}
      if(count>=4||boss)a.primed=f.formed
      if(a.age>=a.life||a.primed&&f.path!==0)collapse(f,a,a.primed)
    })
  }
}

function wheel(f,bit,x=f.x,aimX=null){
  if(!f.formed||bit&&!f.ready('ward',1.5))return
  const s=f.state,point=front(x)
  let hit=false
  const record=()=>{hit=true}
  f.area(point,3,1.5,cyan,m=>{record();if(bit===2&&f.path===2)slow(m,.86)})
  const toss=()=>{
    const aim=aimX===null?f.target(point.x):f.inLane(lane(aimX))
    f.strip(point,aim||front(aimX===null?point.x:aimX,16),1.19,2,cyan,record)
    if(bit&&hit&&(s.mask|=bit)===3)f.master()
  }
  if(bit===2&&f.path===2){
    f.field('rime',point,.8,3,cyan,a=>{
      a.x=point.x=f.x
      for(const m of f.g.targets)if(skillTarget(m)&&d2(a,m)<(3+m.r)**2)slow(m,.86)
    })
    f.later(.8,toss)
  }else toss()
}
const ward={
  begin(f){f.state.shield=1},
  block(f,n,sourceX){
    const s=f.state
    if(!s.shield)return
    s.shield--
    f.g.hero.immune=Math.max(1,f.g.hero.immune)
    f.g.fx.sound('reflect')
    let count=0
    f.area(front(f.x,0),6,3,cyan,m=>{count++;if(f.path===0)slow(m,1)})
    if(f.path===0&&count>=3)f.heal(2)
    if(s.stored){wheel(f,0,f.x,s.stored.x);s.stored=null}
    if(f.seal&&!s.recovered){s.recovered=true;s.shield=1}
    if(f.full){
      const k=sourceX===undefined?[0,1,2].sort((a,b)=>crowd(f,b).length-crowd(f,a).length)[0]:lane(sourceX)
      wheel(f,0,centers[k],centers[k])
    }
    wheel(f,1)
    return true
  },
  guard(f){wheel(f,1)},
  dodge(f){
    if(f.path===1&&f.state.shield)f.state.stored=front(clamp(f.x-Math.sign(f.g.hero.strafe||f.x)*4.1,-4.1,4.1))
    wheel(f,2)
  },
  orbit(f,m,a){
    if(a.slashed)return
    a.slashed=true
    f.zap(f.target(f.x,n=>n.s>4.7),2,cyan,m,'blade')
  }
}


function tandem(f,m){
  if(f.weapon&&m.surgeAt>=f.now-1&&m.tideAt>=f.now-1&&!(m.tandemAt>f.now)){
    m.tandemAt=f.now+1.5
    f.harm(m,1.5)
  }
}
function backwash(f){
  f.field('wake',front(0,23),.68,6.25,cyan,a=>{
    a.s=23-22*a.age/.68
    for(const m of f.g.targets){
      if(!skillTarget(m)||a.seen.has(m)||Math.abs(m.s-a.s)>m.r+.42)continue
      a.seen.add(m);f.harm(m,1.5)
    }
  })
}
function frontWave(f){
  const s=f.state
  s.turn++
  const left=crowd(f,0).length,right=crowd(f,2).length
  const side=f.path===0&&s.turn%2===0?(left<right?1:-1):0
  const pinch=f.path===2&&left>0&&right>0
  const pushed=new Map()
  const a=f.field('wake',front(0),.68,6.25,cyan,q=>{
    q.s=1+22*q.age/.68
    for(const m of f.g.targets){
      if(!skillTarget(m)||q.seen.has(m)||Math.abs(m.s-q.s)>m.r+.42)continue
      q.seen.add(m)
      m.surgeAt=f.now;tandem(f,m)
      if(m.boss){if(f.seal)f.harm(m,3);continue}
      if(f.seal)slow(m,1)
      if(m.hp<=0||m.fuse>0||m.frozen||m.stopped)continue
      if(f.path===1&&armored(m)){
        f.strip(front(m.x-3,m.s),front(m.x+3,m.s),.52,1.5,cyan);continue
      }
      const start=front(m.x,m.s)
      pushed.set(m,start)
      if(side)m.x=clamp(m.x+side*1.5,-6,6)
      else if(pinch){
        if(lane(m.x)===1)continue
        m.x=Math.sign(m.x)*.34
      }else m.s+=1.5
      if(!f.formed||q.struck)continue
      const n=f.g.targets.find(n=>{
        if(n===m||!skillTarget(n)||d2(m,n)>=(m.r+n.r+.32)**2)return false
        const p=pushed.get(n)||n
        if(pinch)return Math.abs(lane(start.x)-lane(p.x))===2
        return side?(p.x-start.x)*side>0:p.s>start.s
      })
      if(!n)continue
      f.harm(m,1.5);f.harm(n,1.5)
      f.g.fx.sparks(m.x,.8,m.s,cyan,8,5)
      q.struck=true
      s.combo++
    }
    if(q.age>=q.life&&f.full)backwash(f)
  })
  a.side=side;a.pinch=pinch
}
const pulse={
  volley(f){
    if(++f.state.count>=18&&f.ready('impulse',.8)){
      f.state.count=0
      frontWave(f)
    }
  },
  tide(f,m){m.tideAt=f.now;tandem(f,m)},
  end(f){if(f.state.combo>=5&&!f.state.touched)f.master()}
}

function doubleCharge(f,m){
  if(f.weapon&&m.shellAt>=f.now-1&&m.starAt>=f.now-1&&f.ready('star',1.6))f.area(m,2,2,steel)
}
function cannon(f){
  const s=f.state
  const peak=f.inLane(f.lane,true)
  if(!peak)return false
  let aim=peak,rail=f.full
  if(f.path===0&&s.combo%2){
    const targets=crowd(f,f.lane).filter(armored).sort((a,b)=>b.s-a.s)
    if(targets.length){aim=targets[0];rail=true}
  }
  s.combo++
  aim.shellAt=f.now
  if(rail)f.strip(front(f.center),front(f.center,f.full?skillReach:aim.s),1.9,2.5,steel,
    m=>m!==aim&&lane(m.x)===f.lane)
  f.zap(aim,4,steel)
  doubleCharge(f,aim)
  if(f.full)f.area(peak,2.4,2,steel)
  f.g.fx.sound('star',.67)
  s.heat=0
  return true
}
const chargeTime=f=>f.seal?1.35:1.6
function resumeCharge(f){
  const s=f.state
  if(s.resumed&&s.evaded&&f.until('hold')){
    s.resumed=s.evaded=false
    f.set('hold',0)
    if(++s.count===2)f.master()
  }
}
const charge={
  begin(f){f.state.heat=0},
  star(f,m){m.starAt=f.now;doubleCharge(f,m)},
  open(f){
    const s=f.state
    if(f.path===1){
      s.reserve=s.heat;s.heat=0;s.holding=s.resumed=s.evaded=false
      f.set('hold',0)
    }
    if(f.path===2&&s.stored&&f.until('overload')&&cannon(f))s.stored=false
  },
  close(f){
    if(f.path===1){
      const s=f.state
      s.heat=Math.max(s.heat,s.reserve||0);s.reserve=0
      s.holding=s.resumed=s.evaded=false
      f.set('hold',0)
    }
  },
  move(f){
    const s=f.state
    if(f.path===2&&s.heat>=chargeTime(f)){
      s.stored=true;f.set('overload',2);s.heat=0
    }
    s.combo=0
    if(!f.formed)s.heat=0
    else if(!s.holding&&s.heat>0){
      s.holding=true;s.resumed=s.evaded=false
      f.set('hold',.8)
    }
  },
  dodge(f){
    if(!f.until('hold'))return
    f.state.evaded=true
    resumeCharge(f)
  },
  tick(f,dt){
    const s=f.state,req=chargeTime(f),moving=Math.abs(f.g.hero.strafe)>1
    if(s.holding){
      if(!f.until('hold')){s.heat=0;s.holding=false}
      else if(!moving){
        s.holding=false;s.resumed=true
        resumeCharge(f)
      }
    }
    if(f.formed&&moving)return
    if(s.stored){
      if(!f.until('overload')||cannon(f))s.stored=false
      else return
    }
    s.heat=Math.min(req,s.heat+dt)
    if(s.heat>=req&&!cannon(f)&&!f.seal&&f.path!==2)s.heat=0
  }
}

function dart(f,m,k,shot,small){
  const from=front(f.path===1?k===0?-6:6:f.x+(k-1)*.64)
  f.line(from,m,green,'seek',.25)
  f.later(.23,()=>{
    if(!f.live(m)&&f.full){
      m=f.inLane(k)||f.target()
      if(m)f.line(from,m,green,'seek',.15)
    }
    if(!f.live(m))return
    const s=f.state,i=lane(m.x)
    if(i!==1&&m.speed>=2.9&&!s.tagged.has(m)){
      s.tagged.add(m);s.wings[i]++
    }
    const dmg=(shot&&f.formed&&m.boss?3.5:1.5)*(m.beacon>f.now?1.3:1)
    f.harm(m,small?dmg*.5:dmg)
    if(f.seal)m.beacon=f.now+1
  })
}
const seeker={
  begin(f){Object.assign(f.state,{wings:[0,0,0],tagged:new Set(),edge:[null,null,null]})},
  pellet(f,m,b,crit){
    const s=f.state
    if(f.path===0&&crit&&armored(m)){s.elite=m;f.set('priority',2)}
    if(!b.edge||b.passed)return
    const k=b.edge+1
    if(f.path===1)s.edge[k]=m
    if(f.path===2&&crit){
      const t=b.volley
      if(t.wing!==undefined&&t.wing!==k&&t.victim!==m)s.double=true
      t.wing=k;t.victim=m
    }
  },
  tick(f){
    if(f.until('missile'))return
    const s=f.state,targets=living(f)
    if(!targets.length)return
    f.set('missile',2)
    const fast=targets.filter(m=>lane(m.x)!==1&&!m.boss).sort((a,b)=>
      Number(b.speed>=2.9)-Number(a.speed>=2.9)||a.s/a.speed-b.s/b.speed)
    const boss=f.live(f.g.boss)&&f.g.boss
    const priority=f.until('priority')&&f.live(s.elite)&&s.elite
    const small=s.double
    const count=small?4:f.full&&boss&&targets.length===1?3:2
    if(small)targets.sort((a,b)=>a.hp-b.hp)
    let first
    for(let i=0;i<count;i++){
      const k=i%2*2
      const m=small?targets[i%targets.length]:!i&&priority||f.live(s.edge[k])&&s.edge[k]||
        fast.find(m=>lane(m.x)===k&&m!==first)||fast.find(m=>m!==first)||fast[0]||boss||targets[i%targets.length]
      if(!i)first=m
      dart(f,m,k,i===1&&!fast.length,small)
    }
    s.double=false
  },
  end(f){
    const s=f.state
    if(!s.fastTouch&&s.wings[0]>=3&&s.wings[2]>=3)f.master()
  }
}

function ignite(f,m,indirect=false){
  if(!f.live(m)||m.fireCd>f.now)return
  const n=m.burning||0
  m.fireCd=f.now+.4
  m.burning=Math.min(3,n+1)
  m.untilFire=f.now+3+Number(f.seal)
  if(!n){m.nextFire=f.now+1;m.inherited=false}
  if(m.burning<3||indirect)return
  if(n<3&&f.formed&&!m.carried){
    const near=living(f).filter(p=>p!==m&&!(p.fireCd>f.now)).sort((a,b)=>d2(a,m)-d2(b,m))[0]
    if(near){
      m.carried=true
      f.line(m,near,fire,'seek')
      ignite(f,near,true)
      f.stats.transfers=(f.stats.transfers||0)+1
      if(f.stats.transfers>=5)f.master()
    }
  }else if(n===3&&f.full&&!(m.brandCd>f.now)){
    m.brandCd=f.now+1
    f.harm(m,1.5*(armored(m)?1.2:1))
  }
}
const burn={
  pellet(f,m,b){
    ignite(f,m)
    if(f.path!==1)return
    if(!b.passed)b.copy=!!m.burning
    else if(b.copy&&b.passed<3){
      // Claim the copy on actual penetration. A blocked shot never owns it.
      if(b.passed===1){
        b.copy=!b.volley.copy
        b.volley.copy=true
      }
      if(b.copy&&m.burning)m.burning=Math.min(3,m.burning+1)
    }
  },
  solar(f){
    f.field('firetrail',front(f.x,12),2,1.36,fire,a=>{
      if(a.age<a.next||a.next>=a.life)return
      a.next+=1
      for(const m of f.g.targets)if(skillTarget(m)&&Math.abs(m.x-a.x)<m.r+a.r)ignite(f,m,true)
    })
  },
  tick(f){
    for(const m of f.g.targets){
      if(!m.burning||m.hp<=0)continue
      if(m.nextFire<=f.now&&m.nextFire<=m.untilFire){
        m.nextFire+=1
        f.harm(m,.5*m.burning*(f.seal&&armored(m)?1.2:1))
        f.g.fx.sparks(m.x,1.25,m.s,fire,3,2)
      }
      if(m.untilFire<=f.now)m.burning=0
    }
  },
  kill(f,m){
    if(m.burning!==3)return
    if(f.path===0&&f.ready('transfer',2)){
      f.heal(1)
      const n=living(f).sort((a,b)=>d2(m,a)-d2(m,b))[0]
      if(n){f.line(m,n,fire,'seek');ignite(f,n,true)}
    }
    if(f.path===2&&!m.inherited&&m.untilFire>f.now){
      const n=f.inLane(lane(m.x))
      if(!n)return
      n.nextFire=n.burning?Math.min(n.nextFire,m.nextFire):m.nextFire
      n.untilFire=n.burning?Math.max(n.untilFire,m.untilFire):m.untilFire
      n.burning=3;n.inherited=true
    }
  }
}

function slash(f,p,power){
  for(const d of [-1,1])f.line(front(p.x-2.1,p.s+d*2.1),front(p.x+2.1,p.s-d*2.1),rose,'blade',.42)
  for(const m of f.g.targets){
    if(!skillTarget(m)||d2(p,m)>14||Math.abs(Math.abs(p.x-m.x)-Math.abs(p.s-m.s))>m.r+.69)continue
    f.harm(m,power+(f.seal&&armored(m)&&d2(p,m)<4&&f.ready('duel',1)?2:0))
  }
}
function crosscut(f,a,b){
  const s=f.state,k=lane(a.x),mask=(1<<k)|(1<<lane(b.x))
  s.start=s.pending=null;s.count=0;s.pinned=false
  f.set('cut',.36)
  slash(f,b,3)
  if(s.prev>=f.now-4&&(s.mask|mask)===7)f.master()
  s.prev=f.now;s.mask=mask
  if(!f.formed)return
  if(k===lane(b.x)&&f.g.boss&&!f.target(f.x,m=>!m.boss))f.later(.3,()=>slash(f,a,1.5))
  else if(f.path===2){
    const returning=s.returnCut={k,a,b}
    f.later(.6,()=>{
      if(!returning.used)slash(f,a,1.5)
      if(s.returnCut===returning)s.returnCut=null
    })
  }else slash(f,a,1.5)
  if(f.full)f.strip(a,b,.9,2,rose)
}
const cut={
  move(f,old,k){
    const s=f.state,a=s.returnCut
    if(a&&k===a.k){s.returnCut=null;a.used=true;f.strip(a.b,a.a,.91,1.5,rose)}
  },
  crossBlade(f,m,a){
    if(!a.cut){a.cut=true;f.state.pinned=true;f.state.start=front(m.x,m.s);f.set('slash',1)}
  },
  dodge(f){
    const s=f.state
    if(f.path===1&&f.until('stored')){
      f.set('stored',0)
      crosscut(f,s.stored,f.inLane()||front(f.center,s.stored.s))
    }
  },
  pellet(f,m,b,crit){
    const s=f.state,t=b.volley
    if(f.until('cut'))return
    const p=front(m.x,m.s)
    if(crit&&f.path===1){s.stored=p;f.set('stored',2.5)}
    if(f.path===0&&b.passed>0&&b.first&&(crit||b.first.crit)){
      crosscut(f,b.first,p)
      return
    }
    if(!b.passed)b.first={...p,crit}
    if(s.pending){
      if(t===s.pending.volley&&b===s.pending.bullet&&b.passed)crosscut(f,s.pending.start,p)
      return
    }
    if(m.boss&&!t.bossCut){
      t.bossCut=true
      s.count=s.lastBossShot===t.index-1?s.count+1:1
      s.lastBossShot=t.index
      if(s.count>=3){crosscut(f,s.start||p,p);return}
    }
    const side=1<<lane(m.x)
    if(t.cut&side)return
    t.cut|=side
    if(s.start&&f.until('slash')&&lane(s.start.x)!==lane(p.x)){
      if(f.path===2&&!b.passed&&b.pierce){
        const pending=s.pending={bullet:b,volley:t,start:s.start}
        f.later(.17,()=>{if(s.pending===pending)crosscut(f,pending.start,p)})
      }else crosscut(f,s.start,p)
    }else if(!s.pinned||!f.until('slash')){
      s.pinned=false;s.start=p;f.set('slash',1.5)
    }
  }
}

function flower(f,a,expand=0){
  if(a.expired)return
  const s=f.state,i=lane(a.x)
  s.mines.splice(s.mines.indexOf(a),1)
  a.expired=true
  const radius=2.74+expand
  let hit=false
  f.g.fx.ring(a.x,a.s,radius,rose,.43)
  f.g.fx.sound('prism',1.23)
  for(const m of f.g.targets)if(skillTarget(m)&&d2(a,m)<(radius+m.r)**2){
    hit=true;f.harm(m,a.power*(f.seal&&m.slow>0?1.25:1))
  }
  if(hit){
    s.mask|=1<<i
    if(s.lastTime>f.now-3)s.chained=true
    s.lastTime=f.now
    if(s.mask===7&&s.chained)f.master()
  }
  if(f.full)for(const k of [i-1,i+1]){
    if(k<0||k>2)continue
    const p=front(centers[k],a.s)
    f.line(a,p,rose,'seek');f.area(p,2.48,a.power*.5,rose)
  }
}
function plant(f,p,power){
  const a=f.field('lotus',p,6,1.12,rose,z=>{
    if(z.age>=z.life||f.g.targets.some(m=>skillTarget(m)&&d2(m,z)<(m.r+z.r)**2))flower(f,z)
  })
  a.power=power;f.state.mines.push(a)
}
const traps={
  begin(f){f.state.mines=[]},
  open(f){
    if(f.path===1)for(const a of f.state.mines){a.life+=3;a.preserved=true}
    if(f.path===2)f.state.split=true
  },
  close(f){for(const a of [...f.state.mines])if(a.preserved)flower(f,a)},
  pellet(f,m,b){
    if(f.path===0&&b.edge&&m.slow&&!b.volley.plant){
      f.state.drop=front(m.x,m.s);f.set('drop',.2);b.volley.plant=true
    }
  },
  blossom(f,x){
    for(const a of [...f.state.mines])if(lane(x)===lane(a.x))flower(f,a,1)
  },
  tick(f){
    if(f.until('lotus'))return
    const s=f.state,mines=s.mines
    const boss=f.seal&&f.live(f.g.boss)&&!f.target(f.x,m=>!m.boss)&&f.g.boss
    const sites=s.split&&mines.length<=1?[front(centers[0],15),front(centers[2],15)]:
      [boss||f.until('drop')&&s.drop||front(f.center,15)]
    if(f.formed){
      const old=mines.filter(m=>sites.some(p=>lane(p.x)===lane(m.x)))
      if(old.length&&!f.target())return
      for(const m of old)flower(f,m)
    }
    if(mines.length>=3)return
    f.set('lotus',3)
    for(const site of sites)plant(f,site,4/sites.length)
    s.split=false
  }
}

// Clip the return at the first contact on a second lane. The enemy array
// follows spawn order, so stopping on the second visited mob would vary.
function reverseEnd(f,head){
  const dx=f.x-head.x,ds=.65-head.s,n=dx*dx+ds*ds||1
  let stop=1
  for(const m of f.g.targets){
    if(!skillTarget(m)||lane(m.x)===lane(head.x))continue
    const t=((m.x-head.x)*dx+(m.s-head.s)*ds)/n
    if(t<0||t>=stop)continue
    if((head.x+dx*t-m.x)**2+(head.s+ds*t-m.s)**2<=(m.r+1.1)**2)stop=t
  }
  return front(head.x+dx*stop,head.s+ds*stop)
}
function refract(f,k,forced=null,ratio=1){
  const s=f.state,first=front(centers[k],f.g.gates.s||gateDepth)
  let i=forced
  if(i===null)i=k===1?(f.inLane(0)||!f.inLane(2)?0:2):1
  const single=f.live(f.g.boss)&&!f.target(f.x,m=>!m.boss)
  const aim=single?f.g.boss:f.inLane(i)||front(centers[i],16)
  let returned=false,hit=false
  const returning=f.path===2&&s.reverse
  const contact=m=>{
    if(lane(m.x)===i)hit=true
    if(f.seal&&armored(m)&&!returned){returned=true;s.charges=Math.min(6,s.charges+1)}
  }
  const far=returning&&(single?f.g.boss:crowd(f,i).sort((a,b)=>b.s-a.s)[0])
  const head=returning?far?front(far.x,far.s):front(centers[i],skillReach):first
  const end=returning?reverseEnd(f,head):front(aim.x,aim.s)
  f.strip(head,end,1.1,3*ratio,amethyst,contact)
  s.reverse=false
  if(hit&&forced===null&&f.g.gates.s&&(s.mask|=1<<k)===7)f.master()
  let next
  if(f.formed&&!returning){
    if(f.path===0&&s.wire&&f.until('wire')&&(s.wire.k===k||s.wire.k===i)){
      next=s.wire
    }else{
      const j=3-k-i
      const third=!single&&f.inLane(j)
      next=single?first:front(centers[j],third?third.s:22)
    }
    if(!single||f.ready('double',.6))f.strip(end,next,.98,(single?1.5:3)*ratio,cyan,contact)
    else next=null
  }
  if(f.full&&++s.turn%3===0){
    f.later(.26,()=>{
      if(next)f.strip(next,end,1,1.5*ratio,rose)
      f.strip(end,head,1,1.5*ratio,rose)
    })
  }
}
function storeLight(f,k){
  const s=f.state
  if(s.stored||++s.charges<6)return
  s.charges=0
  if(f.path===1){s.stored={k};f.set('refraction',1.5)}
  else refract(f,k)
}
const prism={
  cross(f,k){storeLight(f,k)},
  beam(f){f.state.wire=null},
  beamHit(f,m){
    if(f.path===0&&(!f.state.wire||m.s>f.state.wire.s)){
      f.state.wire={x:m.x,s:m.s,k:lane(m.x)}
      f.set('wire',1)
    }
  },
  spectrum(f,a){
    if(a.loaded)return
    const x=a.x+Math.tan(a.angle)*gateDepth
    if(f.g.gates.s&&Math.abs(x)>6.15)return
    a.loaded=true;storeLight(f,f.g.gates.s?lane(x):f.lane)
  },
  open(f){
    if(f.path===2)f.state.reverse=true
    if(f.state.stored){
      f.state.stored=null
      for(const i of [0,2])refract(f,1,i,.5)
    }
  },
  close(f){f.state.reverse=false},
  move(f){if(f.state.stored){const {k}=f.state.stored;f.state.stored=null;refract(f,k)}},
  tick(f){if(f.state.stored&&!f.until('refraction'))prism.move(f)}
}
export const fieldSkills={rage,well,ward,pulse,charge,seeker,burn,cut,traps,prism}
