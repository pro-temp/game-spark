import {
  page, common, numberText, battleText, codexText, flowGuideText, draftHeadings, forgeText, aidText,
  mutations, draftText, buildText, bountyText, draftHints, escapeHTML as esc
} from './copy.js'
import { heroes } from './heroes.js'
import { campaignName } from './difficulty.js'
import { chapters, rivals } from './atlas.js'
import { schools, families } from './schools.js'
import { arts } from './arts.js'
import { arenaNames, branchPairs, buildStage, campaignLength, matchChoice, ordinaryCards, routeFor, supplyWaves } from './campaign.js'
import { cards, links } from './loot.js'
import { arsenal } from './arsenal.js'
import { cores } from './cores.js'
import { icon } from './icons.js'
import { sceneArt, enemyArt, flowArt, flowInk, pad } from './ui-art.js'

const el=id=>document.getElementById(id)
const paths=branchPairs.map(pair=>pair.map(i=>codexText.cardLetters[i]).join(''))
const forge=[{image:'rapid',...forgeText.quick},{image:'power',...forgeText.heavy}]
const aid=[{image:'heal',...aidText.heal},{image:'aim',...aidText.focus}]
const tones=['#95eeff','#ffc064']
const name=key=>cards[key][0]
const count=n=>numberText(Number(n))
const pathName=(id,path)=>schools[id].hidden?common.school(schools[id].name):schools[id].branches[path][0]
const chips=(g,keys)=>keys.map(k=>'<span class="'+(g.build.has(k)?'inHand':'')+'">'+esc(name(k))+'</span>').join('')
const ordinary=g=>Array.from(g.build).filter(k=>ordinaryCards.includes(k))
const lastSupply=g=>g.wave===supplyWaves[supplyWaves.length-1]
const badge=(key,label)=>'<span class="draftBadge">'+icon(key)+esc(label)+'</span>'

function core(g,id){
  const p=schools[id]
  const group=families.find(f=>f.includes(id,1))[0]
  return {
    color:flowInk(id), art:flowArt(id), label:group,
    title:common.school(p.name), subtitle:p.core+'　→　'+arts[id].name, desc:p.intro,
    bottom:'<div class="draftChips">'+chips(g,p.combo)+'</div>'+
      '<div class="campGear">'+badge('aim',p.gear)+badge('crown',p.monument)+'</div>'
  }
}

function ordinaryCard(g,key){
  const [title,image,color,desc]=cards[key]
  const plan=g.flow.plan
  const n=buildStage(g)
  const pair=links.find(l=>l.keys.includes(key))
  const other=pair && pair.keys.find(k=>k!==key)
  const combo=pair && g.build.has(other)
  const fit=matchChoice(g,key)
  const notes=[]
  if(fit){
    if(!n)notes.push(lastSupply(g)?draftText.last:draftText.weight)
    if(n===1){
      const held=plan.combo.find(k=>g.build.has(k))
      notes.push(draftText.unlock(pathName(g.flow.id,routeFor(held,key).path),arts[g.flow.id].name))
    }
    if(n===2){
      const result=g.flow.weapon&&g.flow.seal?draftText.full:draftText.all
      notes.push(result+(!plan.hidden?draftText.reset:''))
    }
  }
  if(g.wave===7){
    const alt=routeFor(ordinary(g)[0],key)
    if(alt.id!==g.flow.id)notes.push(draftText.pivot(schools[alt.id].name))
  }
  if(combo)notes.push(draftText.link(pair.name,pair.effect))
  else if(other)notes.push(draftText.pair(name(other),pair.name))
  if(!notes.length) notes.push(draftText.independent)
  return {title,image,color,desc,label:fit?draftText.matching:draftText.cross,fit,bottom:notes.map(esc).join('<br>')}
}

function option(g,key,i) {
  const run=g.run
  if(run.kind==='core')return core(g,key)
  if(run.kind==='normal')return ordinaryCard(g,key)
  if(run.kind==='rare'||run.kind==='resupply'){
    const [title,image,color,desc]=cards[key]
    return {title,image,color,desc,label:run.kind==='rare'?draftText.rare:draftHeadings.resupply,
      bottom:esc(run.kind==='rare'?draftText.keep(g.flow.plan.core):key==='stack'?draftText.stack:draftText.instant)}
  }
  if(run.kind==='branch'){
    const p=g.flow.plan, [title,desc]=p.branches[i]
    const pair=branchPairs[i].map(n=>p.combo[n])
    return {title,desc,image:cards[pair[0]][1],color:flowInk(g.flow.id),label:draftText.branch(paths[i]),
      subtitle:i===g.flow.path?draftText.current:'',bottom:'<div class="draftChips">'+chips(g,pair)+'</div>'}
  }
  if(run.kind==='support'){
    const {title,desc}=chapters[run.arena].support[i]
    return {title,desc,image:i?'bolt':'shield',color:tones[i],label:draftText.support,bottom:esc(draftText.supportTerm)}
  }
  const {image,title,subtitle,desc}=(run.kind==='forge'?forge:aid)[i]
  return {image,title,subtitle,desc,color:tones[i],
    label:run.kind==='forge'?draftText.forge:battleText.support,bottom:esc(run.kind==='forge'?draftText.forgeTerm:draftText.finalTerm)}
}

function choice(g,key,i){
  const o=option(g,key,i)
  return '<button class="campPick'+(o.fit?' matching':'')+'" style="--ink:'+o.color+'" data-card="'+i+'">'+
    '<span class="pickFrame">'+(o.art||'<i>'+icon(o.image)+'</i>')+
      '<b class="pickIndex">'+(i+1)+'</b><span class="pickLabel">'+esc(o.label)+'</span></span>'+
    '<span class="pickText"><span class="pickTitle"><strong>'+esc(o.title)+'</strong>'+(o.subtitle?'<em>'+esc(o.subtitle)+'</em>':'')+'</span>'+
    '<span class="pickDesc">'+esc(o.desc)+'</span><span class="pickFoot">'+o.bottom+'</span></span></button>'
}

// These waves have no card decision. The briefing itself launches the wave.
function briefing(g){
  const {arena,leg,final,finalist,kind}=g.run
  const chapter=chapters[arena]
  const idx=final?finalist:leg===3?6:leg===6?7:leg===5?5:0
  const unit=final?rivals[idx]:chapter.units[idx]
  const label=final?common.ultimate:leg===6?common.guardian:leg===3?draftText.elite:leg===5?draftText.target:draftHeadings.advance
  const title=kind==='advance'?chapter.name:unit.name
  const cue=final?unit.title:kind==='advance'?chapter.sub:unit.move
  const tip=final?unit.fair:kind==='advance'?chapter.relief:leg===3?chapter.elite[1]:leg===6?chapter.beat:unit.tip
  const cost=final?draftText.final:leg===3||leg===6?draftText.engage:draftText.defend
  const art=kind==='advance'?sceneArt(arena):enemyArt(arena,idx)
  return '<button data-card="0" class="campAction '+(kind==='advance'?'landscapeArt':'')+'">'+
    '<span class="actionPhoto">'+art+'</span><span class="actionText"><span class="missionKicker">'+esc(label)+'</span>'+
    '<strong>'+esc(title)+'</strong><em>'+esc(cue)+'</em><span class="pickDesc">'+esc(tip)+'</span>'+
    '<span class="actionGo">'+esc(cost)+icon('chevron')+'</span></span></button>'
}

function pathInfo(g,prefs) {
  const {arena,leg,final}=g.run
  const endless=g.mode==='endless'
  const shifted=endless && g.wave>campaignLength
  const road=(endless?arenaNames.slice(0,4):arenaNames).map((label,i)=>{
    const status=i===arena?'current':g.wave<=campaignLength&&i<arena?'clear':''
    return '<span class="'+status+'"'+(i===arena?' aria-current="step"':'')+'><i>'+(i<4?pad(i+1):icon('skull'))+'</i>'+esc(label)+'</span>'
  })
  el('missionPath').innerHTML=road.join('')
  el('road').innerHTML=final?'<span class="arenaLast">'+icon('crown')+' '+esc(draftText.lastBattle)+'</span>':
    Array.from({length:6},(_,j)=>'<span aria-label="'+esc(draftText.wave(j+1))+'"'+(j===leg-1?' aria-current="step"':'')+
      ' class="'+(j===leg-1?'current':j<leg?'clear':'')+'">'+
      (j===5?icon('skull'):j===2?icon('aim'):j+1)+'</span>').join('')
  const tag=endless?common.endless:campaignName(g)
  const stage=final?draftText.cleared(tag):draftText.stage(tag,pad(g.wave))
  el('upcoming').textContent=heroes[g.operator].name+'　·　'+stage
  const [title,hint,reward]=g.route.desc
  const omen=!endless && arena===3 && g.wave>=19
  const rival=rivals[g.run.finalist]
  const mission=omen&&leg===1?draftText.intel(rival.mechanic,rival.strategy):
    endless&&arena===3&&(leg===1||leg===6)?chapters[arena].cue:hint
  const extra=omen?draftText.rival(rival.name):shifted?draftText.change(mutations[g.run.mutator]):''
  el('missionBrief').innerHTML='<span class="missionName">'+esc(title)+'</span>'+
    '<span class="missionTip">'+esc(mission)+'</span>'+
    (omen?'<button class="lastClue" aria-haspopup="dialog" title="'+esc(draftText.reveal)+'">'+icon('skull')+esc(extra)+icon('chevron')+'</button>':
      extra?'<span class="lastClue">'+icon('bolt')+esc(extra)+'</span>':'')
  if(omen)el('missionBrief').querySelector('button').onclick=()=>previewRival(g.run.finalist)
  el('saveRun').hidden=!g.safePoint
  const leave=el('draftHome')
  const settle=g.canSettle
  const action=settle?draftText.exit:page.home
  if(settle)leave.dataset.settle=draftText.settle
  else delete leave.dataset.settle
  leave.setAttribute('aria-label',action)
  leave.title=draftText.key(action)
  el('chooseTitle').textContent=draftHeadings[g.run.kind]
  const track=el('buildTrack')
  track.disabled=!g.flow.plan
  if(g.flow.plan) {
    const {id,plan,formed,full,path,weapon,seal}=g.flow
    const status=full?page.full:formed?(!plan.hidden?pathName(id,path):draftText.formed):draftText.count(buildStage(g))
    const discovered=prefs.completed.includes(id)
    track.title=draftText.inspect(plan.name)
    track.onclick=()=>showBuild(g)
    track.innerHTML='<strong style="color:'+flowInk(id)+'">'+(discovered?icon('trophy'):'')+esc(common.school(plan.name))+' · '+esc(status)+
      '<span class="trackHint">'+esc(draftText.details)+'</span>'+icon('chevron')+'</strong>'+
      '<span class="draftChips">'+chips(g,plan.combo)+'</span>'+
      '<span class="trackStamps"><i class="'+(weapon?'lit':'')+'" title="'+esc(plan.gear)+'">'+icon('aim')+'</i>'+
      '<i class="'+(seal?'lit':'')+'" title="'+esc(plan.monument)+'">'+icon('crown')+'</i></span>'
  }else{
    track.title=''
    track.onclick=null
    track.textContent=draftText.first
  }
  if(final)return draftText.prepare
  if(g.wave===6)return draftText.second
  if(endless && leg===2)return draftText.upcoming
  if(endless && leg===6)return draftText.end
  return reward
}

const detail=(heading,status,desc,active)=>'<section class="buildItem'+(active?' held':'')+'">'+
  '<h3>'+esc(heading)+'<small>'+esc(status)+'</small></h3><p>'+esc(desc)+'</p></section>'

function branchForecast(g){
  if(g.run.kind!=='normal')return ''
  const {plan,id}=g.flow
  const fitted=plan.combo.filter(k=>g.build.has(k))
  const first=ordinary(g)[0]
  return g.picks.map(k=>{
    const match=matchChoice(g,k)
    if(match&&fitted.length===1){
      const {path}=routeFor(fitted[0],k)
      const [title,effect]=plan.branches[path]
      return detail(name(k),buildText.formed(title),effect+' '+arts[id].name+' · '+arts[id].formed,true)
    }
    if(g.wave===7){
      const alt=routeFor(first,k),p=schools[alt.id]
      const next=!p.hidden?p.branches[alt.path]:[p.core,p.formed]
      return detail(name(k),buildText.change(p.name),p.intro+' '+next[0]+' · '+next[1],false)
    }
    return ''
  }).join('')
}

function showDetails(title,accent,html){
  const dialog=el('buildPreview')
  el('buildTitle').textContent=title
  el('buildDetail').innerHTML=html
  dialog.style.setProperty('--ink',accent)
  el('closeBuild').onclick=()=>dialog.close()
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.showModal()
  dialog.scrollTop=0
}
function previewRival(index){
  const r=rivals[index]
  const stamp='<div class="buildHero">'+enemyArt(4,index)+'<div><strong>'+esc(r.title)+'</strong><p>'+esc(r.clue)+'</p></div></div>'
  const phases=r.phases.map(([name,desc],i)=>detail(name,buildText.phases[i],desc,true))
  showDetails(buildText.clue(r.name),r.accent,stamp+'<div class="buildGrid">'+phases.join('')+detail(r.mechanic,codexText.counter,r.strategy,true)+'</div>')
}
function showBuild(g){
  const {id,plan:p,formed,path,seal,weapon,full,stamps}=g.flow
  const {run,divine}=g
  const branch=formed&&!p.hidden?p.branches[path]:null
  const missing=p.combo.filter(k=>!g.build.has(k)).map(name)
  if(!weapon)missing.push(p.gear)
  if(!seal)missing.push(buildText.imprint(p.monument))
  const required=missing.length?buildText.missing(missing):''
  const equipped=arsenal[g.mount||'base']
  const gun=arsenal[p.weapon],stone=cores[p.relic]
  const slot=g.cores.slots.find(s=>s&&s.type===p.relic)
  const stoneState=seal?buildText.sealed:slot?buildText.hits(count(slot.hp)):buildText.intact
  const current=weapon?buildText.equipped:buildText.current(equipped.name)
  const forgeType=run.forge && forge[run.forge==='quick'?0:1]
  const dual=links.filter(link=>link.keys.every(key=>g.build.has(key)))
  const owned=[...g.build].filter(k=>!p.combo.includes(k))
  const card=k=>detail(name(k),g.build.has(k)?buildText.owned:buildText.pending,cards[k][3],g.build.has(k))
  const move=arts[id]
  let parts=detail(flowGuideText.ultimate(move.name),formed?buildText.active:buildText.needCards,buildText.charge(move.formed,move.trigger),formed)
  parts+=detail(flowGuideText.evolve,full?buildText.active:buildText.inactive,buildText.full(move.full),full)
  parts+=detail(buildText.ready,formed?buildText.active:buildText.needCards,p.formed,formed)
  if(branch)parts+=detail(buildText.branch(branch[0]),buildText.active,branch[1],true)
  parts+=detail(flowGuideText.effect,full?buildText.active:buildText.inactive,required+p.final,full)
  const gunNote=(p.hidden?buildText.prototypeName(gun.name):'')+gun.note
  const stoneNote=(p.hidden?buildText.prototypeName(stone.name):'')+stone.description
  parts+=detail(flowGuideText.gun(p.gear),current,buildText.bonus(gunNote,p.bonus),weapon)
  if(forgeType)parts+=detail(buildText.forge(forgeType.title),buildText.keep,forgeType.desc,true)
  parts+=detail(flowGuideText.statue(p.monument),stoneState,stoneNote,seal)
  parts+=detail(flowGuideText.imprint,seal?buildText.permanent:buildText.earn,buildText.token(p.token),seal)
  if(stamps.length)parts+=detail(buildText.collected,buildText.stamps(stamps.length),
    buildText.effects(stamps.map(k=>k===p.relic?p.monument:cores[k].name)),true)
  if(divine.id>=0)parts+=detail(buildText.god(divine.god.name),buildText.boost(Math.round((divine.boost-1)*100)),
    divine.stage===3?buildText.released(count(divine.remaining)):buildText.progress(count(divine.hits),count(divine.total)),divine.stage>0)
  if(run.aid){
    const supply=aid[run.aid==='aid'?0:1]
    parts+=detail(buildText.final(supply.title),buildText.prepared,supply.desc,true)
  }
  if(run.support>=0&&!run.final){
    const {title,desc}=chapters[run.arena].support[run.support]
    parts+=detail(buildText.support(title),buildText.chapter,desc,true)
  }
  if(g.endlessPower)parts+=detail(cards.stack[0],buildText.stacks(count(g.endlessPower)),buildText.power(14*g.endlessPower),true)
  const list=p.combo.map(card).join('')+owned.map(card).join('')+
    dual.map(link=>detail(buildText.link(link.name),buildText.active,buildText.linkEffect(link.keys.map(name).join(' + '),link.effect),true)).join('')
  const summary='<div class="buildHero">'+flowArt(id)+'<div><strong>'+esc(p.core)+'</strong><p>'+esc(p.intro)+'</p></div></div>'
  const forecast=branchForecast(g)
  const preview=forecast?'<h3>'+esc(buildText.preview)+'</h3><div class="buildGrid">'+forecast+'</div><h3>'+esc(buildText.effectsTitle)+'</h3>':''
  showDetails(buildText.summary(p.name),flowInk(id),summary+preview+'<div class="buildGrid">'+parts+'</div><h3>'+esc(buildText.count(buildStage(g)))+esc(owned.length?buildText.others(owned.length):'')+'</h3><div class="buildGrid">'+list+'</div>')
}

function compare(g,id,path,old){
  const p=schools[id], equipped=g.mount===p.weapon,seal=g.flow.stamps.includes(p.relic)
  let text='<p>'+esc(p.intro)+'</p>'
  if(path>=0){
    text+='<p><strong>'+esc(page.formed)+'</strong>　'+esc(p.formed)+'</p>'
    if(!p.hidden) text+='<p><strong>'+esc(pathName(id,path))+'</strong>　'+esc(p.branches[path][1])+'</p>'
  }
  return '<section style="--ink:'+flowInk(id)+'"><div class="pivotHead">'+flowArt(id)+
    '<span><small>'+esc(old?buildText.preserve:buildText.switch)+'</small><strong>'+esc(common.school(p.name))+'</strong>'+esc(p.core)+'</span></div>'+
    '<div class="draftChips">'+chips(g,p.combo)+'</div>'+text+
    '<div class="previewFit">'+badge('aim',p.gear)+'<em>'+esc(equipped?buildText.equipped:buildText.unequipped)+'</em>'+
    badge('crown',p.monument)+'<em>'+esc(seal?buildText.earned:buildText.intact)+'</em></div></section>'
}

function pivotOffer(g){
  const offer=el('reviewPivot'),dialog=el('pivotPreview')
  const alt=g.run.alternate
  offer.hidden=!alt
  if(!alt){offer.onclick=null;return}
  const p=schools[alt.id]
  offer.innerHTML=icon('swap')+'<strong>'+esc(p.hidden?flowGuideText.secret:buildText.pivot)+' · '+esc(common.school(p.name))+'</strong>'+
    '<span>'+esc(ordinary(g).map(name).join(' + '))+'</span><em>'+esc(buildText.compare)+' '+icon('chevron')+'</em>'
  offer.onclick=()=>{
    el('pivotComparison').innerHTML=compare(g,g.flow.id,g.flow.path,true)+compare(g,alt.id,alt.path,false)
    el('pivot').textContent=buildText.confirm(p.name)
    dialog.showModal()
    el('pivotComparison').scrollTop=0
  }
  el('cancelPivot').onclick=()=>dialog.close()
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onclick=e=>{
    if(e.target.closest('#pivot'))dialog.close()
  }
}

function actions(g,reward){
  const {kind,rolling}=g.run
  const bounty=kind==='bounty'
  const hunt=el('hunt')
  hunt.hidden=!bounty
  if(bounty){
    const prize=g.wave>=19?bountyText.energy:bountyText.card
    hunt.setAttribute('aria-pressed',String(g.route.hunt))
    const score=g.wave>campaignLength && g.run.mutator===2?bountyText.double:bountyText.score
    hunt.querySelector('span').innerHTML='<strong>'+esc(bountyText.kills)+'</strong>'+esc(bountyText.prize(score,prize))
    hunt.lastElementChild.textContent=g.route.hunt?bountyText.accepted:bountyText.accept
  }
  const redraw=el('redraw')
  if(kind==='normal'){
    redraw.disabled=!g.canRedraw
    redraw.lastElementChild.textContent=rolling?bountyText.redrawn:bountyText.redraw(g.redraws)
  }
  pivotOffer(g)
  const tips={
    core:draftHints.core,
    normal:lastSupply(g)?draftHints.last:
      rolling?draftHints.redrawn:g.canRedraw?
      draftHints.redraw:draftHints.none,
    rare:g.run.alternate?draftHints.switch:draftHints.rare,
    branch:draftHints.branch,
    bounty:g.route.hunt?draftHints.accepted:draftHints.bounty,
    resupply:draftHints.resupply
  }
  el('draftHint').textContent=Object.hasOwn(tips,kind)?tips[kind]:reward
}

export function campaignDraft(g,prefs){
  const run=g.run, draft=el('draft')
  if(el('pivotPreview').open)el('pivotPreview').close()
  if(el('buildPreview').open)el('buildPreview').close()
  draft.classList.add('campaign')
  draft.classList.remove('duel')
  draft.dataset.kind=run.kind
  draft.style.setProperty('--front',run.final?rivals[run.finalist].accent:chapters[run.arena].palette)
  el('campaignScene').innerHTML=sceneArt(run.arena)
  el('duelStats').hidden=true
  const reward=pathInfo(g,prefs)
  el('cards').innerHTML=g.picks.length===1?briefing(g):g.picks.map((key,i)=>choice(g,key,i)).join('')
  actions(g,reward)
  draft.scrollTop=0
}
