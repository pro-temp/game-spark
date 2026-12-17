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
import { buildStage, medalNames, campaignLength, routeFor, ordinaryCards } from './campaign.js'
import { enemyArt } from './ui-art.js'
import { chapters, gods, rivals } from './atlas.js'
import { runScore } from './checkpoint.js'
import { masteryProgress } from './mastery.js'

export const $=id=>document.getElementById(id)
export const format=n=>Math.round(n).toLocaleString('en-US')
export function stopwatch(seconds) {
  const ticks=Math.round(seconds*100)
  const pad=n=>String(n).padStart(2,'0')
  return Math.floor(ticks/6000)+':'+pad(Math.floor(ticks/100)%60)+'.'+pad(ticks%100)
}
const touch=matchMedia('(pointer: coarse)').matches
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
    button.innerHTML=icon(locked?'lock':done?'trophy':hero.icon)+level.name
    button.title=locked?'先通关'+difficulties[level.requires].name+'突围，再挑战'+level.name:
      level.rule+' · '+(done?'已解锁':'通关解锁')+hero.name
  }
  const reward=heroes[current.reward]
  set($('difficultyInfo'),current.rule+'　·　'+(canDeploy(current.reward,prefs)?'已解锁':'通关解锁')+reward.name)
  set($('start').querySelector('span'),prefs.difficulty==='normal'?'开始突围':current.name+'突围')
  $('gauntlet').hidden=cleared<6
  set($('bestWave'),cleared?'已过 '+cleared+' 波':'')
  const count=champions.filter(id=>canDeploy(id,prefs)).length
  set($('rankCount'),count+' / '+champions.length)
  for (const button of $('squad').children) {
    const id=button.dataset.operator, hero=heroes[id]
    const locked=!canDeploy(id,prefs)
    button.classList.toggle('locked',locked)
    const requirement=isDifficulty(hero.unlock)?difficulties[hero.unlock].name+'突围终战胜利':'通关第 '+hero.unlock+' 波'
    const goal=locked?requirement+'解锁，可试用':hero.role+' · '+hero.skill
    button.title=button.dataset.key+'　'+hero.name+'　'+goal
    button.setAttribute('aria-label',hero.name+'，'+goal)
  }
}

export function revealHero(id,cleared,unlocked,active) {
  const hero=heroes[id], wave=hero.unlock
  const final=isDifficulty(wave)
  const section=$('reveal')
  section.style.setProperty('--accent',hero.color)
  section.classList.toggle('earned',unlocked)
  // Share the decoded cut-in rather than storing a second full-size asset.
  section.querySelector('.revealArt').replaceChildren($('cutin').querySelector('img.'+id).cloneNode())
  const title=final?difficulties[wave].name+'通关限定':'高阶主角'
  $('revealKicker').innerHTML=icon(unlocked?'crown':'lock')+title+(unlocked?'已解锁':'预览')
  set($('revealName'),hero.name)
  set($('revealRole'),hero.role+'　威力 +'+hero.bonus+'%')
  $('revealSkill').innerHTML=icon(hero.icon)+hero.skill
  set($('revealDesc'),hero.description)
  set($('revealPassive'),'被动　'+hero.passive)
  $('revealTrack').hidden=final&&!unlocked
  if(final) {
    const next=Object.values(difficulties).find(d=>d.requires===wave)
    const win=next?next.name+'已开放':'地狱已征服'
    set($('revealGoal'),unlocked?win+' · 换人续战保留装备，技能充满':
      difficulties[wave].name+'突围 · 在零点天井击败任一终极首领')
  } else {
    const enemy=chapters[Math.ceil(wave/6)-1].units[wave%6?6:7].name
    set($('revealGoal'),unlocked?'已击败「'+enemy+'」 · 换人保留装备，技能充满':
      '击败「'+enemy+'」解锁　'+cleared+' / '+wave+' 波')
  }
  if(!$('revealTrack').hidden)bar($('revealTrack').firstElementChild,unlocked?1:cleared/wave)
  $('revealGo').innerHTML=icon(unlocked?'swap':'aim')+(unlocked?'换上'+hero.name:'试用'+hero.name)
  set($('revealBack'),unlocked?'继续使用'+heroes[active].name:'返回选人')
}

export function showOperator(id,trial=false) {
  const hero=heroes[id], group=$('squad')
  document.documentElement.style.setProperty('--hero',hero.color)
  for(const img of document.querySelectorAll('[data-cover]'))img.classList.toggle('chosen',img.dataset.cover===id)
  for(const button of group.children) button.setAttribute('aria-pressed',String(button.dataset.operator===id))
  const prefix=hero.bonus ? '威力 +'+hero.bonus+'%　' : '被动　'
  $('loadout').innerHTML='<div>'+icon(hero.icon)+'<strong>'+hero.skill+'</strong><span>'+hero.action+'</span></div><small>'+prefix+hero.passive+'</small>'
  $('swap').innerHTML='<i class="face '+id+'"></i><strong>'+hero.name+(trial?' · 试用':'')+'</strong>'+icon('swap')
  $('swap').setAttribute('aria-label','切换角色，当前为'+hero.name)
  $('callsign').textContent=hero.name
  const title=hero.skill+' ('+SKILL_SECONDS+' 秒) · '+hero.description
  for(const button of [$('fury'),$('boost')]) {
    button.title=title
    button.setAttribute('aria-label',hero.skill+'（空格键）')
    button.firstElementChild.innerHTML=icon(hero.icon)
  }
  set($('boostText'),hero.short)
  $('starChart').hidden=!isDifficulty(hero.unlock)
  $('fury').classList.remove('dive')
  $('boost').classList.remove('dive')
}
export function decorate() {
  instruments()
  const art={assault,frost,guard,volt,phoenix,eclipse,tide,chrono,fox}
  for(const {reward} of Object.values(difficulties)){
    document.documentElement.style.setProperty('--'+reward+'-face','url("'+art[reward]+'")')
  }
  $('difficulty').innerHTML=Object.keys(difficulties).map(id=>
    '<button data-difficulty="'+id+'" style="--accent:'+difficulties[id].color+'"></button>').join('')
  for (const id of heroIds) {
    const image=new Image()
    image.src=art[id]
    image.alt=''
    image.className=id
    $('cutin').querySelector('.cut-hero').append(image)
  }
  $('squad').innerHTML=heroIds.map((id,i)=>{
    const hero=heroes[id]
    const goal=isDifficulty(hero.unlock)?difficulties[hero.unlock].name:hero.unlock+'波'
    const badge=hero.unlock ? '<small>'+icon('lock')+goal+'</small>':''
    return '<button class="member" data-key="'+(i+1)+'" data-operator="'+id+'" style="--mark:'+hero.color+'"><i class="face '+id+'"></i>'+badge+'<strong>'+hero.name+'</strong></button>'
  }).join('')
  for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML=icon(el.dataset.icon)
  const cinders=document.querySelector('.cinders')
  for (let i=0;i<39;i++) {
    const spark=document.createElement('i')
    spark.style.cssText='left:'+Math.random()*94+'%;animation-duration:'+(Math.random()*7+5)+'s;animation-delay:-'+Math.random()*12+'s;width:'+(1+Math.random()*2)+'px;height:'+(3+Math.random()*5)+'px'
    cinders.append(spark)
  }
}
export function medalCount(mask) {
  return medalNames.filter((_,i)=>mask & (1<<i)).length
}
export function showRecord(prefs) {
  $('gauntlet').title=prefs.bestTime?'最快 '+stopwatch(prefs.bestTime):'挑战六位首领，用时越短越好'
  set($('medalCount'),medalCount(prefs.medals)+' / 6')
  $('logbook').classList.toggle('equipped',!!prefs.support)
}
export function archives(prefs) {
  const count=medalCount(prefs.medals)
  const medals=medalNames.map((s,i)=>{
    const earned=prefs.medals & (1<<i)
    return '<div class="'+(earned?'earned':'')+'">'+icon(earned?'trophy':'lock')+s+'</div>'
  }).join('')
  const items=supports.map(s=>{
    const equipped=prefs.support===s.id, locked=count<s.cost
    return '<button data-support="'+s.id+'" aria-pressed="'+equipped+'" '+(locked?'disabled':'')+'>'+icon(s.icon)+
      '<span><strong>'+s.name+'</strong>'+s.desc+'</span><b>'+(locked?s.cost+' 枚解锁':equipped?'已装备':'装备')+'</b></button>'
  }).join('')
  const records='<div class="scoreArchive">'+Object.entries(difficulties).map(([id,d])=>{
    const status=clearedDifficulty(id,prefs)?'已通关':canStart(id,prefs)?'待通关':'未开放'
    return '<div>'+d.name+'突围<b>'+format(prefs[d.score])+'</b>'+status+'</div>'
  }).join('')+'<div>累计通关<b>'+prefs.victories+' 次</b>全部难度</div>'+
    ['carried','direct'].map(id=>{
      const wave=prefs[id+'Wave']
      return '<div>'+(id==='carried'?'续战':'直达')+'无尽<b>'+format(prefs[id])+'</b>'+
        (wave?'守至第 '+wave+' 波':'尚未守住一波')+'</div>'
    }).join('')+'</div>'
  return records+'<div class="medals">'+medals+'</div><p>每章第 5 波接取悬赏，全歼 3 名金标敌人获得该章勋章。<br>另两枚来自终战胜利和第 25 波后的首次悬赏。<br>出战可带一项支援，再点一次卸下。</p><div id="supports">'+items+'</div>'
}
export function orders(g) {
  const active=g.route.hunt
  $('hunt').hidden=g.gauntlet
  const el=$('hunt')
  el.setAttribute('aria-pressed',String(active))
  el.querySelector('span').innerHTML='<strong>悬赏行动 · '+g.route.hunts.length+' 名追猎者</strong>全歼得勋章、换牌、回血 20'
  set(el.lastElementChild,active?'已接取':'接取')
  $('redraw').disabled=!g.canRedraw
  set($('redraw').lastElementChild,'换一批 ×'+g.redraws)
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
    const best=prefs.bestTime?stopwatch(prefs.bestTime):'暂无'
    timer.innerHTML='累计 <b>'+stopwatch(g.duelTime)+'</b>　最快 <b>'+best+'</b>'
  }
  $('road').innerHTML=sectors.map((s,i)=>{
    const current=g.route.sector===s
    if (g.gauntlet) return '<div class="'+(current?'here':i+1<g.wave?'earned':'')+'"><b>'+icon(i+1<g.wave?'trophy':'skull')+'</b><span>'+profile(i+1).name+'</span></div>'
    const mark=medals & (1<<i)
    const symbol=mark?icon('trophy'):(i%3===2?icon('skull'):i+1)
    return '<div class="'+(current?'here ':'')+(mark?'earned':'')+'"><b>'+symbol+'</b><span>'+s.name+'</span></div>'
  }).join('')
  const bossReward=g.picks.some(key=>rare.includes(key))
  set($('upcoming'),heroes[g.operator].name+'　'+(g.gauntlet?'首领连战':g.mode==='story'?'突围':'无尽')+'  /  第 '+g.wave+' 波　'+(g.bossWave?profile(g.bossRank).name:g.horde[0]))
  set($('chooseTitle'),g.wave===1?'选择初始强化':bossReward?'夺取首领能力':'选择下一项强化')
  $('cards').innerHTML=g.picks.map((key,i)=>{
    const [title,image,color,desc]=cards[key]
    const pair=links.find(l=>l.keys.includes(key))
    const other=pair && pair.keys.find(k=>k!==key)
    const active=pair && g.build.has(other)
    const badge=pair ? '<span class="pair'+(active?' linked':'')+'">'+(active?'激活 · '+pair.name:'搭配 '+cards[other][0])+'</span>' : ''
    return '<button class="choice" style="--color:'+color+'" data-card="'+i+'"><div class="choiceArt"><i>'+icon(image)+'</i><b>'+(i+1)+'</b>'+badge+'</div><div class="choiceText"><strong>'+title+'</strong><p>'+desc+(active?'<em>'+pair.effect+'</em>':'')+'</p></div></button>'
  }).join('')
  const hint=g.gauntlet ? '整备 6 秒，交战计时，战后回血 12' : g.wave===1 ? (touch?'拖动屏幕左右移动，自动开火':'按 A / D 或拖动鼠标左右移动，自动开火') :
    g.bossWave ? '红区命中前 0.48 秒内闪出可加速反击' : '按住方向移动，观察路面的红色预警'
  $('draftHint').innerHTML=(touch?'点选一张强化卡':'点选卡牌或按 <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>')+'　·　'+hint
}
function portrait(el,id,right) {
  const hero=heroes[id]
  el.dataset.id=id
  el.classList.toggle('right',right)
  el.querySelector('.cut-title span').innerHTML=icon(hero.icon)+hero.name
  const name=el.querySelector('.cut-title strong')
  name.textContent=name.dataset.skill=hero.skill
}

// Rasterize each portrait, clipping mask and title once behind the
// menu. If a player starts immediately the fight takes ownership instead.
export async function preparePortraits() {
  const panel=$('cutin')
  const images=Array.from(panel.querySelectorAll('img'))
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
  if(c[key]===true)return '已储备'
  const stack=key==='jackal'?'×'+c.blocks+' ':''
  return stack+Math.ceil(c[key])+'s'
}
function chart(g) {
  const el=$('starChart'),t=g.tide,f=g.fox,c=g.chrono
  const trial=g.mode==='range'
  const parent=$(trial?'range':'fury')
  if(el.parentElement!==parent)parent.append(el)
  let label,mask,bonus='',action='',full=false
  if(t){
    mask=t.mask
    if(canDive(g))action='鲸落'
    if(g.activeSkill)bonus=whaleDamage(t.layers)+'%'
    full=!!g.activeSkill&&t.layers===maxTides
    label=t.wave?'潮汐':'踏星引潮'
    if(t.diving)label='俯冲无敌'
    else if(g.activeSkill)label=(action&&trial?'再按':'')+'鲸落 '+bonus+' · '+g.skillLeft.toFixed(1)+'s'
  }else if(c){
    const count=wheelCount(c)
    mask=(1<<count)-1
    full=count===3
    label=c.seal?'回溯 '+c.seal.hp+' 血 · '+format(c.seal.total)+' 伤害':full?'移动释放三轮':'停步蓄轮 '+count+' / 3'
    if(c.seal)bonus=c.seal.hp+'血'
  }else{
    mask=(1<<Math.floor(f.souls/3))-1
    full=g.activeSkill?f.spent===9:f.souls===9
    if(canBurn(g))action='燃魂'
    bonus=g.activeSkill?f.spent+'/9':f.souls+'/9'
    label='魂火 '+f.souls+' / 9'
    if(g.activeSkill)label=full?'赤月已引爆':(action?'再按燃魂':'凝魂')+' · 赤月 '+bonus
  }
  for(let i=0;i<3;i++)el.children[i].classList.toggle('lit',!!(mask&(1<<i)))
  set(el.lastElementChild,label)
  el.dataset.bonus=bonus
  el.classList.toggle('full',full)
  const button=$(trial?'boost':'fury')
  button.classList.toggle('dive',!!action)
  button.setAttribute('aria-label',action?'再次释放，立即'+action:heroes[g.operator].skill+'（空格键）')
  return action||(t&&t.diving?'俯冲':'')
}
export function hud(g,fx) {
  cutIn(fx.cutIn,g.hero.x)
  instrumentsTick(g)
  const h=g.hero, b=g.boss
  set($('score'),g.gauntlet?stopwatch(g.duelTime):format(runScore(g)))
  set($('kills'),format(g.runKills))
  set($('life'),Math.ceil(h.hp))
  const layers=g.shields+g.flow.state.shield,extra=g.flow.shield+g.divine.shield+g.flow.awake.record.guard
  const armor=(layers?'盾 ×'+layers:'')+(extra?' 屏障 '+Math.ceil(extra):'')
  set($('armor'),g.operator==='phoenix' && !g.reviveUsed ? '涅槃 '+armor : armor)
  bar($('hp'),h.hp/100)
  const wave=g.mode==='story'?g.wave+' / '+campaignLength:'第 '+g.wave+' 波'
  const road=g.route
  const surge=road.surge<road.surges.length ? road.surges[road.surge]-g.waveTime : 0
  const approaching=surge>0 && surge<=3
  let label=wave+' · '+road.sector.name
  if(g.run&&g.run.final)label=g.finishing?'天井突破':'终极决战'
  if (g.gauntlet) label=g.finishing?'首领击破':g.wave+' / 6 · 整备 '+Math.ceil(g.length-g.waveTime)+'s'
  else if (approaching) label='尸潮将至 '+Math.ceil(surge)+'s'
  $('wave').parentNode.classList.toggle('incoming',approaching)
  const badge=$('contract')
  badge.hidden=!road.hunt
  if (road.hunt) {
    const done=road.claimed===road.hunts.length
    set(badge,road.missed?'悬赏失手':done?'悬赏完成':'追猎者　'+road.claimed+' / '+road.hunts.length)
    badge.classList.toggle('missed',road.missed)
    badge.classList.toggle('complete',done)
  }
  const phase=b&&b.encounter&&!b.elite?['Ⅰ','Ⅱ','Ⅲ'][b.windup?b.attackPhase:b.stage]+' ':''
  const change=b&&fx.title&&fx.title.phase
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
  const stage=g.tide||g.chrono||g.fox?chart(g):''
  set($('boostText'),stage||(active ? Math.ceil(g.skillLeft)+'s' : g.measure&&level<100?Math.floor(level)+'%':hero.short))
  fury.style.setProperty('--fill',level.toFixed(1)+'%')
  fury.classList.toggle('ready',level>=100&&!active)
  fury.classList.toggle('active',active)
  set($('energy'),stage||(active ? g.skillLeft.toFixed(1)+'s' : level>=100 ? hero.short : Math.floor(level)+'%'))
  const tag=$('power')
  const l=g.level, values=[g.shots,Math.round(g.power*10)/10,Math.round(g.rate),l.drone,l.pierce,l.blast]
  const buff=(g.counterTime>0?'反击 '+Math.ceil(g.counterTime)+'s ':'')+
    (g.amp>0?'强攻 '+Math.ceil(g.amp)+'s ':'')+(g.haste>0?'极速 '+Math.ceil(g.haste)+'s':'')
  if(g.mode==='range') {
    const k=g.cores.trial
    const info=!k?'':g.cores[k]?rewardStatus(g.cores,k):g.cores.slots[0]?'试射中':''
    set($('statueTry').lastElementChild,info?cores[k].name+' · '+info:'试用雕像')
    $('statueTry').style.color=info?cores[k].color:''
  }
  const prizes=coreKeys.filter(k=>g.cores[k]).map(k=>
    '<span style="color:'+cores[k].color+'">'+cores[k].name+(g.cores[k]===true?'':' '+rewardStatus(g.cores,k))+'</span>').join('')
  const gate=g.gates.s?g.gates.row[lane(h.x)]:null
  if(gate && !gate.hp&&!gate.cut) values[0]=g.shots+'→'+outcome(g.shots,gate)
  const stamp=values.join(',')+g.mount+buff+prizes+g.armory.lock+g.flow.id
  if (tag.dataset.stamp!==stamp) {
    tag.dataset.stamp=stamp
    const gun=g.mount&&(g.flow.weapon?g.flow.plan.gear:arsenal[g.mount].name)
    const lock=g.armory.lock
    const weapon=!gun?'':g.run?
      '<button id="lockGear" class="gunTitle" aria-pressed="'+lock+'" title="按 L 或点这里切换换装锁定" style="color:'+arsenal[g.mount].color+'">'+
      (lock?icon('lock'):'')+gun+' · '+(lock?'锁定':'可换')+'</button>':
      '<span class="gunTitle" style="color:'+arsenal[g.mount].color+'">'+gun+'</span>'
    tag.innerHTML=weapon+['split','power','rapid','drone','pierce','blast'].map((key,i)=>{
      const p=perks[key]
      return values[i] ? '<span style="color:'+p.color+'">'+icon(p.icon)+'<b>'+values[i]+'</b></span>':''
    }).join('')+(buff?'<span style="color:#f6de52">'+buff+'</span>':'')+prizes
  }
  const banner=$('banner')
  const art=g.flow.awake
  const evolve=art.wake>0&&!b&&!g.finishing&&!g.danger.length&&(!fx.title||fx.title===art.unlockedWith)
  banner.classList.toggle('evolved',evolve)
  banner.classList.toggle('arrival',!!(b&&b.encounter))
  banner.hidden=(!evolve&&(!fx.title||fx.title.phase))||!!fx.cutIn&&!g.finishing
  if(evolve){
    set(banner.firstElementChild,art.art.name)
    const source=art.unlockedWith
    const label=source&&source.title!==road.sector.name?source.title:g.flow.plan.name+'流'
    set(banner.lastElementChild,(art.tier===2?'满配进化':'流派成型')+' · '+label)
    banner.style.color=art.art.ink
    banner.style.opacity=clamp(art.wake*2,0,1)
  }else if (fx.title) {
    set(banner.firstElementChild,fx.title.title)
    set(banner.lastElementChild,fx.title.sub)
    banner.style.color=fx.title.color
    banner.style.opacity=clamp(fx.title.t*3,0,1)
  }
  const hint=$('hint')
  let tip=''
  const order=currentOrder(g)
  if(g.mode==='story'&&g.wave===18&&g.finishing)tip='终战信物 · '+rivals[g.run.finalist].clue
  else if(g.danger.some(a=>a.inferno))tip='地狱追焰 · 离开脚下红区'
  else if(b&&b.loaded)tip='反击已就绪 · 下发命中削去首领 5% 血'
  else if(b&&b.encounter&&b.open>0)tip='破绽！伤害 +35%　'+b.open.toFixed(1)+'s'
  else if(b&&b.cue&&b.windup>0)tip=b.cue
  else if (g.danger.length && !g.dodges && g.wave<=3) tip='快离开红区！最后 0.5 秒闪出可触发精准闪避反击'
  else if (canDive(g)) tip=touch?'再点大招立即俯冲（无敌）':'再按空格立即俯冲（无敌）'
  else if (canBurn(g)) tip=(touch?'再点大招':'再按空格')+'燃魂追击 · 已燃 '+g.fox.spent+' / 9'
  else if(b&&b.reactor)tip=b.nextRecoil>g.time?'天井反击冷却　'+(b.nextRecoil-g.time).toFixed(1)+'s':'破弱点或精准闪避 · 触发 5% 削血反击'
  else if(art.wake>0&&!b&&!g.finishing&&!g.danger.length)tip='充能加速：'+art.art.trigger
  else if(order)tip=order
  else if (road.hunt && g.targets.some(m=>m.marked)) tip='集火金色标记 · 消灭追猎者'
  else if (g.gates.s>0 && g.wave===1 && g.waveTime<7.7) tip='穿倍率门增加弹量 · 打满黄条解锁三倍门'
  else if (g.gauntlet && !b && !g.finishing) tip='打爆悬浮武器换枪 · 首领入场开始计时'
  else if (g.wave===1 && g.waveTime<4) tip=touch?'左右拖动移动 · 优先打爆补给桶':'<kbd>A</kbd><kbd>D</kbd> 左右移动 · 优先打爆补给桶'
  else if (g.targets.some(m=>m.mount)) tip=g.armory.lock?'武器已锁定 · 点左下角武器名解锁':'集火悬浮武器 · 打满次数自动换枪'
  else if (g.cores.slots.some(m=>m && m.flash>0)) {
    const m=g.cores.slots.find(m=>m && m.flash>0)
    tip=(g.flow.title(m.type)||cores[m.type].name)+' · '+cores[m.type].brief
  }
  else if (g.wave===1 && !g.cores.collected && g.waveTime<8) tip='点两侧雕像可顺手击破（命中进度跨波保留）'
  else if (g.wave===1 && !g.finishing && level>=100 && !active && g.time<22) tip=touch?'点右下角释放角色大招':'按空格释放角色大招'
  hint.hidden=!tip
  if(tip && hint.innerHTML!==tip) hint.innerHTML=tip
  $('tint').className=h.flash>.15?'hurt':active?g.operator:''
}
export function instruction() {
  return [
    ['move','基础操作','按 A / D、方向键或拖动画面左右移动，角色会自动开火。直接点击雕像、补给桶、倍率门或发光机关即可快速切路。'],
    ['skull','四章突围与终战','每章 6 波（第 3 波精英、第 6 波章末首领），守完 24 波进入零点天井，随机迎战 6 位终极首领之一。'],
    ['arc','流派构筑','第 1 波选核心；第 2、7、13、19 波选普通强化，凑齐 2 张配套即可成型。第 8 波可放弃稀有牌转流（图鉴支持双卡反查）。'],
    ['thunder','流派大招','流派成型后自动解锁，满配后全面进化。视野内有怪即自动充能放招；专武让流派大招伤害 +12%，雕像印记让自然充能提速 15%。'],
    ['crown','路边雕像与印记','打破两侧雕像立即获强力增益与永久印记（未打完次数跨波保留，每章第 1、4 波补新像）。3 张配套 + 专武 + 对应印记即满配。'],
    ['split','倍率门与古神像','子弹穿门后增殖（红门需先打满黄条解锁三倍）。每章第 2 波偶遇罕见「古神像」，三路子弹共享破封计数，每破一层都有全局增伤。'],
    ['aim','补给桶与换枪','同排补给桶打爆一个即生效，其余撤走。悬浮武器打满次数自动换装；点左下武器名或按 L 锁定，拿到专武时自动锁定。'],
    ['crown','突围难度','通关普通解锁困难，通关困难解锁地狱；三档通关依次解锁星澜、刻昼、绯璃。困难出现冲锋先锋，地狱双先锋夹击并带追踪地火。'],
    ['bolt','角色大招与试射','按空格或点右下图标开大；第 3、6、9 波解锁高阶角色。试射场按 1–9 换人、Q/E 换枪，点「自选试射」可单练任意首领与流派。'],
    ['aim','悬赏与战区支援','每章第 4 波选战区支援，第 5 波可接悬赏：全歼 3 名金标追猎者赢勋章、换牌、20 生命与 1 万分。末次选牌后多余换牌自动转 30 能量。'],
    ['rapid','精准闪避与破绽','红区落地前 0.5 秒闪出即触发精准闪避，获 15 能量和 2.5 秒 +35% 射速反击；击碎首领发光弱点可打出 +35% 易伤破绽。'],
    ['bolt','天井过载反击','终战打满 75 秒开启过载：破弱点、引铁拳对撞或精准闪避后，下一发命中首领额外削去其 5% 最大生命（冷却 5 秒）。'],
    ['skull','自动存档与无尽','突围和无尽每波结束自动保存，刷新后点「继续游戏」续打。通关可带整套装备续战第 25 波；直达无尽从零开打、分开计分。']
  ].map(([key,label,desc])=>'<div class="helpRow"><i>'+icon(key)+'</i><div><strong>'+label+'</strong><br>'+desc+'</div></div>').join('')
}
function goal(g,p,key){
  const done=g.run&&g.run.completed.includes(key)
  const progress=masteryProgress(g,key)
  const state=done?'已达成':g.run?'专精':'练习'
  return '<small class="trialGoal">'+state+' · '+p.title+'　'+p.quest+
    (progress?'<b>'+progress+'</b>':'')+'</small>'
}
function loadout(g){
  const f=g.flow,p=f.plan,d=g.divine
  const god=d.id>=0?'<p style="color:'+d.god.ink+'">古神·'+d.god.name+'　'+format(d.hits)+' / '+format(d.total)+
    '　'+(d.stage===3?d.god.move+' ×'+d.remaining:'破封 '+d.stage+'/3')+'<br>'+goal(g,d.god,d.id)+'</p>':''
  if(!p)return god
  const branch=f.formed&&p.branches[f.path]
  const label=f.full?'满配':branch?branch[0]:f.formed?'成型':'配套 '+buildStage(g)+'/3'
  const status='<div class="ability"><strong>'+p.name+'流 · '+p.core+'　'+label+'</strong><br>'+p.intro+
    (f.formed&&p.formed?'<br>'+p.formed:'')+(branch?'<br>'+branch[0]+'：'+branch[1]:'')+
    '<br>'+(f.weapon?'◆ ':'◇ ')+p.gear+'　'+(f.seal?'◆ ':'◇ ')+p.monument+
    (f.weapon?'<br>专武：'+p.bonus:'')+(f.seal?'<br>印记：'+p.token:'')+(f.full?'<br>满配：'+p.final:'')+'<br>'+goal(g,p,f.id)+'</div>'
  const a=f.awake,r=a.record,skill=a.art
  const ability='<div class="artDetail" style="--ink:'+skill.ink+'"><strong>'+skill.name+' · '+
    (f.full?'满配进化':f.formed?'已成型':'配套 2 张解锁')+'</strong><p>'+skill.formed+(f.full?' '+skill.full:'')+'</p>'+
    (f.formed?'<small>充能加速：'+skill.trigger+'</small>':'')+
    (r.casts?'<div>发动 '+r.casts+' 次　单次最高 '+format(r.peak)+' 伤害<br>流派大招累计 '+format(r.damage)+' 伤害　击杀 '+format(r.kills)+' 敌</div>':'')+'</div>'
  return ability+status+god
}
export function inventory(g) {
  const abilities=[...g.build].map(key=>'<span style="color:'+cards[key][2]+'">'+cards[key][0]+'</span>').join('')
  const hero=heroes[g.operator]
  const used=g.operator==='phoenix' && g.reviveUsed ? '（已用）':''
  const ability='<div class="ability"><i aria-hidden="true" class="face '+g.operator+'"></i><strong>'+hero.name+' · '+hero.skill+'　'+g.skillDuration+' 秒</strong><br>'+hero.description+'<br>被动　'+hero.passive+used+'</div>'
  const combos=links.filter(l=>l.keys.every(k=>g.build.has(k))).map(l=>'<div class="linkNote">'+l.name+' · '+l.effect+'</div>').join('')
  const support=supports.find(s=>s.id===g.support)
  const order=g.boss?g.boss.name+(g.boss.windup?' · '+g.boss.skill:''):
    g.route.hunt?'追猎者 '+g.route.claimed+' / '+g.route.hunts.length:g.run?g.route.desc[0]:'首领连战'
  const status=g.mode==='range'?'':'<p>'+g.route.sector.name+'　'+order+(support?'　'+support.name:'')+'</p>'
  const prizes=coreKeys.map(k=>{
    const m=g.cores.slots.find(t=>t && t.type===k)
    if(!m && !g.cores[k]) return ''
    const progress=m?(m.max-m.hp)+' / '+m.max+' 击':rewardStatus(g.cores,k)
    const meta=cores[k]
    const time=(meta.high?'黄金雕像 · ':'')+(m && !meta.art?seconds(k)+' 秒 · ':'')
    return '<p><b style="color:'+meta.color+'">'+(g.flow.title(k)||meta.name)+'　'+progress+'</b><br>'+time+meta.description+'</p>'
  }).join('')
  const flow=loadout(g)
  const weapon=g.mount?'<p><strong>'+(g.flow.weapon?g.flow.plan.gear:arsenal[g.mount].name)+'　</strong>'+arsenal[g.mount].note+'</p>':''
  const stats='<p class="fireStats">弹道 ×'+g.shots+'　威力 '+(Math.round(g.power*10)/10)+'　射速 '+Math.round(g.rate)+'/秒<br>僚机 ×'+g.level.drone+'　穿透 '+g.level.pierce+'　爆裂 '+g.level.blast+'</p>'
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
      const p=schools[id],hidden=!p.branches.length
      const rank=1+Number(g.flow.stamps.includes(p.relic))+Number(g.mount===p.weapon)+
        3*Number(hidden)+6*Number(!prefs.completed.includes(id))
      if(rank<=best)continue
      best=rank
      const name=hidden?'第 8 波转流 · '+p.core:p.core+' · '+p.branches[path][0]
      output='<p class="linkNote">下局试试「'+name+'」<br>'+cards[a][0]+' ＋ '+cards[b][0]+'　'+p.hook+'</p>'
    }
  }
  return output
}
function lastStrike(g){
  const {move,trial}=g.downfall
  if(!trial)return '<p class="lastStrike"><b>场地伤害 · '+move+'</b><br>红区出现时，及时移到没有红标的一路。</p>'
  const {arena,index,phase}=trial,final=arena===4
  const unit=final?rivals[index]:chapters[arena].units[index]
  const tip=final?unit.phases[phase][1]:index===7?chapters[arena].phases[phase][2]:unit.tip
  return '<p class="lastStrike"><b>最后一击 · '+unit.name+'　'+(move||'近身撞击')+'</b><br>'+tip+'</p>'
}
export function result(g,best,prefs) {
  if(g.gauntlet) {
    const times=g.splits.map((end,i)=>{
      const seconds=end-(i?g.splits[i-1]:0)
      return '<span>'+profile(i+1).name+'<b>'+seconds.toFixed(2)+'s</b></span>'
    }).join('')
    return '<div class="clockResult"><b>'+stopwatch(g.duelTime)+'</b>'+(best?'刷新最快纪录':'累计交战用时')+'</div><div class="splits">'+times+'</div><p>精准闪避 '+g.dodges+' 次　·　最高连杀 '+g.maxCombo+'</p>'
  }
  const stats=[[g.runKills,'击杀'],[g.maxCombo,'最高连杀'],[runScore(g),'得分']]
  const f=g.flow
  const suggestion=g.downfall?lastStrike(g):nextPlan(g,prefs)
  const title=g.run.final?(g.downfall?'首领剩余生命 '+Math.ceil(100*g.boss.hp/g.boss.max)+'%':'终战 · '+rivals[g.run.finalist].name):
    g.canSettle?'无尽 · 已守至第 '+g.cleared+' 波':g.route.sector.name
  const trial=g.downfall&&g.downfall.trial
  const badge=trial?enemyArt(trial.arena,trial.index):g.run.final?enemyArt(4,g.run.finalist):''
  const art=f.awake.record
  const power=art.casts?'<small>'+f.awake.art.name+' ×'+art.casts+
    '　最高单次 '+format(art.peak)+' 伤害</small>':''
  const honours=g.run.completed.map(key=>typeof key==='number'?gods[key].title:schools[key].title)
  const summary='<div class="runSummary">'+badge+'<div><strong>'+title+'</strong><span>'+heroes[g.operator].name+
    '　'+f.plan.name+'流 · '+(f.full?'满配':f.formed?'成型':f.plan.core)+(g.divine.stage===3?'　古神·'+g.divine.god.name:'')+
    '</span>'+power+(honours.length?'<small>本局专精 · '+honours.join('、')+'</small>':'')+'</div></div>'
  return summary+'<div class="stats">'+stats.map(([n,name])=>'<div><b>'+format(n)+'</b>'+name+'</div>').join('')+'</div><p>打破雕像 '+g.cores.collected+' 座　·　悬赏 '+g.completed+' 次　·　精准闪避 '+g.dodges+' 次<br>'+(best?'刷新最高分！　':'')+'坚持了 '+Math.floor(g.runTime/60)+' 分 '+Math.floor(g.runTime%60)+' 秒</p>'+suggestion
}
