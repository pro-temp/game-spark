import { page, common, numberText, codexText, godGuideText, flowGuideText, escapeHTML as esc } from './copy.js'
import { chapters, rivals, gods } from './atlas.js'
import { arts } from './arts.js'
import { schools, families } from './schools.js'
import { branchPairs, ordinaryCards, routeFor, sealQuotas } from './campaign.js'
import { cards, links } from './loot.js'
import { cores } from './cores.js'
import { arsenal } from './arsenal.js'
import { heroes } from './heroes.js'
import { icon } from './icons.js'
import { sceneArt, enemyArt, deityArt, flowArt, flowInk, pad } from './ui-art.js'

const tabs=[
  ['enemy',codexText.enemy,'aim'],['final',common.finale,'skull'],['god',codexText.god,'crown'],
  ['flow',codexText.flow,'thunder'],['pair',codexText.pair,'swap'],['quest',codexText.quest,'trophy']
]
const familyGroups=[...families,[codexText.hidden,...Object.keys(schools).filter(k=>schools[k].hidden)]]
const allSchools=familyGroups.flatMap(g=>g.slice(1))
const state={
  tab:'enemy', arena:0, units:[7,7,7,7], rival:0, god:0,
  family:0, flow:'blood', path:0, level:2, pair:[], quest:'all'
}
const root=()=>document.getElementById('codex')
const text=k=>cards[k][0]
const countDone=(list,got)=>list.filter(k=>got.includes(k)).length
const title=(head,content)=>'<section class="infoBlock"><h3>'+esc(head)+'</h3><p>'+esc(content)+'</p></section>'
const mark=(yes,a,b)=>'<span class="intelMark'+(yes?' found':'')+'">'+(yes?icon('trophy'):'')+esc(yes?a:b)+'</span>'
const button=(prop,value,name,active,glyph)=>'<button data-'+prop+'="'+value+'" aria-pressed="'+active+'">'+(glyph?icon(glyph):'')+esc(name)+'</button>'
const progress=(n,total)=>'<span class="intelNum">'+n+'<small> / '+total+'</small></span>'
const action=(key,ico,label)=>'<button data-action="'+key+'">'+icon(ico)+esc(label)+'</button>'
const trial=label=>action('try','play',label)
const sound=()=>action('sound','sound',codexText.listen)
let prefs,callbacks,lab,origin

function unitButton(i,name,sprite,selected,seen){
  return '<button data-unit="'+i+'" aria-pressed="'+selected+'">'+sprite+
    '<span>'+esc(name)+'</span>'+(seen?'<i title="'+esc(codexText.seen)+'"></i>':'')+'</button>'
}
function enemyGuide(final){
  const a=final?4:state.arena
  const i=final?state.rival:state.units[a]
  const chapter=chapters[a],entries=final?rivals:chapter.units
  const unit=entries[i],elite=!final&&i===6,boss=!final&&i===7
  const kind=final?common.ultimate:boss?common.guardian:elite?codexText.elite:codexText.infected
  const group=final?common.well:chapter.name
  const ids=entries.map(u=>u.id)
  const filters=final?'':chapters.map((ch,j)=>button('arena',j,ch.name,a===j)).join('')
  const roster=entries.map((u,j)=>unitButton(j,u.name,enemyArt(a,j),j===i,prefs.sightings.includes(u.id))).join('')
  let info=''
  if(final){
    info=title(unit.mechanic,unit.strategy)+phases(unit.phases)+title(codexText.clue,unit.clue)+
      title(codexText.entrance,unit.show)+title(codexText.sound,unit.sound)+title(codexText.counter,unit.fair)
  }else{
    info=title(unit.move,unit.tip)
    if(elite)info+=title(chapter.elite[0],chapter.elite.slice(1).join(''))
    if(boss)info+=phases(chapter.phases)+title(codexText.strategy,chapter.beat)+title(codexText.entrance,chapter.boss.join(''))
    if(!elite&&!boss)info+='<div class="unitStats"><span>'+esc(codexText.hp)+' <b>×'+unit.hp+'</b></span>'+
      '<span>'+esc(codexText.reach)+' <b>'+esc(codexText.seconds(unit.seconds))+'</b></span></div>'
    info+=title(codexText.signal,chapter.cue)+title(codexText.help,chapter.relief)
  }
  const subtitle=final?unit.title:codexText.debut(a*6+unit.from)
  return {
    arena:a,ink:final?unit.accent:chapter.palette,art:enemyArt(a,i),
    group,serial:(final?codexText.finalCode:'0'+(a+1))+' / '+pad(i+1),
    kind,heading:unit.name,subtitle,filters,roster,
    read:info,stamp:mark(prefs.sightings.includes(unit.id),codexText.seen,codexText.unseen),
    indexTitle:esc(group)+' '+progress(countDone(ids,prefs.sightings),entries.length),
    controls:(boss||final?sound():'')+trial(final||boss||elite?codexText.challenge:codexText.enemyTrial)
  }
}

function phases(rows){
  return '<div class="intelPhases">'+rows.map((row,i)=>{
    const [name,tip]=row.slice(-2)
    const practice='<button data-phase="'+i+'" aria-label="'+esc(codexText.phase(i+1))+'">'+icon('play')+esc(codexText.practice)+'</button>'
    return '<div><b>'+pad(i+1)+'</b><div>'+practice+'<h3>'+esc(name)+(row.length===3?'<small>'+esc(row[0])+'</small>':'')+'</h3><p>'+esc(tip)+'</p></div></div>'
  }).join('')+'</div>'
}

function godGuide(){
  const index=state.god,entry=gods[index]
  const seen=prefs.sightings.includes(entry.id)
  const broken=prefs.sightings.includes('broken/'+entry.id)
  const roster=gods.map((v,i)=>unitButton(i,v.name,deityArt(i),i===index,prefs.sightings.includes(v.id))).join('')
  const quotas=sealQuotas.map((n,j)=>'<div>'+esc(godGuideText.chapter(j+1))+'<b>'+numberText(n)+'</b></div>').join('')
  return {
    arena:4,ink:entry.ink,art:deityArt(index),serial:codexText.godCode+' / '+pad(index+1),group:godGuideText.archive,
    kind:godGuideText.statue,heading:entry.name,subtitle:entry.legend,roster,filters:'',
    stamp:mark(seen,broken?godGuideText.broken:godGuideText.seen,godGuideText.unseen),
    indexTitle:esc(godGuideText.list)+' '+progress(countDone(gods.map(g=>g.id),prefs.sightings),6),
    read:title(entry.move,entry.action)+title(godGuideText.next,entry.follow)+title(godGuideText.boss,entry.boss)+title(godGuideText.tip,entry.tactic)+
      '<section class="infoBlock"><h3>'+esc(godGuideText.breakSeal)+'</h3><p>'+esc(godGuideText.rule)+'</p>'+
      '<div class="godQuotas">'+quotas+'</div><p>'+esc(godGuideText.bonus)+'</p></section>'+
      questSummary(entry,index),
    controls:(broken?action('replay','retry',godGuideText.replay):'')+trial(godGuideText.try)
  }
}

function questSummary(entry,key){
  const completed=prefs.completed.includes(key)
  const award=completed && prefs.awards && prefs.awards[key]
  let record=''
  if(award){
    const hero=heroes[award.operator],school=schools[award.flow]
    const gun=arsenal[award.weapon||'base']
    if(hero&&school&&gun&&Number.isSafeInteger(award.wave)){
      const weapon=school.weapon===award.weapon?school.gear:gun.name
      record='<div class="firstWin"><strong>'+esc(flowGuideText.first(award.wave))+'</strong><span>'+
        esc(hero.name)+'　/　'+esc(common.school(school.name))+'　/　'+esc(weapon)+'</span></div>'
    }
  }
  return '<div class="intelGoal"><h3>'+icon('trophy')+esc(entry.title)+
    '<small>'+esc(completed?flowGuideText.completed:flowGuideText.quest)+'</small></h3><p>'+esc(entry.quest)+'</p>'+record+'</div>'
}

function branchEntry(id,path){
  const route=schools[id],pair=branchPairs[path]
  const label=pair.map(j=>text(route.combo[j])).join(' + ')
  const known=prefs.discoveries.includes(id+'/'+path)
  if(route.hidden)return '<div class="branchEntry"><h3>'+esc(flowGuideText.recipe)+' '+mark(known,flowGuideText.discovered,flowGuideText.unknown)+'</h3><strong>'+esc(label)+'</strong>'+
    '<p>'+esc(flowGuideText.pivot(text(route.combo[2])))+'</p></div>'
  return '<div class="branchEntry"><div class="branchSelect">'+route.branches.map(([name],i)=>
    button('branch',i,name,i===path)).join('')+'</div><h3>'+esc(label)+mark(known,flowGuideText.discovered,flowGuideText.unknown)+'</h3><p>'+esc(route.branches[path][1])+'</p></div>'
}

function flowGuide(){
  const {family,flow:id,path}=state,p=schools[id]
  const row=familyGroups[family],group=row[0],move=arts[id]
  const secret=p.hidden
  const filters=familyGroups.map(([label],i)=>button('family',i,label,i===family)).join('')
  const roster=row.slice(1).map(k=>{
    const school=schools[k]
    return '<button data-flow="'+k+'" style="--tile:'+flowInk(k)+'" aria-pressed="'+(id===k)+'">'+
      flowArt(k)+'<span>'+esc(common.school(school.name))+'</span>'+(prefs.completed.includes(k)?'<i title="'+esc(flowGuideText.mastered)+'"></i>':'')+'</button>'
  }).join('')
  const stone=cores[p.relic],gun=arsenal[p.weapon]
  const from=secret?flowGuideText.convert(gun.name,stone.name):''
  const known=secret?prefs.discoveries.includes(id+'/0'):p.branches.filter((_,j)=>prefs.discoveries.includes(id+'/'+j)).length
  const stamp=secret?mark(known,flowGuideText.discovered,flowGuideText.unknown):mark(known===3,flowGuideText.all,flowGuideText.known(known))
  const keyList=p.combo.map((k,i)=>'<span><b>'+esc(codexText.cardLetters[i])+'</b>'+esc(text(k))+'</span>').join('')
  return {
    arena:family%4,ink:flowInk(id),art:flowArt(id),serial:codexText.schoolCode+' / '+p.id,group,kind:secret?flowGuideText.hidden:flowGuideText.main,heading:common.school(p.name),
    subtitle:p.hook,roster,filters,stamp,indexTitle:esc(group)+' '+progress(countDone(row.slice(1),prefs.completed),row.length-1),
    read:title(flowGuideText.ultimate(move.name),move.formed)+title(flowGuideText.evolve,move.full)+
      title(flowGuideText.charge,flowGuideText.trigger(move.trigger,move.cycle))+
      title(flowGuideText.core(p.core),p.intro)+'<div class="comboNames">'+keyList+'</div>'+
      branchEntry(id,path)+title(flowGuideText.formed,p.formed)+
      title(flowGuideText.gun(p.gear),flowGuideText.weaponEffect(gun.note,p.bonus))+
      title(flowGuideText.statue(p.monument),stone.description)+title(flowGuideText.imprint,p.token+from)+
      title(flowGuideText.effect,p.final)+'<p class="intelFine">'+esc(flowGuideText.full)+'</p>'+
      questSummary(p,id),
    controls:'<div class="labLevels" role="group" aria-label="'+esc(flowGuideText.strength)+'">'+[page.basic,page.formed,page.full].map((v,i)=>button('level',i+1,v,state.level===i+1)).join('')+'</div>'+trial(flowGuideText.trial)
  }
}

function guideScreen(data){
  return '<aside class="intelRail">'+(data.filters?'<div class="railTabs">'+data.filters+'</div>':'')+
    '<div class="railIndex">'+data.indexTitle+'</div><div class="intelRoster">'+data.roster+'</div></aside>'+
    '<div class="codexFigure"><div class="orbitDisc"></div>'+data.art+
      '<div class="frameNumber">'+esc(data.serial)+'</div><span class="figureCaption">'+esc(data.group)+'</span></div>'+
    '<article class="intelInfo"><div class="intelHead"><div class="intelType">'+esc(data.kind)+data.stamp+
      '<button data-action="page" hidden>'+icon('chevron')+'</button></div>'+
      '<h2>'+esc(data.heading)+'</h2><div>'+esc(data.subtitle)+'</div></div>'+
      '<div class="intelRead" tabindex="0" aria-label="'+esc(codexText.details)+'">'+data.read+'</div></article>'+
    '<div class="codexCta">'+data.controls+'</div>'
}

function pairScreen(){
  const pair=state.pair
  const choices=ordinaryCards.map(k=>{
    const [title,glyph,color]=cards[k]
    return '<button data-pair="'+k+'" style="--tile:'+color+'" aria-pressed="'+pair.includes(k)+'">'+icon(glyph)+esc(title)+'</button>'
  }).join('')
  const a=pair[0],b=pair[1]
  const result=pair.length===2?routeFor(a,b):null
  const combo=links.find(l=>l.keys.every(k=>pair.includes(k)))
  const selected=pair.map(k=>title(text(k),cards[k][3])).join('')+
    (combo?title(flowGuideText.link(combo.name),combo.effect):'')
  let target='<div class="emptyPair">'+icon('swap')+'<strong>'+esc(a?flowGuideText.chooseOne:flowGuideText.chooseTwo)+'</strong>'+
    '<p>'+esc(flowGuideText.hint)+'</p></div>'
  if(result){
    const {id,path}=result,entry=schools[id],secret=entry.hidden
    const [name,desc]=secret?[entry.core,entry.formed]:entry.branches[path]
    target='<div class="pairResult" style="--tone:'+flowInk(id)+'"><div class="pairPortrait">'+flowArt(id)+'</div>'+
      '<div class="pairReveal"><div class="intelType">'+esc(secret?flowGuideText.secret:flowGuideText.branch)+
      mark(prefs.discoveries.includes(id+'/'+path),flowGuideText.discovered,flowGuideText.unknown)+'</div>'+
      '<h2>'+esc(common.school(entry.name))+' · '+esc(name)+'</h2><p>'+esc(desc)+'</p><div class="pairGear">'+esc(entry.gear)+'　/　'+esc(entry.monument)+'</div>'+
      action('inspect','chevron',flowGuideText.inspect)+'</div></div>'
  }
  return '<section class="pairDesk"><div class="pairHand"><h2>'+esc(flowGuideText.search)+' '+progress(prefs.discoveries.length,66)+'</h2>'+
    '<p>'+esc(flowGuideText.pair)+'</p><div class="ordinaryPool">'+choices+'</div>'+
    '<button data-action="clear" '+(a?'':'disabled')+'>'+icon('retry')+esc(flowGuideText.clear)+'</button></div>'+
    '<div class="pairRead">'+target+selected+'<p class="intelFine">'+esc(flowGuideText.summary)+'</p></div></section>'
}

function questScreen(){
  const group=state.quest
  const keys=allSchools.concat(gods.map((_,j)=>j))
  const done=countDone(keys,prefs.completed)
  const modes=[['all',flowGuideText.allQuests],['open',flowGuideText.open],['done',flowGuideText.completed]]
  const row=(key,i)=>{
    const deity=typeof key==='number'
    const p=deity?gods[key]:schools[key], earned=prefs.completed.includes(key)
    if(group==='done'&&!earned||group==='open'&&earned)return ''
    return '<button data-quest="'+i+'" style="--tile:'+(deity?p.ink:flowInk(key))+'">'+
      '<span class="goalPortrait">'+(deity?deityArt(key):flowArt(key))+'</span><span class="goalWords">'+
      '<small>'+esc(deity?common.deity(p.name):p.hidden?flowGuideText.secretSchool(p.name):common.school(p.name))+'</small>'+
      '<strong>'+esc(p.title)+'</strong><span>'+esc(p.quest)+'</span></span><i class="'+(earned?'questDone':'')+'" aria-label="'+esc(earned?flowGuideText.completed:flowGuideText.open)+'">'+icon(earned?'trophy':'chevron')+'</i></button>'
  }
  return '<section class="questDesk"><div class="questHead"><h2>'+esc(flowGuideText.quest)+' '+progress(done,keys.length)+'</h2>'+
    '<div>'+modes.map(([k,n])=>button('filter',k,n,k===group)).join('')+'</div></div>'+
    '<p>'+esc(flowGuideText.questTip)+'</p><div class="questGrid">'+
    (keys.map(row).join('')||'<p>'+esc(flowGuideText.empty)+'</p>')+'</div></section>'
}

function readHint(){
  const book=root(),read=book.querySelector('.intelRead')
  if(!read)return
  const turn=book.querySelector('[data-action=page]')
  const end=read.scrollHeight-read.clientHeight
  const last=read.scrollTop>=end-1
  turn.hidden=end<=1
  turn.toggleAttribute('data-last',last)
  const label=last?codexText.top:codexText.down
  turn.title=label
  turn.setAttribute('aria-label',label)
  read.classList.toggle('more',!last)
  read.classList.toggle('above',read.scrollTop>1)
  book.querySelector('.codexCta').style.setProperty('--read',end>1?(read.scrollTop+read.clientHeight)/read.scrollHeight:0)
}

function render(keepScroll=false){
  const book=root(),tab=state.tab
  const content=book.querySelector('.codexContent')
  const pageTop=content?content.scrollTop:0
  const data=tab==='enemy'||tab==='final'?enemyGuide(tab==='final'):
    tab==='flow'?flowGuide():tab==='god'?godGuide():null
  const body=data?guideScreen(data):tab==='pair'?pairScreen():questScreen()
  const stats=lab?esc(codexText.disclaimer):'<span>'+esc(codexText.discoveries(prefs.discoveries.length))+'</span><span>'+esc(codexText.challenges(prefs.completed.length))+'</span>'
  book.dataset.page=tab
  book.style.setProperty('--tone',data?data.ink:'#ffca70')
  book.innerHTML='<div class="codexScene" aria-hidden="true">'+sceneArt(data?data.arena:4)+'</div>'+
    '<header class="codexTop"><button data-action="back" aria-label="'+esc(codexText.back)+'">'+icon('chevron')+esc(codexText.back)+'</button>'+
    '<h1>'+esc(lab?page.lab:page.codex)+'</h1><span class="codexStats">'+stats+'</span></header>'+
    '<nav class="codexNav" aria-label="'+esc(codexText.choose)+'">'+tabs.map(([key,label,glyph])=>
      button('tab',key,label,key===tab,glyph)).join('')+'</nav>'+
    '<div class="codexContent">'+body+'</div>'
  if(keepScroll)book.querySelector('.codexContent').scrollTop=pageTop
  if(data){
    book.querySelector('.intelRead').onscroll=readHint
    readHint()
  }
}

function viewSchool(id,path=0) {
  state.tab='flow'
  state.family=familyGroups.findIndex(row=>row.includes(id,1))
  state.flow=id
  state.path=path
}

function startTrial(phase=0){
  if(state.tab==='flow')callbacks.try({type:'flow',id:state.flow,path:state.path,level:state.level})
  else if(state.tab==='enemy')callbacks.try({type:'enemy',arena:state.arena,index:state.units[state.arena],phase})
  else if(state.tab==='final')callbacks.try({type:'final',index:state.rival,phase})
  else callbacks.try({type:'god',index:state.god})
}

function select(e){
  const button=e.target.closest('button')
  if(!button)return
  const d=button.dataset
  if(d.tab)state.tab=d.tab
  else if(d.arena)state.arena=Number(d.arena)
  else if(d.family)viewSchool(familyGroups[d.family][1])
  else if(d.flow)viewSchool(d.flow)
  else if(d.branch){
    state.path=Number(d.branch)
    root().querySelector('.branchEntry').outerHTML=branchEntry(state.flow,state.path)
    root().querySelector('[data-branch="'+d.branch+'"]').focus({preventScroll:true})
    root().querySelector('.branchEntry').scrollIntoView({block:'nearest'})
    readHint()
    return
  }else if(d.level){
    state.level=Number(d.level)
    for(const level of root().querySelectorAll('[data-level]'))
      level.setAttribute('aria-pressed',String(level===button))
    return
  }
  else if(d.filter)state.quest=d.filter
  else if(d.quest){
    const n=Number(d.quest)
    if(n>=allSchools.length){state.tab='god';state.god=n-allSchools.length}
    else viewSchool(allSchools[n])
  }else if(d.unit){
    if(state.tab==='enemy')state.units[state.arena]=Number(d.unit)
    if(state.tab==='final')state.rival=Number(d.unit)
    if(state.tab==='god')state.god=Number(d.unit)
  }else if(d.pair){
    const pair=state.pair
    if(pair.includes(d.pair))pair.splice(pair.indexOf(d.pair),1)
    else{
      if(pair.length===2)pair.shift()
      pair.push(d.pair)
    }
  }else if(d.action==='clear')state.pair=[]
  else if(d.action==='inspect'){
    const pair=routeFor(...state.pair)
    viewSchool(pair.id,pair.path)
  }else if(d.action==='back')return callbacks.back()
  else if(d.action==='try')return startTrial()
  else if(d.phase)return startTrial(Number(d.phase))
  else if(d.action==='page'){
    const read=root().querySelector('.intelRead')
    read.scrollTop='last' in d?0:read.scrollTop+Math.max(48,read.clientHeight-26)
    readHint()
    return
  }
  else if(d.action==='replay')return callbacks.replay(state.god)
  else if(d.action==='sound'){
    callbacks.sound(state.tab==='final'?state.rival+4:state.arena)
    button.classList.remove('playing')
    void button.offsetWidth
    button.classList.add('playing')
    return
  }
  const attr=button.getAttributeNames().find(k=>k.startsWith('data-'))
  const value=button.getAttribute(attr)
  render(!!d.pair)
  const replacement=root().querySelector('['+attr+'="'+value+'"]')
  if(replacement)replacement.focus({preventScroll:true})
  if(d.unit||d.flow)replacement.scrollIntoView({block:'nearest'})
  if(d.action==='inspect')root().querySelector('.branchEntry').scrollIntoView({block:'nearest'})
  if(d.quest)root().querySelector('.intelGoal').scrollIntoView({block:'end'})
}
function escape(e){
  if(e.code==='Escape'&&!e.repeat){
    e.preventDefault()
    e.stopPropagation()
    callbacks.back()
  }
}
export function openCodex(profile,testing,actions){
  prefs=profile;callbacks=actions
  if(testing!==lab)state.tab=testing?'flow':'enemy'
  lab=testing
  const book=root()
  origin=document.activeElement
  book.setAttribute('aria-label',lab?page.lab:page.codex)
  book.hidden=false
  book.onclick=select
  render()
  book.querySelector('[data-action=back]').focus({preventScroll:true})
  window.addEventListener('keydown',escape,true)
  window.addEventListener('resize',readHint)
}

export function closeCodex(){
  window.removeEventListener('keydown',escape,true)
  window.removeEventListener('resize',readHint)
  const book=root()
  book.hidden=true
  book.onclick=null
  book.replaceChildren()
  if(origin&&origin.isConnected)origin.focus({preventScroll:true})
  callbacks=origin=prefs=null
}
