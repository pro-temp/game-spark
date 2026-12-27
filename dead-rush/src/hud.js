import {
  page, common, breakout, numberText, heroMenu, archivesText, menuText, duelText, bountyText,
  buildText, draftText, banners, codexText, flowGuideText, skills, hints, hudText, manual,
  inventoryText, resultText, escapeHTML as esc
} from './copy.js'
import { heroes, heroIds, champions, canDeploy, SKILL_SECONDS } from './heroes.js'
import { canDive, whaleDamage, maxTides } from './star-tide.js'
import { canBurn, wheelCount } from './legend-skills.js'
import { difficulties, canStart, clearedDifficulty, isDifficulty } from './difficulty.js'
import { arsenal } from './armory.js'
import { clamp } from './game.js'
import { perks, cards, rare, links } from './loot.js'
import { icon } from './icons.js'
import assault from '../assets/ult-assault.webp'
import frost from '../assets/ult-frost.webp'
import guard from '../assets/ult-guard.webp'
import volt from '../assets/ult-volt.webp'
import phoenix from '../assets/ult-phoenix.webp'
import eclipse from '../assets/ult-eclipse.webp'
import tide from '../assets/ult-tide.webp'
import chrono from '../assets/ult-chrono.webp'
import fox from '../assets/ult-fox.webp'
import { lane, outcome } from './gates.js'
import { cores,coreKeys,seconds } from './cores.js'
import { sectors, supports } from './route.js'
import { profile } from './boss-patterns.js'
import { schools } from './schools.js'
import { instruments, instrumentsTick, currentOrder } from './situation.js'
import { campaignDraft } from './draft.js'
import { buildStage, medalCount, medalNames, campaignLength, routeFor, ordinaryCards } from './campaign.js'
import { enemyArt } from './ui-art.js'
import { chapters, gods, rivals } from './atlas.js'
import { runScore } from './checkpoint.js'
import { masteryProgress } from './mastery.js'

export const $=id=>document.getElementById(id)
export const format=n=>numberText(Math.round(n))
export function stopwatch(seconds) {
  const ticks=Math.round(seconds*100)
  const pad=n=>String(n).padStart(2,'0')
  return Math.floor(ticks/6000)+':'+pad(Math.floor(ticks/100)%60)+'.'+pad(ticks%100)
}
const touch=matchMedia('(pointer: coarse)').matches
const keyHint=(text,keys)=>esc(text).replace('{keys}',()=>keys.map(key=>'<kbd>'+esc(key)+'</kbd>').join(''))
const set=(el,value)=>{const text=String(value); if(el.textContent!==text)el.textContent=text}
const bar=(el,value)=>{el.style.transform='scaleX('+clamp(value,0,1).toFixed(3)+')'}

export function showProgress(prefs) {
  const {cleared}=prefs
  const current=difficulties[prefs.difficulty]
  $('home').style.setProperty('--grade',current.color)
  set($('high'),format(prefs[current.score]))
  for(const button of $('difficulty').children){
    const id=button.dataset.difficulty,level=difficulties[id]
    const locked=!canStart(id,prefs),done=clearedDifficulty(id,prefs)
    button.setAttribute('aria-pressed',String(prefs.difficulty===id))
    button.setAttribute('aria-disabled',String(locked))
    const hero=heroes[level.reward]
    button.innerHTML=icon(locked?'lock':done?'trophy':hero.icon)+esc(level.name)
    button.title=locked?heroMenu.locked(difficulties[level.requires].name,level.name):
      level.rule+' · '+(done?heroMenu.unlocked(hero.name):heroMenu.reward(hero.name))
  }
  const reward=heroes[current.reward]
  set($('difficultyInfo'),current.rule+'　·　'+(canDeploy(current.reward,prefs)?heroMenu.unlocked(reward.name):heroMenu.reward(reward.name)))
  set($('start').querySelector('span'),prefs.difficulty==='normal'?page.start:breakout(current.name))
  $('gauntlet').hidden=cleared<6
  set($('bestWave'),cleared?heroMenu.cleared(cleared):'')
  const count=champions.filter(id=>canDeploy(id,prefs)).length
  set($('rankCount'),count+' / '+champions.length)
  for (const button of $('squad').children) {
    const id=button.dataset.operator, hero=heroes[id]
    const locked=!canDeploy(id,prefs)
    button.classList.toggle('locked',locked)
    const requirement=isDifficulty(hero.unlock)?heroMenu.win(difficulties[hero.unlock].name):heroMenu.wave(hero.unlock)
    const goal=locked?heroMenu.try(requirement):hero.role+' · '+hero.skill
    button.title=button.dataset.key+'　'+hero.name+'　'+goal
    button.setAttribute('aria-label',heroMenu.label(hero.name,goal))
  }
}

const portraits={assault,frost,guard,volt,phoenix,eclipse,tide,chrono,fox}
function cutImage(id) {
  const image=$('cutin').querySelector('img.'+id)
  if(!image.hasAttribute('src'))image.src=portraits[id]
  return image
}

export function revealHero(id,cleared,unlocked,active) {
  const hero=heroes[id], wave=hero.unlock
  const final=isDifficulty(wave)
  const section=$('reveal')
  section.style.setProperty('--accent',hero.color)
  section.classList.toggle('earned',unlocked)
  // Share the decoded cut-in rather than storing a second full-size asset.
  section.querySelector('.revealArt').replaceChildren(cutImage(id).cloneNode())
  const title=final?heroMenu.exclusive(difficulties[wave].name):heroMenu.champion
  $('revealKicker').innerHTML=icon(unlocked?'crown':'lock')+esc(unlocked?heroMenu.available(title):heroMenu.preview(title))
  set($('revealName'),hero.name)
  set($('revealRole'),heroMenu.role(hero.role,hero.bonus))
  $('revealSkill').innerHTML=icon(hero.icon)+esc(hero.skill)
  set($('revealDesc'),hero.description)
  set($('revealPassive'),heroMenu.passive(hero.passive))
  $('revealTrack').hidden=final&&!unlocked
  if(final) {
    const next=Object.values(difficulties).find(d=>d.requires===wave)
    const win=next?heroMenu.open(next.name):heroMenu.hell
    set($('revealGoal'),unlocked?heroMenu.keep(win):
      heroMenu.target(difficulties[wave].name))
  } else {
    const enemy=chapters[Math.ceil(wave/6)-1].units[wave%6?6:7].name
    set($('revealGoal'),unlocked?heroMenu.defeated(enemy):
      heroMenu.defeat(enemy,cleared,wave))
  }
  if(!$('revealTrack').hidden)bar($('revealTrack').firstElementChild,unlocked?1:cleared/wave)
  $('revealGo').innerHTML=icon(unlocked?'swap':'aim')+esc(unlocked?heroMenu.equip(hero.name):heroMenu.test(hero.name))
  set($('revealBack'),unlocked?heroMenu.continue(heroes[active].name):heroMenu.back)
}

// Fetch a poster on first selection. Keep the previous one visible until
// the replacement is ready, including when cycling between heroes quickly.
let selectedCover
function showCover(id) {
  const covers=document.querySelectorAll('[data-cover]')
  const next=selectedCover=document.querySelector('[data-cover="'+id+'"]')
  const display=()=>{
    if (next===selectedCover) for (const img of covers) img.classList.toggle('chosen',img===next)
  }
  if (next.naturalWidth) return display()
  next.onload=display
  next.src=next.dataset.src
}

export function showOperator(id,trial=false) {
  const hero=heroes[id], group=$('squad')
  document.documentElement.style.setProperty('--hero',hero.color)
  showCover(id)
  cutImage(id)
  for(const button of group.children) button.setAttribute('aria-pressed',String(button.dataset.operator===id))
  const passive=hero.bonus ? heroMenu.bonus(hero.bonus,hero.passive) : heroMenu.passive(hero.passive)
  $('loadout').innerHTML='<div>'+icon(hero.icon)+'<strong>'+esc(hero.skill)+'</strong><span>'+esc(hero.action)+'</span></div><small>'+esc(passive)+'</small>'
  $('swap').innerHTML='<i class="face '+id+'"></i><strong>'+esc(trial?heroMenu.trial(hero.name):hero.name)+'</strong>'+icon('swap')
  $('swap').setAttribute('aria-label',heroMenu.swap(hero.name))
  $('callsign').textContent=hero.name
  const title=heroMenu.skill(hero.skill,SKILL_SECONDS,hero.description)
  for(const button of [$('fury'),$('boost')]) {
    button.title=title
    button.setAttribute('aria-label',heroMenu.cast(hero.skill))
    button.firstElementChild.innerHTML=icon(hero.icon)
  }
  set($('boostText'),hero.short)
  $('starChart').hidden=!isDifficulty(hero.unlock)
  $('fury').classList.remove('dive')
  $('boost').classList.remove('dive')
}
export function decorate() {
  instruments()
  for(const {reward} of Object.values(difficulties)){
    document.documentElement.style.setProperty('--'+reward+'-face','url("'+portraits[reward]+'")')
  }
  $('difficulty').innerHTML=Object.keys(difficulties).map(id=>
    '<button data-difficulty="'+id+'" style="--accent:'+difficulties[id].color+'"></button>').join('')
  for (const id of heroIds) {
    const image=new Image()
    if(portraits[id].startsWith('data:'))image.src=portraits[id]
    image.alt=''
    image.className=id
    $('cutin').querySelector('.cut-hero').append(image)
  }
  $('squad').innerHTML=heroIds.map((id,i)=>{
    const hero=heroes[id]
    const goal=isDifficulty(hero.unlock)?difficulties[hero.unlock].name:heroMenu.badge(hero.unlock)
    const badge=hero.unlock ? '<small>'+icon('lock')+esc(goal)+'</small>':''
    return '<button class="member" data-key="'+(i+1)+'" data-operator="'+id+'" style="--mark:'+hero.color+'"><i class="face '+id+'"></i>'+badge+'<strong>'+esc(hero.name)+'</strong></button>'
  }).join('')
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=icon(el.dataset.icon)
  const cinders=document.querySelector('.cinders')
  for (let i=0;i<39;i++) {
    const spark=document.createElement('i')
    spark.style.cssText='left:'+Math.random()*94+'%;animation-duration:'+(Math.random()*7+5)+'s;animation-delay:-'+Math.random()*12+'s;width:'+(1+Math.random()*2)+'px;height:'+(3+Math.random()*5)+'px'
    cinders.append(spark)
  }
}
export { medalCount }
export function showRecord(prefs) {
  $('gauntlet').title=prefs.bestTime?archivesText.best(stopwatch(prefs.bestTime)):archivesText.gauntlet
  set($('medalCount'),medalCount(prefs.medals)+' / 6')
  $('logbook').classList.toggle('equipped',!!prefs.support)
}
export function archives(prefs) {
  const count=medalCount(prefs.medals)
  const medals=medalNames.map((s,i)=>{
    const earned=prefs.medals & (1<<i)
    return '<div class="'+(earned?'earned':'')+'">'+icon(earned?'trophy':'lock')+esc(s)+'</div>'
  }).join('')
  const items=supports.map(s=>{
    const equipped=prefs.support===s.id, locked=count<s.cost
    return '<button data-support="'+s.id+'" aria-pressed="'+equipped+'" '+(locked?'disabled':'')+'>'+icon(s.icon)+
      '<span><strong>'+esc(s.name)+'</strong>'+esc(s.desc)+'</span><b>'+esc(locked?archivesText.cost(s.cost):equipped?buildText.equipped:archivesText.equip)+'</b></button>'
  }).join('')
  const records='<div class="scoreArchive">'+Object.entries(difficulties).map(([id,d])=>{
    const status=clearedDifficulty(id,prefs)?archivesText.cleared:canStart(id,prefs)?archivesText.pending:archivesText.locked
    return '<div>'+esc(breakout(d.name))+'<b>'+format(prefs[d.score])+'</b>'+esc(status)+'</div>'
  }).join('')+'<div>'+esc(archivesText.victories)+'<b>'+esc(archivesText.times(prefs.victories))+'</b>'+esc(archivesText.all)+'</div>'+
    ['carried','direct'].map(id=>{
      const wave=prefs[id+'Wave']
      return '<div>'+esc(id==='carried'?menuText.carried:menuText.direct)+'<b>'+format(prefs[id])+'</b>'+
        esc(wave?archivesText.wave(wave):archivesText.none)+'</div>'
    }).join('')+'</div>'
  return records+'<div class="medals">'+medals+'</div><p>'+esc(archivesText.bounty)+'<br>'+esc(archivesText.more)+'<br>'+esc(archivesText.support)+'</p><div id="supports">'+items+'</div>'
}
export function orders(g) {
  const active=g.route.hunt
  $('hunt').hidden=g.gauntlet
  const el=$('hunt')
  el.setAttribute('aria-pressed',String(active))
  el.querySelector('span').innerHTML='<strong>'+esc(duelText.bounty(g.route.hunts.length))+'</strong>'+esc(duelText.prize)
  set(el.lastElementChild,active?bountyText.accepted:duelText.accept)
  $('redraw').disabled=!g.canRedraw
  set($('redraw').lastElementChild,bountyText.redraw(g.redraws))
}
export function draft(g,prefs) {
  $('draft').classList.toggle('campaign',!!g.run)
  if(g.run)return campaignDraft(g,prefs)
  $('draft').removeAttribute('data-kind')
  orders(g)
  const medals=prefs.medals
  $('draft').classList.toggle('duel',g.gauntlet)
  const timer=$('duelStats')
  timer.hidden=!g.gauntlet
  if(g.gauntlet) {
    const best=prefs.bestTime?stopwatch(prefs.bestTime):duelText.none
    timer.innerHTML=esc(duelText.time)+' <b>'+stopwatch(g.duelTime)+'</b>　'+esc(duelText.fastest)+' <b>'+esc(best)+'</b>'
  }
  $('road').innerHTML=sectors.map((s,i)=>{
    const current=g.route.sector===s
    if (g.gauntlet) return '<div class="'+(current?'here':i+1<g.wave?'earned':'')+'"><b>'+icon(i+1<g.wave?'trophy':'skull')+'</b><span>'+esc(profile(i+1).name)+'</span></div>'
    const mark=medals & (1<<i)
    const symbol=mark?icon('trophy'):(i%3===2?icon('skull'):i+1)
    return '<div class="'+(current?'here ':'')+(mark?'earned':'')+'"><b>'+symbol+'</b><span>'+esc(s.name)+'</span></div>'
  }).join('')
  const bossReward=g.picks.some(key=>rare.includes(key))
  set($('upcoming'),duelText.upcoming(heroes[g.operator].name,g.gauntlet?page.gauntlet:g.mode==='story'?common.story:common.endless,g.wave,g.bossWave?profile(g.bossRank).name:g.horde[0]))
  set($('chooseTitle'),g.wave===1?duelText.first:bossReward?duelText.reward:duelText.next)
  $('cards').innerHTML=g.picks.map((key,i)=>{
    const [title,image,color,desc]=cards[key]
    const pair=links.find(l=>l.keys.includes(key))
    const other=pair && pair.keys.find(k=>k!==key)
    const active=pair && g.build.has(other)
    const badge=pair ? '<span class="pair'+(active?' linked':'')+'">'+esc(active?duelText.activate(pair.name):duelText.with(cards[other][0]))+'</span>' : ''
    return '<button class="choice" style="--color:'+color+'" data-card="'+i+'"><div class="choiceArt"><i>'+icon(image)+'</i><b>'+(i+1)+'</b>'+badge+'</div><div class="choiceText"><strong>'+esc(title)+'</strong><p>'+esc(desc)+(active?'<em>'+esc(pair.effect)+'</em>':'')+'</p></div></button>'
  }).join('')
  const hint=g.gauntlet ? duelText.rules : g.wave===1 ? (touch?duelText.touch:duelText.keyboard) :
    g.bossWave ? duelText.evade : duelText.move
  $('draftHint').innerHTML=(touch?esc(duelText.tap):keyHint(duelText.pick,duelText.pickKeys))+'　·　'+esc(hint)
}
function portrait(el,id,right) {
  const hero=heroes[id]
  el.dataset.id=id
  el.classList.toggle('right',right)
  el.querySelector('.cut-title span').innerHTML=icon(hero.icon)+esc(hero.name)
  const name=el.querySelector('.cut-title strong')
  name.textContent=name.dataset.skill=hero.skill
}

// Rasterize each portrait, clipping mask and title once behind the
// menu. If a player starts immediately the fight takes ownership instead.
export async function preparePortraits() {
  const panel=$('cutin')
  const images=Array.from(panel.querySelectorAll('img[src]'))
  await Promise.all(images.map(image=>image.decode()))
  const frame=()=>new Promise(requestAnimationFrame)
  for (const image of images) {
    if ($('home').hidden) return
    portrait(panel,image.className,false)
    panel.hidden=false
    await frame()
    await frame()
  }
  if (!$('home').hidden) panel.hidden=true
}

// Use the simulation clock for the cut-in so pausing, resetting, and changing
// operators never leave a stale portrait or an input-blocking overlay.
let lastCut
function cutIn(cut,heroX) {
  const el=$('cutin')
  if (!cut) {
    if (!el.hidden) el.hidden=true
    return
  }
  if (cut!==lastCut) {
    lastCut=cut
    portrait(el,cut.id,cut.right)
  }
  if(el.hidden)el.hidden=false
  const time=cut.duration-cut.t
  const quiet=el.classList.contains('still')
  const intro=clamp(time/.2,0,1), end=clamp(1-cut.t/.21,0,1)
  const dx=quiet ? 0 : -100*(1-intro)**3-105*end**3
  const move=cut.right ? -1 : 1
  el.style.transform='translate3d('+move*dx+'%,0,0)'
  const clearPlayer=clamp((4.42+move*heroX)/2.19,.18,1)
  el.style.opacity=Math.min(intro*3,1-end)*clearPlayer
  if (quiet) return
  el.style.setProperty('--drift',(time*4-3)+'%')
  el.style.setProperty('--sweep',clamp((time-.08)*2.8,0,1)*154-40+'%')
  el.style.setProperty('--letters',move*(-88*(1-clamp((time-.072)*6,0,1))**3+time*2)+'%')
}
function rewardStatus(c,key) {
  if(c[key]===true)return common.reserved
  const stack=key==='jackal'?'×'+c.blocks+' ':''
  return stack+common.timer(Math.ceil(c[key]))
}
function chart(g) {
  const el=$('starChart'),t=g.tide,f=g.fox,c=g.chrono
  const trial=g.mode==='range'
  const parent=$(trial?'range':'fury')
  if(el.parentElement!==parent)parent.append(el)
  let label,mask,bonus='',action=null,full=false
  if(t){
    mask=t.mask
    if(canDive(g))action=skills.whale
    if(g.activeSkill)bonus=whaleDamage(t.layers)+'%'
    full=!!g.activeSkill&&t.layers===maxTides
    label=t.wave?skills.wave:skills.tide
    if(t.diving)label=skills.invulnerable
    else if(g.activeSkill)label=(action!==null&&trial?skills.diveAgain:skills.dive)(bonus,g.skillLeft.toFixed(1))
  }else if(c){
    const count=wheelCount(c)
    mask=(1<<count)-1
    full=count===3
    label=c.seal?skills.rewind(c.seal.hp,format(c.seal.total)):full?skills.move:skills.wheels(count)
    if(c.seal)bonus=skills.hp(c.seal.hp)
  }else{
    mask=(1<<Math.floor(f.souls/3))-1
    full=g.activeSkill?f.spent===9:f.souls===9
    if(canBurn(g))action=skills.burn
    bonus=g.activeSkill?f.spent+'/9':f.souls+'/9'
    label=skills.souls(f.souls)
    if(g.activeSkill)label=full?skills.moon:action!==null?skills.burnAgain(bonus):skills.gather(bonus)
  }
  for(let i=0;i<3;i++)el.children[i].classList.toggle('lit',!!(mask&(1<<i)))
  set(el.lastElementChild,label)
  el.dataset.bonus=bonus
  el.classList.toggle('full',full)
  const button=$(trial?'boost':'fury')
  button.classList.toggle('dive',action!==null)
  button.setAttribute('aria-label',action!==null?skills.again(action):heroMenu.cast(heroes[g.operator].skill))
  return action!==null?action:t&&t.diving?skills.diving:null
}
export function hud(g,fx) {
  cutIn(fx.cutIn,g.hero.x)
  instrumentsTick(g)
  const h=g.hero, b=g.boss
  set($('score'),g.gauntlet?stopwatch(g.duelTime):format(runScore(g)))
  set($('kills'),format(g.runKills))
  set($('life'),Math.ceil(h.hp))
  const layers=g.shields+g.flow.state.shield,extra=g.flow.shield+g.divine.shield+g.flow.awake.record.guard
  const armor=(layers?hudText.shield(layers):'')+(extra?hudText.barrier(Math.ceil(extra)):'')
  set($('armor'),g.operator==='phoenix' && !g.reviveUsed ? hudText.phoenix(armor) : armor)
  bar($('hp'),h.hp/100)
  const wave=g.mode==='story'?g.wave+' / '+campaignLength:common.wave(g.wave)
  const road=g.route
  const surge=road.surge<road.surges.length ? road.surges[road.surge]-g.waveTime : 0
  const approaching=surge>0 && surge<=3
  let label=wave+' · '+road.sector.name
  if(g.run&&g.run.final)label=g.finishing?hudText.victory:hudText.duel
  if (g.gauntlet) label=g.finishing?banners.defeated:hudText.prepare(g.wave,Math.ceil(g.length-g.waveTime))
  else if (approaching) label=hudText.surge(Math.ceil(surge))
  $('wave').parentNode.classList.toggle('incoming',approaching)
  const badge=$('contract')
  badge.hidden=!road.hunt
  if (road.hunt) {
    const done=road.claimed===road.hunts.length
    set(badge,road.missed?hudText.missed:done?hudText.done:hudText.hunt(road.claimed,road.hunts.length))
    badge.classList.toggle('missed',road.missed)
    badge.classList.toggle('complete',done)
  }
  const phase=b&&b.encounter&&!b.elite?['Ⅰ','Ⅱ','Ⅲ'][b.windup?b.attackPhase:b.stage]+' ':''
  const change=b&&fx.title&&fx.title.kind==='phase'
  const status=b&&(b.windup?b.skill:change?fx.title.sub:Math.ceil(b.hp/b.max*100)+'%')
  const grade=g.mode==='story'&&g.run.difficulty!=='normal'?g.difficulty.name+' · ':''
  set($('wave'),grade+(b?b.name+'　'+(change&&!b.windup?'':phase)+status:label))
  $('wave').parentNode.classList.toggle('shift',!!change)
  $('wave').parentNode.classList.toggle('boss',!!b)
  bar($('progress'), b ? b.hp/b.max : g.progress)
  const combo=$('combo')
  combo.hidden=g.comboTime<=0 || g.combo<3
  if (!combo.hidden) {
    set(combo.firstElementChild,g.combo)
    bar(combo.lastElementChild.firstElementChild,g.comboTime/2.15)
  }
  const fury=$('fury'), active=g.skillLeft>0, hero=heroes[g.operator]
  const level=active ? g.skillLeft/g.skillDuration*100 : g.charge
  const stage=g.tide||g.chrono||g.fox?chart(g):null
  set($('boostText'),stage!==null?stage:(active ? common.timer(Math.ceil(g.skillLeft)) : g.measure&&level<100?Math.floor(level)+'%':hero.short))
  fury.style.setProperty('--fill',level.toFixed(1)+'%')
  fury.classList.toggle('ready',level>=100&&!active)
  fury.classList.toggle('active',active)
  set($('energy'),stage!==null?stage:(active ? common.timer(g.skillLeft.toFixed(1)) : level>=100 ? hero.short : Math.floor(level)+'%'))
  const tag=$('power')
  const l=g.level, values=[g.shots,Math.round(g.power*10)/10,Math.round(g.rate),l.drone,l.pierce,l.blast]
  const buff=(g.counterTime>0?hudText.counter(Math.ceil(g.counterTime)):'')+
    (g.amp>0?hudText.amp(Math.ceil(g.amp)):'')+(g.haste>0?hudText.haste(Math.ceil(g.haste)):'')
  if(g.mode==='range') {
    const k=g.cores.trial
    const info=!k?'':g.cores[k]?rewardStatus(g.cores,k):g.cores.slots[0]?hudText.trial:''
    set($('statueTry').lastElementChild,info?cores[k].name+' · '+info:page.statues)
    $('statueTry').style.color=info?cores[k].color:''
  }
  const prizes=coreKeys.filter(k=>g.cores[k]).map(k=>
    '<span style="color:'+cores[k].color+'">'+esc(cores[k].name+(g.cores[k]===true?'':' '+rewardStatus(g.cores,k)))+'</span>').join('')
  const gate=g.gates.s?g.gates.row[lane(h.x)]:null
  if(gate && !gate.hp&&!gate.cut) values[0]=g.shots+'→'+outcome(g.shots,gate)
  const stamp=values.join(',')+g.mount+buff+prizes+g.armory.lock+g.flow.id
  if (tag.dataset.stamp!==stamp) {
    tag.dataset.stamp=stamp
    const gun=g.mount&&(g.flow.weapon?g.flow.plan.gear:arsenal[g.mount].name)
    const lock=g.armory.lock
    const weapon=!g.mount?'':g.run?
      '<button id="lockGear" class="gunTitle" aria-pressed="'+lock+'" title="'+esc(hudText.lockTip)+'" style="color:'+arsenal[g.mount].color+'">'+
      (lock?icon('lock'):'')+esc(gun)+' · '+esc(lock?hudText.locked:hudText.switch)+'</button>':
      '<span class="gunTitle" style="color:'+arsenal[g.mount].color+'">'+esc(gun)+'</span>'
    tag.innerHTML=weapon+['split','power','rapid','drone','pierce','blast'].map((key,i)=>{
      const p=perks[key]
      return values[i] ? '<span style="color:'+p.color+'">'+icon(p.icon)+'<b>'+values[i]+'</b></span>':''
    }).join('')+(buff?'<span style="color:#f6de52">'+esc(buff)+'</span>':'')+prizes
  }
  const banner=$('banner')
  const art=g.flow.awake
  const evolve=art.wake>0&&!b&&!g.finishing&&!g.danger.length&&(!fx.title||fx.title===art.unlockedWith)
  banner.classList.toggle('evolved',evolve)
  banner.classList.toggle('arrival',!!(b&&b.encounter))
  banner.hidden=(!evolve&&(!fx.title||fx.title.kind==='phase'))||!!fx.cutIn&&!g.finishing
  if(evolve){
    set(banner.firstElementChild,art.art.name)
    const source=art.unlockedWith
    const label=source&&source.kind!=='wave'?source.title:common.school(g.flow.plan.name)
    set(banner.lastElementChild,(art.tier===2?flowGuideText.evolve:buildText.ready)+' · '+label)
    banner.style.color=art.art.ink
    banner.style.opacity=clamp(art.wake*2,0,1)
  }else if (fx.title) {
    set(banner.firstElementChild,fx.title.title)
    set(banner.lastElementChild,fx.title.sub)
    banner.style.color=fx.title.color
    banner.style.opacity=clamp(fx.title.t*3,0,1)
  }
  const hint=$('hint')
  let tip='',keys
  const order=currentOrder(g)
  if(g.mode==='story'&&g.wave===18&&g.finishing)tip=hints.clue(rivals[g.run.finalist].clue)
  else if(g.danger.some(a=>a.inferno))tip=common.avoidFire
  else if(b&&b.loaded)tip=hints.ready
  else if(b&&b.encounter&&b.open>0)tip=hints.weak(b.open.toFixed(1))
  else if(b&&b.cue&&b.windup>0)tip=b.cue
  else if (g.danger.length && !g.dodges && g.wave<=3) tip=hints.danger
  else if (canDive(g)) tip=touch?hints.touchDive:hints.dive
  else if (canBurn(g)) tip=touch?hints.touchBurn(g.fox.spent):hints.burn(g.fox.spent)
  else if(b&&b.reactor)tip=b.nextRecoil>g.time?hints.cooldown((b.nextRecoil-g.time).toFixed(1)):hints.recoil
  else if(art.wake>0&&!b&&!g.finishing&&!g.danger.length)tip=hints.charge(art.art.trigger)
  else if(order)tip=order
  else if (road.hunt && g.targets.some(m=>m.marked)) tip=hints.hunter
  else if (g.gates.s>0 && g.wave===1 && g.waveTime<7.7) tip=hints.gate
  else if (g.gauntlet && !b && !g.finishing) tip=hints.gauntlet
  else if (g.wave===1 && g.waveTime<4) {
    if(!touch)keys=hints.moveKeys
    tip=touch?hints.touchMove:hints.move
  }
  else if (g.targets.some(m=>m.mount)) tip=g.armory.lock?hints.unlock:hints.equip
  else if (g.cores.slots.some(m=>m && m.flash>0)) {
    const m=g.cores.slots.find(m=>m && m.flash>0)
    tip=g.flow.statueName(m.type,cores[m.type].name)+' · '+cores[m.type].brief
  }
  else if (g.wave===1 && !g.cores.collected && g.waveTime<8) tip=hints.statue
  else if (g.wave===1 && !g.finishing && level>=100 && !active && g.time<22) tip=touch?hints.touchCast:hints.cast
  hint.hidden=!tip
  if(keys){
    const html=keyHint(tip,keys)
    if(hint.innerHTML!==html)hint.innerHTML=html
  }else if(tip)set(hint,tip)
  $('tint').className=h.flash>.15?'hurt':active?g.operator:''
}
export function instruction() {
  return [
    ['move',manual.move],
    ['skull',manual.story],
    ['arc',manual.build],
    ['thunder',manual.ultimate],
    ['crown',manual.statue],
    ['split',manual.gates],
    ['aim',manual.loot],
    ['crown',manual.difficulty],
    ['bolt',manual.heroes],
    ['aim',manual.bounty],
    ['rapid',manual.dodge],
    ['bolt',manual.overload],
    ['skull',manual.save]
  ].map(([key,entry])=>'<div class="helpRow"><i>'+icon(key)+'</i><div><strong>'+esc(entry.title)+'</strong><br>'+esc(entry.desc)+'</div></div>').join('')
}
function goal(g,p,key){
  const done=g.run&&g.run.completed.includes(key)
  const progress=masteryProgress(g,key)
  const state=done?inventoryText.done:g.run?codexText.quest:codexText.practice
  return '<small class="trialGoal">'+esc(state)+' · '+esc(p.title)+'　'+esc(p.quest)+
    (progress?'<b>'+esc(progress)+'</b>':'')+'</small>'
}
function loadout(g){
  const f=g.flow,p=f.plan,d=g.divine
  const god=d.id>=0?'<p style="color:'+d.god.ink+'">'+esc(common.divine(d.god.name))+'　'+format(d.hits)+' / '+format(d.total)+
    '　'+esc(d.stage===3?d.god.move+' ×'+d.remaining:inventoryText.seal(d.stage))+'<br>'+goal(g,d.god,d.id)+'</p>':''
  if(!p)return god
  const branch=f.formed&&!p.hidden&&p.branches[f.path]
  const label=f.full?page.full:branch?branch[0]:f.formed?page.formed:draftText.count(buildStage(g))
  const status='<div class="ability"><strong>'+esc(common.school(p.name))+' · '+esc(p.core)+'　'+esc(label)+'</strong><br>'+esc(p.intro)+
    (f.formed&&p.formed?'<br>'+esc(p.formed):'')+(branch?'<br>'+esc(inventoryText.branch(branch[0],branch[1])):'')+
    '<br>'+(f.weapon?'◆ ':'◇ ')+esc(p.gear)+'　'+(f.seal?'◆ ':'◇ ')+esc(p.monument)+
    (f.weapon?'<br>'+esc(inventoryText.bonus(p.bonus)):'')+(f.seal?'<br>'+esc(inventoryText.token(p.token)):'')+(f.full?'<br>'+esc(inventoryText.full(p.final)):'')+'<br>'+goal(g,p,f.id)+'</div>'
  const a=f.awake,r=a.record,skill=a.art
  const ability='<div class="artDetail" style="--ink:'+skill.ink+'"><strong>'+esc(skill.name)+' · '+
    esc(f.full?flowGuideText.evolve:f.formed?draftText.formed:inventoryText.need)+'</strong><p>'+esc(skill.formed)+(f.full?' '+esc(skill.full):'')+'</p>'+
    (f.formed?'<small>'+esc(hints.charge(skill.trigger))+'</small>':'')+
    (r.casts?'<div>'+esc(inventoryText.casts(r.casts,format(r.peak)))+'<br>'+esc(inventoryText.total(format(r.damage),format(r.kills)))+'</div>':'')+'</div>'
  return ability+status+god
}
export function inventory(g) {
  const abilities=[...g.build].map(key=>'<span style="color:'+cards[key][2]+'">'+esc(cards[key][0])+'</span>').join('')
  const hero=heroes[g.operator]
  const used=g.operator==='phoenix' && g.reviveUsed ? inventoryText.used:''
  const ability='<div class="ability"><i aria-hidden="true" class="face '+g.operator+'"></i><strong>'+esc(hero.name)+' · '+esc(hero.skill)+'　'+esc(common.seconds(g.skillDuration))+'</strong><br>'+esc(hero.description)+'<br>'+esc(heroMenu.passive(hero.passive)+used)+'</div>'
  const combos=links.filter(l=>l.keys.every(k=>g.build.has(k))).map(l=>'<div class="linkNote">'+esc(l.name)+' · '+esc(l.effect)+'</div>').join('')
  const support=supports.find(s=>s.id===g.support)
  const order=g.boss?g.boss.name+(g.boss.windup?' · '+g.boss.skill:''):
    g.route.hunt?inventoryText.hunters(g.route.claimed,g.route.hunts.length):g.run?g.route.desc[0]:page.gauntlet
  const status=g.mode==='range'?'':'<p>'+esc(g.route.sector.name)+'　'+esc(order)+(support?'　'+esc(support.name):'')+'</p>'
  const prizes=coreKeys.map(k=>{
    const m=g.cores.slots.find(t=>t && t.type===k)
    if(!m && !g.cores[k]) return ''
    const progress=m?common.progress(m.max-m.hp,m.max):rewardStatus(g.cores,k)
    const meta=cores[k]
    const time=m&&!meta.art?common.seconds(seconds(k))+' · ':''
    return '<p><b style="color:'+meta.color+'">'+esc(g.flow.statueName(k,meta.name))+'　'+esc(progress)+'</b><br>'+esc(meta.high?common.gold(time+meta.description):time+meta.description)+'</p>'
  }).join('')
  const flow=loadout(g)
  const weapon=g.mount?'<p><strong>'+esc(g.flow.weapon?g.flow.plan.gear:arsenal[g.mount].name)+'　</strong>'+esc(arsenal[g.mount].note)+'</p>':''
  const stats='<p class="fireStats">'+esc(inventoryText.shots(g.shots,Math.round(g.power*10)/10,Math.round(g.rate)))+'<br>'+esc(inventoryText.forces(g.level.drone,g.level.pierce,g.level.blast))+'</p>'
  const hand=abilities?'<div class="current">'+abilities+'</div>':''
  return status+'<div class="pauseGear">'+(flow?'<section>'+flow+hand+combos+'</section>':'')+
    '<section>'+ability+weapon+stats+prizes+(flow?'':hand+combos)+'</section></div>'
}
function nextPlan(g,prefs){
  const collected=[...g.build].filter(k=>ordinaryCards.includes(k))
  let best=0,output=''
  for(let i=0;i<collected.length;i++){
    for(const b of collected.slice(i+1)){
      const a=collected[i],{id,path}=routeFor(a,b)
      if(id===g.flow.id)continue
      const p=schools[id],hidden=Boolean(p.hidden)
      const rank=1+Number(g.flow.stamps.includes(p.relic))+Number(g.mount===p.weapon)+
        3*Number(hidden)+6*Number(!prefs.completed.includes(id))
      if(rank<=best)continue
      best=rank
      const name=hidden?resultText.switch(p.core):p.core+' · '+p.branches[path][0]
      output='<p class="linkNote">'+esc(resultText.next(name))+'<br>'+esc(cards[a][0])+' ＋ '+esc(cards[b][0])+'　'+esc(p.hook)+'</p>'
    }
  }
  return output
}
function lastStrike(g){
  const {move,trial}=g.downfall
  if(!trial)return '<p class="lastStrike"><b>'+esc(resultText.terrain(move))+'</b><br>'+esc(resultText.evade)+'</p>'
  const {arena,index,phase}=trial,final=arena===4
  const unit=final?rivals[index]:chapters[arena].units[index]
  const tip=final?unit.phases[phase][1]:index===7?chapters[arena].phases[phase][2]:unit.tip
  return '<p class="lastStrike"><b>'+esc(resultText.strike(unit.name,move||resultText.collision))+'</b><br>'+esc(tip)+'</p>'
}
export function result(g,best,prefs) {
  if(g.gauntlet) {
    const times=g.splits.map((end,i)=>{
      const seconds=end-(i?g.splits[i-1]:0)
      return '<span>'+esc(profile(i+1).name)+'<b>'+esc(common.timer(seconds.toFixed(2)))+'</b></span>'
    }).join('')
    return '<div class="clockResult"><b>'+stopwatch(g.duelTime)+'</b>'+esc(best?resultText.newBest:resultText.time)+'</div><div class="splits">'+times+'</div><p>'+esc(resultText.combo(g.dodges,g.maxCombo))+'</p>'
  }
  const stats=[[g.runKills,resultText.kills],[g.maxCombo,resultText.streak],[runScore(g),resultText.score]]
  const f=g.flow
  const suggestion=g.downfall?lastStrike(g):nextPlan(g,prefs)
  const title=g.run.final?(g.downfall?resultText.hp(Math.ceil(100*g.boss.hp/g.boss.max)):resultText.final(rivals[g.run.finalist].name)):
    g.canSettle?resultText.endless(g.cleared):g.route.sector.name
  const trial=g.downfall&&g.downfall.trial
  const badge=trial?enemyArt(trial.arena,trial.index):g.run.final?enemyArt(4,g.run.finalist):''
  const art=f.awake.record
  const power=art.casts?'<small>'+esc(resultText.damage(f.awake.art.name,art.casts,format(art.peak)))+'</small>':''
  const honours=g.run.completed.map(key=>typeof key==='number'?gods[key].title:schools[key].title)
  const summary='<div class="runSummary">'+badge+'<div><strong>'+esc(title)+'</strong><span>'+esc(heroes[g.operator].name)+
    '　'+esc(common.school(f.plan.name))+' · '+esc(f.full?page.full:f.formed?page.formed:f.plan.core)+(g.divine.stage===3?'　'+esc(common.divine(g.divine.god.name)):'')+
    '</span>'+power+(honours.length?'<small>'+esc(resultText.honours(honours))+'</small>':'')+'</div></div>'
  return summary+'<div class="stats">'+stats.map(([n,name])=>'<div><b>'+format(n)+'</b>'+esc(name)+'</div>').join('')+'</div><p>'+esc(resultText.achievements(g.cores.collected,g.completed,g.dodges))+'<br>'+(best?esc(resultText.record):'')+esc(resultText.duration(Math.floor(g.runTime/60),Math.floor(g.runTime%60)))+'</p>'+suggestion
}
