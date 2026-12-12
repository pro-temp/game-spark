import { arsenal, weapons } from './arsenal.js'
import { $ } from './hud.js'

export function setupRange(g) {
  g.picks=[]
  g.pods=[]
  g.nextSpawn=.48
  g.armory.wave=g.wave
  g.gates.wave=g.wave
  g.gates.times=[]
  g.level.split=2
  g.level.pierce=1
  g.level.power=3
  g.level.rapid=1
  g.scale=3.2
  g.charge=100
  g.trial=0
  $('summon').textContent='召唤首领'
  for(let i=0;i<9;i++) g.pack(6.3+i*2.34,10,0,11.8)
  $('racks').innerHTML=weapons.map((t,i)=>'<button data-index="'+i+'" style="--c:'+arsenal[t].color+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+arsenal[t].name+'</button>').join('')
  switchGun(g,0)
}
export function refill(g) {
  if (g.waveTime>=g.nextSpawn) {
    g.pack(25,11,0,12,g.bunch++%4===0 ? ['walker','runner','walker','crawler'] : 'walker')
    g.nextSpawn=g.waveTime+.48
  }
  g.hero.hp=100
  if(g.skillLeft<=0)g.charge=100
}
export function switchGun(g,n) {
  const index=(n+weapons.length)%weapons.length
  const type=weapons[index]
  g.mount=type
  g.armory.orbs.length=g.armory.fields.length=0
  g.armory.cool=0
  g.fx.beams.length=g.fx.arcs.length=0
  g.fx.sound('click')
  g.fx.ring(g.hero.x,0,2.5,arsenal[type].color)
  $('racks').hidden=true
  $('rackTitle').textContent=String(index+1).padStart(2,'0')+' / '+weapons.length+'　'+arsenal[type].name
  $('rackTitle').style.color=arsenal[type].color
  $('rackNote').textContent=arsenal[type].note
  for (const button of $('racks').children) button.classList.toggle('chosen',Number(button.dataset.index)===index)
}
export function cycle(g,dir) {
  switchGun(g,weapons.indexOf(g.mount)+dir)
}
export function summon(g) {
  // Targets on the range never affect campaign or record scores.
  if(g.boss) g.targets.splice(g.targets.indexOf(g.boss),1)
  g.danger.length=0
  g.finishing=g.freeze=0
  g.fx.finale=null
  g.trial=g.trial%6+1
  g.spawnBoss(g.trial)
  g.boss.s=12
  g.boss.age=1.6
  $('summon').textContent=g.boss.name+' ›'
}

