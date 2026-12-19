import { banners } from './copy.js'
import { encounterLight } from './encounter-light.js'
import { zoneLight } from './field-art.js'
import { flowLight,rituals } from './flow-light.js'
import { relicLight } from './relic-light.js'
import { cores } from './cores.js'
import { heroes } from './heroes.js'
import { skillReach } from './combat-range.js'
import { display } from './specials.js'
import { arsenal } from './armory.js'
import { random } from './game.js'
import { perks } from './loot.js'
import { championLight } from './champion-light.js'
import { gunfire, skillLight, sweepLight, trailColors } from './combat-light.js'

export class Effects {
  constructor(audio) {
    this.audio=audio
    this.particles=Array.from({length:480},()=>({ttl:0}))
    this.low=false
    this.clear()
  }
  clear() {
    this.n=0
    this.trauma=this.overlay=0
    this.title=this.cutIn=null
    this.finale=null
    this.fallen=[]
    this.impacts=[]
    this.scorches=[]
    this.rings=[]
    this.sweeps=[]
    this.arcs=[]
    this.channels=[]
    this.revival=0
    this.notes=[]
    this.beams=[]
    this.blasts=[]
    this.pickups=[]
    this.flare=0
    this.bossTick=0
    this.bossNote=null
    this.roar=0
  }
  sound(type,pitch=1) { this.audio.play(type,pitch) }
  shake(n) { this.trauma=Math.max(this.trauma,n) }
  banner(title,sub,color='#ffdc35',kind='event') {this.title={title,sub,color,t:1.42,kind}}
  fire(x,kind,mount) {
    if (this.flare<.05) this.flare=.062
    this.hue=mount ? arsenal[mount].color : trailColors[kind]
    this.audio.play(kind===2?'fury':'shot')
  }
  sparks(x,y,s,color,count,v) {
    const limit=this.low ? 128 : this.particles.length
    count=Math.ceil(count*(this.low?.34:1))
    for(let j=0; j<count && this.n<limit; j++) {
      const p=this.particles[this.n++]
      p.x=x;p.y=y;p.s=s
      p.dx=random(-v,v)
      p.dy=random(v*.36,v*1.5)
      p.ds=random(-v,v)
      p.gravity=24;p.shard=false
      p.size=random(.065,.177)
      p.tint=color
      p.ttl=random(.15,.51)
    }
  }
  ring(x,s,r,color,time=.4,depth=r) {
    // Packed volleys can detonate several rounds on the very same target.
    if (this.rings.length>=(this.low?11:22)) this.rings.shift()
    this.rings.push({x,s,r,depth,color,t:time,total:time})
  }
  sweep(x,color) {
    this.sweeps.push({x,color,t:.44,total:.44})
  }
  hit(m,amount,critical,ink=null) {
    if ((critical || m.pod || m.boss && this.bossTick<=0) && this.impacts.length<(this.low?7:18)) {
      const y=m.boss?random(2.3,4.2):m.pod?1.16:1.42
      this.impacts.push({x:m.x+random(-.22,.22),y,s:m.s-m.r*.89,cold:m.frozen,critical,t:.137})
    }
    if (m.pod) {
      this.sparks(m.x,1.15,m.s-.98,0xffdc19,4,4)
      this.audio.play('clang')
    } else {
      if (m.hp>0) this.audio.play('hit')
      if (Math.random()<.38) this.sparks(m.x,1.11,m.s-.5,0xffe991,2,3)
      if (m.boss && this.bossTick>0) {
        const note=this.bossNote
        note.amount+=amount
        if(ink)note.ink=ink
        if(critical)note.critical=true
      } else if ((m.boss || critical || ink) && this.notes.length<(m.boss?14:ink?6:10)) {
        const note={x:m.x+random(-.7,.7),s:m.s,t:.54,y:2.22,amount,critical,ink}
        if (m.boss) {
          this.bossTick=.126
          note.y=3.44
          const side=this.bossNote && this.bossNote.x>m.x ? -1:1
          note.x=m.x+side*(m.encounter?.67+m.r*.82:1.68)
          this.bossNote=note
        }
        this.notes.push(note)
      }
    }
  }
  kill(m,combo) {
    if(m.s<14 && !m.emerge && this.fallen.length<(this.low?9:28)) {
      const total=m.frozen?.31:.39
      this.fallen.push({x:m.x,s:m.s,type:m.type,phase:m.phase,chapter:m.chapter,index:m.index,age:m.age,altitude:m.altitude,armor:m.armor,stage:m.stage,turn:m.turn,
        spin:Math.sin(m.phase*13)*1.22,frozen:m.frozen,t:total,total})
    }
    this.sparks(m.x,1,m.s,m.frozen?0x3de4ff:0xf08a2d,m.type==='tank'?15:6,4.7)
    this.sparks(m.x,1.24,m.s,m.frozen?0xe6ffff:0x512b25,3,3)
    this.audio.play('kill')
    if (combo%50===0 || combo===10) this.audio.play('streak')
  }
  explode(x,s,r,small=false) {
    this.ring(x,s,r,0xff913b,small?.23:.49)
    this.sparks(x,.7,s,0xff6714,small?7:25,small?5:9)
    if (!small) {
      if (r>4 && r<7) this.burst(x,s,2.68)
      this.sparks(x,.6,s,0xffde2e,20,6)
      this.shake(.55)
    }
    this.audio.play(small ? 'pop':'blast')
  }
  pickup(m,title) {
    const color=perks[m.type].color
    this.ring(m.x,m.s,2.4,color)
    this.burst(m.x,m.s,1.71)
    this.sparks(m.x,1.26,m.s,color,29,6.6)
    this.shake(.26)
    if (this.pickups.length>=3) this.pickups.shift()
    this.pickups.push({x:m.x,s:m.s,t:1.13,title,color})
    this.audio.play('upgrade')
  }
  hurt(n) {
    this.notes.push({hero:true,t:.64,color:'#ff504d',text:'−'+n})
    this.shake(1)
    this.audio.play('ouch')
  }
  strike(a) {
    if(a.kind) {
      for(let i=0;i<4;i++)this.ring(a.x,i*2.25,a.r,a.color,.31+i*.064)
      if(a.kind===2 || a.kind===5)this.burst(a.x,1.55,a.r)
      if(a.kind>=4)this.sparks(a.x,.13,1.32,a.color,40,8.5)
    }
    this.shake(.72)
    for (let j=0;j<8;j++) this.sparks(a.x+random(-a.r,a.r),.26,j*1.76,0xff582a,7,5)
    this.audio.play('blast')
  }
  blast(x,s,r) {
    this.blasts.push({x,s,r,t:.86})
    if(this.scorches.length===10)this.scorches.shift()
    this.scorches.push({x,s,r,born:null,t:2.34})
  }
  burst(x,s,r) {
    this.blast(x,s,r)
    this.audio.play('blast')
    const before=this.n
    this.sparks(x,1.12,s,0x9a4226,21,5)
    for (let i=before; i<this.n; i++) {
      const p=this.particles[i]
      p.shard=true
      p.size*=2.23
      p.dy+=2.8
      p.ttl+=.48
      if (i%2) p.tint=0x403631
    }
    this.sparks(x,.62,s,0xffcd49,26,8)
    this.ring(x,s,r*1.49,0xff5b08,.42)
    this.ring(x,s,r*1.72,0xffde86,.28)
  }
  powerup(type,x) {
    const meta=arsenal[type]
    this.banner(meta.name,meta.note,meta.color)
    this.sparks(x,1.6,0,meta.color,25,5)
    this.ring(x,0,3.7,meta.color)
    this.shake(.5)
    this.audio.play('ready')
  }
  detonate(x,s,r,dark) {
    this.ring(x,s,r*1.23,dark?0x9d1bff:0xff3a00,.39)
    this.ring(x,s,r,dark?0xe979ff:0xffbe22,.31)
    this.ring(x,s,r*.82,0xfffbd5,.26)
    this.sparks(x,.63,s,dark?0xf049ff:0xff6322,36,8)
    this.shake(.49)
    if (!dark) this.blast(x,s,2.17)
    this.audio.play('blast')
  }
  bossDown(m) {
    this.banner(banners.defeated,banners.score,'#ffe823')
    this.finale={x:m.x,s:m.s,form:m.form,phase:m.phase,spin:.25,age:m.age,
      type:m.type,chapter:m.chapter,index:m.index,encounter:m.encounter,altitude:m.altitude,
      t:.94,total:.94,next:.13,step:0,color:m.color}
    this.shake(.85)
    this.explode(m.x,m.s,9)
    this.overlay=.13
    this.sparks(m.x,2.61,m.s,0xffbc34,42,9.2)
    this.audio.play('clear')
  }
  arc(m,next,pulse=false,height=m.boss?3:m.type?1.4:2.14) {
    this.arcs.push({x:m.x,s:m.s,y:height,
      x2:next.x,s2:next.s,y2:next.boss?3:1.4,pulse,t:pulse?.235:.155,offset:random(0,20)})
    this.audio.play('zap')
  }
  beam(x,slope=0,prism=false) { this.beams.push({x,slope,prism,t:prism?.245:.19});this.audio.play('zap') }
  thunder(x,targets,ultimate) {
    let fromX=x+.3, fromY=2.12, fromS=1.97
    const duration=ultimate?.285:.179
    for(const m of targets) {
      const ty=m.boss?3.26:1.34
      this.channels.push({x:fromX,y:fromY,s:fromS,tx:m.x,ty,ts:m.s,t:duration,duration})
      if(ultimate && (m===targets[0] || m===targets[4])) {
        this.channels.push({x:m.x+random(-1.7,1.7),y:10,s:m.s+1.34,
          tx:m.x,ty,ts:m.s,bolt:true,t:duration,duration})
        this.sparks(m.x,ty,m.s,0xdfff35,12,6)
      }
      fromX=m.x;fromY=ty;fromS=m.s
    }
    if(ultimate)this.shake(.28)
    this.audio.play(ultimate?'thunder':'zap',ultimate?1:1.23)
  }
  shadowRay(x,m) {
    this.channels.push({shadow:true,x,tx:m.x,ty:m.boss?3.1:1.32,ts:m.s,t:.118,duration:.118})
    this.audio.play('zap',.66)
  }
  flareWings(x) {
    this.sparks(x,1.6,.5,0xff9310,18,6)
    this.ring(x,.6,3.81,0xff8a09,.46)
    this.audio.play('soar')
  }
  rebirth(x) {
    this.revival=1.1
    this.banner(banners.phoenix,banners.revived,'#ffb839')
    this.ring(x,0,6.17,0xff4104,.67)
    this.sparks(x,.7,0,0xff9300,42,8)
    this.shake(.81)
    this.audio.play('ascend')
  }
  collapse(x,s) {
    this.detonate(x,s,6.5,true)
    this.ring(x,s,7.3,0xe078ff,.51,skillReach*.5)
    this.sparks(x,2.66,s,0xce23ff,51,8)
    this.audio.play('blackSun',.77)
    this.shake(.89)
  }
  whaleFall(){
    this.sound('whaleFall')
    this.shake(1.12)
    this.overlay=.12
    for(const s of [7,12,17]){
      this.ring(0,s,8,0x4effdc,.61,10)
      this.sparks(0,.65,s,0xa1fff7,24,9)
    }
    this.ring(0,12,8.2,0xffda79,.85,14)
  }
  activate(operator,x) {
    this.title=null
    this.audio.play('entrance',operator==='guard'?.79:operator==='frost'?1.22:1)
    const duration=1.46
    this.cutIn={id:operator,right:x<0,t:duration,duration}
    const hero=heroes[operator]
    if(hero.unlock) {
      this.ring(x,0,10,hero.color,.57)
      this.ring(x,0,7.5,hero.color,.41)
      this.sparks(x,1,0,hero.color,32,6.8)
      this.shake(.68)
      this.sound({volt:'thunder',phoenix:'soar',eclipse:'blackSun',tide:'whaleSong',chrono:'clockRise',fox:'foxCall'}[operator])
      return
    }
    if (operator==='frost') {
      this.sweep(x,hero.color)
      this.ring(x,0,10,0xeaeeff,.37)
      this.sparks(x,1,0,0xcaffff,41,6)
      this.shake(.56)
      this.audio.play('whiteout')
      return
    }
    if (operator==='guard') {
      return
    }
    this.ring(x,0,11,0xd172ff,.52)
    this.sparks(x,1,0,0xffcb43,35,8)
    this.shake(.93)
    this.overlay=.17
    this.audio.play('super')
  }
  reflect(x,attacker) {
    if (attacker) {
      this.banner(banners.reflect,banners.reflected,'#ffbc4e')
      this.beams.push({x,slope:(attacker.x-x)/attacker.s,end:attacker.s,t:.23,returning:true})
      this.sparks(attacker.x,2.9,attacker.s,0xffac34,21,6)
    }
    this.ring(x,0,10,0xff440b,.47)
    this.ring(x,0,8.8,0xffcd39,.36)
    this.sparks(x,1.26,0,0xff8d19,26,7.3)
    this.shake(.53)
    this.audio.play('reflect')
  }
  shatter(x) {
    this.shake(.68)
    this.audio.play('breakIce')
    this.ring(0,skillReach*.5,7,0xc0ffff,.46,skillReach*.5)
    this.ring(x,1,3.6,0x65dfff,.31)
    for (let j=0;j<4;j++) {
      const s=skillReach*(j+.5)/4
      for (let i=-5;i<=5;i+=2) this.sparks(i,1.7,s,0x87eaff,6,6)
    }
  }
  step(dt) {
    this.trauma=Math.max(0,this.trauma-dt*3.6)
    this.overlay=Math.max(0,this.overlay-dt)
    this.flare=Math.max(0,this.flare-dt)
    this.revival=Math.max(0,this.revival-dt)
    this.bossTick-=dt
    this.roar-=dt
    if (this.finale) {
      const a=this.finale
      a.t-=dt
      a.next-=dt
      if(a.next<=0 && a.step<4) {
        a.next+=.165
        if(++a.step===4) {
          this.burst(a.x,a.s,4.32)
          this.shake(1.24)
          this.overlay=.17
        } else {
          const x=a.x+Math.cos(a.step*3.6)*1.34
          this.sparks(x,1.14*a.step,a.s,0xff8b14,35,8.4)
          this.blast(x,a.s-.82,1.4+a.step*.26)
          this.shake(.46)
        }
      }
      if(a.t<=0)this.finale=null
    }
    if (this.cutIn && (this.cutIn.t-=dt)<=0) this.cutIn=null
    if (this.title && (this.title.t-=dt)<=0) this.title=null
    for (const list of [this.rings,this.sweeps,this.notes,this.arcs,this.channels,this.beams,this.pickups,this.blasts,this.impacts,this.fallen,this.scorches]) {
      let n=0
      for (const item of list) if ((item.t-=dt)>0) list[n++]=item
      list.length=n
    }
    for(let i=this.n-1;i>=0;i--) {
      const p=this.particles[i]
      p.ttl-=dt
      p.x+=p.dx*dt
      p.y+=p.dy*dt
      p.s+=p.ds*dt
      p.dy-=p.gravity*dt
      if(p.ttl<=0 || p.y<0) {
        this.particles[i]=this.particles[--this.n]
        this.particles[this.n]=p
      }
    }
  }
  debris(g,b,light) {
    for(const scar of this.scorches) {
      if(scar.born===null)scar.born=g.distance
      const s=scar.s+scar.born-g.distance
      const fade=Math.min(1,scar.t)
      b.add(0,scar.x,.019,s,scar.r*1.82,scar.r*1.57,.54,0x130f0d,.57*fade)
      if(!this.low) {
        for(let i=0;i<6;i++) {
          const a=i*2.4, r=scar.r*(i%3+1)*.18
          const x=scar.x+Math.cos(a)*r, z=s+Math.sin(a)*r
          light.light(x,z,.47,.39,0xff4100,fade*(.27+.18*Math.sin(g.time*8+i*7)))
        }
      }
    }
    for(const a of this.blasts) {
      const age=.86-a.t, r=a.r, rise=age*2.44
      const heat=Math.max(0,1-age*1.85)
      const size=r*(.35+Math.min(.65,age*3.8))
      if(heat) {
        light.light(a.x,a.s,r*2.38,r*2.1,0xff5900,heat*.65)
        light.fire(a.x,.46+rise,a.s-.28,size*1.16,size*1.18,age,0xff1d00,heat*1.12)
        light.star(a.x,1.38,a.s-.41,r*2.71,r*.32,0xff9900,heat*heat)
      }
      const count=this.low?3:5
      for(let j=0;j<count;j++) {
        const x=a.x+Math.sin(j*2.44)*size*.62
        const s=a.s+Math.cos(j*2.44)*size*.54
        const y=.38+rise*(.84+j*.117)
        const width=size*(1.15+age*.32)
        b.add(8,x,y,s,width,width*1.26,j+age,0x211d1c,a.t*.74)
        if(heat) light.fire(x,y,s-.12,width*.48,width*.77,age+j*.26,0xff2600,heat*.75)
      }
    }
    for(const hit of this.impacts) {
      const k=hit.t/.137, r=(hit.critical?1.11:.63)*k+.12
      const c=hit.cold?0x35cbff:hit.critical?0xff5700:0xffb31b
      light.star(hit.x,hit.y,hit.s,r,r*.71,c,k,.74)
      if(hit.critical)light.star(hit.x,hit.y,hit.s,r*1.92,r*.135,c,k,.24)
    }
    if(this.finale) {
      const a=this.finale, k=a.total-a.t
      for(let j=0;j<12;j++) {
        const theta=j*.524+k*.7,r=(2+Math.sin(j*34)*.77)*k*4.1
        light.trail(a.x+Math.cos(theta)*r,2.72+Math.sin(theta)*r,a.s,
          a.x,2.72,a.s,.23,j%2?0xff9900:a.color,a.t)
      }
      light.star(a.x,2.72,a.s-1.15,6.56,1.54,0xffac28,Math.sin(k*3.42))
    }
    for(const ring of this.rings) {
      const left=ring.t/ring.total
      const expansion=1.12*(1-left*left)
      light.wave(ring.x,ring.s,ring.r*expansion,ring.color,left*.94,ring.depth*expansion)
      if(left>.49) {
        const size=Math.min(2.85,ring.r)
        light.star(ring.x,1.15,ring.s,size,size*.41,ring.color,(left-.49)*1.35)
      }
    }
    for(let i=0;i<this.n;i++) {
      const p=this.particles[i], fade=Math.min(1,p.ttl*5)
      const size=p.size*fade
      if(p.shard || p.tint===0x512b25) {
        b.add(11,p.x,p.y,p.s,size,size*1.56,p.dy+p.dx,p.tint,fade)
      } else {
        const t=.059*fade
        light.trail(p.x-p.dx*t,p.y-p.dy*t,p.s-p.ds*t,p.x,p.y,p.s,size*.85,p.tint,fade*1.33)
      }
    }
  }
  // PV rendering also calls this with the two arguments from the original API.
  draw(g,batch,glow=batch.glow) {
    let close=0
    for (const m of g.targets) {
      if(!m.pod && m.s<6 && m.s>0) close++
      if (m.emerge>.1) continue
      if(m.vanguard){
        glow.wave(m.x,m.s,1.22,0xff6611,.86)
        for(const side of [-1,1]){
          glow.trail(m.x+side*.64,3.18,m.s,m.x,2.65,m.s,.19,0xff9420)
          glow.trail(m.x+side*.39,1.56,m.s+2.68,m.x+side*.44,.69,m.s,.27,0xff4314,.87)
        }
      }
      if (m.marked) {
        batch.add(10,m.x,.06,m.s,3.5,3.5,g.time*2,0xffbb19)
        glow.wave(m.x,m.s,1.67,0xffac19,.97)
      }
      if (this.low && m.s>18 && !m.pod && !m.boss && !m.frozen) continue
      const r=m.boss?4.6:m.pod?1.31:m.r*1.86
      batch.add(0,m.x+.12*r,.016,m.s,r*2.21,r*1.47,0,0x0a1736,.53)
      if (m.frozen) {
        batch.add(14,m.x,1,m.s-.29,r*1.5,r*2.58,0,0x7deeff,.65)
        if(!this.low && m.s<7)glow.light(m.x,m.s,r,r,0x15aaff,.48)
      }
      if (m.core) {
        const tint=cores[m.type].color
        glow.light(m.x,m.s,1.85,2.3,tint,.35)
        glow.wave(m.x,m.s,1.24,tint,.76)
        glow.star(m.x,1.22,m.s-.5,.9,.85,tint,.32+m.flash*.46)
      } else if (m.mount) {
        const tint=arsenal[m.type].color
        batch.add(10,m.x,.064,m.s,4.24,4.24,g.time*3,tint)
        batch.add(2,m.x,.089,m.s,3.54,3.54,0,tint,.91)
        batch.add(7,m.x,1.33,m.s+.21,4.64,3.92,g.time*1.8,tint,.63)
        for (let j=0;j<9;j++) {
          const a=g.time*3+j*.698
          batch.add(5,m.x+Math.sin(a)*1.34,.38+Math.cos(3*a)*.32,m.s+Math.cos(a)*1.34,.14,.18,0,tint)
        }
      } else if (m.pod) batch.add(2,m.x,.046,m.s,2.48,2.48,0,perks[m.type].color,.56)
    }
    if(close>=7 && this.roar<=0) {
      this.roar=6
      this.sound('horde')
    }
    const h=g.hero
    batch.add(0,h.x+.19,.021,-.08,2.5,1.81,0,0x081327,.7)
    const tint=heroes[g.operator].color
    glow.wave(h.x,0,.96,g.raging?0xee44ff:tint,.58)
    if(g.activeSkill && !heroes[g.operator].unlock)skillLight(g,batch,glow,this.low)
    if(heroes[g.operator].unlock)championLight(g,this,batch,glow)
    if(!g.activeSkill && (h.immune>0 || g.shields)) glow.wave(h.x,0,1.49,0x12d6ff,.76)
    if (g.cores.overload>0 || g.cores.tempest>0) {
      const color=g.cores.overload>0 ? cores.overload.color : cores.tempest.color
      batch.add(10,h.x,.1,0,3.87,3.87,-g.time*2,color)
      glow.light(h.x,0,2.42,2,color,.56)
    }
    if (g.counterTime>0) glow.wave(h.x,0,1.9,0x23ffd1,.94)
    for (const a of g.danger) {
      const ratio=1-a.time/a.total
      if (a.time<=.48) glow.light(a.x,4,a.r,8,0xff7c12,.54)
      batch.add(4,a.x,.056,6,a.r*2,16,0,0xff1422,.84+Math.cos(a.time*21)*.11)
      batch.add(4,a.x,.068,14-8*ratio,a.r*2,16*ratio,0,0xff1927,.9)
      // The same hazard can follow a guardian's last attack or fall
      // between waves. Its descent is tied to the red lane countdown.
      if(a.inferno)for(let j=0;j<3;j++){
        const y=7.8*(1-ratio*ratio)+.51,s=1.4+j*2.94
        glow.fire(a.x,y,s,.77,1.21,g.time+j,0xff330c,.87)
        glow.trail(a.x,y+3.6,s+.3,a.x,y,s,.35,0xff751a,.84)
        glow.wave(a.x,s,2.03-.96*ratio,0xff4523,.89)
      }
    }
    if(g.boss) {
      const m=g.boss
      if(m.form===6)batch.add(2,m.x,.15,m.s,6.9,6.9,0,m.color,.8)
      if(m.form===5)batch.add(9,m.x,3.85,m.s-1.28,1.51,1.44,0,m.color,.68)
      if(m.form===2)batch.add(7,m.x,4.33,m.s-1.08,1.06,1.4,g.time*2,m.color,.76)
      for(const a of g.danger) {
        if(!a.kind)continue
        const t=1-a.time/a.total
        if(a.kind===2) batch.add(7,a.x,1+a.time*8,1,2.81,3.55,g.time*3,a.color,.95)
        if(a.kind===3) batch.add(10,a.x,.16,1,a.r*2,4.1,-g.time*4,a.color)
        if(a.kind===4 || a.kind===5) batch.add(9,a.x,a.r*t,1.6,2.81,3.61,0,a.color,t)
        if(a.kind===6) batch.add(13,a.x,5.1,1,a.r*2*t*t,10.2,0,a.color,t*t)
      }
    }
    for (const wave of this.sweeps) sweepLight(wave,glow,this.low)
    if(!g.divine.intro){
      encounterLight(g,batch,glow,this.low)
      zoneLight(g,batch,glow,this.low)
      flowLight(g,batch,glow,this.low)
      rituals(g,batch,glow)
    }
    relicLight(g,batch,glow,this.low)
    gunfire(g,this,batch,glow)
    display(g.armory.fields,batch,glow,this.low)
    this.debris(g,batch,glow)
    batch.commit()
    glow.commit()
  }
}
