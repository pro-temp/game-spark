import { common, medalNames } from './copy.js'
import { chapters, rivals, gods } from './atlas.js'
import { draw } from './random.js'
import { schools, families } from './schools.js'
import { applyCard, cards, rare } from './loot.js'

export const campaignLength=24
export const sealQuotas=[180000,144000,93000,39000]
export const supplyWaves=[2,7,13,19]
export const branchPairs=[[0,1],[0,2],[1,2]]
export const ordinaryCards=Object.keys(cards).filter(key=>!rare.includes(key)&&!['stack','fuel','aid'].includes(key))
export { draw }
export const arenaNames=[...chapters.map(c=>c.name),common.well]
export { medalNames }

export function medalCount(mask) {
  return medalNames.filter((_,i)=>mask & (1<<i)).length
}

export const chapterWaves=6


export function pick(run,list,target,weight=1) {
  const index=list.indexOf(target)
  const value=draw(run)*(list.length+(index===-1?0:weight-1))
  return value<list.length?list[Math.floor(value)]:target
}
export function take(run,list,stream='hand') {
  return list.splice(Math.floor(draw(run,stream)*list.length),1)[0]
}
export function expedition(seed=Math.floor(Math.random()*4294967296)) {
  const r={seed,supplies:(seed^0x34cd6778)>>>0,mutator:-1,field:(seed^0x724bf13a)>>>0,loot:seed,hand:(seed^0xb5793405)>>>0,event:(seed^0x68ace126)>>>0,
    arena:-1,leg:0,chapter:0,bag:[],final:false,won:false,endlessScore:0,
    support:-1,forge:null,aid:null,focused:0,finalist:0,kind:'',blanks:0,shown:false,
    alternate:null,rolling:false,awards:{},completed:[],sightings:[],discoveries:[],divineRolls:0}
  // Discard the closely correlated first draws from adjacent seeds.
  for(let i=0;i<4;i++)for(const key of ['hand','event','loot','field'])draw(r,key)
  r.finalist=Math.floor(draw(r,'event')*rivals.length)
  return r
}

export function chooseChapter(g) {
  const r=g.run
  r.leg=(g.wave-1)%chapterWaves+1
  r.chapter=Math.floor((g.wave-1)/chapterWaves)
  if(r.final) {r.arena=4;return}
  if(r.leg!==1)return
  r.support=-1
  if(g.wave<=campaignLength)r.arena=r.chapter
  else {
    const rules=[0,1,2].filter(id=>id!==r.mutator)
    r.mutator=take(r,rules,'event')
    if(!r.bag.length) {
      r.bag=[0,1,2,3]
      const first=r.bag.filter(i=>i!==r.arena)
      r.arena=take(r,first,'event')
      r.bag.splice(r.bag.indexOf(r.arena),1)
    }else r.arena=take(r,r.bag,'event')
  }
}
function offerIdol(r){
  return draw(r,'event')<.015?Math.floor(draw(r,'event')*gods.length):-1
}
function eligible(g){
  const r=g.run
  return r&&!r.final&&r.leg===2&&r.chapter<4&&g.divine.id<0
}
export function upcomingIdol(g){
  // Decode a rare arrival behind the draft without advancing the run.
  return eligible(g)?offerIdol({event:g.run.event}):-1
}
export function rollDeity(g) {
  if(!eligible(g))return
  const r=g.run
  r.divineRolls++
  const id=offerIdol(r)
  if(id>=0)g.divine.summon(g,id,sealQuotas[r.chapter])
}
export function routeFor(a,b) {
  if(a===b)return null
  for(const [id,t] of Object.entries(schools)) {
    const i=t.combo.indexOf(a),j=t.combo.indexOf(b)
    if(i<0||j<0)continue
    const path=branchPairs.findIndex(pair=>pair.includes(i)&&pair.includes(j))
    if(!t.hidden || path===0)return {id,path}
  }
  return null
}
export function buildStage(g) {
  const p=g.flow.plan
  if(!p)return 0
  return p.combo.reduce((n,k)=>n+Number(g.build.has(k)),0)
}
export function matchChoice(g,k) {
  return g.flow.plan && g.flow.plan.combo.includes(k)
}
export function associated(g) {
  return buildStage(g)>0?g.flow.plan:null
}
function normal(g,seen=[]) {
  const r=g.run, n=buildStage(g)
  const w=seen.length?1:n===1?1.65:n===2?1.2:1
  const available=ordinaryCards.filter(k=>!g.build.has(k)&&!seen.includes(k))
  const result=[]
  for(let i=0;i<3;i++){
    const force=i===0&&!seen.length&&n===0&&r.blanks>=2
    const choices=available.filter(k=>i===2?!matchChoice(g,k):!force||matchChoice(g,k))
    const odds=choices.map(k=>matchChoice(g,k)?w:1)
    let v=draw(r,'hand')*odds.reduce((a,b)=>a+b)
    let j=0
    while(j<odds.length-1 && v>=odds[j])v-=odds[j++]
    const selected=choices[j]
    available.splice(available.indexOf(selected),1)
    result.push(selected)
    if(matchChoice(g,selected))r.shown=true
  }
  return Array.from({length:3},()=>take(r,result))
}
const fixedOffers={
  final:['advance'],forge:['quick','heavy'],aid:['aid','focus'],support:['first','second'],
  resupply:['stack','aid','fuel'],bounty:['advance'],encounter:['advance'],advance:['advance'],
  branch:['ab','ac','bc']
}
function offerKind(g){
  const r=g.run
  if(r.final)return 'final'
  if(g.wave===1)return 'core'
  if(supplyWaves.includes(g.wave))return 'normal'
  if(g.wave===8)return 'rare'
  if(g.wave===14)return 'forge'
  if(g.wave===20&&g.mode==='story')return 'aid'
  if(r.leg===4)return 'support'
  if(g.wave>campaignLength&&r.leg===1)return 'resupply'
  return r.leg===5?'bounty':r.leg===3||r.leg===6?'encounter':'advance'
}
// Check a saved hand against the same wave rules without drawing cards again.
export function validOffer(g,flow,build){
  const {kind,alternate}=g.run
  const expected=offerKind(g)
  if(kind==='branch'){
    const plan=schools[flow.id]
    if(expected!=='normal'||plan.hidden||!plan.combo.every(k=>build.includes(k)))return false
  }else if(kind!==expected)return false
  if(alternate){
    if(kind!=='rare')return false
    const pair=routeFor(...build)
    if(!pair||alternate.id!==pair.id||alternate.path!==pair.path)return false
  }
  const hand=g.picks
  if(kind==='normal'||kind==='rare'){
    const pool=kind==='normal'?ordinaryCards:rare
    return hand.length===3&&new Set(hand).size===3&&hand.every(k=>pool.includes(k)&&!build.includes(k))
  }
  const options=fixedOffers[kind]
  return hand.length===options.length&&hand.every((k,i)=>k===options[i])
}
export function campaignOffer(g,discard=[]) {
  const r=g.run
  if(discard.length){r.rolling=true;return normal(g,discard)}
  r.rolling=false
  r.alternate=null
  r.shown=false
  r.kind=offerKind(g)
  if(r.kind==='core'){
    const groups=families.slice()
    return Array.from({length:3},()=>take(r,take(r,groups).slice(1)))
  }
  if(r.kind==='normal')return normal(g)
  if(r.kind==='rare'){
    const pair=routeFor(...g.build)
    if(pair.id!==g.flow.id)r.alternate=pair
    const pool=[...rare]
    return Array.from({length:3},()=>take(r,pool))
  }
  return fixedOffers[r.kind].slice()
}
function notePair(g){
  const r=g.run
  const keys=[...g.build].filter(k=>ordinaryCards.includes(k))
  for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){
    const pair=routeFor(keys[i],keys[j])
    const key=pair.id+'/'+pair.path
    if(!r.discoveries.includes(key))r.discoveries.push(key)
  }
}
export function decide(g,key) {
  const r=g.run
  switch(r.kind){
    case 'core':g.flow.equip(key);break
    case 'normal': {
      applyCard(g,key)
      r.blanks=r.shown?0:r.blanks+1
      notePair(g)
      const p=g.flow.plan,stage=buildStage(g)
      if(stage===2 && g.flow.path<0){
        const [a,b]=p.combo.filter(k=>g.build.has(k))
        g.flow.path=routeFor(a,b).path
      } else if(stage===3 && !p.hidden && matchChoice(g,key)){
        r.kind='branch'
        g.picks=fixedOffers.branch.slice()
        return false
      }
      break
    }
    case 'branch':g.flow.path=g.picks.indexOf(key);break
    case 'rare':
      if(key==='pivot'){
        g.flow.equip(r.alternate.id,r.alternate.path)
        if(!g.armory.lock||g.armory.autoLock){
          g.armory.autoLock=g.armory.lock=g.flow.weapon
        }
      }
      else applyCard(g,key)
      break
    case 'support':r.support=g.picks.indexOf(key);break
    case 'forge':r.forge=key;break
    case 'aid':r.aid=key;break
    case 'resupply':applyCard(g,key);break
  }
  r.alternate=null
  return true
}
export function fireSupport(g) {
  if(!g.run)return
  g.run.focused=0
  if(g.run.leg===1)g.run.support=-1
  if(g.wave===19 && g.redraws){
    g.charge=Math.min(100,g.charge+30*g.redraws)
    g.redraws=0
  }
}

export function activeQuest(g,key) {
  if(!g.run||g.run.completed.includes(key))return
  g.run.completed.push(key)
  g.run.awards[key]={operator:g.operator,flow:g.flow.id,weapon:g.mount,wave:g.wave}
  const deity=typeof key==='number'
  const q=deity?gods[key]:schools[key]
  g.fx.sound('ascend')
  g.fx.pickups.push({x:g.hero.x,s:3.5,t:1.13,title:common.specialty(q.title),color:'#ffe786'})
}
export function sight(g,key) {
  if(g.run&&!g.run.sightings.includes(key))g.run.sightings.push(key)
}
