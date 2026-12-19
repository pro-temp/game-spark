import { page, common, saveText, menuText, escapeHTML as esc } from './copy.js'
import { heroes, heroIds, champions, canDeploy } from './heroes.js'
import { difficulties, canStart, campaignName } from './difficulty.js'
import { setupRange, refill, refreshGun, switchGun, cycle, summon, gallery, tryStatue } from './range.js'
import { centers } from './gates.js'
import { supports } from './route.js'
import { Game, STEP, clamp, EDGE } from './game.js'
import { Sound } from './audio.js'
import { Effects } from './effects.js'
import { View } from './view.js'
import { $, decorate, preparePortraits, showOperator, showProgress, revealHero, draft, orders, stopwatch, medalCount, showRecord, archives, format, hud, instruction, inventory, result } from './hud.js'
import { icon } from './icons.js'
import { openCodex, closeCodex } from './codex.js'
import { checkpointKey, checkpoint, parseCheckpoint, restore, addDiscoveries, recordType, runScore, runLabel } from './checkpoint.js'

const prefs={ high:0, carried:0, direct:0, carriedWave:0, directWave:0, victories:0,
  difficulty:'normal',hardWins:0,hellWins:0,hardHigh:0,hellHigh:0,
  awards:{}, completed:[], discoveries:[], sightings:[], cleared:0, bestTime:0, medals:0, support:null, operator:'assault', music:true, sfx:true, shake:!matchMedia('(prefers-reduced-motion: reduce)').matches }
const key='dead-rush-1'
try {
  const saved=localStorage.getItem(key)
  if (saved) Object.assign(prefs,JSON.parse(saved))
} catch(error) {
  console.warn(saveText.unavailable,error)
}
const records=['high','carried','direct','carriedWave','directWave','victories','hardWins','hellWins','hardHigh','hellHigh']
for(const field of records){
  if(!Number.isSafeInteger(prefs[field])||prefs[field]<0)prefs[field]=0
}
if(!prefs.awards||typeof prefs.awards!=='object')prefs.awards={}
for(const field of ['completed','discoveries','sightings'])if(!Array.isArray(prefs[field]))prefs[field]=[]
if (!Number.isSafeInteger(prefs.cleared) || prefs.cleared<0) prefs.cleared=0
const validTime=n=>Number.isFinite(n) && n>0
if (!validTime(prefs.bestTime)) prefs.bestTime=0
const validMedals=n=>Number.isInteger(n) && n>=0 && n<=63
if (!validMedals(prefs.medals)) prefs.medals=0
if(!canStart(prefs.difficulty,prefs))prefs.difficulty='normal'
if (!supports.some(s=>s.id===prefs.support && medalCount(prefs.medals)>=s.cost)) prefs.support=null
if (!canDeploy(prefs.operator,prefs)) prefs.operator='assault'

function save() {
  try { localStorage.setItem(key,JSON.stringify(prefs)) }
  catch(error) { console.warn(saveText.temporary,error) }
}

const audio=new Sound(), fx=new Effects(audio)
let g=new Game(fx), replay=null, remember=0
// Only replace or remove the snapshot this run last wrote or loaded.
// A second tab can resume the same game and advance while this one is paused.
let activeSlot=null, saveError=null
let state='menu', view, drag=null
let previous=0, elapsed=0, lastHud=0, recovering=false, sceneReady
const held=new Set()
let pendingUnlock=null
decorate()
showRecord(prefs)
showProgress(prefs)
showOperator(prefs.operator)
refreshSlot()

function refreshSlot(){
  let raw=null, data=null
  try{
    raw=localStorage.getItem(checkpointKey)
    if(raw)data=parseCheckpoint(raw)
  }catch(error){console.warn(saveText.read,error)}
  if(data&&(!canStart(data.game.run.difficulty,prefs)||!canDeploy(data.game.operator,prefs)))data=null
  $('resumeRun').hidden=!data
  $('resumeLabel').textContent=data?heroes[data.game.operator].name+' · '+runLabel(data.game):''
  return {raw,data}
}
function clearSlot(expected=activeSlot){
  if(expected===null)return true
  try{
    if(localStorage.getItem(checkpointKey)!==expected){refreshSlot();return false}
    localStorage.removeItem(checkpointKey)
  }catch(error){
    console.warn(saveText.remove,error)
    alert(saveText.permissions)
    return false
  }
  activeSlot=null
  $('resumeRun').hidden=true
  return true
}
function saveStatus(message,failed=false){
  saveError=failed?message:null
  const status=$('saveStatus')
  status.textContent=message
  status.toggleAttribute('data-failed',failed)
}
function saveCheckpoint(){
  try{
    if(localStorage.getItem(checkpointKey)!==activeSlot){
      saveStatus(saveText.changed,true)
      return false
    }
    const raw=checkpoint(g)
    if(!parseCheckpoint(raw))throw Error(saveText.invalid)
    localStorage.setItem(checkpointKey,raw)
    activeSlot=raw
    saveStatus(saveText.saved)
    return true
  }catch(error){
    console.warn(saveText.failed,error)
    saveStatus(saveText.quota,true)
    return false
  }
}
function saveRun(){
  if(state!=='draft'||!g.safePoint)return
  if(!saveCheckpoint()){alert(saveText.stay(saveError));return}
  const {raw,data}=refreshSlot()
  if(raw!==activeSlot||!data){alert(saveText.unreadable);return}
  audio.play('ready')
  menu()
}
function resumeRun(){
  if(recovering||state!=='menu')return
  const {raw,data}=refreshSlot()
  if(!data)return
  audio.unlock()
  init()
  if(!view)return
  const restored=new Game(fx)
  try{restore(restored,data)}
  catch(error){
    console.warn(saveText.restore,error)
    alert(saveText.kept)
    return
  }
  activeSlot=raw
  saveStatus(saveText.loaded)
  g=restored
  remember=0;pendingUnlock=null
  fx.clear()
  showOperator(g.operator)
  audio.play('click')
  screen('draft')
}

// A second tab running the range must not overwrite a wave won in this tab.
window.addEventListener('storage',e=>{
  if(e.key===checkpointKey){
    if(refreshSlot().raw!==activeSlot&&g.run&&state==='draft')saveStatus(saveText.changed,true)
    return
  }
  if(e.key!==key || !e.newValue)return
  let saved
  try { saved=JSON.parse(e.newValue) }
  catch(error) { console.warn(saveText.remote,error);return }
  if(!saved)return
  for(const k of records){
    if(Number.isSafeInteger(saved[k]))prefs[k]=Math.max(saved[k],prefs[k])
  }
  if(['completed','discoveries','sightings'].every(k=>Array.isArray(saved[k])))addDiscoveries(prefs,saved)
  if(Number.isSafeInteger(saved.cleared) && saved.cleared>prefs.cleared) {
    prefs.cleared=saved.cleared
  }
  if(validMedals(saved.medals) && (saved.medals & ~prefs.medals)) {
    prefs.medals|=saved.medals
    showRecord(prefs)
    if(state==='draft') draft(g,prefs)
  }
  showProgress(prefs)
  if(state==='archive') showArchives()
  if(validTime(saved.bestTime) && (!prefs.bestTime || saved.bestTime<prefs.bestTime)) {
    prefs.bestTime=saved.bestTime
    showRecord(prefs)
  }
})

function trackClears() {
  if(!g.run)return
  const r=g.run,n=r.completed.length+r.sightings.length+r.discoveries.length
  if(remember!==n){
    remember=n
    if(addDiscoveries(prefs,r))save()
  }
  // Persist on the killing blow, even if the player leaves during the
  // finishing animation. The carried endless run must never count again.
  const won=g.mode==='story'&&r.final&&r.won&&!r.recorded
  if(!won&&g.cleared<=prefs.cleared && !(g.medals & ~prefs.medals))return
  const locked=champions.filter(id=>!canDeploy(id,prefs))
  prefs.cleared=Math.max(prefs.cleared,g.cleared)
  prefs.medals|=g.medals
  if(won){
    clearSlot()
    r.recorded=true
    prefs.victories++
    if(r.difficulty!=='normal')prefs[r.difficulty+'Wins']++
  }
  pendingUnlock=locked.find(id=>canDeploy(id,prefs))
  showRecord(prefs)
  showProgress(prefs)
  save()
}

// Both preview and promotion are separate screens. Only promotion can
// change the current campaign party; the range never unlocks a hero.
function reveal(id,earned,resume=()=>screen('draft')) {
  screen('reveal')
  revealHero(id,prefs.cleared,earned,g.operator)
  audio.play(earned?'ascend':'ready')
  if(!earned) {
    $('revealGo').onclick=()=>start('range',id)
    $('revealBack').onclick=menu
    return
  }
  pendingUnlock=null
  $('revealGo').onclick=()=>{
    prefs.operator=id
    g.setOperator(id)
    g.charge=100
    fx.clear()
    showOperator(id)
    save()
    if(g.safePoint)saveCheckpoint()
    resume()
  }
  $('revealBack').onclick=resume
}
function selectOperator(id) {
  audio.unlock()
  audio.play('click')
  const trial=!canDeploy(id,prefs)
  if (state==='menu' && trial) {reveal(id,false);return}
  if(!trial)prefs.operator=id
  showOperator(id,trial)
  if (state==='fight' && g.mode==='range') {
    $('racks').hidden=true
    if(g.measure){
      if(!trial)save()
      start('range',id,{...g.exercise,scores:[0,0,0]})
      return
    }
    g.setOperator(id)
    g.hero.immune=g.hero.flash=0
    g.charge=100
    fx.clear()
    fx.ring(g.hero.x,0,2.8,heroes[id].color)
    hud(g,fx)
  }
  if(!trial)save()
}
function titleIcon(button,name,title) {
  button.innerHTML=icon(name)
  button.title=title
  button.setAttribute('aria-label',title)
}
function settings() {
  const audible=prefs.music||prefs.sfx
  titleIcon($('sound'),audible?'sound':'mute',audible?page.soundOff:menuText.soundOn)
  audio.configure(prefs.music,prefs.sfx)
  $('cutin').classList.toggle('still',!prefs.shake)
  if(view) view.motion=prefs.shake
}
function record() {
  if (g.gauntlet) {
    if (g.done!=='win' || (prefs.bestTime && prefs.bestTime<=g.duelTime)) return false
    prefs.bestTime=g.duelTime
    showRecord(prefs)
    save()
    return true
  }
  if(!g.run)return false
  const k=recordType(g)
  const fresh=runScore(g)>prefs[k]
  let changed=fresh
  if(fresh)prefs[k]=runScore(g)
  if(g.mode==='endless'&&g.runClears>0&&prefs[k+'Wave']<g.cleared){
    prefs[k+'Wave']=g.cleared;changed=true
  }
  if(changed)save()
  return fresh
}
function clearControls() {
  drag=null
  held.clear()
  g.input.axis=0
  g.input.target=null
}
function music() {
  audio.arena=g.run?g.run.arena:g.lab
  if (document.hidden || state==='pause') audio.scene('pause')
  else if (state==='fight') audio.scene(g.boss ? 'boss' : 'fight')
  else if (state==='draft' || state==='reveal') audio.scene('draft')
  else if (state==='win'||state==='loss') audio.scene('end')
  else audio.scene('menu')
}
let queued=null
function brief(){
  const route=g.route
  if(queued===route)return
  queued=route
  sceneReady.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(state==='draft'&&g.route===route&&!recovering){
      view.prepare(g,fx)
      if(g.flow.id)audio.prepareArt(g.flow.id)
      if(g.run&&g.run.alternate)audio.prepareArt(g.run.alternate.id)
    }
  })))
}
function screen(next) {
  audio.stopArt()
  state=next
  clearControls()
  if(next!=='fight')audio.stopCall()
  if(next!=='fight')$('game').classList.remove('vision')
  document.getElementById('game').dataset.scene=next
  if (next!=='fight') $('cutin').hidden=true
  $('hud').hidden=next!=='fight'||g.mode==='range'
  $('range').hidden=next!=='fight'||g.mode!=='range'||!!replay
  $('home').hidden=next!=='menu'&&next!=='help'&&next!=='archive'&&next!=='error'
  $('tools').hidden=next!=='menu'
  $('reveal').hidden=next!=='reveal'
  $('draft').hidden=next!=='draft'
  $('modal').hidden=!['gallery','archive','help','pause','win','loss','error'].includes(next)
  $('high').textContent=format(prefs[difficulties[prefs.difficulty].score])
  if(next==='draft'){draft(g,prefs);brief()}
  music()
  document.activeElement.blur()
  if (next==='pause' || next==='draft') record()
  previous=elapsed=lastHud=0
}
function detailHint(){
  if($('modal').hidden)return
  const details=$('details'),more=$('readMore')
  const end=details.scrollHeight-details.clientHeight
  more.hidden=end<=2
  const bottom=details.scrollTop>=end-2
  details.classList.toggle('fadeBottom',!bottom)
  details.classList.toggle('fadeTop',details.scrollTop>2)
  more.classList.toggle('toTop',bottom)
  const label=bottom?menuText.top:page.readMore
  more.title=label
  more.setAttribute('aria-label',label)
}
$('details').onscroll=detailHint
$('readMore').onclick=()=>{
  const d=$('details')
  d.scrollTop=$('readMore').classList.contains('toTop')?0:d.scrollTop+Math.max(64,d.clientHeight-45)
}
function modal(type,caption,heading,content,mainAction,other=[]) {
  screen(type)
  $('modal').classList.toggle('help',type==='help')
  $('modal').classList.toggle('gallery',type==='gallery')
  $('caption').textContent=caption
  $('heading').textContent=heading
  if (type==='gallery') $('details').replaceChildren(content)
  else $('details').innerHTML=content
  $('modal').querySelector('.panel').scrollTop=0
  $('details').scrollTop=0
  $('readMore').hidden=true
  requestAnimationFrame(detailHint)
  $('actions').replaceChildren()
  const create=([label,action,name],container)=>{
    const b=document.createElement('button')
    if(name)b.innerHTML=icon(name)
    b.append(label)
    b.onclick=action
    container.append(b)
    return b
  }
  create(mainAction,$('actions')).className='primary'
  if(other.length) {
    const minis=document.createElement('div')
    minis.className='minis'
    for (const action of other) create(action,minis)
    $('actions').append(minis)
  }
}
function menu() {
  record()
  refreshSlot()
  showOperator(prefs.operator)
  screen('menu')
}
function prepareWave(){
  // The unlock screen can stay open indefinitely before the next draft.
  if(g.safePoint)saveCheckpoint()
  if(pendingUnlock)reveal(pendingUnlock,true)
  else screen('draft')
}
function start(mode,trial=prefs.operator,options=null,difficulty=prefs.difficulty) {
  audio.unlock()
  audio.play('click')
  if (recovering || (mode==='gauntlet' && prefs.cleared<6)) return
  if(mode==='story'&&!canStart(difficulty,prefs))return
  if (!sceneReady) init()
  if (!view) return
  if(mode==='story'||mode==='endless'){
    const {raw,data}=refreshSlot()
    if(data){
      if(!confirm(saveText.overwrite(runLabel(data.game)))||!clearSlot(raw))return
    }else{
      if(state==='pause'&&!confirm(saveText.restart))return
      activeSlot=raw
    }
    saveStatus(saveText.auto)
  }
  record()
  remember=0
  fx.clear()
  pendingUnlock=null
  const id=mode==='range'?trial:prefs.operator
  showOperator(id,!canDeploy(id,prefs))
  g.reset(mode,id,prefs.support,difficulty)
  $('tint').className=''
  if(mode==='range') {
    setupRange(g,options)
    if(g.flow.id){
      view.prepareArt(g.flow.id)
      audio.prepareArt(g.flow.id)
    }
    fight()
    return
  }
  screen('draft')
}
async function pick(i) {
  if (state!=='draft' || recovering) return
  await sceneReady
  if (state!=='draft' || recovering) return
  if(i!=='pivot'&&!g.picks[i])return
  if (g.wave>1) fx.clear()
  g.choose(i)
  trackClears()
  if(g.picks.length){prepareWave();return}
  fight()
}
function fight() {
  if (recovering) return
  audio.unlock()
  screen('fight')
  hud(g,fx)
}
function pause() {
  if (state!=='fight') return
  if(replay){endReplay();return}
  const mode=g.mode==='story'?campaignName(g):common.endless
  modal('pause',g.mode==='range'?page.range:g.gauntlet?menuText.gauntletTime(stopwatch(g.duelTime)):menuText.score(mode,g.wave,format(runScore(g))),menuText.paused,
    '<div class="toggles"></div>'+inventory(g),
    [menuText.continue,fight,'play'],[[menuText.restart,()=>start(g.mode,g.operator,g.exercise,g.run&&g.run.difficulty),'retry'],[page.home,leave,'home']])
  for (const [prop,name] of [['music',menuText.music],['sfx',menuText.sfx],['shake',menuText.shake]]) {
    const button=document.createElement('button')
    button.textContent=name
    button.classList.toggle('on',prefs[prop])
    button.onclick=()=>{
      prefs[prop]=!prefs[prop]
      button.classList.toggle('on',prefs[prop])
      settings()
      save()
    }
    document.querySelector('.toggles').append(button)
  }
}
function finish() {
  const won=g.done==='win'
  const onward=()=>{g.continueEndless();prepareWave()}
  const retry=[menuText.retry,()=>start(g.mode,prefs.operator,null,g.run&&g.run.difficulty),'retry']
  const home=[page.home,menu,'home']
  if (g.gauntlet) {
    modal(g.done,menuText.gauntletScore(g.cleared),won?menuText.perfect:menuText.over,result(g,record()),retry,[home])
  } else {
    if(!won)clearSlot()
    const caption=(g.mode==='story'?campaignName(g):common.endless)+('　/　'+(g.run.final?common.well:common.wave(g.wave)))
    const secondary=won?[retry,home]:[home]
    if(g.downfall&&g.downfall.trial){
      const trial=g.downfall.trial
      secondary.unshift([trial.phase===undefined?menuText.practiceEnemy:menuText.practiceMove,()=>start('range',g.operator,trial),'aim'])
    }
    // Capture the winning operator and persist the victory before offering a swap.
    const stats=result(g,record(),prefs)
    const summary=()=>{
      modal(g.done,caption,won?menuText.won:g.run.final?menuText.lostFinal:menuText.lost,
        stats,won?[menuText.onward,onward,'infinity']:retry,secondary)
      audio.play(g.done)
    }
    if(pendingUnlock)reveal(pendingUnlock,true,summary)
    else summary()
    return
  }
  audio.play(g.done)
}

function leave(){
  if(g.run&&g.wave>1){
    if(g.canSettle){
      if(!confirm(saveText.settle(g.cleared)))return
      clearSlot()
      const caption=menuText.defended(g.run.won?menuText.carried:menuText.direct,g.runClears)
      modal('win',caption,menuText.settled,result(g,record(),prefs),[page.home,menu,'home'])
      return
    }
    const {raw,data}=refreshSlot()
    const saved=raw===activeSlot&&data
    if(g.safePoint&&saved&&saveError===null){menu();return}
    const msg=saved?saveText.leave(runLabel(data.game)):saveText.unsaved
    if(!confirm(msg))return
  }
  menu()
}
function book(testing){
  const from=testing?'fight':'menu'
  audio.unlock()
  $('racks').hidden=true
  screen('codex')
  openCodex(prefs,testing,{
    back(){
      closeCodex()
      if(testing)fight()
      else screen(from)
    },
    sound(index){audio.unlock();audio.call(index)},
    try(options){
      if(recovering)return
      closeCodex();audio.stopCall()
      start('range',testing?g.operator:prefs.operator,options)
    },
    replay(index){
      if(recovering)return
      init()
      if(!view)return
      closeCodex();audio.stopCall();fx.clear()
      replay={testing,game:g,summonLabel:$('summon').textContent}
      g=new Game(fx)
      g.reset('range',testing?replay.game.operator:prefs.operator)
      setupRange(g,{type:'god',index,replay:true})
      g.divine.hits=g.divine.total-1
      g.divine.stage=2
      fight()
    }
  })
}
function endReplay(){
  const {testing,game,summonLabel}=replay
  replay=null
  g=game;fx.clear()
  if(testing){
    $('summon').textContent=summonLabel
    refreshGun(g)
  }
  book(testing)
}
$('book').onclick=()=>book(false)
$('lab').onclick=()=>book(true)
$('saveRun').onclick=saveRun
$('resumeRun').onclick=resumeRun
$('draftHome').onclick=leave
$('pivot').onclick=()=>pick('pivot')
$('squad').onclick=e=>{
  const button=e.target.closest('[data-operator]')
  if(button) {
    selectOperator(button.dataset.operator)
    if(e.detail)button.blur()
  }
}
$('swap').onclick=()=>selectOperator(heroIds[(heroIds.indexOf(g.operator)+1)%heroIds.length])
$('training').onclick=()=>start('range')
$('flowTools').onclick=e=>{
  const b=e.target.closest('button')
  if(!b||state!=='fight'||!g.exercise||g.exercise.type!=='flow')return
  const p={...g.exercise}
  if(b.id==='measureToggle')p.scores=g.measure?null:[0,0,0]
  else p.level=Number(b.dataset.tier)
  start('range',g.operator,p)
}
$('statueTry').onclick=()=>{
  $('racks').hidden=true
  const cards=gallery()
  const preview=key=>{
    if(recovering)return
    fight()
    tryStatue(g,key)
    hud(g,fx)
  }
  modal('gallery',menuText.gallery,page.statues,cards,[menuText.back,fight],[
    [menuText.remove,()=>preview(null)]
  ])
  cards.onclick=e=>{
    const button=e.target.closest('[data-relic]')
    if(button)preview(button.dataset.relic)
  }
}
$('prior').onclick=()=>cycle(g,-1)
$('after').onclick=()=>cycle(g,1)
$('leave').onclick=menu
$('summon').onclick=()=>{
  $('racks').hidden=true
  if(g.measure){start('range',g.operator,g.exercise);return}
  summon(g)
  if(!g.exercise)view.cast.chiefs.prepare(g.boss.form)
}
$('boost').onclick=()=>g.unleash()
$('rackInfo').onclick=$('rackToggle').onclick=()=>{$('racks').hidden=!$('racks').hidden}
$('racks').onclick=e=>{
  const b=e.target.closest('button')
  if(b) switchGun(g,Number(b.dataset.index))
}
$('difficulty').onclick=e=>{
  const button=e.target.closest('[data-difficulty]')
  if(!button)return
  const id=button.dataset.difficulty
  if(!canStart(id,prefs)){
    $('difficultyInfo').textContent=button.title
    button.blur()
    return
  }
  prefs.difficulty=id
  audio.unlock()
  audio.play('click')
  showProgress(prefs)
  save()
  button.blur()
}
$('start').onclick=()=>start('story')
$('endless').onclick=()=>start('endless')
$('gauntlet').onclick=()=>start('gauntlet')
$('pause').onclick=pause
$('power').onclick=e=>{
  if(e.target.closest('#lockGear')){g.armory.toggle();hud(g,fx)}
}
$('fury').onclick=()=>{if (state==='fight') g.unleash()}
$('cards').onclick=e=>{
  const button=e.target.closest('[data-card]')
  if(button) pick(Number(button.dataset.card))
}
function showArchives() {
  modal('archive',menuText.medals(medalCount(prefs.medals)),page.log,archives(prefs),[page.home,menu,'home'])
  $('supports').onclick=e=>{
    const item=e.target.closest('button')
    if(!item || item.disabled)return
    prefs.support=prefs.support===item.dataset.support?null:item.dataset.support
    audio.play('ready')
    save()
    showRecord(prefs)
    showArchives()
  }
}
$('logbook').onclick=()=>{
  audio.unlock()
  audio.play('click')
  showArchives()
}
$('hunt').onclick=()=>{
  if(g.gauntlet||g.run&&g.run.kind!=='bounty')return
  g.route.hunt=!g.route.hunt
  if(g.safePoint)saveCheckpoint()
  audio.play(g.route.hunt?'ready':'click')
  if(g.run)draft(g,prefs)
  else orders(g)
}
$('redraw').onclick=()=>{
  if(!g.canRedraw)return
  g.redraw()
  if(g.safePoint)saveCheckpoint()
  draft(g,prefs)
}
$('help').onclick=()=>{
  audio.unlock()
  audio.play('click')
  modal('help',menuText.manual,page.help,instruction(),[menuText.confirm,menu])
}
$('sound').onclick=()=>{
  audio.unlock()
  prefs.music=prefs.sfx=!(prefs.music||prefs.sfx)
  settings()
  audio.play('click')
  save()
}
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{
  if(document.fullscreenElement) await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
document.addEventListener('fullscreenchange',()=>{
  const on=!!document.fullscreenElement
  titleIcon($('full'),on?'exit':'full',on?menuText.exit:page.fullscreen)
})

const directions=['ArrowLeft','ArrowRight','KeyA','KeyD']
function steer() {
  g.input.axis=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))
}
window.addEventListener('keydown',e=>{
  if (e.altKey||e.metaKey||e.ctrlKey||state==='codex'||$('pivotPreview').open) return
  if(replay){if(!e.repeat&&['Escape','Space','Enter'].includes(e.code))endReplay();return}
  if(state==='fight'&&g.divine.intro>0&&['Space','Enter'].includes(e.code)){
    e.preventDefault();g.divine.intro=0;return
  }
  if(state==='fight'&&g.run&&e.code==='KeyL'&&!e.repeat){g.armory.toggle();return}
  if((state==='menu'||state==='fight'&&g.mode==='range') && heroIds[Number(e.key)-1] && !e.repeat) {
    selectOperator(heroIds[Number(e.key)-1])
    document.activeElement.blur()
    return
  }
  if (state==='fight'&&g.mode==='range'&&!e.repeat) {
    if(e.code==='KeyQ'||e.code==='KeyE') {cycle(g,e.code==='KeyQ'?-1:1);return}
    if(e.code==='Escape'&&!$('racks').hidden){$('racks').hidden=true;return}
  }
  if (state==='fight' && directions.includes(e.code)) {
    held.add(e.code)
    drag=null
    g.input.target=null
    steer()
    e.preventDefault()
    return
  }
  if (e.target instanceof HTMLButtonElement && (e.code==='Space'||e.code==='Enter') && state!=='fight') return
  if (e.code==='Space') e.preventDefault()
  if (e.repeat) return
  if (state==='reveal') {
    if(e.code==='Escape')$('revealBack').click()
    else if(e.code==='Space'||e.code==='Enter')$('revealGo').click()
    return
  }
  if (e.code==='Escape' || e.code==='KeyP') {
    if (state==='pause'||state==='gallery') fight()
    else if(state==='fight') pause()
    else if(state==='draft')leave()
    else if(state==='help'||state==='archive') menu()
  } else if (state==='draft' && e.code==='KeyR') $('redraw').click()
  else if (state==='draft' && e.code==='KeyH') $('hunt').click()
  else if (state==='draft' && ['1','2','3'].includes(e.key)) pick(Number(e.key)-1)
  else if (e.code==='Space'||e.code==='Enter') {
    if (state==='menu') start('story')
    else if (state==='fight') g.unleash()
    else if (state==='pause') fight()
    else if (state==='loss'||state==='win') $('actions').firstElementChild.click()
  }
})
window.addEventListener('keyup',e=>{ held.delete(e.code);steer() })

// Keep free dragging relative on touch. For a deliberate tap on a projected
// target use its lane in world space, with the gate in front as drawn.
function aimAt(x,y,touch) {
  const s=g.gates.s
  if (s>0 && y>=view.py(s,2.14) && y<=view.py(s,.038)) {
    const width=view.scale(s,1.3)*view.xScale*2.05
    for (const lane of centers) if (Math.abs(x-view.px(lane,s,1.3))<=width) return lane
  }
  if(g.run||g.exercise)for(const p of g.route.nodes){
    const radius=Math.max(19,view.scale(p.s,1.1)*1.31)
    if(Math.abs(x-view.px(p.x,p.s,1))<radius&&Math.abs(y-view.py(p.s,1.6))<radius*1.4)return p.x
  }
  let target=null
  for (const m of g.targets) {
    if (!m.pod && !m.marked) continue
    if (target && m.s>=target.s) continue
    const size=view.scale(m.s,1.1)
    if (Math.abs(x-view.px(m.x,m.s,1))<size*1.32 &&
        Math.abs(y-view.py(m.s,1.44))<size*2) target=m
  }
  if (target) return target.x
  if(!g.cores.slotsHidden)for (const m of g.cores.slots) {
    if (!m) continue
    const box=view.statues.bounds[m.slot]
    if (Math.abs(x-box.x)<box.width*.42 && y>=box.bottom-box.height && y<box.bottom) return m.x
  }
  return touch?g.hero.x:view.target(x)
}
$('world').addEventListener('pointerdown',e=>{
  if(state!=='fight'||drag||e.button!==0) return
  if(replay){endReplay();return}
  if(g.divine.intro>0){g.divine.intro=0;return}
  $('world').setPointerCapture(e.pointerId)
  const dest=aimAt(e.clientX,e.clientY,e.pointerType==='touch')
  drag={id:e.pointerId,x:e.clientX,dest}
  g.input.target=dest
})
$('world').addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id) return
  const sensitivity=(e.pointerType==='touch'?1.6:1)/(view.scale(0,.6)*view.xScale)
  const next=clamp(drag.dest+(e.clientX-drag.x)*sensitivity,-EDGE,EDGE)
  drag.x=e.clientX
  drag.dest=next
  g.input.target=next
})
$('world').addEventListener('lostpointercapture',e=>{
  if(drag && e.pointerId===drag.id) {
    drag=null
    if(g.input.axis) g.input.target=null
  }
})
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if (document.hidden) pause();music()})
window.addEventListener('resize',()=>{
  detailHint()
  if(!view) return
  view.resize()
  if($('home').hidden) view.draw(g,fx)
})
$('world').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  recovering=true
  pause()
})
$('world').addEventListener('webglcontextrestored',()=>{recovering=false})

function init() {
  if(sceneReady) return
  // On high-DPI screens the scene already renders above CSS resolution.
  // Avoid paying for a second layer of multisampling on those displays.
  const canvas=$('world')
  const context=canvas.getContext('webgl2',{
    antialias:devicePixelRatio<1.25,powerPreference:'high-performance',alpha:false
  })
  if (!context) {
    modal('error',menuText.renderer,menuText.cannotStart,'<p>'+esc(menuText.webgl)+'</p>',[page.home,menu])
    return
  }
  view=new View(canvas,$('labels'),context)
  view.motion=prefs.shake
  preparePortraits().catch(error=>console.warn(menuText.artError,error))
  const shaders=view.renderer.compileAsync(view.scene,view.camera)
  sceneReady=Promise.all([view.bridge.ready,view.cast.ready,view.statues.ready,shaders]).then(()=>view.draw(g,fx))
}

let nFrames=0, windowMs=0
function adapt(delta) {
  if (!delta || delta>200) return
  nFrames++
  windowMs+=delta
  if(windowMs<1350) return
  const avg=windowMs/nFrames
  const old=view.quality
  if(avg>17.45) view.quality=Math.max(.56,old-(avg>21?.14:.08))
  else if(avg<16.8) view.quality=Math.min(1,old+.045)
  if(view.quality!==old) view.pixelScale()
  fx.low=view.quality<.79
  windowMs=nFrames=0
}
function frame(now) {
  requestAnimationFrame(frame)
  audio.tick()
  if(state!=='fight') return
  if(replay&&g.divine.remaining<3&&g.divine.stage===3&&!g.divine.prayer&&g.time>2){endReplay();return}
  const dt=previous ? now-previous : 0
  previous=now
  adapt(dt)
  elapsed+=Math.min(.16,dt/1000)
  while (elapsed>=STEP && !g.done && !g.picks.length) {
    elapsed-=STEP
    if(g.mode==='range')refill(g)
    if(replay&&!g.divine.intro&&g.divine.stage<3)g.divine.contact(g)
    g.step(STEP)
    fx.step(STEP)
  }
  trackClears()
  const vision=g.divine.intro>0||!!replay
  $('game').classList.toggle('vision',vision)
  if(!g.picks.length)view.draw(g,fx)
  if(g.done) finish()
  else if(g.picks.length)prepareWave()
  else if (fx.cutIn || now-lastHud>32) {
    music()
    hud(g,fx)
    lastHud=now
  }
}
settings()
screen('menu')
requestAnimationFrame(frame)
window.addEventListener('load',()=>requestAnimationFrame(init))
