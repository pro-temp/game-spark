import sources from 'virtual:art'
import { Battle } from './battle.js'
import { View } from './view.js'
import { Hud, el } from './hud.js'
import { STEP, levels, ranges, themes, regularCount, ammo } from './content.js'
import { cards } from './cards.js'
import { guns, deal, mount } from './armory.js'
import { claim } from './rewards.js'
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
    if(type==='perk'){
      const card=cards[value]
      const ready=card.ammo<0?'':' · '+ammo[card.ammo].name+'已就绪'
      hud.tip('已选择 · '+card.name+ready,1.9)
    }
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
    if(game.phase==='draft')dialogs.open('draft',game)
  }
  function action(key,id) {
    controls.reset()
    sound.play('click')
    if (import.meta.DEV && (key==='range' || key==='change-range')) {
      start('range',key==='range' ? 0 : (game.index+1)%ranges.length)
      return
    }
    if(import.meta.DEV && game.mode==='range'){
      const team=game.team
      if(key==='bonus'){dialogs.open('lab',game);return}
      if(key==='test-clean'){start(game.mode,game.index);return}
      if(key==='test-apply'||key==='test-roll'){
        if(key==='test-apply'){
          team.testGun=team.gun=Number(el('test-gun').value)
          team.hand.length=3
          if(team.gun>24)team.hand.push(team.gun)
          else team.hand[mount(team.gun)-1]=team.gun
          const kind=Number(el('test-kind').value)
          team.testAmmo=team.rare=kind>=regularCount?kind:-1
          team.realStock=el('test-base').value==='1'
          const perk=el('test-card').value
          if(perk&&!(team.mods[perk]>=cards[perk].max))claim(game,perk)
          game.aim(team.aim.height,team.aim.reach,kind)
        }else{
          const seed=Math.floor(Math.random()*4294967296)
          const {hand,rare}=deal(seed,game.round,false,true)
          team.hand=hand
          team.testGun=team.gun=hand[1]
          team.testAmmo=team.rare=rare
          game.aim(team.aim.height,team.aim.reach,rare<0?0:rare)
        }
        dialogs.clear();hud.sync()
        return
      }
    }
    switch (key) {
      case 'bonus':
        if(!game.openDraft())dialogs.open('inventory',game)
        break
      case 'page':
        dialogs.page=id
        dialogs.draw()
        break
      case 'redraw':
        if(game.redraw())dialogs.draw()
        break
      case 'pace':
        if(mount(game.team.gun)>1){
          game.toggleMode()
          hud.sync()
          hud.tip(game.team.manual?'每炮可单独瞄准':'剩余炮次将自动连开')
        }
        break
      case 'gun':
        if(game.gun(id)){
          if(import.meta.DEV&&game.mode==='range')game.team.testGun=id
          hud.sync()
          if(dialogs.current)dialogs.draw()
          else hud.tip(guns[id].info)
        }
        break
      case 'inventory':
      case 'armory':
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
        if(game.choose(id))dialogs.clear()
        break
      case 'retry': start(game.mode,game.index); break
      case 'next':
        if (game.index+1<levels.length) start('story',game.index+1)
        break
      case 'duel': start(key,game.theme); break
      case 'story':
        if ((import.meta.DEV||id<=unlocked(settings))&&levels[id]) start('story',id)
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
    const slow=settings.motion && settings.speed===1 && game.phase==='flight' && view.fx.slow>0
    lag+=dt*(game.phase==='aim'?1:slow ? .46 : settings.speed)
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
