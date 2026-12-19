import { page, common, rangeText, escapeHTML as esc } from './copy.js'
import { arsenal, weapons } from './arsenal.js'
import { $ } from './hud.js'
import { Statues,coreKeys,cores } from './cores.js'
import { plates,sheets } from './statue-art.js'
import { fieldRoute, fieldUnit } from './battlefield.js'
import { startEncounter } from './encounters.js'
import { branchPairs } from './campaign.js'
import { schools } from './schools.js'
import { applyCard } from './loot.js'
import { chapters, gods } from './atlas.js'

export function setupRange(g,options=null) {
  g.picks=[]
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
  $('summon').textContent=page.summon
  if(!options)for(let i=0;i<9;i++)g.pack(6.3+i*2.34,10,0,11.8)
  $('racks').innerHTML=weapons.map((t,i)=>'<button data-index="'+i+'" style="--c:'+arsenal[t].color+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+esc(arsenal[t].name)+'</button>').join('')
  switchGun(g,0)
  if(options)exercise(g,options)
}

function seedRows(g,s){
  const {type,index}=g.exercise
  if(type==='enemy'){
    for(let i=0;i<3;i++)fieldUnit(g,index,(i-1)*4.1,s+i*.39)
  }else{
    for(let i=0;i<8;i++)fieldUnit(g,(g.bunch+i)%4,(i-3.5)*1.51,s+(i%3)*.37)
  }
  g.bunch++
}
function exercise(g,options){
  const {type,index,id,path,level}=options
  g.exercise=options
  g.lab=type==='enemy'?options.arena:type==='final'?4:0
  if(type==='final')g.labFinal=index
  g.route=fieldRoute(g)
  g.length=g.route.length
  g.scale=14
  g.gates.spawn(g)
  g.gates.times=[]
  const boss=type==='final'||type==='enemy'&&index>=6
  if(boss){
    Object.assign(g.level,{split:4,power:8,rapid:4,pierce:2,blast:2})
    g.scale=44
    startEncounter(g,type==='final'?8+index:g.lab*2+index-6)
    $('summon').textContent=rangeText.retry
    return
  }
  if(type==='flow'){
    const plan=schools[id]
    g.flow.equip(id,level===1?-1:path)
    const pair=branchPairs[path]
    if(level>1)for(const i of level===3?[0,1,2]:pair)applyCard(g,plan.combo[i])
    if(level===3)g.flow.stamps.push(plan.relic)
    if(level===3||options.scores){
      switchGun(g,weapons.indexOf(plan.weapon))
    }else if(g.flow.weapon)switchGun(g,1)
    if(id==='blood'||id==='rage')g.hero.hp=id==='rage'&&!options.scores?35:45
    if(options.scores){
      // Match the weapon, supply levels and multiplier across the three
      // configurations. A different run or hero starts a new comparison.
      g.measure={damage:0,art:0,done:false,crit:431123}
      g.scale=85
      Object.assign(g.level,{split:4,power:9,rapid:4,drone:2,pierce:3,blast:3})
      for(const gate of g.gates.row)Object.assign(gate,{hp:0,sign:'×',value:2})
      $('summon').textContent=rangeText.restart
      startEncounter(g,1)
      return
    }
    if(id==='circuit'){
      for(let j=0;j<2;j++){
        const m=g.cores.create(j?'tempest':'overload',j,9999)
        g.cores.slots[j]=m;g.targets.push(m)
      }
    }
    $('summon').textContent=page.summon
    g.fx.banner(common.school(plan.name),level===3?page.full+' · '+plan.gear:level===2?page.formed+' · '+(!plan.hidden?plan.branches[path][0]:plan.core):plan.core)
  }else if(type==='god'){
    g.divine.summon(g,index,144,true)
    $('summon').textContent=rangeText.retryGod
  }else{
    g.fx.banner(rangeText.trial,chapters[g.lab].units[index].name)
    $('summon').textContent=common.guardian
  }
  for(let j=0;j<6;j++)seedRows(g,10+j*3.12)
}
export function refill(g) {
  if(g.measure)return
  if(g.exercise){
    const p=g.exercise
    const single=p.type==='final'||p.type==='enemy'&&p.index>=6
    if(!single&&!g.boss&&g.waveTime>=g.nextSpawn){
      seedRows(g,25)
      g.nextSpawn=g.waveTime+(p.type==='enemy'?1.36:.53)
    }
    // Let damage and healing builds operate without ending a trial.
    if(p.type==='flow')g.hero.hp=Math.max(25,g.hero.hp)
    else g.hero.hp=100
    if(g.skillLeft<=0)g.charge=100
    return
  }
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
  refreshGun(g)
}
export function refreshGun(g){
  const type=g.mount,index=weapons.indexOf(type)
  $('rackTitle').textContent=String(index+1).padStart(2,'0')+' / '+weapons.length+'　'+(g.flow.weapon?g.flow.plan.gear:arsenal[type].name)
  $('rackTitle').style.color=arsenal[type].color
  $('rackNote').textContent=g.flow.weapon?g.flow.plan.bonus:arsenal[type].note
  for (const button of $('racks').children) button.classList.toggle('chosen',Number(button.dataset.index)===index)
}
export function cycle(g,dir) {
  if(g.measure)return
  switchGun(g,weapons.indexOf(g.mount)+dir)
}
export function summon(g) {
  // Targets on the range never affect campaign or record scores.
  if(g.boss){
    g.boss.hp=0
    g.targets.splice(g.targets.indexOf(g.boss),1)
  }
  g.danger.length=0
  g.finishing=g.freeze=0
  g.fx.finale=null
  if(g.exercise){
    const p=g.exercise
    if(p.type==='god'){
      g.divine.summon(g,p.index,144,true)
      g.fx.banner(common.divine(gods[p.index].name),rangeText.god)
    }else{
      const serial=p.type==='final'?8+p.index:g.lab*2+(p.type==='enemy'&&p.index===6?0:1)
      g.route.nodes.length=g.route.zones.length=0
      startEncounter(g,serial)
      $('summon').textContent=rangeText.retry
    }
    return
  }
  g.trial=g.trial%6+1
  g.spawnBoss(g.trial)
  g.boss.s=12
  g.boss.age=1.6
  $('summon').textContent=g.boss.name+' ›'
}

let cards

export function gallery() {
  // Cache the gallery so the offline WebP data URLs never pass through
  // the HTML parser and the portraits can be reused between previews.
  if(cards)return cards
  const group=high=>coreKeys.filter(key=>!!cores[key].high===high).map(k=>{
    const meta=cores[k]
    const [,start,width,y=0,h=1]=plates[meta.art||k]
    const style=h===1?'background-size:'+(100/width)+'% auto;background-position:'+(start?100:0)+'% 9%':
      'background-size:300% 200%;background-position:'+(start*150)+'% '+(y?0:100)+'%'
    return '<button data-relic="'+k+'" style="--relic:'+meta.color+'" title="'+esc(meta.description)+'"><i style="'+style+'"></i><strong>'+esc(meta.name)+'</strong><small>'+esc(meta.brief)+'</small></button>'
  }).join('')
  cards=document.createElement('div')
  cards.className='relicGallery'
  cards.innerHTML='<h2>'+esc(rangeText.gold)+'</h2><div class="divine">'+group(true)+'</div>'+
    '<h2>'+esc(rangeText.normal)+'</h2><div>'+group(false)+'</div>'
  for(const button of cards.querySelectorAll('[data-relic]')) {
    const key=button.dataset.relic
    const [sheet]=plates[cores[key].art||key]
    button.firstElementChild.style.backgroundImage='url('+sheets[sheet]+')'
  }
  return cards
}

export function tryStatue(g,key) {
  for(const m of g.targets) {
    if(m.core)m.hp=0
    if(m.stasis)m.stasis=0
    if(m.dragonPass)m.dragonPass=0
  }
  g.cores=new Statues()
  if(!key)return
  g.cores.trial=key
  const m=g.cores.create(key,0,60)
  g.cores.slots[0]=m
  g.targets.push(m)
  g.input.target=m.x
  g.fx.sound('ready')
}
