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
const paths=['AB','AC','BC']
const labels={
  core:'选择流派核心',normal:'选择永久强化',rare:'夺取首领战利品',branch:'确定最终分支',
  support:'选择本章支援',forge:'改造武器位',aid:'预备终战支援',bounty:'高压悬赏',
  advance:'战区简报',encounter:'迎战强敌',final:'终战简报',resupply:'远征补给'
}
const forge=[
  ['rapid','快装','−12%','专武特效间隔缩短 12%，适合依靠连续触发的打法。'],
  ['power','重铸','+18%','专武特效伤害提高 18%，让每次爆发更有力。']
]
const aid=[
  ['heal','急救','+25','终战首次低于 35 生命时，立即恢复 25 生命。'],
  ['aim','聚焦','+20%','终战首次打出破绽后，额外增伤 20%，持续 5 秒。']
]
const tones=['#95eeff','#ffc064']
const mutations=['涌潮提前 3 秒','补给停留缩短 1 秒','悬赏分数翻倍']
const name=key=>cards[key][0]
const count=n=>Number(n).toLocaleString('en-US')
const pathName=(id,path)=>schools[id].branches.length?schools[id].branches[path][0]:schools[id].name+'流'
const chips=(g,keys)=>keys.map(k=>'<span class="'+(g.build.has(k)?'inHand':'')+'">'+name(k)+'</span>').join('')
const ordinary=g=>Array.from(g.build).filter(k=>ordinaryCards.includes(k))
const lastSupply=g=>g.wave===supplyWaves[supplyWaves.length-1]
const badge=(key,label)=>'<span class="draftBadge">'+icon(key)+label+'</span>'

function core(g,id){
  const p=schools[id]
  const group=families.find(f=>f.includes(id))[0]
  return {
    color:flowInk(id), art:flowArt(id), label:group,
    title:p.name+'流', subtitle:p.core+'　→　'+arts[id].name, desc:p.intro,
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
    if(!n)notes.push(lastSupply(g)?'最后一张配套':'后续配套权重 ×1.65')
    if(n===1){
      const held=plan.combo.find(k=>g.build.has(k))
      notes.push('成型 · '+pathName(g.flow.id,routeFor(held,key).path)+'　解锁'+arts[g.flow.id].name)
    }
    if(n===2){
      const result=g.flow.weapon&&g.flow.seal?'达成满配':'配套齐全'
      notes.push(result+(plan.branches.length?' · 可重选分支':''))
    }
  }
  if(g.wave===7){
    const alt=routeFor(ordinary(g)[0],key)
    if(alt.id!==g.flow.id)notes.push('第 8 波可转 '+schools[alt.id].name+'流')
  }
  if(combo)notes.push('激活 '+pair.name+' · '+pair.effect)
  else if(other)notes.push('搭配 '+name(other)+' · '+pair.name)
  if(!notes.length) notes.push('独立生效 · 保留本系效果')
  return {title,image,color,desc,label:fit?'本系配套':'跨流派',fit,bottom:notes.join('<br>')}
}

function option(g,key,i) {
  const run=g.run
  if(run.kind==='core')return core(g,key)
  if(run.kind==='normal')return ordinaryCard(g,key)
  if(run.kind==='rare'||run.kind==='resupply'){
    const [title,image,color,desc]=cards[key]
    return {title,image,color,desc,label:run.kind==='rare'?'首领稀有牌':'远征补给',
      bottom:run.kind==='rare'?'保留 '+g.flow.plan.core:key==='stack'?'本局永久，可叠加':'立即生效'}
  }
  if(run.kind==='branch'){
    const p=g.flow.plan, [title,desc]=p.branches[i]
    const pair=branchPairs[i].map(n=>p.combo[n])
    return {title,desc,image:cards[pair[0]][1],color:flowInk(g.flow.id),label:paths[i]+' 分支',
      subtitle:i===g.flow.path?'当前分支':'',bottom:'<div class="draftChips">'+chips(g,pair)+'</div>'}
  }
  if(run.kind==='support'){
    const [title,desc]=chapters[run.arena].support[i].split(/\s*\/\s*/)
    return {title,desc,image:i?'bolt':'shield',color:tones[i],label:'战区支援',bottom:'本章剩余 3 波生效'}
  }
  const [image,title,subtitle,desc]=(run.kind==='forge'?forge:aid)[i]
  return {image,title,subtitle,desc,color:tones[i],
    label:run.kind==='forge'?'铸造厂改造':'终战储备',bottom:run.kind==='forge'?'换装后保留至本局结束':'抵达零点天井后生效'}
}

function choice(g,key,i){
  const o=option(g,key,i)
  return '<button class="campPick'+(o.fit?' matching':'')+'" style="--ink:'+o.color+'" data-card="'+i+'">'+
    '<span class="pickFrame">'+(o.art||'<i>'+icon(o.image)+'</i>')+
      '<b class="pickIndex">'+(i+1)+'</b><span class="pickLabel">'+o.label+'</span></span>'+
    '<span class="pickText"><span class="pickTitle"><strong>'+o.title+'</strong>'+(o.subtitle?'<em>'+o.subtitle+'</em>':'')+'</span>'+
    '<span class="pickDesc">'+o.desc+'</span><span class="pickFoot">'+o.bottom+'</span></span></button>'
}

// These waves have no card decision. The briefing itself launches the wave.
function briefing(g){
  const {arena,leg,final,finalist,kind}=g.run
  const chapter=chapters[arena]
  const idx=final?finalist:leg===3?6:leg===6?7:leg===5?5:0
  const unit=final?rivals[idx]:chapter.units[idx]
  const label=final?'终极首领':leg===6?'章末首领':leg===3?'精英':leg===5?'重点目标':'战区行动'
  const title=kind==='advance'?chapter.name:unit.name
  const cue=final?unit.title:kind==='advance'?chapter.sub:unit.move
  const tip=final?unit.fair:kind==='advance'?chapter.relief:leg===3?chapter.elite[1]:leg===6?chapter.beat:unit.tip
  const cost=final?'进入终战':leg===3||leg===6?'迎战':'开始防守'
  const art=kind==='advance'?sceneArt(arena):enemyArt(arena,idx)
  return '<button data-card="0" class="campAction '+(kind==='advance'?'landscapeArt':'')+'">'+
    '<span class="actionPhoto">'+art+'</span><span class="actionText"><span class="missionKicker">'+label+'</span>'+
    '<strong>'+title+'</strong><em>'+cue+'</em><span class="pickDesc">'+tip+'</span>'+
    '<span class="actionGo">'+cost+icon('chevron')+'</span></span></button>'
}

function pathInfo(g,prefs) {
  const {arena,leg,final}=g.run
  const endless=g.mode==='endless'
  const shifted=endless && g.wave>campaignLength
  const road=(endless?arenaNames.slice(0,4):arenaNames).map((label,i)=>{
    const status=i===arena?'current':g.wave<=campaignLength&&i<arena?'clear':''
    return '<span class="'+status+'"'+(i===arena?' aria-current="step"':'')+'><i>'+(i<4?pad(i+1):icon('skull'))+'</i>'+label+'</span>'
  })
  el('missionPath').innerHTML=road.join('')
  el('road').innerHTML=final?'<span class="arenaLast">'+icon('crown')+' 最终决战</span>':
    Array.from({length:6},(_,j)=>'<span aria-label="本章第 '+(j+1)+' 波"'+(j===leg-1?' aria-current="step"':'')+
      ' class="'+(j===leg-1?'current':j<leg?'clear':'')+'">'+
      (j===5?icon('skull'):j===2?icon('aim'):j+1)+'</span>').join('')
  const tag=endless?'无尽':campaignName(g)
  const stage=final?tag+'　/　已守住 24 波':tag+'　/　第 '+pad(g.wave)+' 波'
  el('upcoming').textContent=heroes[g.operator].name+'　·　'+stage
  const [title,hint,reward]=g.route.desc
  const omen=!endless && arena===3 && g.wave>=19
  const rival=rivals[g.run.finalist]
  const mission=omen&&leg===1?'终战情报 · '+rival.mechanic+'。'+rival.strategy:
    endless&&arena===3&&(leg===1||leg===6)?chapters[arena].cue:hint
  const extra=omen?'终敌 · '+rivals[g.run.finalist].name:shifted?'异变 · '+mutations[g.run.mutator]:''
  el('missionBrief').innerHTML='<span class="missionName">'+title+'</span>'+
    '<span class="missionTip">'+mission+'</span>'+
    (omen?'<button class="lastClue" aria-haspopup="dialog" title="查看终敌信物和三个阶段">'+icon('skull')+extra+icon('chevron')+'</button>':
      extra?'<span class="lastClue">'+icon('bolt')+extra+'</span>':'')
  if(omen)el('missionBrief').querySelector('button').onclick=()=>previewRival(g.run.finalist)
  el('saveRun').hidden=!g.safePoint
  const leave=el('draftHome')
  const settle=endless && g.safePoint && g.runClears>0
  const action=settle?'结算无尽并退出':'返回主页'
  leave.toggleAttribute('data-settle',settle)
  leave.setAttribute('aria-label',action)
  leave.title=action+' (Esc)'
  el('chooseTitle').textContent=labels[g.run.kind]
  const track=el('buildTrack')
  track.disabled=!g.flow.plan
  if(g.flow.plan) {
    const {id,plan,formed,full,path,weapon,seal}=g.flow
    const status=full?'满配':formed?(plan.branches.length?pathName(id,path):'已成型'):'配套 '+buildStage(g)+'/3'
    const discovered=prefs.completed.includes(id)
    track.title='查看'+plan.name+'流的本局配套、武器和印记'
    track.onclick=()=>showBuild(g)
    track.innerHTML='<strong style="color:'+flowInk(id)+'">'+(discovered?icon('trophy'):'')+plan.name+'流 · '+status+
      '<span class="trackHint">详情</span>'+icon('chevron')+'</strong>'+
      '<span class="draftChips">'+chips(g,plan.combo)+'</span>'+
      '<span class="trackStamps"><i class="'+(weapon?'lit':'')+'" title="'+plan.gear+'">'+icon('aim')+'</i>'+
      '<i class="'+(seal?'lit':'')+'" title="'+plan.monument+'">'+icon('crown')+'</i></span>'
  }else{
    track.title=''
    track.onclick=null
    track.textContent='3 选 1　/　第 8 波有机会更换核心'
  }
  if(final)return '战前整备可恢复 30 生命，技能能量至少恢复至 50。准备好后进入终战。'
  if(g.wave===6)return '下波可选第二张普通牌，第 8 波领取首领战利品。'
  if(endless && leg===2)return '守住防线，下一波迎战精英。'
  if(endless && leg===6)return '击败章末首领后，可在下一章开始时结算。'
  return reward
}

const detail=(heading,status,desc,active)=>'<section class="buildItem'+(active?' held':'')+'">'+
  '<h3>'+heading+'<small>'+status+'</small></h3><p>'+desc+'</p></section>'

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
      return detail(name(k),'成型 · '+title,effect+' '+arts[id].name+' · '+arts[id].formed,true)
    }
    if(g.wave===7){
      const alt=routeFor(first,k),p=schools[alt.id]
      const next=p.branches.length?p.branches[alt.path]:[p.core,p.formed]
      return detail(name(k),'第 8 波可转'+p.name+'流',p.intro+' '+next[0]+' · '+next[1],false)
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
  const stamp='<div class="buildHero">'+enemyArt(4,index)+'<div><strong>'+r.title+'</strong><p>'+r.clue+'</p></div></div>'
  const phases=r.phases.map(([name,desc],i)=>detail(name,['100–65%','65–30%','30% 以下'][i],desc,true))
  showDetails('终敌信物 · '+r.name,r.accent,stamp+'<div class="buildGrid">'+phases.join('')+detail(r.mechanic,'应对',r.strategy,true)+'</div>')
}
function showBuild(g){
  const {id,plan:p,formed,path,seal,weapon,full,stamps}=g.flow
  const {run,divine}=g
  const branch=formed&&p.branches.length?p.branches[path]:null
  const missing=p.combo.filter(k=>!g.build.has(k)).map(name)
  if(!weapon)missing.push(p.gear)
  if(!seal)missing.push(p.monument+'印记')
  const required=missing.length?'尚缺 '+missing.join('、')+'。':''
  const equipped=arsenal[g.mount||'base']
  const gun=arsenal[p.weapon],stone=cores[p.relic]
  const slot=g.cores.slots.find(s=>s&&s.type===p.relic)
  const stoneState=seal?'印记已激活':slot?'还需 '+count(slot.hp)+' 次命中':'待击破'
  const current=weapon?'已装备':'当前 · '+equipped.name
  const forgeType=run.forge && forge[run.forge==='quick'?0:1]
  const dual=links.filter(link=>link.keys.every(key=>g.build.has(key)))
  const owned=[...g.build].filter(k=>!p.combo.includes(k))
  const card=k=>detail(name(k),g.build.has(k)?'已持有':'待获取',cards[k][3],g.build.has(k))
  const move=arts[id]
  let parts=detail('流派技 · '+move.name,formed?'已激活':'需要两张配套',move.formed+' 蓄势加速 · '+move.trigger+'。',formed)
  parts+=detail('满配进化',full?'已激活':'待激活',move.full+' 自然蓄势再提速 35%。',full)
  parts+=detail('成型',formed?'已激活':'需要两张配套',p.formed,formed)
  if(branch)parts+=detail('分支 · '+branch[0],'已激活',branch[1],true)
  parts+=detail('满配',full?'已激活':'待激活',required+p.final,full)
  const gunNote=(gun.name===p.gear?'':'原型为'+gun.name+'。')+gun.note+'。'
  const stoneNote=(stone.name===p.monument?'':'原型为'+stone.name+'。')+stone.description
  parts+=detail('专武 · '+p.gear,current,gunNote+p.bonus+' 流派技伤害额外提高 12%。',weapon)
  if(forgeType)parts+=detail('武器位 · '+forgeType[1],'换装保留',forgeType[3],true)
  parts+=detail('巨像 · '+p.monument,stoneState,stoneNote,seal)
  parts+=detail('专属印记',seal?'本局永久':'需击破对应巨像',p.token+' 流派技自然蓄势速度提高 15%。',seal)
  if(stamps.length)parts+=detail('已获印记',stamps.length+' 枚',
    stamps.map(k=>k===p.relic?p.monument:cores[k].name).join('、')+'。仅当前流派对应的印记生效。',true)
  if(divine.id>=0)parts+=detail('神像 · '+divine.god.name,'全伤害 +'+Math.round((divine.boost-1)*100)+'%',
    divine.stage===3?'已击破。剩余神力 '+count(divine.remaining)+' 次。':'封印进度 '+count(divine.hits)+' / '+count(divine.total)+'，跨章保留。',divine.stage>0)
  if(run.aid){
    const supply=aid[run.aid==='aid'?0:1]
    parts+=detail('终战 · '+supply[1],'已准备',supply[3],true)
  }
  if(run.support>=0&&!run.final){
    const [title,desc]=chapters[run.arena].support[run.support].split(/\s*\/\s*/)
    parts+=detail('支援 · '+title,'本章有效',desc,true)
  }
  if(g.endlessPower)parts+=detail('极限增幅',count(g.endlessPower)+' 层','本局基础威力提高 '+14*g.endlessPower+'%。',true)
  const list=p.combo.map(card).join('')+owned.map(card).join('')+
    dual.map(link=>detail('联动 · '+link.name,'已激活',link.keys.map(name).join(' + ')+'。'+link.effect+'。',true)).join('')
  const summary='<div class="buildHero">'+flowArt(id)+'<div><strong>'+p.core+'</strong><p>'+p.intro+'</p></div></div>'
  const forecast=branchForecast(g)
  const preview=forecast?'<h3>本波选牌预览</h3><div class="buildGrid">'+forecast+'</div><h3>本局效果</h3>':''
  showDetails(p.name+'流 · 本局详情',flowInk(id),summary+preview+'<div class="buildGrid">'+parts+'</div><h3>本系配套 '+buildStage(g)+
    ' / 3'+(owned.length?'　·　其他手牌 '+owned.length:'')+'</h3><div class="buildGrid">'+list+'</div>')
}

function compare(g,id,path,old){
  const p=schools[id], equipped=g.mount===p.weapon,seal=g.flow.stamps.includes(p.relic)
  let text='<p>'+p.intro+'</p>'
  if(path>=0){
    text+='<p><strong>成型</strong>　'+p.formed+'</p>'
    if(p.branches.length) text+='<p><strong>'+pathName(id,path)+'</strong>　'+p.branches[path][1]+'</p>'
  }
  return '<section style="--ink:'+flowInk(id)+'"><div class="pivotHead">'+flowArt(id)+
    '<span><small>'+(old?'保留并选稀有牌':'转流后立即成型')+'</small><strong>'+p.name+'流</strong>'+p.core+'</span></div>'+
    '<div class="draftChips">'+chips(g,p.combo)+'</div>'+text+
    '<div class="previewFit">'+badge('aim',p.gear)+'<em>'+(equipped?'已装备':'待装备')+'</em>'+
    badge('crown',p.monument)+'<em>'+(seal?'已有印记':'待击破')+'</em></div></section>'
}

function pivotOffer(g){
  const offer=el('reviewPivot'),dialog=el('pivotPreview')
  const alt=g.run.alternate
  offer.hidden=!alt
  if(!alt){offer.onclick=null;return}
  const p=schools[alt.id]
  offer.innerHTML=icon('swap')+'<strong>'+(p.branches.length?'转流':'隐藏转流')+' · '+p.name+'流</strong>'+
    '<span>'+ordinary(g).map(name).join(' + ')+'</span><em>对比后决定 '+icon('chevron')+'</em>'
  offer.onclick=()=>{
    el('pivotComparison').innerHTML=compare(g,g.flow.id,g.flow.path,true)+compare(g,alt.id,alt.path,false)
    el('pivot').textContent='确认转为'+p.name+'流'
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
    const prize=g.wave>=19?'能量 +30':'换牌 +1'
    hunt.setAttribute('aria-pressed',String(g.route.hunt))
    const score=g.wave>campaignLength && g.run.mutator===2?'2 万分':'1 万分'
    hunt.querySelector('span').innerHTML='<strong>击破 3 名金标敌人</strong>本章勋章 · 生命 +20 · '+score+' · '+prize
    hunt.lastElementChild.textContent=g.route.hunt?'已接取':'接取悬赏'
  }
  const redraw=el('redraw')
  if(kind==='normal'){
    redraw.disabled=!g.canRedraw
    redraw.lastElementChild.textContent=rolling?'已换牌':'换一批 ×'+g.redraws
  }
  pivotOffer(g)
  const tips={
    core:'两张配套激活分支，三张加专武和巨像印记可满配。',
    normal:lastSupply(g)?'最后一次选牌。剩余的每次换牌机会将转为 30 技能能量。':
      rolling?'本波已换牌，三张均来自未持有的新牌。':g.canRedraw?
      '换牌后取消配套加权。'+(g.safePoint?'本波存档须在换牌前完成。':'每波限换一次。'):'已用完换牌次数，可通过悬赏补充。',
    rare:g.run.alternate?'本局仅此一次转流机会，选稀有牌即保留核心。':'现有两张配套已激活本系分支。请选择一张稀有牌。',
    branch:'保留全部普通牌。三条分支只能同时启用一条。',
    bounty:g.route.hunt?'已接取悬赏。再次点击可取消。':'悬赏可选，直接开始防守也能继续推进。',
    resupply:'本章异变持续 6 波。下章将更换战区与异变规则。'
  }
  el('draftTip').textContent=tips[kind]||reward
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
