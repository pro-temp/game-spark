import { SEA } from '../content.js'
import { STRIP } from '../terrain.js'
import { shield } from '../rewards.js'
import { child, spread } from './projectiles.js'

export function mine(salvo,body,x,y,r){
  if(salvo.probeHoles&&!salvo.beforeDig.has(body))salvo.beforeDig.set(body,body.cells.slice())
  const n=body.carve(x,y,r)
  salvo.stats.mined+=n
  if(n)salvo.drilled.add(body)
  return n
}

export function blast(salvo,p,x,y,r){
  let hits=0
  for(const b of salvo.game.field.rocks){
    if(x+r<b.x||x-r>=b.x+b.w||y+r<b.y||y-r>=b.y+b.h)continue
    if(mine(salvo,b,x,y,r))hits++
  }
  if(hits>=2&&salvo.m.G09&&salvo.kind===3)salvo.impact.scorch=Math.min(.3,salvo.impact.scorch+.1)
  salvo.game.emit('blast',{x,y},r)
  ignite(salvo,p,x,y,r)
}

export function ignite(salvo,p,x,y,r){
  const extra=salvo.m.E06?65:25
  for(const gem of salvo.game.field.crystals){
    if(!gem.active||(gem.x-x)**2+(gem.y-y)**2>(r+extra)**2)continue
    gem.active=false
    salvo.stats.gems++
    if(salvo.game.port&&!salvo.side)salvo.game.emit('treasure',gem)
    if(salvo.m.L05&&salvo.see('crystal')){
      const copy=child(p)
      copy.x=gem.x;copy.y=gem.y;copy.extra=true
      salvo.count(p.shot,1)
      spread(salvo,copy,12,false,true)
    }
    blast(salvo,p,gem.x,gem.y,salvo.m.E07?215:171)
  }
}

export function revive(salvo,p,body){
  p.reborn=true;p.power*=.8
  if(body)p.skip|=body.bit
  const end=salvo.impact.wall
  const flight=Math.max(.32,Math.abs(end.x+end.w*.5-p.x)/1130)
  p.y=body?Math.max(90,body.y-35):SEA-60
  p.vx=(end.x+end.w*.5-p.x)/flight
  p.vy=(435-p.y-310)/flight
  p.ay=620/(flight*flight)
  p.ax=0
  if(salvo.see('bird'+p.shot))salvo.game.emit('rebirth',p)
}

export function hitRock(salvo,p,b){
  if(p.skip&b.bit)return false
  const first=!(p.crossed&b.bit)
  const {stats:s,m,game,kind,gun,team}=salvo
  if(first){p.crossed|=b.bit;p.dug++}
  s.rockHits++
  if(p.shot===0)s.firstRock=true
  let r=(kind===3?(m.G07?130:99):p.drill?(m.F08&&kind===1?48:32):19)
  r*=(1+.45*p.blaze)*(1+.07*team.gear.drill)
  if(m.E01)r*=1+.2*m.E01
  if(m.E02){
    if(!salvo.firstCliff){salvo.firstCliff=b;salvo.digs=0}
    if(salvo.firstCliff===b&&salvo.digs++<8)r*=2
  }
  if(m.E03&&game.team.aim.height<=25)r*=1.45
  if(m.E10&&b.floating&&(p.x-b.x-b.w/2)**2+(p.y-b.y-b.h*.76)**2<42**2)r*=1.6
  if(m.D06&&p.blaze)r*=1.35
  if(gun===11&&!p.shot)r*=2
  const breach=salvo.surge===1&&salvo.see('breaker'+p.shot)
  if(breach){
    r=Math.max(148,r)
    game.emit('breach',p)
  }
  if(kind===3||breach){
    blast(salvo,p,p.x,p.y,r)
    if(kind===3&&salvo.load.awakened&&salvo.see('melt'+p.shot)){
      for(const d of [108,211])blast(salvo,p,p.x+salvo.dir*d,p.y,83)
    }
    if(kind===3&&m.G08&&salvo.see('secondBlast'))blast(salvo,p,p.x+salvo.dir*80,p.y,70)
    if(kind===3&&m.G10){
      const n=salvo.detonations.get(b)||0
      if(n<3&&(s.padded||0)<4){
        shield(team,.02)
        salvo.detonations.set(b,n+1)
        s.padded=(s.padded||0)+1
      }
    }
  }else{
    mine(salvo,b,p.x,p.y,r)
    ignite(salvo,p,p.x,p.y,r)
    game.emit('rock',p)
  }
  if(p.drill||p.green>0){
    p.entering|=b.bit
    if(!p.drill)p.green-=r
    return false
  }
  if(p.pass&&first&&(team.bore||gun!==5||m.E12||m.F04||m.L06||salvo.dir*(p.x-game.level.width/2)<0)){
    p.pass--;p.skip|=b.bit
    p.entering|=b.bit
    return false
  }
  if(kind===7&&!p.reborn){revive(salvo,p,b);return false}
  return true
}

export function checkExit(salvo,p){
  const {field}=salvo.game
  if(salvo.probeHoles){
    // Count an existing tunnel only if a cell at this point existed when
    // the round began. A tunnel from a previous turn must not pay again.
    for(const b of field.strips[Math.floor(p.x/STRIP)]){
      if(!salvo.drilled.has(b)||salvo.pierced.has(b)||p.x<b.x||p.x>=b.x+b.w||p.y<b.y||p.y>=b.y+b.h)continue
      const cell=Math.floor((p.y-b.y)/b.dy)*b.cols+Math.floor((p.x-b.x)/b.dx)
      if(salvo.beforeDig.get(b)[cell]&&!b.cells[cell])p.entering|=b.bit
    }
  }
  let mask=p.entering
  while(mask){
    const bit=mask&-mask
    const body=field.rocks[31-Math.clz32(bit)]
    if(salvo.dir>0?p.x>=body.x+body.w:p.x<body.x){
      salvo.pierced.add(body)
      p.entering&=~bit
    }
    mask&=~bit
  }
}
