import { BASE, SEA } from './content.js'
import { STRIP, targetAt, skyline } from './terrain.js'
import { advance } from './aim.js'

// A star split already knows all of its velocities. Store only changing
// values in the hot loop and share the parent's immutable traits until a
// gate or solid actually needs them. No density-dependent collision LOD.
const capacity=1536
const expanded=0xffff
// Parts of a wall disappear while a volley is in the air. Refresh a
// conservative skyline occasionally, sharing it between all active fans.
// A stale value only causes extra checks. Skip a whole segment only if it
// stays above every column within 32 units, in either travel direction.
class Clearance {
  constructor(field){
    this.bodies=field.rocks.concat(field.forts)
    this.roof=new Float64Array(field.width)
    this.nearby=new Float64Array(field.width)
    this.queue=new Int32Array(field.width)
    this.revision=-1
    this.next=0
  }
  refresh(time){
    this.next=time+1/15
    const {bodies,roof,nearby,queue}=this
    let rev=0
    for(const b of bodies)rev+=b.revision
    if(rev===this.revision)return
    this.revision=rev
    skyline(bodies,roof.length,roof)
    let left=0,right=0
    for(let x=0;x<roof.length+32;x++){
      if(x<roof.length){
        while(right>left&&roof[queue[right-1]]>=roof[x])right--
        queue[right++]=x
      }
      if(queue[left]<x-64)left++
      if(x>=32)nearby[x-32]=roof[queue[left]]
    }
  }
}
export const dx=[],dy=[]
for(let j=0;j<6;j++){
  dx.push(1+.047*Math.cos(j*Math.PI/3))
  dy.push(Math.sin(j*Math.PI/3)*82)
}

export class Fan {
  constructor(p,copy){
    this.size=0
    this.copy=copy
    this.ax=p.ax
    this.ay=p.ay
    this.age=0
    this.state=new Float64Array(capacity*4)
    this.parents=[]
    this.meta=new Uint16Array(capacity)
    this.left=this.right=p.x
    this.topSpeed=-Infinity
    this.bottom=p.y
    this.minVx=Infinity
    this.maxVx=-Infinity
    this.nextGate=p.next
    this.airborne=true
  }

  accepts(p,n){
    return this.size+n<=capacity&&this.ax===p.ax&&this.ay===p.ay
  }

  add(p,vx,vy,fragment,glint){
    const data=this.state,i=this.size++,at=4*i
    data[at]=p.x;data[at+1]=p.y
    data[at+2]=vx;data[at+3]=vy
    this.left=Math.min(this.left,p.x)
    this.right=Math.max(this.right,p.x)
    this.minVx=Math.min(this.minVx,vx)
    this.maxVx=Math.max(this.maxVx,vx)
    this.bottom=Math.max(this.bottom,p.y)
    this.topSpeed=Math.max(this.topSpeed,vy)
    this.nextGate=Math.min(this.nextGate,p.next)
    this.parents.push(p)
    // Low bits are fragment and highlight, high bits the next gate.
    this.meta[i]=p.next*16+fragment+(glint?8:0)
  }

  read(i){
    if(this.meta[i]===expanded)return this.parents[i]
    const p=this.copy(this.parents[i]),at=i*4,d=this.state
    p.x=d[at];p.y=d[at+1];p.vx=d[at+2];p.vy=d[at+3]
    p.next=this.meta[i]>>4
    p.glint=!!(this.meta[i]&8)
    p.fragment=this.meta[i]&7
    p.split=true
    p.age=this.age
    return p
  }

  // Everyone in a packet shares acceleration. Bound the next segment of
  // every member at once, falling back as soon as one may hit anything.
  coast(salvo,dt){
    const {sky,width}=salvo.game.field
    const {gates}=salvo.game
    const ax=this.ax*dt,ay=this.ay*dt
    const dx0=(this.minVx+ax/2)*dt,dx1=(this.maxVx+ax/2)*dt
    const left=this.left+dx0,right=this.right+dx1
    const bottom=this.bottom+(this.topSpeed+ay/2)*dt
    const limit=Math.max(this.bottom,bottom)
    const door=gates[this.nextGate]
    if(left<0||right>=width||dx0<=-STRIP||dx1>=STRIP||
       door&&(salvo.dir>0?right>=door.x:left<=door.x))return false
    const end=Math.floor(Math.max(this.right,right)/STRIP)
    for(let k=Math.floor(Math.min(this.left,left)/STRIP);k<=end;k++)if(limit>=sky[k])return false
    this.left=left;this.right=right;this.bottom=bottom
    this.minVx+=ax;this.maxVx+=ax;this.topSpeed+=ay
    const data=this.state,n=this.size*4,halfX=ax/2,halfY=ay/2
    let lead=salvo.front
    const dir=salvo.dir
    for(let i=0;i<n;i+=4){
      data[i]+=(data[i+2]+halfX)*dt
      data[i+1]+=(data[i+3]+halfY)*dt
      data[i+2]+=ax;data[i+3]+=ay
      if((data[i]-lead)*dir>0)lead=data[i]
    }
    salvo.front=lead
    this.age+=dt
    return true
  }

  step(salvo,dt){
    const {game,dir,side,impact}=salvo
    if(this.airborne){
      if(salvo.time<=7&&this.coast(salvo,dt))return this.size
      this.airborne=false
    }
    const {field,gates}=game
    const {width,sky}=field
    if(!salvo.clearance)salvo.clearance=new Clearance(field)
    const cache=salvo.clearance
    if(salvo.time>=cache.next)cache.refresh(salvo.time)
    const {roof,nearby:clear}=cache
    const d=this.state,meta=this.meta,parents=this.parents
    const ax=this.ax*dt,ay=this.ay*dt
    const ageCheck=salvo.time>7
    let stopped=impact.stopped
    let next=0,front=salvo.front
    members:for(let i=0;i<this.size;i++){
      const from=4*i,to=4*next
      let p
      if(meta[i]!==expanded){
        let x=d[from],y=d[from+1],vx=d[from+2],vy=d[from+3]
        const nx=x+(vx+ax/2)*dt,ny=y+(vy+ay/2)*dt
        let k=meta[i]>>4,contact=false
        if(!stopped&&ageCheck&&salvo.time-parents[i].born>7)continue
        const free=nx>=0&&nx<width&&(k>=gates.length||dir*(nx-gates[k].x)<0)
        if(stopped||free&&Math.abs(nx-x)<STRIP&&
          Math.max(ny,y)<Math.min(sky[Math.floor(nx/STRIP)],sky[Math.floor(x/STRIP)])){
          x=nx;y=ny;vx+=ax;vy+=ay
        }else{
          // Match the substeps in flight/trajectory.js. A fort hit is terminal.
          // Other contacts can change the path, so replay those ticks
          // with the full rules, in original spawn order.
          const n=Math.max(1,Math.ceil(Math.max(Math.abs(vx),Math.abs(vy))*dt/2.8)),h=dt/n
          const a=this.ax*h,b=this.ay*h
          if(free&&Math.abs(nx-x)<31&&Math.max(y,ny)+.01<clear[Math.floor(x)]){
            for(let j=0;j<n;j++){
              x+=(vx+a/2)*h;y+=(vy+b/2)*h;vx+=a;vy+=b
            }
          }else for(let j=0;j<n;j++){
            x+=(vx+a/2)*h;y+=(vy+b/2)*h;vx+=a;vy+=b
            while(k<gates.length&&dir*(x-gates[k].x)>=0){
              const g=gates[k++]
              if(Math.abs(y-g.y)<=g.h/2){contact=true;break}
            }
            if(contact||x<0||x>=width){contact=true;break}
            if(y<roof[Math.floor(x)])continue
            if(y>=SEA||y>=BASE&&(x<381||x>field.shore)){contact=true;break}
            const body=targetAt(field,side,x,y)
            if(!body)continue
            if(body.side<0){contact=true;break}
            p=this.read(i)
            p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.next=k;p.age+=dt
            impact.hit(p)
            stopped=impact.stopped
            if((x-front)*dir>0)front=x
            continue members
          }
        }
        if(!contact){
          if((x-front)*dir>0)front=x
          d[to]=x;d[to+1]=y;d[to+2]=vx;d[to+3]=vy
          meta[next]=(meta[i]&15)+k*16
          if(next!==i)parents[next]=parents[i]
          next++
          continue
        }
        p=this.read(i)
      }else p=parents[i]
      let alive
      if(impact.stopped){
        alive=!p.delayed
        if(alive)advance(p,dt)
      }else alive=salvo.move(p,dt)
      if(!p.delayed&&(p.x-front)*dir>0)front=p.x
      if(alive){
        meta[next]=expanded
        parents[next++]=p
      }
      stopped=impact.stopped
    }
    salvo.front=front
    this.age+=dt
    this.size=next
    if(parents.length!==next)parents.length=next
    return next
  }
}

// Drawing is already sampled at high density. Walk packet boundaries only
// once and unpack just the representatives actually requested by the view.
export function sample(live,total,detail){
  const dots=[]
  let start=0,i=0
  for(let j=0;j<total;j+=Math.max(1,total/detail)){
    let part=live[i]
    while(j>=start+(part instanceof Fan?part.size:1)){
      start+=part instanceof Fan?part.size:1
      part=live[++i]
    }
    dots.push(part instanceof Fan?part.read(Math.floor(j)-start):part)
  }
  return dots
}
