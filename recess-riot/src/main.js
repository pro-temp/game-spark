import { Game } from './game.js'
import { Input } from './input.js'
import { Audio } from './audio.js'
import { playfield, status } from './view.js'
import { list, menuView, outro } from './menus.js'
import { page, menu } from './copy.js'
import { route, placeIndex } from './levels.js'

const el=id=>document.getElementById(id)
const canvas=el('stage')
const c=canvas.getContext('2d',{alpha:false})
const choices=el('choices')
const pad=el('pad')
const pause=el('pause')
const sound=el('sound')
const full=el('full')
const slot='recess-riot.v1'
const save={open:0,best:0,muted:false,hd:true,shake:true}
const oldPlaces=['yard','alley','pitch','garage','roof']
let messageTimer
function tell(words) {
  el('message').textContent=words
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>{el('message').textContent=''},2400)
}
try {
  const saved=localStorage.getItem(slot)
  if (saved) {
    const record=JSON.parse(saved)
    const place=record.place || oldPlaces[record.open]
    const unlocked=placeIndex(place)
    if (unlocked>=0) save.open=unlocked
    if (Number.isSafeInteger(record.best) && record.best>0) save.best=record.best
    for (const k of ['muted','hd','shake']) if (typeof record[k]==='boolean') save[k]=record[k]
  }
} catch {
  tell(menu.notice)
}
function persist() {
  try {
    localStorage.setItem(slot,JSON.stringify({...save,place:route[save.open].id}))
  } catch {
    tell(menu.notice)
  }
}

let g=null
let screen='title'
let returnTo='title'
let buttons=[]
let focus=0
let time=0
let touch=matchMedia('(pointer:coarse)').matches
const audio=new Audio(save.muted)
const input=new Input(pad,handleKey,()=>screen==='play',()=>{
  if (!touch) {
    touch=true
    controls()
  }
})

function resolution() {
  const scale=save.hd ? 2 : 1
  canvas.width=640*scale
  canvas.height=480*scale
  c.setTransform(scale,0,0,scale,0,0)
  c.lineJoin='round'
  c.lineCap='round'
}

function controls() {
  const playing=screen==='play'
  pad.hidden=!playing || !touch
  el('cabinet').classList.toggle('touch',touch && playing)
  pause.hidden=!playing && screen!=='pause'
  pause.setAttribute('aria-label',playing ? page.pause : page.resume)
  sound.classList.toggle('muted',save.muted)
  sound.setAttribute('aria-label',save.muted ? page.soundOn : page.soundOff)
  full.hidden=!document.fullscreenEnabled
}

function setFocus(i) {
  if (i!==focus) audio.play('select')
  focus=i
}

function show(next,selected=0) {
  input.clear()
  screen=next
  focus=selected
  time=0
  controls()
  choices.replaceChildren()
  buttons=next==='play' || next==='outro' ? [] : list(next,save,Boolean(g))
  buttons.forEach((b,i)=>{
    const button=document.createElement('button')
    button.setAttribute('aria-label',b.label)
    Object.assign(button.style,{
      left:(b.x-b.w/2)/6.4+'%',top:(b.y-b.h/2)/4.8+'%',
      width:b.w/6.4+'%',height:b.h/4.8+'%',
    })
    // A newly opened menu can appear underneath a stationary mouse.
    button.addEventListener('pointermove',()=>setFocus(i))
    button.addEventListener('focus',()=>setFocus(i))
    button.addEventListener('click',()=>choose(b.id))
    choices.append(button)
  })
  if (screen!=='play' && screen!=='outro') audio.music(-1)
}

function start(zone,match=false) {
  g=new Game(zone,match)
  audio.play('start')
  show('play')
}
function toggleSound() {
  save.muted=!save.muted
  audio.mute(save.muted)
  controls()
  persist()
}
function quality() {
  save.hd=!save.hd
  resolution()
  persist()
  if (screen==='pause') show('pause',focus)
}
function togglePause() {
  if (screen==='play') show('pause')
  else if (screen==='pause') show('play')
}

function choose(id) {
  audio.unlock()
  if (id==='play') start(0)
  else if (id==='match') start(placeIndex('pitch'),true)
  else if (id==='hoops') start(placeIndex('gym'),true)
  else if (id.startsWith('stage')) start(Number(id.slice(5)))
  else if (id==='retry') {
    g.retry()
    audio.play('start')
    show('play')
  } else if (id==='activities' || (id==='help' && screen==='activities')) {
    show(id)
  } else if (id==='help' || id==='levels') {
    returnTo=screen
    show(id)
  } else if (id==='home') {
    g=null
    show('title')
  } else if (id==='back') show(returnTo)
  else if (id==='resume') show('play')
  else if (id==='quality') quality()
  else if (id==='shake') {
    save.shake=!save.shake
    persist()
    show('pause',focus)
  }
}

async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled) await document.documentElement.requestFullscreen()
    else tell(menu.noFull)
  } catch {
    tell(menu.noFull)
  }
}

function handleKey(key) {
  if (key==='KeyM') return toggleSound()
  if (key==='KeyQ') return quality()
  if (key==='KeyF') return fullscreen()
  if (key==='Escape' || key==='KeyP') {
    if (screen==='help'||screen==='levels'||screen==='activities') show(returnTo)
    else if (screen==='lost'||screen==='result'||screen==='won') choose('home')
    else togglePause()
    return
  }
  if (screen==='outro' && time>38 && ['Space','KeyA','Enter'].includes(key)) return show('won')
  if (!buttons.length) return
  if (screen==='levels' && (key==='ArrowUp' || key==='ArrowDown')) {
    const back=buttons.length-1
    if (key==='ArrowUp') setFocus(focus===back ? back-1 : focus<2 ? back : focus-2)
    else setFocus(focus===back ? 0 : Math.min(back,focus+2))
  } else if (key==='ArrowUp' || key==='ArrowLeft') setFocus((focus+buttons.length-1)%buttons.length)
  else if (key==='ArrowDown' || key==='ArrowRight') setFocus((focus+1)%buttons.length)
  if (['Space','Enter','KeyA'].includes(key)) {
    if (document.activeElement===full || document.activeElement===sound || document.activeElement===pause) {
      document.activeElement.click()
    } else choose(buttons[focus].id)
  }
}
window.addEventListener('blur',()=>{
  input.clear()
  if (screen==='play') show('pause')
})
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && screen==='play') show('pause')
})
window.addEventListener('pointerdown',()=>audio.unlock(),true)
window.addEventListener('keydown',()=>audio.unlock(),true)
for (const [button,act] of [[pause,togglePause],[sound,toggleSound],[full,fullscreen]]) {
  button.addEventListener('click',()=>{button.blur();act()})
}

function update() {
  time++
  if (screen==='outro') {
    if (time===16) audio.play('horn')
    if (time===189) audio.play('engine')
    if (time>=286) show('won')
  }
  if (screen!=='play') return
  const old=g.zone
  g.step(input.sample())
  for (const sound of new Set(g.sounds)) audio.play(sound)
  g.sounds.length=0
  if (old!==g.zone || ['won','lost','result'].includes(g.state)) {
    if (!g.matchOnly) save.open=Math.max(save.open,g.zone)
    save.best=Math.max(save.best,g.score)
    persist()
    if (g.state==='won') show('outro')
    if (g.state==='lost'||g.state==='result') show(g.state)
  }
}

function draw() {
  if (g) {
    playfield(c,g,save.shake)
    if (screen==='play') status(c,g)
    if (screen==='outro') outro(c,g,time)
  }
  if (screen!=='play' && screen!=='outro') menuView(c,screen,g,save,buttons,focus,time,touch)
}

let previous=performance.now()
let budget=0
function frame(now) {
  budget+=Math.min(now-previous,100)
  previous=now
  while (budget>=1000/60) {
    update()
    budget-=1000/60
  }
  audio.music(screen==='play' ? route[g.zone].music : -1)
  draw()
  requestAnimationFrame(frame)
}
resolution()
if (location.hash==='#match') start(placeIndex('pitch'),true)
else if (location.hash==='#hoops') start(placeIndex('gym'),true)
else show('title')
requestAnimationFrame(frame)
