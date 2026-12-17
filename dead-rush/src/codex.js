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
  ['enemy','敌情','aim'],['final','终战','skull'],['god','古神','crown'],
  ['flow','流派','thunder'],['pair','双卡','swap'],['quest','专精','trophy']
]
const familyGroups=[...families,['隐藏路线',...Object.keys(schools).filter(k=>!schools[k].branches.length)]]
const allSchools=familyGroups.flatMap(g=>g.slice(1))
const state={
  tab:'enemy', arena:0, units:[7,7,7,7], rival:0, god:0,
  family:0, flow:'blood', path:0, level:2, pair:[], quest:'all'
}
const root=()=>document.getElementById('codex')
const text=k=>cards[k][0]
const countDone=(list,got)=>list.filter(k=>got.includes(k)).length
const title=(head,content)=>'<section class="infoBlock"><h3>'+head+'</h3><p>'+content+'</p></section>'
const mark=(yes,a,b)=>'<span class="intelMark'+(yes?' found':'')+'">'+(yes?icon('trophy'):'')+(yes?a:b)+'</span>'
const button=(prop,value,name,active)=>'<button data-'+prop+'="'+value+'" aria-pressed="'+active+'">'+name+'</button>'
const number=n=>n.toLocaleString('en-US')
const progress=(n,total)=>'<span class="intelNum">'+n+'<small> / '+total+'</small></span>'
const action=(key,ico,label)=>'<button data-action="'+key+'">'+icon(ico)+label+'</button>'
const trial=label=>action('try','play',label)
const sound=()=>action('sound','sound','试听登场音')
let prefs,callbacks,lab,origin

function unitButton(i,name,sprite,selected,seen){
  return '<button data-unit="'+i+'" aria-pressed="'+selected+'">'+sprite+
    '<span>'+name+'</span>'+(seen?'<i title="已遭遇"></i>':'')+'</button>'
}
function enemyGuide(final){
  const a=final?4:state.arena
  const i=final?state.rival:state.units[a]
  const chapter=chapters[a],entries=final?rivals:chapter.units
  const unit=entries[i],elite=!final&&i===6,boss=!final&&i===7
  const kind=final?'终极首领':boss?'章末首领':elite?'精英':'感染者'
  const group=final?'零点天井':chapter.name
  const ids=entries.map(u=>u.id)
  const filters=final?'':chapters.map((ch,j)=>button('arena',j,ch.name,a===j)).join('')
  const roster=entries.map((u,j)=>unitButton(j,u.name,enemyArt(a,j),j===i,prefs.sightings.includes(u.id))).join('')
  let info=''
  if(final){
    info=title(unit.mechanic,unit.strategy)+phases(unit.phases)+title('战前信物',unit.clue)+
      title('登场',unit.show)+title('声音线索',unit.sound)+title('应对',unit.fair)
  }else{
    info=title(unit.move,unit.tip)
    if(elite)info+=title(chapter.elite[0],chapter.elite.slice(1).join(''))
    if(boss)info+=phases(chapter.phases)+title('破招要领',chapter.beat)+title('登场',chapter.boss.join(''))
    if(!elite&&!boss)info+='<div class="unitStats"><span>相对生命 <b>×'+unit.hp+'</b></span>'+
      '<span>冲到防线 <b>约 '+unit.seconds+' 秒</b></span></div>'
    info+=title('场地信号',chapter.cue)+title('利用地形',chapter.relief)
  }
  const subtitle=final?unit.title:'第 '+(a*6+unit.from)+' 波首次登场'
  return {
    arena:a,ink:final?unit.accent:chapter.palette,art:enemyArt(a,i),
    group,serial:(final?'F':'0'+(a+1))+' / '+pad(i+1),
    kind,heading:unit.name,subtitle,filters,roster,
    read:info,stamp:mark(prefs.sightings.includes(unit.id),'已遭遇','未遭遇'),
    indexTitle:group+' '+progress(countDone(ids,prefs.sightings),entries.length),
    controls:(boss||final?sound():'')+trial(final||boss||elite?'挑战试射':'试射此敌')
  }
}

function phases(rows){
  return '<div class="intelPhases">'+rows.map((row,i)=>{
    const [name,tip]=row.slice(-2)
    const practice='<button data-phase="'+i+'" aria-label="从第 '+(i+1)+' 阶段开始试射">'+icon('play')+'练习</button>'
    return '<div><b>'+pad(i+1)+'</b><div>'+practice+'<h3>'+name+(row.length===3?'<small>'+row[0]+'</small>':'')+'</h3><p>'+tip+'</p></div></div>'
  }).join('')+'</div>'
}

function godGuide(){
  const index=state.god,entry=gods[index]
  const seen=prefs.sightings.includes(entry.id)
  const broken=prefs.sightings.includes('broken/'+entry.id)
  const roster=gods.map((v,i)=>unitButton(i,v.name,deityArt(i),i===index,prefs.sightings.includes(v.id))).join('')
  const quotas=sealQuotas.map((n,j)=>'<div>第 '+(j+1)+' 章<b>'+number(n)+'</b></div>').join('')
  return {
    arena:4,ink:entry.ink,art:deityArt(index),serial:'G / '+pad(index+1),group:'古神档案',
    kind:'古神像',heading:entry.name,subtitle:entry.legend,roster,filters:'',
    stamp:mark(seen,broken?'已破封':'已遇见','未遇见'),
    indexTitle:'六尊古神像 '+progress(countDone(gods.map(g=>g.id),prefs.sightings),6),
    read:title(entry.move,entry.action)+title('后续效果',entry.follow)+title('对首领',entry.boss)+title('用法提示',entry.tactic)+
      '<section class="infoBlock"><h3>打破封印</h3><p>前四章第 2 波各有 1.5% 概率遇见（每局最多 1 尊）。三路火力共享计数且跨章保留，所需命中次数随出现章节递减：</p>'+
      '<div class="godQuotas">'+quotas+'</div><p>每打满 1/3 封印，全局伤害加成依次升至 10%、25%、50%。完全破封后可释放 3 次神力（冷却 10 秒，突围模式最后 1 次留给终战）。</p></section>'+
      questSummary(entry,index),
    controls:(broken?action('replay','retry','破封回放'):'')+trial('试用神力')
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
      record='<div class="firstWin"><strong>首次达成 · 第 '+award.wave+' 波</strong><span>'+
        hero.name+'　/　'+school.name+'流　/　'+weapon+'</span></div>'
    }
  }
  return '<div class="intelGoal"><h3>'+icon('trophy')+entry.title+
    '<small>'+(completed?'已完成':'专精挑战')+'</small></h3><p>'+entry.quest+'</p>'+record+'</div>'
}

function branchEntry(id,path){
  const route=schools[id],pair=branchPairs[path]
  const label=pair.map(j=>text(route.combo[j])).join(' + ')
  const known=prefs.discoveries.includes(id+'/'+path)
  if(!route.branches.length)return '<div class="branchEntry"><h3>隐藏配方 '+mark(known,'已发现','未发现')+'</h3><strong>'+label+'</strong>'+
    '<p>第 8 波持有这两张普通牌，放弃稀有牌可转入此流派。第三张配套为「'+text(route.combo[2])+'」。</p></div>'
  return '<div class="branchEntry"><div class="branchSelect">'+route.branches.map(([name],i)=>
    button('branch',i,name,i===path)).join('')+'</div><h3>'+label+mark(known,'已发现','未发现')+'</h3><p>'+route.branches[path][1]+'</p></div>'
}

function flowGuide(){
  const {family,flow:id,path}=state,p=schools[id]
  const row=familyGroups[family],group=row[0],move=arts[id]
  const secret=!p.branches.length
  const filters=familyGroups.map(([label],i)=>button('family',i,label,i===family)).join('')
  const roster=row.slice(1).map(k=>{
    const school=schools[k]
    return '<button data-flow="'+k+'" style="--tile:'+flowInk(k)+'" aria-pressed="'+(id===k)+'">'+
      flowArt(k)+'<span>'+school.name+'流</span>'+(prefs.completed.includes(k)?'<i title="专精完成"></i>':'')+'</button>'
  }).join('')
  const stone=cores[p.relic],gun=arsenal[p.weapon]
  const from=secret?'由「'+gun.name+'」和「'+stone.name+'」转化，已有装备和印记仍然生效。':''
  const known=secret?prefs.discoveries.includes(id+'/0'):p.branches.filter((_,j)=>prefs.discoveries.includes(id+'/'+j)).length
  const stamp=secret?mark(known,'已发现','未发现'):mark(known===3,'分支齐全','已发现 '+known+'/3')
  const keyList=p.combo.map((k,i)=>'<span><b>'+String.fromCharCode(65+i)+'</b>'+text(k)+'</span>').join('')
  return {
    arena:family%4,ink:flowInk(id),art:flowArt(id),serial:'S / '+p.id,group,kind:secret?'隐藏流派':'主流派',heading:p.name+'流',
    subtitle:p.hook,roster,filters,stamp,indexTitle:group+' '+progress(countDone(row.slice(1),prefs.completed),row.length-1),
    read:title('流派大招 · '+move.name,move.formed)+title('满配进化',move.full)+
      title('充能加速',move.trigger+'。首招就绪后，视野内有怪即自动充能、满格自动放招。'+
        '基础周期 '+move.cycle+' 秒，雕像印记提速 15%，满配再提速 35%；专武让流派大招增伤 12%。')+
      title('核心 · '+p.core,p.intro)+'<div class="comboNames">'+keyList+'</div>'+
      branchEntry(id,path)+title('成型效果',p.formed)+
      title('专武 · '+p.gear,gun.note+'。'+p.bonus)+
      title('雕像 · '+p.monument,stone.description)+title('雕像印记',p.token+from)+
      title('满配特效',p.final)+'<p class="intelFine">集齐 3 张配套、装备专武并打破对应雕像即满配；换走专武会暂停专武联动与满配，印记保留至本局结束。</p>'+
      questSummary(p,id),
    controls:'<div class="labLevels" role="group" aria-label="试射强度">'+['基础','成型','满配'].map((v,i)=>button('level',i+1,v,state.level===i+1)).join('')+'</div>'+trial('试用流派')
  }
}

function guideScreen(data){
  return '<aside class="intelRail">'+(data.filters?'<div class="railTabs">'+data.filters+'</div>':'')+
    '<div class="railIndex">'+data.indexTitle+'</div><div class="intelRoster">'+data.roster+'</div></aside>'+
    '<div class="codexFigure"><div class="orbitDisc"></div>'+data.art+
      '<div class="frameNumber">'+data.serial+'</div><span class="figureCaption">'+data.group+'</span></div>'+
    '<article class="intelInfo"><div class="intelHead"><div class="intelType">'+data.kind+data.stamp+
      '<button data-action="page" hidden>'+icon('chevron')+'</button></div>'+
      '<h2>'+data.heading+'</h2><div>'+data.subtitle+'</div></div>'+
      '<div class="intelRead" tabindex="0" aria-label="详细说明">'+data.read+'</div></article>'+
    '<div class="codexCta">'+data.controls+'</div>'
}

function pairScreen(){
  const pair=state.pair
  const choices=ordinaryCards.map(k=>{
    const [title,glyph,color]=cards[k]
    return '<button data-pair="'+k+'" style="--tile:'+color+'" aria-pressed="'+pair.includes(k)+'">'+icon(glyph)+title+'</button>'
  }).join('')
  const a=pair[0],b=pair[1]
  const result=pair.length===2?routeFor(a,b):null
  const combo=links.find(l=>l.keys.every(k=>pair.includes(k)))
  const selected=pair.map(k=>title(text(k),cards[k][3])).join('')+
    (combo?title('双卡联动 · '+combo.name,combo.effect):'')
  let target='<div class="emptyPair">'+icon('swap')+'<strong>'+(a?'再选一张普通牌':'先选两张普通牌')+'</strong>'+
    '<p>任意两张不同的牌都有归属。第 8 波之后才拿到的组合仍可点亮图鉴。</p></div>'
  if(result){
    const {id,path}=result,entry=schools[id],secret=!entry.branches.length
    const [name,desc]=secret?[entry.core,entry.formed]:entry.branches[path]
    target='<div class="pairResult" style="--tone:'+flowInk(id)+'"><div class="pairPortrait">'+flowArt(id)+'</div>'+
      '<div class="pairReveal"><div class="intelType">'+(secret?'隐藏转流':'流派分支')+
      mark(prefs.discoveries.includes(id+'/'+path),'已发现','未发现')+'</div>'+
      '<h2>'+entry.name+'流 · '+name+'</h2><p>'+desc+'</p><div class="pairGear">'+entry.gear+'　/　'+entry.monument+'</div>'+
      action('inspect','chevron','查看流派与试射')+'</div></div>'
  }
  return '<section class="pairDesk"><div class="pairHand"><h2>双卡检索 '+progress(prefs.discoveries.length,66)+'</h2>'+
    '<p>从十二张普通牌中任选两张，查看对应的核心和分支。</p><div class="ordinaryPool">'+choices+'</div>'+
    '<button data-action="clear" '+(a?'':'disabled')+'>'+icon('retry')+'清空选择</button></div>'+
    '<div class="pairRead">'+target+selected+'<p class="intelFine">同一流派的两张配套会自动激活分支。第 8 波可以放弃稀有牌转流，之后只记录新发现。</p></div></section>'
}

function questScreen(){
  const group=state.quest
  const keys=allSchools.concat(gods.map((_,j)=>j))
  const done=countDone(keys,prefs.completed)
  const modes=[['all','全部'],['open','未完成'],['done','已完成']]
  const row=(key,i)=>{
    const deity=typeof key==='number'
    const p=deity?gods[key]:schools[key], earned=prefs.completed.includes(key)
    if(group==='done'&&!earned||group==='open'&&earned)return ''
    return '<button data-quest="'+i+'" style="--tile:'+(deity?p.ink:flowInk(key))+'">'+
      '<span class="goalPortrait">'+(deity?deityArt(key):flowArt(key))+'</span><span class="goalWords">'+
      '<small>'+(deity?'古神 · '+p.name:!p.branches.length?'隐藏 · '+p.name+'流':p.name+'流')+'</small>'+
      '<strong>'+p.title+'</strong><span>'+p.quest+'</span></span><i class="'+(earned?'questDone':'')+'" aria-label="'+(earned?'已完成':'未完成')+'">'+icon(earned?'trophy':'chevron')+'</i></button>'
  }
  return '<section class="questDesk"><div class="questHead"><h2>专精挑战 '+progress(done,keys.length)+'</h2>'+
    '<div>'+modes.map(([k,n])=>button('filter',k,n,k===group)).join('')+'</div></div>'+
    '<p>选择一项挑战即可查看对应的打法。试射不计入正式进度。</p><div class="questGrid">'+
    (keys.map(row).join('')||'<p>这里暂时没有挑战记录。</p>')+'</div></section>'
}

function readHint(){
  const book=root(),read=book.querySelector('.intelRead')
  if(!read)return
  const turn=book.querySelector('[data-action=page]')
  const end=read.scrollHeight-read.clientHeight
  const last=read.scrollTop>=end-1
  turn.hidden=end<=1
  turn.toggleAttribute('data-last',last)
  const label=last?'返回说明开头':'向下翻阅说明'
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
  const stats=lab?'试射不会计入正式进度':'<span>双卡发现 '+prefs.discoveries.length+' / 66</span><span>专精 '+prefs.completed.length+' / 32</span>'
  book.dataset.page=tab
  book.style.setProperty('--tone',data?data.ink:'#ffca70')
  book.innerHTML='<div class="codexScene" aria-hidden="true">'+sceneArt(data?data.arena:4)+'</div>'+
    '<header class="codexTop"><button data-action="back" aria-label="返回">'+icon('chevron')+'返回</button>'+
    '<h1>'+(lab?'自选试射':'战役图鉴')+'</h1><span class="codexStats">'+stats+'</span></header>'+
    '<nav class="codexNav" aria-label="选择图鉴分类">'+tabs.map(([key,label,glyph])=>
      button('tab',key,icon(glyph)+label,key===tab)).join('')+'</nav>'+
    '<div class="codexContent">'+body+'</div>'
  if(keepScroll)book.querySelector('.codexContent').scrollTop=pageTop
  if(data){
    book.querySelector('.intelRead').onscroll=readHint
    readHint()
  }
}

function viewSchool(id,path=0) {
  state.tab='flow'
  state.family=familyGroups.findIndex(row=>row.includes(id))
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
  book.setAttribute('aria-label',lab?'自选试射':'战役图鉴')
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
