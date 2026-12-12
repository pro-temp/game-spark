import { heroes, heroIds, champions, canDeploy, SKILL_SECONDS } from './heroes.js'
import { arsenal } from './armory.js'
import { clamp } from './game.js'
import { perks, cards, rare } from './loot.js'
import { icon } from './icons.js'
import assault from '../assets/ult-assault.webp'
import frost from '../assets/ult-frost.webp'
import guard from '../assets/ult-guard.webp'
import volt from '../assets/ult-volt.webp'
import phoenix from '../assets/ult-phoenix.webp'
import eclipse from '../assets/ult-eclipse.webp'
import { profile } from './boss-patterns.js'

export const $=id=>document.getElementById(id)
export const format=n=>Math.round(n).toLocaleString('en-US')
const touch=matchMedia('(pointer: coarse)').matches
const set=(el,value)=>{const text=String(value); if(el.textContent!==text)el.textContent=text}
const bar=(el,value)=>{el.style.transform='scaleX('+clamp(value,0,1).toFixed(3)+')'}

export function showProgress(cleared) {
  set($('bestWave'),cleared?'已过 '+cleared+' 波':'')
  const count=champions.filter(id=>canDeploy(id,cleared)).length
  set($('rankCount'),count+' / '+champions.length)
  for (const button of $('squad').children) {
    const id=button.dataset.operator, hero=heroes[id]
    const locked=!canDeploy(id,cleared)
    button.classList.toggle('locked',locked)
    const goal=locked?'通关第 '+hero.unlock+' 波解锁，可试用':hero.role+' · '+hero.skill
    button.title=button.dataset.key+'　'+hero.name+'　'+goal
    button.setAttribute('aria-label',hero.name+'，'+goal)
  }
}

export function revealHero(id,cleared,unlocked,active) {
  const hero=heroes[id], wave=hero.unlock
  const enemy=profile(wave/3).name
  const section=$('reveal')
  section.style.setProperty('--accent',hero.color)
  section.classList.toggle('earned',unlocked)
  // Share the decoded cut-in rather than storing a second full-size asset.
  section.querySelector('.revealArt').replaceChildren($('cutin').querySelector('img.'+id).cloneNode())
  $('revealKicker').innerHTML=icon(unlocked?'crown':'lock')+(unlocked?'高阶主角已解锁':'高阶主角预览')
  set($('revealName'),hero.name)
  set($('revealRole'),hero.role+'　威力 +'+hero.bonus+'%')
  $('revealSkill').innerHTML=icon(hero.icon)+hero.skill
  set($('revealDesc'),hero.description)
  set($('revealPassive'),'被动　'+hero.passive)
  set($('revealGoal'),unlocked?'已击败「'+enemy+'」 · 换人保留装备，技能充满':
    '击败「'+enemy+'」解锁　'+cleared+' / '+wave+' 波')
  bar($('revealTrack').firstElementChild,Math.min(1,cleared/wave))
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
}
export function decorate() {
  const art={assault,frost,guard,volt,phoenix,eclipse}
  for (const id of heroIds) {
    const image=new Image()
    image.src=art[id]
    image.alt=''
    image.className=id
    $('cutin').querySelector('.cut-hero').append(image)
  }
  $('squad').innerHTML=heroIds.map((id,i)=>{
    const hero=heroes[id]
    const badge=hero.unlock ? '<small>'+icon('lock')+hero.unlock+'波</small>':''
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
export function draft(g) {
  const bossReward=g.picks.some(key=>rare.includes(key))
  set($('upcoming'),heroes[g.operator].name+'　'+(g.mode==='story'?'突围':'无尽')+'  /  第 '+g.wave+' 波　'+g.horde[0])
  set($('chooseTitle'),g.wave===1?'选择初始强化':bossReward?'夺取首领能力':'选择下一项强化')
  $('cards').innerHTML=g.picks.map((key,i)=>{
    const [title,image,color,desc]=cards[key]
    return '<button class="choice" style="--color:'+color+'" data-card="'+i+'"><div class="choiceArt"><i>'+icon(image)+'</i><b>'+(i+1)+'</b></div><div class="choiceText"><strong>'+title+'</strong><p>'+desc+'</p></div></button>'
  }).join('')
  const hint=g.wave===1 ? (touch?'拖动屏幕左右移动，自动开火':'按 A / D 或拖动鼠标左右移动，自动开火') :
    g.bossWave ? '首领即将出现，提前躲开红色区域' : '打碎一个补给桶后，赶快抢下加速的其他桶'
  $('draftTip').innerHTML=(touch?'点选一张强化卡':'点选卡牌或按 <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>')+'　·　'+hint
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
export function hud(g,fx) {
  cutIn(fx.cutIn,g.hero.x)
  const h=g.hero, b=g.boss
  set($('score'),format(g.score))
  set($('kills'),format(g.kills))
  set($('life'),h.hp)
  const armor=g.shields ? '护盾 ×'+g.shields : ''
  set($('armor'),g.operator==='phoenix' && !g.reviveUsed ? '涅槃 '+armor : armor)
  bar($('hp'),h.hp/100)
  const wave='第 '+g.wave+(g.mode==='story'?' / 6':'')+' 波'
  set($('wave'),b ? b.name+'　'+(b.windup ? b.skill:Math.ceil(b.hp/b.max*100)+'%') : wave)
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
  set($('boostText'),active ? Math.ceil(g.skillLeft)+'s' : hero.short)
  fury.style.setProperty('--fill',level.toFixed(1)+'%')
  fury.classList.toggle('ready',level>=100&&!active)
  fury.classList.toggle('active',active)
  set($('energy'),active ? g.skillLeft.toFixed(1)+'s' : level>=100 ? hero.short : Math.floor(level)+'%')
  const tag=$('power')
  const l=g.level, values=[g.shots,Math.round(g.power*10)/10,Math.round(g.rate),l.drone,l.pierce,l.blast]
  const buff=g.amp>0?'强攻 '+Math.ceil(g.amp)+'s':g.haste>0?'极速 '+Math.ceil(g.haste)+'s':''
  const stamp=values.join(',')+g.mount+buff
  if (tag.dataset.stamp!==stamp) {
    tag.dataset.stamp=stamp
    tag.innerHTML=(g.mount?'<span class="gunTitle" style="color:'+arsenal[g.mount].color+'">'+arsenal[g.mount].name+'</span>':'')+['split','power','rapid','drone','pierce','blast'].map((key,i)=>{
      const p=perks[key]
      return values[i] ? '<span style="color:'+p.color+'">'+icon(p.icon)+'<b>'+values[i]+'</b></span>':''
    }).join('')+(buff?'<span style="color:#f6de52">'+buff+'</span>':'')
  }
  const banner=$('banner')
  banner.hidden=!fx.title || !!fx.cutIn && !g.finishing
  if (fx.title) {
    set(banner.firstElementChild,fx.title.title)
    set(banner.lastElementChild,fx.title.sub)
    banner.style.color=fx.title.color
    banner.style.opacity=clamp(fx.title.t*3,0,1)
  }
  const hint=$('hint')
  hint.hidden=g.time>7.4 && !(g.gates.s>0 && g.wave<=2)
  if (!hint.hidden) {
    const text=g.gates.s>0 ? '左右选门　·　打满黄条，红门变蓝' : g.time<3.25 ? (touch?'按住拖动　左右移动':'<kbd>A</kbd><kbd>D</kbd> 左右移动　·　自动开火') : '命中悬浮武器，打满次数自动换枪'
    if(hint.innerHTML!==text) hint.innerHTML=text
  }
  $('tint').className=h.flash>.15?'hurt':active?g.operator:''
}
export function instruction() {
  return [
    ['move','左右移动','按 A / D、方向键，或按住画面左右拖动。士兵会自动向前射击。'],
    ['split','瞄准补给桶','数字归零立即升级，剩余的桶会加速。带黄黑条纹的引爆桶可以炸飞尸群。'],
    ['aim','换装武器','射击悬浮武器。先打满次数的那把会飞到手上，保留当前强化。'],
    ['move','弹道门','穿过数字门改变每轮弹数，连续射击可把减号、除号翻成加号、乘号。常规齐射最多 18 发，超出可得分和充能。'],
    ['bolt','角色技能','通关第 3、6、9 波解锁高阶主角。试射场按 1–6 试用全部角色，按空格或点技能开大。'],
    ['skull','突破尸潮','每波选一项强化。每三波有首领，看到红区马上躲开。突围共六波，无尽从第七波起加速变难。']
  ].map(([key,label,desc])=>'<div class="helpRow"><i>'+icon(key)+'</i><div><strong>'+label+'</strong><br>'+desc+'</div></div>').join('')
}
export function inventory(g) {
  const abilities=[...g.build].map(key=>'<span style="color:'+cards[key][2]+'">'+cards[key][0]+'</span>').join('')
  const hero=heroes[g.operator]
  const used=g.operator==='phoenix' && g.reviveUsed ? '（已用）':''
  const ability='<div class="ability"><strong>'+hero.name+' · '+hero.skill+'　'+g.skillDuration+' 秒</strong><br>'+hero.description+'<br>被动　'+hero.passive+used+'</div>'
  return ability+(g.mount?'<strong>'+arsenal[g.mount].name+'　</strong>'+arsenal[g.mount].note:'')+'<div class="current">'+abilities+'</div><p>弹道 ×'+g.shots+'　威力 '+(Math.round(g.power*10)/10)+'　射速 '+Math.round(g.rate)+'/秒<br>僚机 ×'+g.level.drone+'　穿透 '+g.level.pierce+'　爆裂 '+g.level.blast+'</p>'
}
export function result(g,best) {
  const stats=[[g.kills,'击杀'],[g.maxCombo,'最高连杀'],[g.score,'得分']]
  return '<div class="stats">'+stats.map(([n,name])=>'<div><b>'+format(n)+'</b>'+name+'</div>').join('')+'</div><p>'+(best?'刷新最高分！　':'')+'坚持了 '+Math.floor(g.time/60)+' 分 '+Math.floor(g.time%60)+' 秒</p>'
}
