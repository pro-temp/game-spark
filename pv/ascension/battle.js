import * as T from 'three'
import {Game, STEP} from '../../dead-rush/src/game.js'
import {Effects} from '../../dead-rush/src/effects.js'
import {people} from './actors.js'

const sat=x=>Math.min(1,Math.max(0,x))
const ease=x=>1-(1-sat(x))**3
// All bridge encounters run through the same Game.step, collision grid,
// enemy rigs and skill renderer as the game. The cut changes only the camera
// and, for the final collapse, advances across part of the five-second cast.
export class Battle {
  constructor(view) {
    this.view=view
    this.camera=new T.PerspectiveCamera(42,16/9,.12,130)
    this.shot=null
  }
  reset(id) {
    let seed=4229+id*813
    Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    this.shot=id
    const fx=this.fx=new Effects({play(){}})
    const g=this.g=new Game(fx)
    g.reset('range',people[Math.max(0,id)])
    g.armory.wave=g.gates.wave=g.wave
    g.gates.times=[];g.picks=[];g.pods=[]
    g.charge=100
    this.tick=0
    g.scale=id===2?16:6.6
    g.hero.immune=7
    g.distance=24
    g.gunTime=id<0?10:.08
    const pack=(s,count,step=1.9)=>{
      for(let i=0;i<count;i++)g.pack(s+step*i,11,0,12,i%3===0?['walker','runner','walker','walker','shield','walker','walker','tank','walker','walker','walker']:'walker')
    }
    if(id===-2) {
      pack(6.2,18,1.63)
      g.pack(5.3,3,.3,8.41,['crawler','tank','runner'])
      g.pack(11.8,6,0,12,'screamer')
    } else if(id===-1) {
      g.spawnBoss(6)
      g.boss.age=2.6;g.boss.s=10.86;g.boss.attack=6
      g.boss.windup=.91
      pack(12,9)
    } else {
      g.distance=6+id*18
      g.mount=['storm','swarm','helix'][id]
      Object.assign(g.level,{split:3,rapid:2,power:2,pierce:1,blast:0,drone:0})
      g.hero.x=[-2.8,1.85,-1.05][id]
      g.armory.cool=.15
      pack(6.87,21,1.54)
      g.spawnBoss(id+1)
      g.boss.age=2.35
      g.boss.s=id===2?17:20
      g.boss.attack=4.8
      g.boss.hp=g.boss.max=id===2?4430:7200
      if(id===0)g.build.add('arc')
      if(id===1)g.build.add('fan')
    }
    fx.trauma=0
  }
  step() {
    const g=this.g,t=this.tick/60,id=this.shot
    if(id>=0) {
      if(this.tick===9)g.unleash()
      if(id===0)g.input.target=-2.8+4.2*ease(t*.53)-2.3*ease((t-1.4)*1.38)
      if(id===1)g.input.target=1.85-4.24*Math.sin(t*1.13)
      if(id===2)g.input.target=2.02*Math.sin(t*1.69-.51)
      if(this.tick%33===4)g.pack(26.5,12,0,12,'walker')
    }
    g.step(STEP)
    this.fx.step(STEP)
    this.tick++
  }
  draw(id,f) {
    const ticks=id<0 ? Math.round(f*.65):f+1+(id===2 && f>=118?154:0)
    if(this.shot!==id || ticks<this.tick)this.reset(id)
    while(this.tick<ticks)this.step()
    const g=this.g,fx=this.fx,view=this.view
    const t=f/60,k=ease(t*.83)
    const cam=this.camera
    function aim(x,y,z,tx,ty,ts,fov,roll){
      cam.position.set(x,y,z)
      cam.lookAt(tx,ty,-ts)
      cam.rotateZ(roll)
      cam.fov=fov
      cam.updateProjectionMatrix()
      return cam.position.distanceTo(new T.Vector3(tx,ty,-ts))
    }
    let focus
    if(id===-2) {
      focus=aim(-1.31+2.3*t,1.08+k*.59,1+.48*t,.24,1.43,6-t*3.2,38+4*t,-.067+t*.09)
    }else if(id===-1) {
      const s=g.boss.s
      focus=aim(.92-1.2*t,2.45+1.52*k,-.4-3.17*k,0,3.86+.61*k,s,41-7*k,.056-.11*t)
    }else if(f<102 || id===2 && f<118) {
      focus=aim(g.hero.x*.41+(1-k)*2.9,8.97+.89*k,6.01+1.14*k,0,.43,4.2,48.15,.041*(1-k))
    }else if(id===2 && f>=118){
      const u=(f-118)/74
      focus=aim(-2.86+4.41*u,5.62-1.79*u,5.36-2.12*u,.06,1.92,6.91,46,.074-.144*u)
    }else{
      const s=id===1?-1:1,u=sat((f-102)/90)
      focus=aim(s*(3.62-1.34*u),3.69+u*.98,4.11+u*1.41,g.hero.x*.38,1.32,5.29,48+.71*u,-s*.075*(1-u))
    }
    view.bridge.draw(g)
    view.cast.draw(g)
    fx.draw(g,view.sprites,view.glow)
    if(id<0){
      view.cast.players[g.operator].mesh.count=0
      view.cast.guns.base.mesh.count=0
    }
    return {camera:cam,scene:view.scene,focus}
  }
}
