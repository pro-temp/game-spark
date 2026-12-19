import { treasureText } from './copy.js'

// The highlighted parts of the ship are horizontal slices of its actual
// silhouette. Collision, trajectory hints, chart and overlay use these bounds.
const targets=[
  {id:'sail',top:.12,bottom:.46,goal:100,prize:20},
  {id:'hold',top:.72,bottom:.97,goal:200,prize:40},
  {id:'deck',top:.43,bottom:.71,goal:400,prize:80}
]
export const jackpotFactor=20
export const spotFactor=3
export const rounds=targets.length
export const zones=targets.map(target=>({...target,name:treasureText[target.id]}))

const pair=(gold,jade)=>[
  {type:'gold',x:1060,y:222,h:135,value:gold},
  {type:'jade',x:1060,y:393,h:130,value:jade}
]

export const treasureLevel={
  name:treasureText.name,hint:treasureText.hint,galleon:true,
  width:2700,unit:27,home:44000,hp:100000,wind:0,
  gates:[pair(24,36),pair(30,45),pair(40,56)],
  rocks:[[725,461,120],[1290,485,175],[1746,542,123]],
  relays:[
    {type:'echo',x:1510,y:235,h:130,value:2},
    {type:'echo',x:1510,y:403,h:154,value:2},
    {type:'blaze',x:1960,y:427,h:102,value:0}
  ]
}

export class TreasureRun {
  constructor(){
    this.locks=0
    this.factor=1
    this.reports=[]
  }

  begin(round,ship){
    this.target=zones[round-1]
    this.top=ship.y+ship.h*this.target.top
    this.bottom=ship.y+ship.h*this.target.bottom
    this.hits=0
  }

  contains(y){return y>=this.top&&y<=this.bottom}

  // One genuine hit counts once, even when the projectile has a finisher.
  // In sequential fire earlier barrels can open the lock for later ones.
  strike(game,p,stats){
    if(!this.contains(p.y))return this.factor
    if(++this.hits===this.target.goal){
      this.locks++
      this.factor*=jackpotFactor
      stats.prize=this.target.prize
      game.emit('unlock',p,this.factor)
    }
    return this.factor*spotFactor
  }

  finish(report){
    const {gun,ammo,stats}=report
    this.reports.push({gun,ammo,target:this.target,hits:this.hits,damage:stats.damage,prize:stats.prize||0})
  }
}
