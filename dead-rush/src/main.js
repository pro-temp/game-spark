import { heroes, heroIds, champions, canDeploy } from './heroes.js'
import { setupRange, refill, switchGun, cycle, summon } from './range.js'
import { Game, STEP, clamp, EDGE } from './game.js'
import { Sound } from './audio.js'
import { Effects } from './effects.js'
import { View } from './view.js'
import { $, decorate, preparePortraits, showOperator, showProgress, revealHero, draft, format, hud, instruction, inventory, result } from './hud.js'
import { icon } from './icons.js'

const prefs={ high:0, cleared:0, operator:'assault', music:true, sfx:true, shake:!matchMedia('(prefers-reduced-motion: reduce)').matches }
const key='dead-rush-1'
try {
  const saved=localStorage.getItem(key)
  if (saved) Object.assign(prefs,JSON.parse(saved))
} catch(error) {
  console.warn('本地存档不可用',error)
}
if (!Number.isSafeInteger(prefs.cleared) || prefs.cleared<0) prefs.cleared=0
if (!canDeploy(prefs.operator,prefs.cleared)) prefs.operator='assault'

function save() {
  try { localStorage.setItem(key,JSON.stringify(prefs)) }
  catch(error) { console.warn('本局纪录仅在当前窗口保留',error) }
}

const audio=new Sound(), fx=new Effects(audio), g=new Game(fx)
let state='menu', view, drag=null
let previous=0, elapsed=0, lastHud=0, recovering=false, sceneReady
const held=new Set()
let pendingUnlock=null
decorate()
showProgress(prefs.cleared)
showOperator(prefs.operator)

// A second tab running the range must not overwrite a wave won in this tab.
window.addEventListener('storage',e=>{
  if(e.key!==key || !e.newValue)return
  let saved
  try { saved=JSON.parse(e.newValue) }
  catch(error) { console.warn('其他窗口的存档无法读取',error);return }
  if(!saved)return
  if(Number.isSafeInteger(saved.cleared) && saved.cleared>prefs.cleared) {
    prefs.cleared=saved.cleared
    showProgress(prefs.cleared)
  }
  if(saved.high>prefs.high) {
    prefs.high=saved.high
    $('high').textContent=format(prefs.high)
  }
})

function trackClears() {
  if(g.mode==='range' || g.cleared<=prefs.cleared)return
  prefs.cleared=g.cleared
  pendingUnlock=champions.find(id=>heroes[id].unlock===g.cleared)
  showProgress(prefs.cleared)
  save()
}

// Both preview and promotion are separate screens. Only promotion can
// change the current campaign party; the range never unlocks a hero.
function reveal(id,earned) {
  screen('reveal')
  revealHero(id,prefs.cleared,earned,g.operator)
  audio.play(earned?'ascend':'ready')
  if(!earned) {
    $('revealGo').onclick=()=>start('range',id)
    $('revealBack').onclick=menu
    return
  }
  pendingUnlock=null
  const resume=()=>{
    if(g.done)finish()
    else screen('draft')
  }
  $('revealGo').onclick=()=>{
    prefs.operator=id
    g.setOperator(id)
    g.charge=100
    fx.clear()
    showOperator(id)
    save()
    resume()
  }
  $('revealBack').onclick=resume
}
function selectOperator(id) {
  audio.unlock()
  audio.play('click')
  const trial=!canDeploy(id,prefs.cleared)
  if (state==='menu' && trial) {reveal(id,false);return}
  if(!trial)prefs.operator=id
  showOperator(id,trial)
  if (state==='fight' && g.mode==='range') {
    $('racks').hidden=true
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
  titleIcon($('sound'),audible?'sound':'mute',audible?'关闭声音':'打开声音')
  audio.configure(prefs.music,prefs.sfx)
  $('cutin').classList.toggle('still',!prefs.shake)
  if(view) view.motion=prefs.shake
}
function record() {
  if (g.mode!=='range' && g.score>prefs.high) {
    prefs.high=g.score
    save()
    return true
  }
  return false
}
function clearControls() {
  drag=null
  held.clear()
  g.input.axis=0
  g.input.target=null
}
function music() {
  if (document.hidden || state==='pause') audio.scene('pause')
  else if (state==='fight') audio.scene(g.boss ? 'boss' : 'fight')
  else if (state==='draft' || state==='reveal') audio.scene('draft')
  else if (state==='win'||state==='loss') audio.scene('end')
  else audio.scene('menu')
}
function screen(next) {
  state=next
  clearControls()
  if (next!=='fight') $('cutin').hidden=true
  $('hud').hidden=next!=='fight'||g.mode==='range'
  $('range').hidden=next!=='fight'||g.mode!=='range'
  $('home').hidden=next!=='menu'&&next!=='help'&&next!=='error'
  $('tools').hidden=next!=='menu'
  $('reveal').hidden=next!=='reveal'
  $('draft').hidden=next!=='draft'
  $('modal').hidden=!['help','pause','win','loss','error'].includes(next)
  $('high').textContent=format(prefs.high)
  if(next==='draft') draft(g)
  music()
  document.activeElement.blur()
  if (next==='pause' || next==='draft') record()
  previous=elapsed=lastHud=0
}
function modal(type,caption,heading,content,mainAction,other=[]) {
  screen(type)
  $('modal').classList.toggle('help',type==='help')
  $('caption').textContent=caption
  $('heading').textContent=heading
  $('details').innerHTML=content
  $('actions').replaceChildren()
  const create=([label,action,name],container)=>{
    const b=document.createElement('button')
    b.innerHTML=(name ? icon(name):'')+label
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
  showOperator(prefs.operator)
  screen('menu')
}
function start(mode,trial=prefs.operator) {
  audio.unlock()
  audio.play('click')
  if(recovering) return
  if (!sceneReady) init()
  if (!view) return
  record()
  fx.clear()
  pendingUnlock=null
  const id=mode==='range'?trial:prefs.operator
  showOperator(id,!canDeploy(id,prefs.cleared))
  g.reset(mode,id)
  $('tint').className=''
  if(mode==='range') {
    setupRange(g)
    fight()
    return
  }
  screen('draft')
  sceneReady.then(()=>{
    if (state==='draft') view.draw(g,fx)
  })
}
async function pick(i) {
  if (state!=='draft' || recovering) return
  await sceneReady
  if (state!=='draft' || recovering) return
  g.choose(i)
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
  modal('pause',g.mode==='range'?'武器试射场':'第 '+g.wave+' 波　/　'+format(g.score)+' 分','战斗暂停',
    inventory(g)+'<div class="toggles"></div>',
    ['继续战斗',fight,'play'],[['重新开始',()=>start(g.mode,g.operator),'retry'],['返回主页',menu,'home']])
  for (const [prop,name] of [['music','音乐'],['sfx','音效'],['shake','震动']]) {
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
  const onward=()=>{g.mode='endless';g.done=null;g.nextWave();screen('draft')}
  const retry=['再来一局',()=>start(g.mode),'retry']
  const home=['返回主页',menu,'home']
  modal(g.done,(g.mode==='story'?'突围':'无尽')+'  /  第 '+g.wave+' 波',won?'突围成功':'防线失守',
    result(g,record()),won?['继续无尽',onward,'infinity']:retry,won?[retry,home]:[home])
  audio.play(g.done)
}

$('squad').onclick=e=>{
  const button=e.target.closest('[data-operator]')
  if(button) {
    selectOperator(button.dataset.operator)
    if(e.detail)button.blur()
  }
}
$('swap').onclick=()=>selectOperator(heroIds[(heroIds.indexOf(g.operator)+1)%heroIds.length])
$('training').onclick=()=>start('range')
$('prior').onclick=()=>cycle(g,-1)
$('after').onclick=()=>cycle(g,1)
$('leave').onclick=menu
$('summon').onclick=()=>{
  $('racks').hidden=true
  summon(g)
  view.cast.chiefs.prepare(g.boss.form)
}
$('boost').onclick=()=>g.unleash()
$('rackInfo').onclick=$('rackToggle').onclick=()=>{$('racks').hidden=!$('racks').hidden}
$('racks').onclick=e=>{
  const b=e.target.closest('button')
  if(b) switchGun(g,Number(b.dataset.index))
}
$('start').onclick=()=>start('story')
$('endless').onclick=()=>start('endless')
$('pause').onclick=pause
$('fury').onclick=()=>{if (state==='fight') g.unleash()}
$('cards').onclick=e=>{
  const button=e.target.closest('[data-card]')
  if(button) pick(Number(button.dataset.card))
}
$('help').onclick=()=>{
  audio.unlock()
  audio.play('click')
  modal('help','生存手册','玩法说明',instruction(),['知道了',menu])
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
  titleIcon($('full'),on?'exit':'full',on?'退出全屏':'全屏')
})

const directions=['ArrowLeft','ArrowRight','KeyA','KeyD']
function steer() {
  g.input.axis=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))
}
window.addEventListener('keydown',e=>{
  if (e.altKey||e.metaKey||e.ctrlKey) return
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
    if (state==='pause') fight()
    else if(state==='fight') pause()
    else if(state==='help'||state==='draft') menu()
  } else if (state==='draft' && ['1','2','3'].includes(e.key)) pick(Number(e.key)-1)
  else if (e.code==='Space'||e.code==='Enter') {
    if (state==='menu') start('story')
    else if (state==='fight') g.unleash()
    else if (state==='pause') fight()
    else if (state==='loss'||state==='win') start(g.mode)
  }
})
window.addEventListener('keyup',e=>{ held.delete(e.code);steer() })

// Touch uses relative movement to keep fingers below the action. A mouse can
// also aim directly at a drum despite the perspective of the bridge.
$('world').addEventListener('pointerdown',e=>{
  if(state!=='fight'||drag||e.button!==0) return
  $('world').setPointerCapture(e.pointerId)
  let dest=e.pointerType==='touch'?g.hero.x:view.target(e.clientX)
  for (const m of g.targets) {
    if (!m.pod) continue
    const size=view.scale(m.s,1.1)
    if (Math.abs(e.clientX-view.px(m.x,m.s,1))<size*1.32 &&
      Math.abs(e.clientY-view.py(m.s,1.44))<size*2) dest=m.x
  }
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
    modal('error','渲染器不可用','无法启动 3D 画面','<p>请用支持 WebGL 2 的浏览器打开游戏，并开启浏览器的图形加速。</p>',['返回主页',menu])
    return
  }
  view=new View(canvas,$('labels'),context)
  view.motion=prefs.shake
  preparePortraits().catch(error=>console.warn('立绘预加载未完成',error))
  const shaders=view.renderer.compileAsync(view.scene,view.camera)
  sceneReady=Promise.all([view.bridge.ready,view.cast.ready,shaders]).then(()=>view.draw(g,fx))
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
  const dt=previous ? now-previous : 0
  previous=now
  adapt(dt)
  elapsed+=Math.min(.16,dt/1000)
  while (elapsed>=STEP && !g.done && !g.picks.length) {
    elapsed-=STEP
    if(g.mode==='range') refill(g)
    g.step(STEP)
    fx.step(STEP)
  }
  trackClears()
  view.draw(g,fx)
  if(pendingUnlock && (g.done || g.picks.length))reveal(pendingUnlock,true)
  else if(g.done) finish()
  else if(g.picks.length) screen('draft')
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
