import { page, common, saveText, menuText, escapeHTML as esc } from './copy.js'
import { heroes, heroIds, champions, canDeploy } from './heroes.js'
import { difficulties, canStart, campaignName } from './difficulty.js'
import { setupRange, refill, refreshGun, switchGun, cycle, summon, gallery, tryStatue } from './range.js'
import { Game, STEP } from './game.js'
import { Sound } from './audio.js'
import { Effects } from './effects.js'
import { View } from './view.js'
import { offerReload } from '../../shared/media.ts'
import { $, decorate, preparePortraits, showOperator, showProgress, revealHero, draft, orders, stopwatch, medalCount, showRecord, archives, format, hud, instruction, inventory, result } from './hud.js'
import { icon } from './icons.js'
import { openCodex, closeCodex } from './codex.js'
import { checkpointKey, restore, addDiscoveries, runScore } from './checkpoint.js'
import { profileKey, loadProfile, saveProfile, mergeProgress, mergeBestTime, recordScore } from './profile.js'
import { SaveSlot } from './save-slot.js'
import { Controls } from './controls.js'

const prefs=loadProfile()
const slot=new SaveSlot(prefs)
const controls=new Controls()
const audio=new Sound(), fx=new Effects(audio)
let g=new Game(fx), replay=null, remember=0
let state='menu', view
let previous=0, elapsed=0, lastHud=0, recovering=false, sceneReady
let pendingUnlock=null
decorate()
showRecord(prefs)
showProgress(prefs)
showOperator(prefs.operator)
slot.refresh()

function saveRun(){
  if(state!=='draft'||!g.safePoint)return
  if(!slot.saveAndVerify(g))return
  audio.play('ready')
  menu()
}
async function resumeRun(){
  if(recovering||state!=='menu')return
  audio.unlock()
  if(!view && !await loadScene())return
  const {raw,data}=slot.refresh()
  if(!data)return
  const restored=new Game(fx)
  try{restore(restored,data)}
  catch(error){
    console.warn(saveText.restore,error)
    alert(saveText.kept)
    return
  }
  slot.loaded(raw)
  g=restored
  remember=0;pendingUnlock=null
  fx.clear()
  showOperator(g.operator)
  audio.play('click')
  screen('draft')
}

window.addEventListener('storage',e=>{
  if(e.key===checkpointKey){
    slot.changed(g.run&&state==='draft')
    return
  }
  if(e.key!==profileKey || !e.newValue)return
  const medals=prefs.medals
  const saved=mergeProgress(prefs,e.newValue)
  if(!saved)return
  if(prefs.medals!==medals) {
    showRecord(prefs)
    if(state==='draft') draft(g,prefs)
  }
  showProgress(prefs)
  if(state==='archive') showArchives()
  if(mergeBestTime(prefs,saved))showRecord(prefs)
})

function trackClears() {
  if(!g.run)return
  const r=g.run,n=r.completed.length+r.sightings.length+r.discoveries.length
  if(remember!==n){
    remember=n
    if(addDiscoveries(prefs,r))saveProfile(prefs)
  }
  // Persist on the killing blow, even if the player leaves during the
  // finishing animation. The carried endless run must never count again.
  const won=g.mode==='story'&&r.final&&r.won&&!r.recorded
  if(!won&&g.cleared<=prefs.cleared && !(g.medals & ~prefs.medals))return
  const locked=champions.filter(id=>!canDeploy(id,prefs))
  prefs.cleared=Math.max(prefs.cleared,g.cleared)
  prefs.medals|=g.medals
  if(won){
    slot.clear()
    r.recorded=true
    prefs.victories++
    if(r.difficulty!=='normal')prefs[r.difficulty+'Wins']++
  }
  pendingUnlock=locked.find(id=>canDeploy(id,prefs))
  showRecord(prefs)
  showProgress(prefs)
  saveProfile(prefs)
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
    saveProfile(prefs)
    if(g.safePoint)slot.save(g)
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
      if(!trial)saveProfile(prefs)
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
  if(!trial)saveProfile(prefs)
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
    saveProfile(prefs)
    return true
  }
  return recordScore(prefs,g)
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
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(state==='draft'&&g.route===route&&!recovering){
      view.prepare(g,fx)
      if(g.flow.id)audio.prepareArt(g.flow.id)
      if(g.run&&g.run.alternate)audio.prepareArt(g.run.alternate.id)
    }
  }))
}
function screen(next) {
  audio.stopArt()
  state=next
  controls.clear(g.input)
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
  slot.refresh()
  showOperator(prefs.operator)
  screen('menu')
}
function prepareWave(){
  // The unlock screen can stay open indefinitely before the next draft.
  if(g.safePoint)slot.save(g)
  if(pendingUnlock)reveal(pendingUnlock,true)
  else screen('draft')
}
async function start(mode,trial=prefs.operator,options=null,difficulty=prefs.difficulty) {
  audio.unlock()
  audio.play('click')
  if (recovering || (mode==='gauntlet' && prefs.cleared<6)) return
  if(mode==='story'&&!canStart(difficulty,prefs))return
  // Do not confirm overwriting the previous run until the game can start.
  if (!view && !await loadScene()) return
  if((mode==='story'||mode==='endless')&&!slot.startNew(state==='pause'))return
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
function pick(i) {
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
      saveProfile(prefs)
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
    if(!won)slot.clear()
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
      slot.clear()
      const caption=menuText.defended(g.run.won?menuText.carried:menuText.direct,g.runClears)
      modal('win',caption,menuText.settled,result(g,record(),prefs),[page.home,menu,'home'])
      return
    }
    if(!slot.confirmLeave(g))return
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
    async replay(index){
      if(recovering)return
      closeCodex()
      if(!view && !await loadScene())return
      audio.stopCall();fx.clear()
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
  saveProfile(prefs)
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
    saveProfile(prefs)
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
  if(g.safePoint)slot.save(g)
  audio.play(g.route.hunt?'ready':'click')
  if(g.run)draft(g,prefs)
  else orders(g)
}
$('redraw').onclick=()=>{
  if(!g.canRedraw)return
  g.redraw()
  if(g.safePoint)slot.save(g)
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
  saveProfile(prefs)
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

window.addEventListener('keydown',e=>{
  if ($('preparing').open||e.altKey||e.metaKey||e.ctrlKey||state==='codex'||$('pivotPreview').open) return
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
  if (state==='fight' && controls.press(g.input,e.code)) {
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
window.addEventListener('keyup',e=>controls.release(g.input,e.code))
$('world').addEventListener('pointerdown',e=>{
  if(state!=='fight'||controls.drag||e.button!==0) return
  if(replay){endReplay();return}
  if(g.divine.intro>0){g.divine.intro=0;return}
  controls.beginDrag(g,view,e)
})
$('world').addEventListener('pointermove',e=>controls.moveDrag(g.input,view,e))
$('world').addEventListener('lostpointercapture',e=>controls.endDrag(g.input,e.pointerId))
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

// The menu and the codex do not need the WebGL battle textures. A range,
// replay, resume and normal run all pass this boundary before simulation.
async function loadScene() {
  const panel=$('preparing')
  if (panel.open) return false
  const canvas=$('world')
  const context=canvas.getContext('webgl2',{
    antialias:devicePixelRatio<1.25,powerPreference:'high-performance',alpha:false
  })
  if (!context) {
    modal('error',menuText.renderer,menuText.cannotStart,'<p>'+esc(menuText.webgl)+'</p>',[page.home,menu])
    return false
  }
  panel.showModal()
  let cancelled=false
  panel.oncancel=()=>{cancelled=true;menu()}
  try {
    if(!sceneReady)sceneReady=prepareScene(canvas,context)
    const scene=await sceneReady
    if(cancelled)return false
    if(recovering){menu();return false}
    scene.motion=prefs.shake
    scene.resize()
    view=scene
    return true
  } catch(error) {
    if(!cancelled){
      console.error(error)
      if(error instanceof Event && error.target instanceof HTMLImageElement && offerReload(error.target.src)) return false
      modal('error',page.title,menuText.assetsFailed,'<p>'+esc(menuText.reloadHint)+'</p>',
        [page.reload,()=>location.reload()])
    }
    return false
  } finally {
    if(!cancelled)panel.close()
  }
}

async function prepareScene(canvas,context){
  const scene=new View(canvas,$('labels'),context)
  const shaders=scene.renderer.compileAsync(scene.scene,scene.camera)
  await Promise.all([scene.bridge.ready,scene.cast.ready,scene.statues.ready,shaders])
  return scene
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
window.addEventListener('load',()=>preparePortraits().catch(error=>console.warn(menuText.artError,error)))
