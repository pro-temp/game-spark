import { measurementSeconds } from './game.js'
import { buildStage } from './campaign.js'
import { chapters } from './atlas.js'
import { lane } from './gates.js'

const id=k=>document.getElementById(k)
const set=(node,value)=>{if(node.textContent!==value)node.textContent=value}
const number=n=>n.toLocaleString('en-US')
const labName=['基础','成型','满配']

export function instruments(){
  id('wave').parentElement.insertAdjacentHTML('beforeend',
    '<div id="sealTrack" hidden><div><span></span><b></b></div><div class="sealMeter"><i></i></div></div>')
  id('hud').insertAdjacentHTML('beforeend',
    '<div id="artState" hidden><div><b></b><span></span></div><i></i></div>')
  id('hud').insertAdjacentHTML('beforeend','<div id="fireboard"><div id="flowState" hidden></div></div>')
  id('fireboard').append(id('power'))
}

function status(f){
  const s=f.state
  switch(f.id){
    case 'blood':{
      if(!f.g.exercise)return '血库 '+f.bank+'/'+(f.seal?8:3)
      const hp=Math.ceil(f.g.hero.hp),guard=Math.ceil(f.awake.record.guard)
      return guard?'生命 '+hp+' 盾 '+guard:'生命 '+hp
    }
    case 'rage':return f.g.exercise?'生命 '+Math.ceil(f.g.hero.hp):'狂热 +'+Math.round((f.damage-1)*100)+'%'
    case 'ward':return s.shield?'护盾 ×1':'反震'
    case 'pulse':return '横波 '+Math.min(s.count,18)+'/18'
    case 'elements':return ['雷','冰','火'][s.turn%3]+' '+Math.min(s.count,6-(s.coil||0))+'/'+(6-(s.coil||0))
    case 'hunt':return s.mark?'标记必暴':'搜索重甲'
    case 'dash':return f.until('dash')?'加速中':Math.floor(s.count)+' / 5 米'
    case 'cut':return s.start&&f.until('slash')?'换路连斩':'命中两路'
    case 'surge':return s.orbs?'能量球 ×'+s.orbs:'大招 ×'+s.casts
    case 'sentry':return '哨塔 ×'+(s.posts.length+Number(f.until('wing'))+2*f.awake.tier)
    case 'seeker':return s.double?'导弹 ×4':'导弹 ×2'
    case 'charge':return s.stored?'已蓄满':Math.floor(100*s.heat/(f.seal?1.35:1.6))+'%'
    case 'rail':return '穿透 '+s.count%5+'/5'
    case 'volley':return f.formed?'双翼':'轮射'
    case 'prism':return s.stored?'换路释放':'折射 '+s.charges+'/6'
    case 'traps':return '莲雷 ×'+s.mines.length
    case 'ice':return s.frozen?'冰冻中':'索敌'
    case 'fuse':return s.fuse?'已贴弹':'寻敌'
    case 'burn':return '传火 ×'+(f.stats.transfers||0)
    case 'well':return s.well?'吸怪中':'充能中'
    case 'hangar':return f.g.skillLeft?'驻守中':s.supportUntil>f.now?'返航':'开大部署'
    case 'fireline':return '引信 ×'+s.mines.length
    case 'rampart':return f.until('primed')?'换路建墙':'冰墙就绪'
    case 'circuit':return f.until('fence')?'电网冷却':s.start&&s.start.until>f.now?'打另一侧':'点亮雕像'
    case 'rhythm':return '连拍 ×'+s.combo
    case 'lotus':return '血莲 ×'+s.count
  }
}
function blessing(d){
  if(d.stage<3)return number(d.hits)+' / '+number(d.total)
  return '●'.repeat(d.remaining)+'○'.repeat(3-d.remaining)+'　+50%'
}
function trial(g){
  const p=g.exercise,f=g.flow,b=g.boss
  if(!p)return ''
  if(!g.measure&&b&&b.encounter){
    const phase=b.elite?'':['Ⅰ','Ⅱ','Ⅲ'][b.windup?b.attackPhase:b.stage]+' '
    return b.name+' · '+phase+Math.ceil(b.hp*100/b.max)+'%'+(b.cue&&b.windup?'　'+b.cue:'')
  }
  if(p.type==='flow')return f.plan.name+'流 · '+(f.full?labName[2]:f.formed&&f.plan.branches.length?f.plan.branches[f.path][0]:f.formed?labName[1]:labName[0])+'　'+status(f)
  if(p.type==='enemy'&&p.index<6)return '试射 · '+chapters[p.arena].units[p.index].name
  if(p.type==='god')return (g.divine.stage===3?g.divine.god.move:'古神·'+g.divine.god.name)+'　'+blessing(g.divine)
  return g.finishing?'首领击破':'已完成挑战 · 可重新召唤'
}
function scoreBoard(g){
  const {measure,exercise:p}=g
  const seconds=measure.done?measurementSeconds:Math.max(.01,g.time)
  const mean=Math.round(measure.damage/seconds)
  const ratio=measure.done&&p.level>1&&p.scores[0]?' · '+(mean/p.scores[0]).toFixed(2)+'×':''
  set(id('measureTime'),measure.done?measurementSeconds+' 秒均值'+ratio:('秒伤 · 剩 '+Math.ceil(measurementSeconds-seconds)+' 秒'))
  const portion=Math.round(100*measure.art/Math.max(measure.damage,1))
  set(id('measureHit'),'流派直伤 '+portion+'%')
  const cells=id('measureLevels').children
  for(let i=0;i<3;i++){
    const now=i===p.level-1
    const value=now?mean:p.scores[i]
    set(cells[i].lastElementChild,value||now?number(value):'—')
    cells[i].classList.toggle('selected',now)
  }
}
function signature(g){
  const f=g.flow,a=f.awake,el=id('artState')
  const lab=g.mode==='range'
  const parent=id(lab?'rangeLog':'fireboard')
  if(el.parentNode!==parent)parent.append(el)
  el.hidden=!f.formed||!a.tier
  if(el.hidden)return
  const {cast,art,charge,note}=a
  const hit=cast||note
  const hot=!!cast
  const row=el.firstElementChild
  const result=hit&&hit.damage>=1
  el.style.setProperty('--ink',art.ink)
  el.classList.toggle('charged',a.tier===2)
  el.classList.toggle('playing',hot)
  el.classList.toggle('feeding',a.flash>0)
  set(row.firstElementChild,art.name)
  const extra=note&&(note.heal?'回复 '+Math.round(note.heal):
    note.protected?'屏障 +'+Math.ceil(note.protected):note.energy?'返能 +'+Math.round(note.energy):
    note.kills>2?'击破 '+note.kills:'')
  const text=extra||(result?number(Math.round(hit.damage))+' 伤害':hot?'发动中':charge===1?'已就绪':Math.floor(charge*100)+'%')
  set(row.lastElementChild,text)
  el.lastElementChild.style.transform='scaleX('+charge.toFixed(3)+')'
}
function training(g){
  const p=g.exercise
  const tools=id('flowTools')
  id('rangeLog').hidden=!p
  id('measureBoard').hidden=!g.measure
  id('range').classList.toggle('testing',!!g.measure)
  tools.hidden=!p||p.type!=='flow'
  if(!p)return
  set(id('trialText'),trial(g))
  if(tools.hidden)return
  tools.style.setProperty('--ink',g.flow.awake.art.ink)
  const n=g.flow.full?3:g.flow.formed?2:1
  for(const b of tools.firstElementChild.children){
    const on=String(n===Number(b.dataset.tier))
    if(b.getAttribute('aria-pressed')!==on)b.setAttribute('aria-pressed',on)
  }
  set(id('measureToggle'),g.measure?'回尸群':'测伤靶')
  if(g.measure)scoreBoard(g)
}
export function instrumentsTick(g){
  const f=g.flow,d=g.divine
  signature(g)
  if(g.mode==='range'){training(g);return}
  const track=id('sealTrack')
  track.hidden=d.id<0
  if(d.id>=0){
    track.style.setProperty('--ink',d.god.ink)
    const name=d.stage===3?d.god.move:'古神·'+d.god.name
    set(track.firstElementChild.firstElementChild,name)
    set(track.firstElementChild.lastElementChild,blessing(d))
    track.lastElementChild.firstElementChild.style.transform='scaleX('+(d.hits/d.total).toFixed(5)+')'
    track.classList.toggle('released',d.stage===3)
  }
  const el=id('flowState')
  el.hidden=!f.plan
  if(f.plan){
    const p=f.plan,name=f.full?'满配':f.formed?(p.branches.length?p.branches[f.path][0]:'成型'):buildStage(g)+'/3'
    set(el,p.name+' · '+name+'　'+status(f))
    el.classList.toggle('full',f.full)
  }
}

export function currentOrder(g){
  if(!g.run)return ''
  const q=g.route,k=lane(g.hero.x),clock=g.waveTime
  const danger=g.danger[0]
  if(danger&&danger.description)return danger.description+' · 离开红区'
  if(q.power[k])return ['绞盘拦怪','排水退潮','冷却破甲','星钉定身'][q.index]+'　'+q.power[k].toFixed(1)+'s'
  const n=q.nodes[0]
  if(n&&n.kind==='field'&&n.age<2.6){
    return ['射亮绞盘 · 拦住这一路的敌人','射亮排水泵 · 逼出水下敌人','打碎冷却罐 · 降温脆化铁甲','射亮星钉 · 定住同路敌人'][q.index]
  }
  if(g.gates.s&&g.gates.row[k].cut>0)return '倍率门被夹断 · 射黄色闸臂解封'
  if(clock<3&&g.wave>1&&!g.boss)return q.desc[0]
  return ''
}
