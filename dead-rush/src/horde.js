import { fieldText } from './copy.js'
import { chapters } from './atlas.js'
import { fieldUnit, fieldWarning, fieldBonus, fieldCharge, intercept, zone } from './battlefield.js'
import { centers,lane } from './gates.js'

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const near=(m,n,d)=>m!==n&&n.chapter===m.chapter&&n.hp>0&&!n.boss&&!n.pod&&(m.x-n.x)**2+(m.s-n.s)**2<d*d
const close=(x,end,d)=>x+clamp(end-x,-d,d)
const blue=0x71dfed,white=0xffe6c2,amber=0xffb53e,snow=0xbca5ff
const mates=(m,n)=>m!==n&&m.type===n.type&&n.hp>0&&
  (m.row?m.row===n.row:!n.row&&Math.abs(m.s-n.s)<1.42)

function beacon(g,m){
  m.stage=2;m.action=0
  g.fx.sparks(m.x,2.04,m.s,amber,9,3)
  if(g.run&&g.run.support===1)fieldCharge(g,m.x,10,chapters[0].support[1].title)
  if(!g.route.beacon){
    g.route.beacon=true
    g.pod('battery',m.x,Math.min(18,m.s),Math.max(4,g.power*3))
  }
}
function releaseGate(g,m) {
  const gate=m.gate
  if(!gate||!g.gates.s||gate!==g.gates.row[m.target]||!gate.cut)return
  m.stage=2;m.action=0;m.gate=null
  gate.cut=0;gate.flash=1;gate.reopen=.86
  g.fx.ring(m.x,g.gates.s,1.68,blue)
  g.fx.sound('reflect')
  if(g.run&&g.run.support===1&&g.hero.hp<100){
    const hp=Math.min(4,100-g.hero.hp)
    g.hero.hp+=hp
    fieldBonus(g,m.x,fieldText.ticketHeal(Math.ceil(hp)))
  }
}
function dropGroup(g,m){
  m.stage=1;m.action=0
  for(const n of g.targets)if(n.lifter===m&&n.hp>0&&n.air>0){
    n.air=0;n.lifter=null;n.halt=Math.max(n.halt,.63)
    g.route.events.push({target:n,damage:2.4*g.scale})
    g.fx.ring(n.x,n.s,n.r+.48,snow)
  }
}
function scatter(g,m){
  if(m.scattered)return
  m.scattered=true;m.action=0
  g.fx.ring(m.x,m.s,3.6,amber)
  for(const n of g.targets)if(near(m,n,3.6)){
    n.cover=0
    g.route.events.push({target:n,damage:2.67*g.scale})
    if(!g.fx.low&&g.fx.arcs.length<18)g.fx.arc(m,n,true)
  }
}
function fan(g,m,time) {
  for(let j=1;j<=2;j++){
    const x=centers[(m.gap+j)%3]
    const a=g.warn(x,2.05,time,Math.round(11*g.threat))
    a.description=fieldText.rivet(m.stage+1)
    a.origin=m;a.color=amber
  }
  m.stage++;m.action=time
  g.route.interference=time+1.43
}
const moves={
  stevedore(g,m,dt) {
    const foot=Math.floor(m.phase/Math.PI)
    if(foot!==m.foot){
      m.foot=foot;m.steps++
      if(m.steps%3===0&&m.s>4&&m.s<24){
        let ally=null,dist=3.72
        for(const n of g.targets)if(mates(m,n)){
          const d=Math.abs(n.x-m.x)+Math.abs(n.x)*.067
          if(d<dist){dist=d;ally=n}
        }
        if(ally){
          const dx=ally.x-m.x
          m.target=m.x+Math.sign(dx)*clamp((Math.abs(dx)-.65)*.5,0,.81)
          m.action=.37
        }
      }
    }
    if(m.action>0)m.x=close(m.x,m.target,dt*2.65)
  },
  hanger(g,m) {
    if(!m.stage)m.altitude=2.41+clamp((24-m.s)*.27,0,1.89)
    if(!m.stage&&m.s<17){
      m.stage=1;m.action=1.4
      m.origin=m.s
    }
    if(m.stage===1){
      const f=m.action/1.4
      m.altitude=f*4.3;m.s=8+(m.origin-8)*f
      if(m.action<=0){m.stage=2;g.fx.ring(m.x,8,1.46,amber)}
      return 0
    }
  },
  wheel(g,m,dt){
    if(!m.armor){
      m.x=close(m.x,Math.sign(m.x||m.turn)*5.94,dt*1.96)
      return .39
    }
    if(m.s>20)return .75
    if(m.stage===0){m.turn=m.x<0?-1:1;m.stage=1}
    m.x+=m.turn*dt*(m.stage===1?5.8:2.93)
    if(Math.abs(m.x)>5.86&&m.stage===1){
      m.turn*=-1;m.stage=2
      g.fx.sparks(m.x,.7,m.s,amber,7,4)
    }
    return 1.28
  },
  crab(g,m,dt){
    if(!m.armor)return
    if(m.s>22){m.cycle-=dt;return}
    const beat=m.cycle>=1.91?2:m.cycle>=1.64?1:0
    if(beat>0&&beat!==m.taps){
      m.taps=beat
      g.fx.sparks(m.x+m.turn*.62,.19,m.s,amber,3,2.7)
      if(g.time>=g.route.clang){
        g.route.clang=g.time+.14
        g.fx.sound('clang',beat===1?.71:.87)
      }
    }
    if(m.cycle>2.13){
      m.turn*=-1;m.cycle=0;m.action=.5;m.taps=0
    }
    m.lock-=dt
    if(m.lock<=0&&m.action<.19){
      m.lock=.27
      for(const n of g.targets)if(near(m,n,3.7)&&n.s>m.s){
        const dx=(n.x-m.x)*m.turn
        if(dx>0&&dx<2.05)n.cover=Math.max(n.cover,.34)
      }
    }
    return m.action>0?.54:1
  },
  pelican(g,m){
    m.altitude=1.46+.23*Math.sin(m.phase*.51)
    if(m.s<19&&!m.stage){
      m.stage=1;m.action=2.4;m.lantern=m.max*.36
      m.target=-Math.sign(m.x||m.turn)*4.68
    }else if(m.stage===1&&m.action<=0){
      m.stage=2
      const extra=fieldUnit(g,1,m.target,15)
      if(extra){
        extra.flank=true
        intercept(g,extra)
        g.fx.sound('roar',1.23)
      }
    }
  },
  diver(g,m){
    if(m.stage===0&&m.s<16){
      const aim=Math.sign(m.x||1)*4.1
      if(fieldWarning(g,aim,1.97,1.3,16,fieldText.anchor,amber,m)){
        m.stage=1;m.target=aim;m.action=1.3
      }
    }
    return m.action>0?.26:1
  },
  umbrella(g,m){
    const train=48.-(g.waveTime-g.route.transit)*29.
    const pressure=train<m.s+1&&train>m.s-4.6&&m.s<22
    if(m.stage===0&&(m.s<12||pressure||g.route.power[lane(m.x)]>0)){
      m.stage=1;m.action=.7
      if(pressure)g.fx.ring(m.x,m.s,1.26,blue)
    }else if(m.stage===1&&m.action<=0){
      m.stage=2;m.action=.86
    }
    return m.stage===2&&m.action>0?2.25:1
  },
  gatekeeper(g,m,dt){
    if(!m.stage&&m.s<14&&g.gates.s){
      const k=lane(m.x),gate=g.gates.row[k]
      m.x=close(m.x,centers[k],dt*4)
      if(m.s<10.2&&m.s>g.gates.s){
        if(gate.cut>0||gate.reopen>0){m.stage=2;return}
        m.stage=1;m.action=2;m.target=k
        m.gate=gate;gate.cut=2
        g.fx.sparks(m.x,1,m.s,blue,10,4)
      }
    }else if(m.stage===1&&(!m.gate.cut||!g.gates.s||m.gate!==g.gates.row[m.target])){
      m.stage=2;m.action=0;m.gate=null
    }
    return m.action>0?0:1
  },
  eels(g,m,dt){
    if(g.route.power[lane(m.x)]){m.altitude=0;return .42}
    if(!m.stage&&m.s<15&&m.s>7){
      const target=centers[1+(lane(m.x)===1?m.turn:0)]
      if(g.route.power[lane(target)]||!fieldWarning(g,target,1.68,1.27,11,fieldText.shock,blue,m))return
      m.stage=1;m.origin=m.x
      m.target=target
      m.action=1.27
    }
    if(m.stage===1){
      const f=1-Math.max(0,m.action-dt)/1.27
      m.altitude=Math.sin(f*Math.PI)*1.3
      m.x=m.origin*(1-f)+m.target*f
      if(f===1){
        m.stage=2;m.altitude=0
        g.fx.ring(m.target,1,1.68,blue)
      }
    }else m.altitude=.04
  },
  bat(g,m,dt){
    if(!m.stage&&m.s<16){
      const shots=g.route.shotLane
      m.stage=1;m.action=1.24
      const loudest=Math.max(...shots)
      m.target=centers[loudest?shots.indexOf(loudest):lane(g.hero.x)]
      g.fx.ring(m.target,2.1,1.3,blue,1.24)
    }
    if(m.action>0)m.x=close(m.x,m.target,dt*9)
    m.altitude=m.stage===0?2.25:Math.min(2.25,m.action*2.4)
    return !m.stage?.74:m.action>0?.36:2.15
  },
  luggage(g,m){
    if(m.s<12&&!m.stage){m.stage=1;m.action=.84}
    return m.action>0?2.21:.86
  },
  reflection(g,m,dt){
    m.x+=Math.sin(m.phase*.44)*dt*1.27
    m.ghost=!g.route.power[lane(m.x)]&&m.s<20
  },
  rhino(g,m){
    if(!m.armor)return .76
    if(m.s<19&&!m.stage){m.stage=1;m.action=1.47}
    if(m.stage===1&&m.action<=0){
      m.stage=2;m.armor=0;m.brittle=2
      g.fx.sparks(m.x,1,m.s,white,11,3)
    }
    return m.action>0?1.69:1
  },
  welder(g,m){
    if(m.link&&(!near(m,m.link,5.5)||m.link.brittle>0)){
      m.link=null;m.action=0
    }
    if(m.cycle>=2.17&&m.s<23){
      m.cycle=0
      const ally=g.targets.find(n=>near(m,n,4)&&n.type!=='welder'&&n.armor<n.max*.3&&!n.brittle)
      if(ally){
        m.link=ally;m.action=.78
        g.fx.arc(m,ally,true)
      }
    }
    if(m.link&&m.action<=0){
      if(m.link.hp>0&&!m.link.brittle){
        m.link.armor+=m.link.max*.22
        m.link.armorMax=Math.max(m.link.armorMax,m.link.armor)
      }
      m.link=null
    }
    return m.link?.33:1
  },
  spinner(g,m){
    m.altitude=.66+Math.sin(m.phase*.65)*.26
    if(m.action>0)return .72
    if(m.s>=14.2||g.danger.length||g.boss||g.finishing)return
    if(!m.stage&&m.s>10.8&&g.route.interference<=0){
      m.gap=(lane(m.x)+m.turn+3)%3
      fan(g,m,1.63)
    }else if(m.stage>0&&m.stage<3&&m.action<=0){
      fan(g,m,.86)
    }
    if(m.stage&&m.action>0)return .72
  },
  mold(g,m){
    if(m.hp<=m.max*.5&&!m.stage){
      m.stage=1;m.action=.66
      g.fx.sparks(m.x,1,m.s,0xff8c4e,7,4)
    }
    m.r=m.stage?.67+.6*(1-m.action/.66):.67
  },
  bucket(g,m,dt){
    m.x+=Math.cos(m.phase*.45)*.78*dt
    if(g.route.power[lane(m.x)])m.cold=true
    return .95+Math.sin(m.phase)*.42
  },
  magnet(g,m){
    m.altitude=.87
    if(m.armor&&m.cycle>=1.52&&m.s<21){
      m.cycle=0
      for(const n of g.targets)if(near(m,n,3.4)&&!n.brittle)n.cover=.83
      m.action=.83
    }
  },
  stag(g,m){
    if(m.s>=21||m.stage===3)return
    if(!m.path){
      const stride=Math.min(m.speed*1.49,(m.s-2.4)/3)
      // Preserve the spacing inside a column as the herd changes lanes.
      // One part of each flank crosses first and the other follows a beat later.
      const k=lane(m.x),offset=(m.x-centers[k])*.72
      const order=k===1?[1+m.turn,1,1-m.turn]:Math.sin(m.phase)>0?[1,2-k,1]:[k,1,2-k]
      m.path=order.map((i,j)=>({x:centers[i]+offset,s:m.s-(j+1)*stride}))
      m.cycle=0;m.pins=0
    }
    if(m.jumping){
      const f=1-m.action/.71
      m.x=m.origin+(m.target-m.origin)*f
      m.s=m.start+(m.landing-m.start)*f
      m.altitude=Math.sin(f*Math.PI)*1.52
      if(m.action<=0){
        m.jumping=false;m.cycle=0;m.altitude=0;m.stage++
        if(m.pins>=2){m.halt=.67;g.fx.ring(m.x,m.s,1.45,white)}
        m.pins=0
        if(m.stage===3||m.halt>0)return 0
      }
    }
    const next=m.path[m.stage],k=lane(next.x)
    m.target=next.x;m.landing=next.s
    // Show just the leader on each route, not three overlapping marks
    // for every deer in the wave. Both drawing and hits use this selection.
    const lead=g.route.stars
    if(!lead[k]||m.pins>lead[k].pins||m.pins===lead[k].pins&&m.s<lead[k].s)lead[k]=m
    if(!m.jumping&&m.cycle>=.52){
      m.origin=m.x;m.start=m.s;m.jumping=true;m.action=.71
    }
    return m.jumping?0:.48
  },
  jelly(g,m){
    m.altitude=1.24+Math.sin(m.phase*.38)*.39
    if(m.cycle>=2.15&&m.s<21&&!m.stage){
      m.cycle=0;m.action=1.3
      for(const n of g.targets)if(near(m,n,2.95)&&!n.air){
        n.lifter=m;n.air=1.3
      }
    }
  },
  hourglass(g,m){
    if(!m.stage&&m.s<18){m.back=m.s;m.origin=m.x;m.stage=1;m.action=2}
    if(m.stage===1&&m.action<=0){m.stage=2;m.action=.5;m.start=m.s;m.target=m.x}
    if(m.stage===2){
      m.s=m.back+(m.start-m.back)*m.action*2
      m.x=m.origin+(m.target-m.origin)*m.action*2
      if(!m.action){m.stage=3;g.fx.ring(m.x,m.s,1.23,snow)}
      return 0
    }
  },
  binary(g,m) {
    m.altitude=.61
    m.together=Math.abs(Math.sin(m.phase*.58))<.34
    m.r=m.together?.46:1.06
    m.x=m.origin+Math.sin(m.phase*.21)*.66
  },
  monolith(g,m){
    if(m.s<15.5&&m.s>5.3&&m.stage<3&&!m.action&&!g.danger.length&&!g.boss&&!g.finishing){
      if(!m.stage&&g.route.interference>0)return
      m.stage++;m.target=m.x;m.action=1.38-.13*m.stage
      const a=g.warn(m.target,1.32,m.action,Math.round(12*g.threat))
      a.origin=m;a.description=fieldText.stone(m.stage);a.color=snow
      g.route.interference=m.action+1.43
    }
    return m.action>0?.55:1
  },
  astronomer(g,m) {
    if(m.s>24)return
    const q=g.route
    const extra=g.run&&g.run.support===1?1:0
    if(!m.stage&&m.s>=13){
      if(q.reader&&q.reader.hp>0&&(q.reader.stage<4||q.interference>0))return
      q.reader=m
      m.target=g.hero.x;m.cycle=0;m.stage=1
      zone(g,m.target,1.46,1.51,1.15+extra,'trace',snow,{owner:m,order:1,extra})
    }else if(m.stage===1&&m.cycle>=3){
      // Both locations are snapshots. A prior warning may postpone release,
      // but cannot move either impact onto a player who has since dodged.
      m.second=g.hero.x;m.stage=2
      zone(g,m.second,3.56,1.51,1.1+extra,'trace',snow,{owner:m,order:2,extra})
    }
    if(m.stage===2&&fieldWarning(g,m.target,1.51,1.15,13,fieldText.firstMeteor,snow,m)){
      m.action=1.15;m.stage=3
    }else if(m.stage===3&&!m.action&&!g.danger.length&&!g.boss&&!g.finishing){
      const a=g.warn(m.second,1.51,1.1,Math.round(13*g.threat))
      a.description=fieldText.secondMeteor;a.origin=m;a.color=snow
      q.interference=2.53;m.stage=4
    }
  }
}

export function advanceUnit(g,m,dt) {
  const h=g.hero
  intercept(g,m)
  if(m.cover>0)m.cover=Math.max(0,m.cover-dt)
  if(m.brittle>0)m.brittle=Math.max(0,m.brittle-dt)
  if(m.halt>0){
    m.halt=Math.max(0,m.halt-dt)
    if(m.type==='hanger'&&m.stage===2)m.altitude=Math.max(0,m.altitude-dt*17)
    return
  }
  m.slow=Math.max(0,m.slow-dt)
  m.boost=Math.max(0,m.boost-dt)
  m.air=Math.max(0,m.air-dt)
  if(!m.air&&m.lifter)m.lifter=null
  m.action=Math.max(0,m.action-dt)
  m.cycle+=dt
  const k=moves[m.type](g,m,dt)
  const speed=m.speed*(k===undefined?1:k)*(m.slow?.55:m.drag>g.time?.7:1)*(m.boost?1.25:1)
  m.phase+=dt*(speed*1.74+.37)
  m.s-=dt*speed
  if(m.s<9&&m.type!=='bat'&&m.type!=='wheel'&&m.type!=='binary'&&!m.jumping&&
    !(m.type==='eels'&&m.stage===1)&&!(m.type==='hourglass'&&m.stage===2)){
    m.x=close(m.x,h.x,dt*Math.min(2.7,(9-m.s)*.38))
  }
  m.x=clamp(m.x,-6.04,6.04)
  if(m.s<=m.r+.45){
    const toppled=m.type==='wheel'&&m.stage===3
    const touch=!toppled&&Math.abs(h.x-m.x)<m.r+.51
    if(touch){
      g.flow.state.touched=true
      if(lane(m.x)===1)g.flow.state.middleTouch=true
      if(m.speed>=2.9)g.flow.state.fastTouch=true
    }
    if(m.marked)g.route.missed=true
    if(touch)g.hurt(m.damage,false,m.x,m)
    m.hp=0
  }
}

// These interactions depend on the incoming projectile, not on render state.
export const blocksArmor=(g,m)=>m.armor>0&&(m.type!=='crab'||m.action<.19&&(g.hero.x-m.x)*m.turn>=0)
// The missing segment follows the same angle as the ring in creatures-forge.
export const magnetAngle=m=>m.phase*.77+m.action*1.3-.36
export function unitDamage(g,m,amount,frontal) {
  if(m.cover>0)amount*=.68
  if(m.brittle>0)amount*=1.42
  if(frontal&&blocksArmor(g,m)){
    const blocked=Math.min(amount*.77,m.armor)
    const gap=m.type==='magnet'&&Math.abs(Math.cos(magnetAngle(m)))<.34
    m.armor=Math.max(0,m.armor-blocked*(gap?2:1))
    amount-=blocked
    if(m.armor<=0){
      g.fx.sparks(m.x,1,m.s,0xffc664,10,3.3)
      if(m.type==='magnet')scatter(g,m)
      if(m.type==='wheel'){m.stage=3;m.action=.46;m.r=.38}
    }
  }
  if(m.type==='umbrella'&&m.stage<2&&frontal)amount*=.53
  if(m.type==='binary'){
    if(frontal&&m.shells>0){
      m.shells=Math.max(0,m.shells-(m.together?2:1))
      if(!m.shells)g.fx.ring(m.x,m.s,1.31,snow)
    }
    amount*=m.together ? 2.4 : m.shells ? .76 : 1
  }
  if(!frontal)return amount
  if(m.type==='hanger'&&m.stage===1){
    m.stage=2;m.action=0;m.halt=1.3
    g.fx.ring(m.x,m.s,1.82,white)
  }else if(m.type==='pelican'&&m.stage===1){
    m.lantern-=amount
    if(m.lantern<=0)beacon(g,m)
  }else if(m.type==='gatekeeper'&&m.stage===1){
    releaseGate(g,m)
  }else if(m.type==='welder'&&m.link){
    m.link.armor=0;m.link.brittle=Math.max(m.link.brittle,1.05)
    m.link=null;m.action=0
    g.fx.ring(m.x,m.s,2.8,blue)
  }else if(m.type==='luggage'&&!m.stage){
    m.stage=1;m.halt=.73;m.brittle=1.38
  }else if(m.type==='jelly'&&m.action>0){
    dropGroup(g,m)
  }else if(m.type==='monolith'&&m.stage===1&&m.action>0){
    m.lock+=amount
    if(m.lock>=m.max/3){
      g.fx.ring(m.x,m.s,2.14,snow)
      amount=Math.max(amount,m.hp)
    }
  }
  return amount
}
export function unitFall(g,m){
  if(m.type==='stevedore'){
    let left=false,right=false
    for(const n of g.targets)if(mates(m,n)){
      if(n.x<m.x)left=true
      if(n.x>m.x)right=true
      if(left&&right)break
    }
    if(left&&right)for(const n of g.targets)if(mates(m,n))n.halt=Math.max(n.halt,.8)
  }else if(m.type==='pelican'&&m.stage===1){
    beacon(g,m)
  }else if(m.type==='gatekeeper'&&m.stage===1){
    releaseGate(g,m)
  }else if(m.type==='jelly'&&m.action>0){
    dropGroup(g,m)
  }else if(m.type==='magnet'){
    scatter(g,m)
  }else if(m.type==='bucket'){
    if(m.cold){
      zone(g,m.x,m.s,2.6,2.1,'slag',blue,{check:2.1})
      for(const n of g.targets)if(near(m,n,3.44))n.slow=2.6
    }else{
      zone(g,m.x,m.s,1.68,2,'melt',0xff4a1a)
      if(m.s<2.14){
        const a=fieldWarning(g,m.x,1.52,1.34,9,fieldText.steel,0xff702e)
        if(a)a.melt=true
      }
    }
  }
}
