import { common, divineText } from './copy.js'
import { gods } from './atlas.js'
import { activeQuest, sight } from './campaign.js'
import { lane, centers } from './gates.js'
import { skillTarget } from './combat-range.js'

export const sealDepth=16.1
const lightning=[.38,.72,1.12,1.82,2.08,2.49,3.26,3.34,3.48]
const meteor=[.67,1.01,1.38,2.05,2.46,3.43]
const point=m=>({x:m.x,s:m.s})
const distance=(m,p)=>(m.x-p.x)**2+(m.s-p.s)**2
function closest(g,x,heavy=false,exclude=null){
  let best=Infinity,aim=null
  for(const m of g.targets){
    if(!skillTarget(m)||m===exclude)continue
    const v=heavy?-m.hp:m.s+Math.abs(x-m.x)*5
    if(v<best){best=v;aim=m}
  }
  return aim
}
function density(g){
  const sectors=[0,0,0]
  for(const m of g.targets)if(skillTarget(m))sectors[lane(m.x)]++
  return centers[sectors.indexOf(Math.max(...sectors))]
}
function segment(m,a,b) {
  const dx=b.x-a.x,dz=b.s-a.s
  const f=Math.min(1,Math.max(0,((m.x-a.x)*dx+(m.s-a.s)*dz)/(dx*dx+dz*dz||1)))
  return (a.x+dx*f-m.x)**2+(a.s+dz*f-m.s)**2
}

export class Divinity {
  constructor(){
    this.id=-1
    this.total=this.hits=this.stage=this.remaining=this.cool=0
    this.intro=this.flash=0
    this.fracture=-1
    this.shield=0
    this.prayer=null
    this.trial=false
  }
  get god(){return gods[this.id]}
  get boost(){return [1,1.1,1.25,1.5][this.stage]}
  summon(g,id,total,trial=false){
    Object.assign(this,new Divinity())
    this.id=id;this.total=total;this.trial=trial
    this.intro=1.4
    sight(g,this.god.id)
    g.fx.sound('ascend',.8)
  }
  contact(g,count=1){
    if(this.id<0||this.stage===3)return
    this.hits=Math.min(this.total,this.hits+count)
    const threshold=Math.floor(this.hits*3/this.total)
    if(threshold<=this.stage)return
    this.stage=threshold
    this.flash=.81
    const m=this.god
    g.fx.shake(.42)
    g.fx.ring(0,sealDepth,6.2,m.color,.63)
    if(this.stage<3){
      g.fx.sound('stoneCrack',this.stage===1?.94:1.22)
      g.fx.banner(common.divine(m.name),divineText.seal(this.stage,[0,10,25][this.stage]),m.ink)
      return
    }
    this.fracture=0
    if(this.id===4)g.hero.hp=100
    this.remaining=3;this.cool=.74
    g.fx.sound('seal'+this.id)
    g.fx.banner(common.divine(m.name),divineText.move(m.move),m.ink)
    sight(g,'broken/'+m.id)
  }
  canCast(g){
    return this.remaining>0&&(this.remaining!==1||this.trial||g.mode==='endless'||g.run.final)
  }
  start(g){
    this.remaining--
    this.cool=10
    const c=this.prayer={age:0,spent:0,echo:0,hits:0,lanes:0,kills:[0,0],
      arcs:[],rocks:[],rays:[],blades:[],tides:[],timer:0,zones:[],last:.01}
    for(let i=0;i<9;i++)c.arcs.push([lightning[i],centers[[0,2,1,2,0,1,0,2,1][i]],13])
    for(let i=0;i<6;i++)c.rocks.push([meteor[i],centers[i%3],11,i===5?2.06:1])
    if(this.id===4){this.shield=50;c.timer=2;c.shattered=false}
    if(this.id===5)c.deadline=0
    g.fx.sound(['thunder','blast','whiteout','prism','ascend','soar'][this.id],.83)
    g.fx.banner(this.god.move,divineText.power(this.remaining),this.god.ink)
  }
  get frozen(){
    const t=this.prayer
    return this.id===2&&t&&t.age>=.68&&t.age<2.78
  }
  // Only health actually removed by player attacks enters time/mirror ledgers.
  record(g,m,loss,source,projectile){
    const c=this.prayer
    if(!c||loss<=0)return
    if(this.frozen){
      if(!m.directHits||m.rewindRound!==this.remaining){
        m.rewindRound=this.remaining
        m.rewind=0;m.directHits=new Set()
        m.hitBySkill=false
      }
      m.rewind+=loss
      const direct=source==='shot'&&projectile&&!projectile.drone
      if(source==='ultimate'||direct&&projectile.kind===2)m.hitBySkill=true
      if(direct&&m.directHits.size<2)m.directHits.add(projectile.volley)
      if(m.hitBySkill&&m.directHits.size===2)activeQuest(g,2)
    }else if(this.id===3)c.echo+=loss
  }
  strike(g,m,multiple,replay=0){
    if(!skillTarget(m))return
    const c=this.prayer
    let amount=multiple*g.flow.unit+replay
    if(m.boss){
      if(c.owner!==m.type){c.spent=0;c.owner=m.type}
      amount=Math.min(amount,m.max*.08-c.spent)
      if(amount<=0)return
      c.spent+=amount
    }
    g.resolveHit(m,amount,false,false,0,'divine')
  }
  reflect(g){
    const c=this.prayer
    if(!c||this.id!==4||c.tides.length>=4||c.age<c.last)return
    c.tides.push(c.age);c.last=c.age+.6
    g.fx.sound('reflect',.77)
    g.fx.ring(g.hero.x,1.5,14,this.god.color,.59,25)
    for(const m of g.targets)this.strike(g,m,4)
    if(c.tides.length===4&&!c.shattered)activeQuest(g,this.id)
  }
  absorb(g,amount){
    if(this.shield<=0)return amount
    const absorbed=Math.min(amount,this.shield)
    this.shield-=absorbed
    this.prayer.shattered=true
    this.reflect(g)
    return amount-absorbed
  }
  tick(g,dt){
    if(this.id<0||g.finishing)return
    this.flash=Math.max(0,this.flash-dt)
    if(this.fracture>=0){
      this.fracture+=dt
      if(this.fracture>=1.25)this.fracture=-1
    }
    if(!g.targets.some(skillTarget))return
    this.cool=Math.max(0,this.cool-dt)
    if(!this.prayer&&this.canCast(g)&&this.cool<=0)this.start(g)
    const c=this.prayer
    if(!c)return
    const a=c.age,t=c.age+=dt
    const crosses=at=>at>a&&at<=t
    const fx=g.fx
    if(this.id===0){
      for(const [j,row] of c.arcs.entries()){
        const at=row[0]
        if(!row.lock&&t>=at-.32){
          const target=closest(g,row[1])
          if(target){row[1]=target.x;row[2]=target.s}
          row.lock=true
        }
        if(crosses(at)){
          const x=row[1],s=row[2],round=1+Math.floor(j/3)
          fx.sound('thunder',1.23-j*.043);fx.ring(x,s,2.8,this.god.color)
          for(const m of g.targets)if(skillTarget(m)&&(m.x-x)**2+(m.s-s)**2<(2.8+m.r)**2){
            const reduced=m.boss&&c.bossRound===round
            if(m.boss)c.bossRound=round
            this.strike(g,m,reduced?2:4)
            if(m.hp<=0)c.lanes|=1<<lane(m.x)
          }
          if(j%3){
            const prev=c.arcs[j-1]
            c.zones.push({from:{x:prev[1],s:prev[2]},to:{x,s},end:t+.8,seen:new Set()})
          }
        }
      }
      for(const z of c.zones)if(t<z.end)for(const m of g.targets){
        if(!skillTarget(m)||z.seen.has(m)||segment(m,z.from,z.to)>(.51+m.r)**2)continue
        z.seen.add(m);this.strike(g,m,1.5)
        if(m.hp<=0)c.lanes|=1<<lane(m.x)
      }
      if(c.lanes===7)activeQuest(g,0)
    }else if(this.id===1){
      for(const [j,row] of c.rocks.entries()){
        const at=row[0],giant=j===5
        if(!row.lock&&t>at-(giant?.95:.67)){
          const m=giant&&g.boss?g.boss:closest(g,density(g),giant)
          if(m){row[1]=m.x;row[2]=m.s}
          row.lock=true
        }
        if(crosses(at)){
          const p={x:row[1],s:row[2]},r=giant?5:3
          fx.explode(p.x,p.s,r,!giant)
          for(const m of g.targets)if(skillTarget(m)&&distance(m,p)<(r+m.r)**2){
            if(giant&&m.boss)m.magma=1
            this.strike(g,m,giant?10:3)
          }
          c.zones.push({...p,r,end:t+3,next:t+.5})
        }
      }
      for(const z of c.zones)if(t<=z.end+.01&&t>=z.next){
        z.next+=.5
        for(const m of g.targets)if(skillTarget(m)&&distance(m,z)<(m.r+z.r)**2&&!(m.scorched>g.time)){
          m.scorched=g.time+.48
          if(m.magma&&++m.magma===4)activeQuest(g,1)
          this.strike(g,m,1)
        }
      }
    }else if(this.id===2){
      if(crosses(.68))fx.sound('ready',.61)
      if(crosses(2.78)){
        fx.sound('breakIce',.82);fx.shake(.61)
        for(const m of g.targets)if(m.rewind){
          const unit=g.flow.unit
          const amount=Math.min(24*unit,Math.max((m.boss?6:4)*unit,m.rewind*.55))
          m.rewind=0;m.directHits=null
          this.strike(g,m,0,amount)
        }
      }
    }else if(this.id===3){
      if(!c.lane)c.lane=1+lane(g.hero.x)
      if(c.lane!==1+lane(g.hero.x))c.changed=true
      if(c.rays.length<10&&t>=.55+.34*c.rays.length){
        const first=closest(g,-4.1),other=closest(g,4.1,false,first)
        c.rays.push([first?point(first):null,other?point(other):first?point(first):null])
        if(first){
          const amount=Math.min(g.flow.unit*4,.30*c.echo)
          for(let i=0;i<2;i++){
            const original=i?(other||first):first
            const m=original.hp>0?original:closest(g,0)
            if(!m)continue
            fx.arc({x:i?4:-4,s:3},m,true,2.5)
            this.strike(g,m,0,amount)
            if(m.hp<=0)c.kills[i]++
          }
        }
        c.echo=0
        if(c.changed&&Math.min(...c.kills)>=3)activeQuest(g,3)
      }
    }else if(this.id===4){
      if(t>=c.timer&&t>=c.last){
        this.reflect(g)
        c.timer+=2
      }
    }else if(this.id===5){
      for(let j=0;j<15;j++){
        const at=1.1+j*.108
        if(!c.blades[j]&&t>=at-.48){
          const x=centers[j%3]
          let best=Infinity,m=null
          for(const n of g.targets){
            if(!skillTarget(n))continue
            const d=n.s+Math.abs(x-n.x)*3+(n.swordRound===this.remaining?64:0)
            if(d<best){m=n;best=d}
          }
          if(m)m.swordRound=this.remaining
          c.blades[j]=m?point(m):{x:0,s:12}
        }
        if(!crosses(at))continue
        const p=c.blades[j]
        fx.sound('clang',1.2)
        for(const m of g.targets)if(skillTarget(m)&&distance(m,p)<(m.r+1.74)**2){
          if(m.boss&&++c.hits>6)continue
          this.strike(g,m,2)
        }
      }
      if(!c.giant&&t>=2.62){
        const m=closest(g,0,true)
        if(m)c.giant=point(m)
      }
      if(crosses(3.49)&&c.giant){
        fx.sound('blackSun');fx.shake(.82)
        for(const m of g.targets)if(skillTarget(m)&&distance(m,c.giant)<(m.r+5.5)**2){
          if(m.boss)c.deadline=g.time+3
          this.strike(g,m,m.boss?16:12)
          if((!m.boss||m.elite)&&m.hp>0&&m.hp<m.max*.18)g.resolveHit(m,m.hp,false,false,0,'execute')
        }
      }
    }
    if(t>=[4.45,6.51,4.31,4.35,8.03,6.55][this.id]){
      this.prayer=null;this.shield=0
    }
  }
}
