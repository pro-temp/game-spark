import { page, common, banners, numberText, mastery, statusText, orderText, meterText } from './copy.js'
import { measurementSeconds } from './game.js'
import { buildStage } from './campaign.js'
import { chapters } from './atlas.js'
import { lane } from './gates.js'

const id=k=>document.getElementById(k)
const set=(node,value)=>{if(node.textContent!==value)node.textContent=value}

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
      if(!f.g.exercise)return statusText.bank(f.bank,f.seal?8:3)
      const hp=Math.ceil(f.g.hero.hp),guard=Math.ceil(f.awake.record.guard)
      return guard?statusText.guarded(hp,guard):statusText.health(hp)
    }
    case 'rage':return f.g.exercise?statusText.health(Math.ceil(f.g.hero.hp)):statusText.rage(Math.round((f.damage-1)*100))
    case 'ward':return s.shield?statusText.shield:statusText.reflect
    case 'pulse':return statusText.pulse(Math.min(s.count,18))
    case 'elements':return mastery.elements[s.turn%3]+' '+Math.min(s.count,6-(s.coil||0))+'/'+(6-(s.coil||0))
    case 'hunt':return s.mark?statusText.critical:statusText.hunt
    case 'dash':return f.until('dash')?statusText.fast:statusText.distance(Math.floor(s.count))
    case 'cut':return s.start&&f.until('slash')?statusText.slash:statusText.cut
    case 'surge':return s.orbs?statusText.orbs(s.orbs):statusText.casts(s.casts)
    case 'sentry':return statusText.sentry(s.posts.length+Number(f.until('wing'))+2*f.awake.tier)
    case 'seeker':return statusText.missiles(s.double?4:2)
    case 'charge':return s.stored?statusText.charged:Math.floor(100*s.heat/(f.seal?1.35:1.6))+'%'
    case 'rail':return statusText.pierce(s.count%5)
    case 'volley':return f.formed?statusText.wings:statusText.volley
    case 'prism':return s.stored?statusText.release:statusText.prism(s.charges)
    case 'traps':return statusText.traps(s.mines.length)
    case 'ice':return s.frozen?statusText.frozen:statusText.aim
    case 'fuse':return s.fuse?statusText.fuse:statusText.search
    case 'burn':return statusText.burn(f.stats.transfers||0)
    case 'well':return s.well?statusText.pull:statusText.charging
    case 'hangar':return f.g.skillLeft?statusText.holding:s.supportUntil>f.now?statusText.return:statusText.deploy
    case 'fireline':return statusText.wire(s.mines.length)
    case 'rampart':return f.until('primed')?statusText.wall:statusText.readyWall
    case 'circuit':return f.until('fence')?statusText.fence:s.start&&s.start.until>f.now?statusText.opposite:statusText.statue
    case 'rhythm':return statusText.rhythm(s.combo)
    case 'lotus':return statusText.lotus(s.count)
  }
}
function blessing(d){
  if(d.stage<3)return numberText(d.hits)+' / '+numberText(d.total)
  return '●'.repeat(d.remaining)+'○'.repeat(3-d.remaining)+'　+50%'
}
function trial(g){
  const p=g.exercise,f=g.flow,b=g.boss
  if(!p)return ''
  if(!g.measure&&b&&b.encounter){
    const phase=b.elite?'':['Ⅰ','Ⅱ','Ⅲ'][b.windup?b.attackPhase:b.stage]+' '
    return b.name+' · '+phase+Math.ceil(b.hp*100/b.max)+'%'+(b.cue&&b.windup?'　'+b.cue:'')
  }
  if(p.type==='flow')return common.school(f.plan.name)+' · '+(f.full?page.full:f.formed&&!f.plan.hidden?f.plan.branches[f.path][0]:f.formed?page.formed:page.basic)+'　'+status(f)
  if(p.type==='enemy'&&p.index<6)return common.trial+' · '+chapters[p.arena].units[p.index].name
  if(p.type==='god')return (g.divine.stage===3?g.divine.god.move:common.divine(g.divine.god.name))+'　'+blessing(g.divine)
  return g.finishing?banners.defeated:meterText.done
}
function scoreBoard(g){
  const {measure,exercise:p}=g
  const seconds=measure.done?measurementSeconds:Math.max(.01,g.time)
  const mean=Math.round(measure.damage/seconds)
  const ratio=measure.done&&p.level>1&&p.scores[0]?' · '+(mean/p.scores[0]).toFixed(2)+'×':''
  set(id('measureTime'),measure.done?meterText.average(measurementSeconds)+ratio:(meterText.left(Math.ceil(measurementSeconds-seconds))))
  const portion=Math.round(100*measure.art/Math.max(measure.damage,1))
  set(id('measureHit'),meterText.direct(portion))
  const cells=id('measureLevels').children
  for(let i=0;i<3;i++){
    const now=i===p.level-1
    const value=now?mean:p.scores[i]
    set(cells[i].lastElementChild,value||now?numberText(value):'—')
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
  const extra=note&&(note.heal?statusText.heal(Math.round(note.heal)):
    note.protected?statusText.barrier(Math.ceil(note.protected)):note.energy?statusText.refund(Math.round(note.energy)):
    note.kills>2?statusText.kills(note.kills):'')
  const text=extra||(result?statusText.damage(numberText(Math.round(hit.damage))):hot?statusText.casting:charge===1?statusText.ready:Math.floor(charge*100)+'%')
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
  set(id('measureToggle'),g.measure?meterText.back:page.measure)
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
    const name=d.stage===3?d.god.move:common.divine(d.god.name)
    set(track.firstElementChild.firstElementChild,name)
    set(track.firstElementChild.lastElementChild,blessing(d))
    track.lastElementChild.firstElementChild.style.transform='scaleX('+(d.hits/d.total).toFixed(5)+')'
    track.classList.toggle('released',d.stage===3)
  }
  const el=id('flowState')
  el.hidden=!f.plan
  if(f.plan){
    const p=f.plan,name=f.full?page.full:f.formed?(!p.hidden?p.branches[f.path][0]:page.formed):buildStage(g)+'/3'
    set(el,p.name+' · '+name+'　'+status(f))
    el.classList.toggle('full',f.full)
  }
}

export function currentOrder(g){
  if(!g.run)return ''
  const q=g.route,k=lane(g.hero.x),clock=g.waveTime
  const danger=g.danger[0]
  if(danger&&danger.description)return orderText.leave(danger.description)
  if(q.power[k])return orderText.powers[q.index]+'　'+common.timer(q.power[k].toFixed(1))
  const n=q.nodes[0]
  if(n&&n.kind==='field'&&n.age<2.6){
    return orderText.devices[q.index]
  }
  if(g.gates.s&&g.gates.row[k].cut>0)return orderText.cut
  if(clock<3&&g.wave>1&&!g.boss)return q.desc[0]
  return ''
}
