import { ammo, clamp } from './content.js'
import { gateHeight, preview } from './aim.js'
import { cooldown } from './armory.js'

// The pilot sees the same center lines as the player. It does not simulate a
// future shot, peek at scatter seeds, spend resources or reroll the hand.
const priorities=['G01','A12','A01','B01','A03','C12','C04','C03','C01','B02','F01','K01','B09','J01']
export function equip(game){
  const {team,cards}=game
  if(team.hand.length===4)game.gun(team.hand[3])
  const perk=priorities.find(key=>cards.includes(key))
  game.choose(perk?cards.indexOf(perk):0)
}

export function navigate(game){
  const {team,level,gates}=game
  const kinds=[0,1,2,3,4]
  if(team.rare>=0)kinds.push(team.rare)
  const doors=gates.filter(g=>g.id<=1)
  let best=-1,pick
  for(const kind of kinds){
    if(cooldown(team,kind))continue
    const wind=kind===4||team.gun===3||team.mods.H11?0:game.wind
    const reach=Math.round((level.width-490-wind*4)/level.unit)
    for(const delta of [0,-5,5]){
      const aim={reach:clamp(reach+delta,45,100),ammo:kind}
      for(const gate of doors){
        aim.height=gateHeight(game,gate,aim)
        const path=preview(game,aim,false)
        let score=path.count*ammo[kind].damage*(1+path.blaze*.6)
        if(!path.body||path.body.side<0)score*=kind===3?.46:.1
        if(kind>=5)score*=1.4
        if(score>best){best=score;pick={...aim}}
      }
    }
  }
  game.aim(pick.height,pick.reach,pick.ammo)
}
