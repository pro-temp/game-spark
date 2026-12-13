import sources from 'virtual:art'
import { Battle } from './battle.js'
import { View } from './view.js'
import { Hud, el } from './hud.js'
import { STEP, levels, ranges, themes, perks } from './content.js'
import { Controls } from './controls.js'
import { Dialogs } from './dialogs.js'
import { Sound } from './audio.js'
import { readLog, writeLog, unlocked } from './progress.js'

async function boot() {
  const art={}
  const images=Promise.all(Object.entries(sources).map(async ([key,src])=>{
    const image=new Image()
    image.src=src
    await image.decode()
    art[key]=image
  }))
  const settings=readLog()
  const sound=new Sound(settings)
  await images
  const hud=new Hud(art)
  const view=new View(el('world'),el('sky'),el('chart'),art)
  const dialogs=new Dialogs(art,settings)
  const controls=new Controls(view,hud,dialogs,sound,action)
  themes.forEach((theme,i)=>dialogs.node.style.setProperty('--sky'+i,'url("'+art[theme].src+'")'))
  let game,lag=0
  function event(type,value,detail) {
    view.event(type,value,detail)
    sound.play(type,value,detail)
    if (type==='perk') hud.tip('已选择 · '+perks[value].name,1.9)
    if (type!=='phase') return
    hud.sync()
    if ((value==='settle' || value==='collapse') && !game.computer && game.last.total>settings.best) {
      settings.best=game.last.total
      writeLog(settings)
    }
    if (value==='result') {
      if (game.stars) {
        settings.stars[game.index]=Math.max(settings.stars[game.index],game.stars)
        writeLog(settings)
      }
      sound.play(game.side===0 || game.mode==='duel' ? 'win' : 'lose')
    }
    if (value==='result' || value==='draft') dialogs.open(value,game)
  }
  function start(mode,index) {
    controls.reset()
    dialogs.clear()
    lag=0
    game=new Battle(art,mode,index,event)
    view.reset(game)
    hud.reset(game,settings)
    view.draw(settings.motion)
  }
  function action(key,id) {
    controls.reset()
    sound.play('click')
    switch (key) {
      case 'pause':
      case 'map':
      case 'help':
        dialogs.open(key,game)
        break
      case 'close': dialogs.back(); break
      case 'speed':
        settings.speed=settings.speed===1 ? 2 : 1
        writeLog(settings)
        hud.speed(settings)
        break
      case 'motion':
      case 'sound':
      case 'music':
        settings[key]=!settings[key]
        writeLog(settings)
        sound.mix()
        dialogs.node.querySelector('[data-act="'+key+'"]').setAttribute('aria-pressed',settings[key])
        break
      case 'pick':
        dialogs.clear()
        game.choose(id)
        break
      case 'retry': start(game.mode,game.index); break
      case 'next':
        if (game.index+1<levels.length) start('story',game.index+1)
        break
      case 'range': start('range',0); break
      case 'change-range': start('range',(game.index+1)%ranges.length); break
      case 'duel': start(key,game.theme); break
      case 'story':
        if (id<=unlocked(settings)) start('story',id)
        break
    }
  }
  start('story',unlocked(settings))
  el('loading').remove()
  view.canvas.addEventListener('contextrestored',()=>view.restore(settings.motion))
  window.addEventListener('resize',()=>{
    controls.reset()
    view.resize()
    view.draw(settings.motion)
  })
  document.addEventListener('visibilitychange',()=>{
    sound.visibility()
    if (document.hidden && !dialogs.current && game.phase!=='aim') action('pause')
  })
  let previous=performance.now()
  function frame(now) {
    const dt=Math.min(.08,Math.max(0,(now-previous)/1000))
    previous=now
    requestAnimationFrame(frame)
    if (document.hidden) return
    sound.score(game.theme)
    if (dialogs.current) return
    controls.adjust(dt)
    const slow=settings.motion && settings.speed===1 && game.phase==='flight' &&
      view.fx.hits>0 && game.salvo.stats.total>=50 && game.salvo.live.length>18
    lag+=dt*(game.phase==='aim'?1:slow ? .72 : settings.speed)
    // High refresh displays can request several identical frames between
    // simulation ticks, especially during the impact slowdown.
    const changed=lag>=STEP
    while (lag>=STEP && !dialogs.current) {
      game.step(STEP)
      view.step(STEP,settings.motion)
      lag-=STEP
    }
    hud.frame(dt)
    if (changed) view.draw(settings.motion)
  }
  requestAnimationFrame(frame)
}

boot().catch(error=>{
  console.error(error)
  const loader=el('loading')
  if (loader) loader.lastElementChild.textContent='载入失败，请使用新版浏览器重新打开。'
})
