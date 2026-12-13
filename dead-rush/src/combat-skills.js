import { lane,centers } from './gates.js'
import { skillReach,skillTarget } from './combat-range.js'
import { blocksArmor } from './horde.js'

const red=0xff335a,iceBlue=0x87f3ff,blue=0x4caeff,orange=0xff7725,gold=0xffda6b,mint=0x52ffc6
const distance=(p,q)=>(p.x-q.x)**2+(p.s-q.s)**2
const nearest=(f,p)=>f.g.targets.filter(skillTarget).sort((a,b)=>distance(a,p)-distance(b,p))
const heavy=m=>m.boss||m.heavy||m.marked||m.armor>0
const slow=(m,d)=>{if(!m.boss)m.slow=Math.max(d,m.slow)}

function takeBlood(f,m,n){
  f.awake.bonus(.089,.43)
  const cap=f.seal?8:3,old=f.bank,missing=n-f.heal(n)
  f.bank=Math.min(cap,old+missing)
  if(old===cap&&missing===n&&f.formed){
    if(f.path===2)f.state.charges=Math.min(3,f.state.charges+1)
    else f.zap(m,1,red)
  }
}
function payBlood(f,m,n=f.state.charges){
  if(n&&f.live(m)){
    f.state.charges-=n
    f.zap(m,n,red)
  }
}
const blood={
  begin(f){f.state.debts=[]},
  hit(f,m,b){
    if(f.path===2)b.volley.blood=f.state.charges
    if(f.ready('leech',1)){
      f.line(m,{x:f.x,s:0},red,'seek')
      const before=f.bank
      takeBlood(f,m,f.formed&&f.g.hero.hp<50?2:1)
      if(f.path===0&&f.bank>before)b.volley.overflow=true
    }
  },
  pellet(f,m,b,crit){
    if(!crit||b.volley.bled)return
    b.volley.bled=true
    if(f.path===0&&b.volley.overflow&&f.bank&&f.state.debts.length<3){
      f.bank--
      f.state.debts.push({m,expiry:f.now+3})
    }else if(f.path===2)payBlood(f,m,Math.min(f.state.charges,b.volley.blood))
  },
  hurt(f){
    if(f.bank)f.state.withdraw=f.now+(f.seal?.5:1)
  },
  open(f){
    if(f.path===1){f.shield+=f.bank;f.bank=0}
    if(f.path===2)payBlood(f,f.target())
  },
  close(f){
    if(f.path===1){f.bank=Math.min(f.seal?8:3,f.bank+f.shield);f.shield=0}
  },
  venom(f,m){if(f.ready('venom',2))takeBlood(f,m,1)},
  tick(f){
    const s=f.state
    for(let j=s.debts.length-1;j>=0;j--){
      const {m,expiry}=s.debts[j]
      if(m.hp<=0||expiry<=f.now){
        s.debts.splice(j,1)
        takeBlood(f,m,1)
      }
    }
    if(s.withdraw&&s.withdraw<=f.now){
      s.withdraw=null
      const n=f.heal(f.bank)
      f.bank-=n
      if(n)f.awake.bonus(.089,.43)
      if(n>=2&&++s.count>=3)f.master()
      if(n&&f.full&&f.ready('spike',4)){
        for(const m of nearest(f,{x:f.x,s:0}).slice(0,3))f.zap(m,2,red)
      }
    }
  }
}

function trace(f,m,index){
  if(!m.boss&&!m.marked)return
  const map=f.state.elements
  if(!map.has(m))map.set(m,[-10,-10,-10])
  const times=map.get(m)
  times[index]=f.now
  if(Math.min(...times)>=f.now-4)f.master()
}
function enchant(f,m,index){
  const s=f.state
  if(!index){
    const list=nearest(f,m)
    if(f.path===1)list.sort((a,b)=>Number(s.sparks.has(b))-Number(s.sparks.has(a)))
    let last={x:f.x,s:0}
    for(const n of list.slice(0,3+(f.seal?2:0))){
      if(!f.live(n))continue
      trace(f,n,0)
      if(f.path===0&&n.slow)s.marks.add(n)
      f.zap(n,1.5,blue,last,'arc')
      if(s.sparks.delete(n))f.area(n,1.9,1.3,orange)
      last=n
    }
    if(f.seal&&list.length===1)f.zap(list[0],.75,blue)
  }else if(index===1){
    for(const p of s.marks)f.strip({x:p.x-2.6,s:p.s},{x:p.x+2.6,s:p.s},.62,1,blue)
    s.marks.clear()
    if(f.path===2&&!s.crystal)s.crystal={}
    f.area(m,2,1,iceBlue,n=>{trace(f,n,1);slow(n,1)})
  }else{
    f.area(m,2,2,orange,n=>trace(f,n,2))
    if(s.crystal){
      const crystal=s.crystal,back={x:m.x,s:m.s+2.5}
      s.crystal=null;s.split=crystal
      f.later(.29,()=>{
        s.split=null
        f.area(crystal.target||back,2,1.45,orange,n=>trace(f,n,2))
      })
    }
  }
}
const elements={
  enchant:trace,
  begin(f){Object.assign(f.state,{sparks:new Set(),marks:new Set(),elements:new WeakMap()})},
  storm(f){f.state.coil=1},
  pellet(f,m,b,critical){
    const s=f.state
    if(!critical)return
    if(f.path===1&&s.sparks.size<3&&m.hp>0)s.sparks.add(m)
    const crystal=s.crystal||s.split
    if(crystal)crystal.target=m
  },
  hit(f,m){
    const s=f.state
    for(const n of s.sparks)if(n.hp<=0)s.sparks.delete(n)
    if(++s.count<6-(s.coil||0)||!f.ready('magic',.35))return
    s.count=s.coil=0
    f.awake.bonus(.063)
    const i=s.turn++%3
    if(i===2&&f.formed){
      if(f.full)enchant(f,m,0)
      enchant(f,m,1)
    }
    enchant(f,m,i)
  }
}

function shine(f,m,power){
  if(!m)return
  f.line({x:m.x,s:m.s},m,gold,'sky',.42)
  f.area(m,1.3,power,gold)
}
function refund(f,n){
  const g=f.g
  if(g.charge<100){
    g.charge=Math.min(100,g.charge+n)
    f.state.refunded=true
    if(g.charge===100)g.fx.sound('ready')
  }
}
const surge={
  begin(f){f.state.credits=f.state.orbs=0},
  open(f){
    const s=f.state
    if(s.refunded&&s.casts===1)f.master()
    s.refunded=false
    s.casts++;s.skillKills=s.credits=s.orbs=0
    if(!f.formed||f.path===0)return
    if(f.path===2){
      s.corridor=f.lane;s.turning=true
      for(let i=0;i<3;i++)f.later(.48*i,()=>{
        const x=centers[s.corridor]
        f.strip({x,s:i*8},{x,s:i*8+8},1.97,3,gold)
      })
    }else for(const i of [0,1,2]){
      shine(f,f.target(centers[i],m=>heavy(m)&&lane(m.x)===i)||f.inLane(i)||{x:centers[i],s:12},3)
    }
  },
  move(f,old,k){
    if(f.state.turning){f.state.corridor=k;f.state.turning=false}
  },
  hit(f){
    const s=f.state
    if(s.orbs&&++s.count%5===0){s.orbs--;refund(f,6)}
  },
  pellet(f,m,b){
    if(m.boss&&f.g.skillLeft&&!b.volley.surge){
      b.volley.surge=true
      f.state.credits++
    }
  },
  close(f){
    const s=f.state
    if(f.path===1){s.orbs=3;s.count=0}
    else refund(f,15)
    if(f.seal)refund(f,Math.min(3,Math.floor(s.skillKills/8)+Math.floor(s.credits/8))*5)
    if(f.path===0){
      const survivors=new Set(f.g.targets.filter(skillTarget))
      for(let j=0;j<3;j++)f.later(j*.18,()=>shine(f,f.target(f.x,m=>survivors.has(m)&&heavy(m))||
        f.target(f.x,m=>survivors.has(m)),3.9))
    }
    if(f.full&&s.casts===1){
      f.field('light',{x:f.x,s:5},2,2.1,gold,a=>{
        if(a.age>=a.next&&a.next<2){
          a.next+=.5
          shine(f,f.target(f.x,()=>true,true),2)
        }
      })
    }
  }
}


function postTarget(f,p,k){
  if(p.rescue)return f.target()
  if(p.outpost)return f.target(p.x,n=>n.s<p.s)||f.target(p.x,n=>n.boss)
  if(k===1)return f.target(p.x)
  return f.inLane(k)||f.inLane(2-k)||f.target(p.x,n=>n.boss)||f.inLane(1)
}
function firePost(f,p,k){
  const s=f.state,m=postTarget(f,p,k)
  p.target=m
  if(!m){if(p.rescue)s.heal=0;return}
  p.streak=p.last===m?p.streak+1:1
  p.last=m
  if(p.rescue&&++s.heal%4===0)f.heal(1)
  let dead=f.zap(m,1,mint,p)
  if(!dead&&f.seal&&p.streak%3===0&&f.ready('sword',1.2)){
    dead=f.zap(m,2,0xff5683,{x:m.x,s:m.s+4},'blade')
    if(f.full&&++s.turn%3===0)f.set('wing',5)
  }
  if(dead){
    if(p.outpost)p.outpost=false
    if(lane(m.x)===1)s.count++
  }
}
const sentry={
  begin(f){
    f.state.posts=(f.formed?[0,2]:[1]).map(k=>({x:centers[k],s:1.8,k}))
    f.state.wing={x:0,s:3.5,k:1}
  },
  beam(f){
    if(f.path===2)f.state.posts[0].outpost=false
    if(f.path!==0)return
    const crossed=new Set()
    for(const p of f.state.posts){
      p.k=2-p.k
      f.strip(p,{x:centers[p.k],s:18},.95,1.45,mint,m=>{
        if(crossed.has(m))return false
        crossed.add(m)
      })
    }
  },
  beamHit(f,m){
    if(f.path!==2)return
    const p=f.state.posts[0]
    if(!p.outpost||m.s>p.s){
      p.outpost=true;p.s=m.s;p.x=m.x
      f.set('expedition',2)
    }
  },
  tick(f,dt){
    const s=f.state,fire=f.ready('posts',.65)
    for(const p of s.posts){
      if(p.outpost&&!f.until('expedition'))p.outpost=false
      if(f.path===1&&p===s.posts[0]){
        p.rescue=f.g.hero.hp<(p.rescue?60:50)
        if(!p.rescue)s.heal=0
      }
      if(!p.outpost){
        p.s=1.8
        p.x+=((p.rescue?f.x-.9:centers[p.k])-p.x)*Math.min(1,dt*6)
      }
      if(fire)firePost(f,p,p.k)
    }
    if(fire&&f.until('wing'))firePost(f,s.wing,1)
  },
  end(f){
    const s=f.state
    if(s.statue&&s.count>=3&&!s.middleTouch)f.master()
  }
}

function longShot(f,m,b){
  const paired=f.path===1&&m.beamTime>=f.now-1&&heavy(m)
  const reach=paired?skillReach:Math.min(skillReach,m.s+6)
  const end={x:m.x+b.slope*(reach-m.s),s:reach}
  if(!paired&&f.path===1&&heavy(m)&&reach<skillReach){
    m.pressure={end,slope:b.slope,until:f.now+1}
  }
  f.strip(m,end,.56,2,blue,n=>n!==m&&n.s>m.s)
}
const rail={
  volley(f,t){
    t.rail=++f.state.count%5===0
    if(t.rail&&f.state.cross){
      t.rail=false;f.state.cross=false
      for(const i of [0,2])f.strip({x:centers[i],s:1},{x:0,s:18},.81,.5,blue)
    }
  },
  fired(f,b,j,wings){
    if(!b.volley.rail)return
    const edge=f.path===0&&wings
    if(edge?Math.abs(j)!==wings:Math.abs(j)>.5)return
    b.rail=true
    b.pierce+=edge?2:3
    if(edge){b.damage*=.7;b.slope=(3.86*Math.sign(j)-b.x)/20}
  },
  beamHit(f,m){
    if(f.path!==1||!heavy(m))return
    const a=m.pressure
    if(a&&a.until>=f.now){
      const x=a.end.x+(skillReach-a.end.s)*a.slope
      f.strip(a.end,{x,s:skillReach},.56,2,blue,n=>n.s>a.end.s+n.r+.56)
      m.pressure=null
    }
    m.beamTime=f.now
  },
  pellet(f,m,b){
    if(f.path===2&&b.edge&&!b.passed){
      const t=b.volley
      if(t.edgeSide&&t.edgeSide!==b.edge&&lane(m.x)!==t.edgeLane)f.state.cross=true
      t.edgeSide=b.edge;t.edgeLane=lane(m.x)
    }
    if(!b.rail)return
    b.lastPoint={x:m.x,s:m.s}
    if(f.formed&&!b.passed&&!(blocksArmor(f.g,m)&&Math.abs(b.slope)<.25))longShot(f,m,b)
    if(f.seal&&b.passed===2)f.harm(m,2)
    if(b.passed===3&&++f.state.combo>=3)f.master()
  },
  spent(f,b){
    if(b.lastPoint&&f.full)f.strip(b.lastPoint,{x:b.muzzle,s:.72},.29,.5,blue)
  }
}

function breath(f,m,merged=false){
  const s=f.state
  if(!f.seal||!f.live(m))return
  if((merged||m.wingHit>=f.now-1)&&f.ready('dragon',.8)){
    if(++s.combo%3===0&&f.full){
      for(const x of [-5,5])f.strip({x,s:.7},{x:-x,s:22},1.75,3,orange)
    }else f.zap(m,2,orange)
  }
  m.wingHit=f.now
}
function wingShot(f,k,p){
  if(!p||!f.live(p.m))return false
  const from={x:f.path===1?centers[k]:f.x+(k-1)*.61,s:1}
  if(f.zap(p.m,.5,mint,from,'seek'))f.state.wingKills[k]++
  if(f.path===1)f.burn({x:centers[k],s:p.s},1.5,2.4,.5)
  breath(f,p.m)
  return true
}
const volley={
  begin(f){f.state.wingKills=[0,0,0]},
  volley(f){
    const s=f.state
    if(++s.count%2)return
    const k=(s.turn++%2)*2
    const pair={}
    for(const i of f.formed?[0,2]:[k]){
      const m=f.inLane(i)||(f.path===1?f.target(f.x,n=>n.boss):f.target())
      if(m)pair[i]={x:m.x,s:m.s,m}
    }
    const a=pair[0],b=pair[2]
    const same=a&&b&&a.m===b.m
    const hunt=same&&heavy(a.m)&&s.wingKills[0]>=5&&s.wingKills[2]>=5
    if(same&&f.path===2){
      if(hunt)f.master()
      if(f.zap(a.m,2,orange)){
        s.wingKills[k]++
        for(const x of [-3.95,3.95])f.area({x:a.x+x,s:a.s},2.1,1,blue)
      }else breath(f,a.m,true)
    }else{
      const left=wingShot(f,0,a),right=wingShot(f,2,b)
      if(hunt&&left&&right)f.master()
      if(left&&right&&f.path===0&&lane(a.x)!==lane(b.x))f.strip(a,b,.61,1,blue)
    }
  }
}

function crack(f,m){
  const s=f.state
  s.frozen=null
  if(!f.formed)return
  let count=0
  const chill=n=>{
    if(n.boss){
      if(f.seal&&f.ready('cold',1))f.harm(n,2)
    }else{slow(n,1.5);count++}
  }
  if(f.path===0){
    const a=f.field('rime',{x:m.x,s:m.s+3},2,.78,iceBlue,p=>{
      for(const n of f.g.targets){
        if(!skillTarget(n)||Math.abs(n.x-p.x)>p.r+n.r||Math.abs(n.s-p.s)>3+n.r)continue
        if(p.seen.has(n))slow(n,1.5)
        else{chill(n);p.seen.add(n)}
      }
    })
    a.update(a)
  }else f.area(m,f.seal?4:3,0,iceBlue,chill)
  if(!s.check&&count>=5&&m.s<=8)s.check=f.now+3
  if(f.path===1&&m.hp<=0&&m.stasis>0){
    const fast=nearest(f,m).find(n=>!n.boss&&n.speed>=2.9)
    if(fast)fast.stasis=Math.max(m.stasis,fast.stasis)
  }
  if(f.full&&++s.turn%3===0){
    for(const n of nearest(f,m).filter(n=>!n.boss&&lane(n.x)===lane(m.x)).slice(0,4)){
      n.stasis=Math.max(n.stasis,.8)
      f.line(m,n,iceBlue)
    }
  }
}
const ice={
  hurt(f){f.state.check=0},
  tick(f){
    const s=f.state
    if(s.frozen&&(!s.frozen.stasis||s.frozen.hp<=0))crack(f,s.frozen)
    if(s.check&&s.check<=f.now){s.check=0;f.master()}
    if(f.until('lock'))return
    const choices=f.g.targets.filter(m=>!m.boss&&skillTarget(m)).sort((a,b)=>a.s-b.s)
    const target=f.until('back')&&choices.slice().reverse().find(m=>lane(m.x)===s.back)||choices[0]
    if(target){
      target.stasis=Math.max(target.stasis,1);s.frozen=target
      f.set('back',0);f.set('lock',2)
      f.g.fx.ring(target.x,target.s,1.65,iceBlue)
    }else if(f.live(f.g.boss)){
      f.set('lock',2)
      const boss=f.g.boss
      if(!f.zap(boss,2,iceBlue))crack(f,boss)
    }
  },
  frost(f,m){
    if(!m.boss&&m.slow&&!(m.freezeUntil>f.now)){
      m.freezeUntil=f.now+3
      m.stasis=Math.max(.6,m.stasis)
    }
  },
  droneTarget(f,i){if(f.path===1&&!i)return f.state.frozen},
  drone(f,m,b){
    if(f.path===2&&b.passed===1&&b.pierce){
      f.state.back=lane(m.x)
      f.set('back',3)
    }
  }
}

function dense(list){
  let max=0,aim=null
  for(const p of list){
    let count=0
    for(const m of list)if(distance(p,m)<9)count++
    if(count>max){max=count;aim=p}
  }
  return aim
}
function detonate(f,p,extra=0,close=false){
  const s=f.state,r=3+extra
  const list=nearest(f,p).filter(n=>n!==p)
  const seeds=f.path===2?list.sort((a,b)=>(b.speed||0)-(a.speed||0))
    .filter((m,i,all)=>all.findIndex(n=>lane(n.x)===lane(m.x))===i):
    list.filter(n=>distance(p,n)<(r+2)**2)
  f.g.fx.explode(p.x,p.s,r)
  f.area(p,r,close?4.2:3,orange)
  if(!close&&f.formed){
    let hits=0
    for(const n of seeds.slice(0,2)){
      const blast=()=>{
        if(f.area(n,1.9,1.5,orange)&&++hits===2)f.master()
      }
      if(f.path===2){f.line(p,n,orange,'seek');f.later(.29,blast)}
      else blast()
    }
  }
  if(f.seal)f.burn(p,1.5,r,.5)
  if(f.full&&++s.turn%3===0){
    const m=dense(f.g.targets.filter(skillTarget))
    if(m)for(const x of [-1.35,0,1.35])f.later(.27*(x+2),()=>shine(f,{x:m.x+(m.boss?0:x),s:m.s},2.25))
  }
}
const fuse={
  hit(f,m){
    if(f.state.fuse||!f.ready('mark',2))return
    f.state.fuse=m
    f.set('detonate',2)
  },
  ignite(f,p,r){
    const m=f.state.fuse
    if(!f.live(m)||distance(m,p)>(r+m.r)**2)return
    // Let the mark and its two secondary blasts resolve before the crater.
    f.state.fuse=null
    detonate(f,m,0,f.path===1&&m.s<=8)
  },
  meteor(f,m){
    if(m&&f.state.fuse===m){
      f.state.fuse=null
      detonate(f,m,1)
    }
  },
  tick(f){
    const s=f.state,m=s.fuse
    if(!m)return
    const close=f.path===1&&m.s<=8
    if(!close&&m.hp>0&&f.until('detonate'))return
    s.fuse=null
    if(f.path===0&&m.hp<=0){
      const to=dense(nearest(f,m).filter(n=>lane(n.x)===lane(m.x)))||m
      f.line(m,to,orange,'seek')
      f.later(.3,()=>detonate(f,to))
    }else detonate(f,m,0,close)
  }
}
function mark(f,retarget=false){
  const s=f.state,k=f.lane
  s.local=f.path===2&&s.clock>=1&&!f.until('walking')
  const choice=s.local&&f.inLane(k,true)||f.target(f.x,()=>true,true)
  if(retarget&&choice===s.mark)return
  s.mark=choice
  if(s.mark){
    s.extended=false
    if(!retarget){s.since=f.now;f.set('nextMark',2)}
    f.g.fx.ring(s.mark.x,s.mark.s,1.95,red)
  }
}
const hunt={
  move(f){
    if(f.path===2){
      f.set('walking',1)
      if(f.state.mark)mark(f,true)
    }
  },
  tick(f){
    const s=f.state
    if(!f.until('nextMark'))mark(f)
    else if(s.mark&&f.path===2&&!s.local&&s.clock>=1&&!f.until('walking'))mark(f,true)
    if(s.mark&&s.mark.hp<=0)s.mark=null
  },
  critical(f,m,b){
    const s=f.state
    if(b.drone)return
    if(m===s.mark){
      b.marked=m;s.mark=null
      if(m.boss){
        if(s.boss!==m||s.since<f.now-1)s.count=0
        s.boss=m
        if(s.since>=f.now-1&&++s.count===4)f.master()
      }
      return true
    }
    if(s.weak&&f.until('weak')&&distance(m,s.weak)<2.25){s.weak=null;return true}
  },
  beamHit(f,m){
    if(f.path===1&&m===f.state.mark){
      f.state.weak={x:m.x,s:m.s}
      f.set('weak',1.5)
    }
  },
  mark(f,m){
    const s=f.state
    if(!f.formed||s.extended)return
    if(s.mark===m)s.extended=true
    else if(s.exposed===m&&m.weakUntil>f.now){m.weakUntil+=.6;s.extended=true}
  },
  pellet(f,m,b){
    if(b.marked!==m)return
    const s=f.state
    b.marked=null
    if(f.formed){
      m.weakUntil=f.now+1+(s.extended?.6:0)
      s.exposed=m
      if(m.hp<=0)hunt.kill(f,m)
    }
    if(f.seal&&f.ready('eye',1))f.harm(m,2)
    if(m.boss){
      if(f.full&&f.ready('execution',2))f.zap(m,5,red)
    }else if(f.full&&m.hp>0&&m.hp<m.max*.2)f.g.resolveHit(m,0,true,false,m.hp,'execute')
  },
  kill(f,m){
    if(f.path===0&&f.state.exposed===m&&m.weakUntil>f.now){
      const n=f.target(m.x,heavy)
      if(n){n.weakUntil=Math.max(m.weakUntil,n.weakUntil||0);f.line(m,n,red)}
      f.state.exposed=null
    }
  }
}

function speedUp(f,sec){
  const remaining=f.until('dash')?f.timers.dash-f.now:0
  const dt=Math.max(remaining,sec)
  f.set('dash',dt)
  if(f.seal)f.set('tail',dt+1)
  if(f.path===0)f.set('slide',.8)
  f.g.fx.ring(f.x,.26,1.83,mint)
}
const dash={
  tick(f,dt,dx){
    const s=f.state
    if(!f.until('dash')&&s.combo<3)s.combo=0
    if(dx<.012){f.set('slide',0);return}
    const dir=Math.sign(f.x-s.x)
    if(s.dir!==dir)s.deviation=dir
    s.dir=dir
    if((s.count+=dx)>=5){s.count-=5;speedUp(f,1.5)}
    if(f.until('dash')&&s.combo<3){
      if(f.lane===0)s.combo=1
      else if(f.lane===s.combo)s.combo++
      if(s.combo===3&&s.turn>=2)f.master()
    }
  },
  move(f,old,k){
    const s=f.state
    s.prev=old
    if(f.path===2&&k===1)s.entered=old
    if(f.path===2&&old===1&&s.entered===2-k){s.deviation=k-1;f.set('wind',1)}
    if(f.path===1&&f.until('nextBoost')){speedUp(f,1.5);f.set('nextBoost',0)}
    if(!f.full||!f.until('dash')||!f.ready('pass',1.5))return
    f.field('runner',{x:centers[old],s:1},1,.84,mint,a=>{
      a.s=1+22*(1-Math.abs(1-a.age*2))
      if(a.age>.5&&!a.returned){a.seen.clear();a.returned=true}
      for(const m of f.g.targets){
        if(!skillTarget(m)||a.seen.has(m)||distance(m,a)>(.84+m.r)**2)continue
        a.seen.add(m);f.harm(m,1.5)
      }
    })
  },
  fired(f,b){
    if(!b.edge)return
    if(f.until('slide')&&f.state.prev!==undefined)b.slope=(centers[f.state.prev]-b.x)/16
    else if(f.until('wind'))b.slope=.18*f.state.deviation
  },
  dodge(f){
    if(++f.state.turn===2&&f.state.combo===3)f.master()
    if(!f.formed)return
    if(f.path===1){speedUp(f,1.5);f.set('nextBoost',4)}
    else speedUp(f,3)
  },
  bounce(f,a){
    if(f.until('dash')&&!a.forked){
      a.forked=true
      f.strip(a,{x:-a.x,s:Math.min(skillReach,a.s+11)},.77,.8,mint)
    }
  }
}
export const combatSkills={blood,elements,surge,sentry,rail,volley,ice,fuse,hunt,dash}
