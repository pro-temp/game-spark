import { notices, errors, archiveText } from './copy.js'
import atlas from 'virtual:art'
import { openAtlas } from '../../shared/media.ts'
import { backdropURL } from './embedded.js'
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
import { readLog, writeLog, restoreLog, unlocked } from './progress.js'
import { collect, harvest, upgrade, surges } from './harbor.js'
import { cargo, conquer, forge, mineStars } from './voyage.js'
import { equip, navigate } from './pilot.js'
import { awarded, raise } from './banners.js'
import { register } from './mastery.js'
import { victoryDust } from './tides.js'

async function boot() {
  const art={}
  // CSS backgrounds load only when the selected sea or dialog uses one.
  for(const [key,src] of Object.entries(atlas.urls))art[key]={src:backdropURL(src)}
  const images=openAtlas(atlas).then(sources=>Promise.all(atlas.frames.map(async ([key])=>{
    const image=new Image()
    image.src=sources[key]
    await image.decode()
    art[key]=image
  })))
  const settings=readLog()
  document.documentElement.classList.toggle('still',!settings.motion)
  let port=settings.port
  const sound=new Sound(settings)
  await images
  const hud=new Hud(art)
  const view=new View(el('world'),el('sky'),el('chart'),art)
  const dialogs=new Dialogs(art,settings)
  const controls=new Controls(view,hud,dialogs,sound,action,takeOver)
  themes.forEach((theme,i)=>dialogs.node.style.setProperty('--sky'+i,'url("'+art[theme].src+'")'))
  let game,lag=0,wait=0
  function event(type,value,detail) {
    view.event(type,value,detail)
    sound.play(type,value,detail)
    if(type==='charge'||type==='drain')writeLog(settings)
    if(type==='perk'){
      if(game.raid){
        hud.clearHint()
        return
      }
      const card=cards[value]
      const kind=value==='K11'?game.team.fast:card.ammo
      if(kind>=0&&kind!==game.team.aim.ammo)hud.tip(notices.available(ammo[kind].name),2.6)
      else if(value==='I10')hud.tip(notices.equipped(guns[game.team.gun].name),2)
      else hud.clearHint()
    }
    if (type!=='phase') return
    if ((value==='settle' || value==='collapse') && !game.computer) {
      const record=game.last.total>settings.best
      if(record)settings.best=game.last.total
      if(game.port){
        const haul=harvest(port,game.last,game.index)
        game.last.haul=haul
        register(port,game.team.report)
        if(game.last.awakened!==undefined){
          game.awakening=game.last.awakened
          sound.play('awaken')
        }
        game.loot+=haul.coins
        if(game.voyage)mineStars(game,game.last)
        if(haul.coins)sound.play('income')
      }
      if(record||game.port)writeLog(settings)
    }
    if (value==='result') {
      if(game.side)game.cruise=false
      game.newFlag=game.port&&!game.side&&game.level.boss&&!awarded(settings,game.theme)
      if(game.voyage){
        conquer(game)
        writeLog(settings)
      }
      if(game.raid){
        port.runs++
        game.raid.record=game.team.stats.damage>port.treasureBest
        port.treasureBest=Math.max(port.treasureBest,game.team.stats.damage)
        writeLog(settings)
      }
      if (game.stars) {
        const previous=settings.stars[game.index]
        if(game.level.dragon&&!previous){
          settings.voyage.dust+=victoryDust
          game.dust=victoryDust
        }
        settings.stars[game.index]=Math.max(previous,game.stars)
        game.prize=20+game.index*4+Math.max(0,game.stars-previous)*24+(game.level.boss?60:0)
        port.coins+=game.prize
        game.loot+=game.prize
        collect(settings)
        writeLog(settings)
      }
      sound.play(game.side===0 || game.mode==='duel' ? 'win' : 'lose')
    }
    hud.sync()
    if(game.cruise){
      if(value==='result'){
        wait=1.25
        hud.tip(notices.conquest(game.index+1,game.dust,game.loot),1.25)
      }
      if(value==='aim')wait=0
    }else if (value==='result' || value==='draft')dialogs.open(value,game)
  }
  function start(mode,index,cruise=false) {
    controls.reset()
    dialogs.clear()
    dialogs.catchUp=0
    lag=0
    const sailing=mode==='voyage'
    if(mode!=='treasure'&&settings.sailing!==sailing){
      settings.sailing=sailing
      writeLog(settings)
    }
    game=new Battle(art,mode,index,event,undefined,port,settings.voyage)
    game.cruise=cruise&&sailing&&!game.level.boss
    wait=0
    sound.scene(game)
    view.reset(game)
    if(game.phase==='arrival')sound.play('arrival')
    hud.reset(game,settings)
    view.draw(settings.motion)
    if(game.phase==='draft'&&!game.cruise)dialogs.open('draft',game)
  }

  function resume(restored=false){
    port=settings.port
    const before=port.docked
    const catchUp=collect(settings)
    if(before!==port.docked)writeLog(settings)
    if(settings.sailing)start('voyage',settings.voyage.wave)
    else start('story',unlocked(settings))
    if(catchUp){
      dialogs.catchUp=catchUp
      if(dialogs.current)dialogs.draw()
      else hud.tip(notices.catchUp(catchUp),4)
    }else if(restored)hud.tip(archiveText.restored)
  }

  function takeOver(){
    if(!game.cruise)return
    game.cruise=false
    hud.sync()
    if(['draft','result'].includes(game.phase))dialogs.open(game.phase,game)
    else hud.tip(notices.takeover,1.4)
  }

  function pilot(dt){
    if(game.phase==='result'){
      wait-=dt
      if(wait<=0)start('voyage',settings.voyage.wave,true)
      return
    }
    if(game.phase==='draft')equip(game)
    if(!game.actionable)return
    if(!wait){
      navigate(game)
      hud.updateAim()
      wait=1.12
    }
    wait-=dt
    if(wait<=0)game.fire()
  }
  function action(key,id) {
    controls.reset()
    if(key!=='musicVolume'&&key!=='soundVolume'&&!key.startsWith('listen-'))sound.play('click')
    if(game.cruise&&key!=='speed'){
      takeOver()
      if(key==='map'||dialogs.current)return
    }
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
      case 'choose-file':
        el('archive-file').click()
        break
      case 'rollback':
        dialogs.compare(settings.previous)
        break
      case 'restore':
        if(dialogs.current!=='review')return
        if(!restoreLog(settings,dialogs.incoming)){
          dialogs.archiveWarning(archiveText.failed)
          return
        }
        resume(true)
        break
      case 'musicVolume':
      case 'soundVolume':
        settings[key]=id
        settings[key==='musicVolume'?'music':'sound']=id>0
        if(key==='soundVolume')dialogs.previewSound()
        sound.mix()
        writeLog(settings)
        break
      case 'song':
        settings.song=id
        settings.music=true
        if(!settings.musicVolume)settings.musicVolume=56
        sound.mix()
        writeLog(settings)
        dialogs.refresh(key,id)
        break
      case 'listen-fire':
      case 'listen-impact':
      case 'listen-roar':
      case 'listen-bolt':
        sound.play(key)
        break
      case 'cruise':
        if(dialogs.current==='draft'){
          if(!game.voyage||game.level.boss)return
          dialogs.clear()
          game.cruise=true
          game.team.manual=false
          game.team.surge=-1
          wait=0
          hud.sync()
        }else start('voyage',settings.voyage.wave,true)
        break
      case 'expedition':
      case 'galleon':
      case 'book':
        dialogs.open(key,game)
        break
      case 'treasure':
        start('treasure',0)
        break
      case 'entry':
        dialogs.selectEntry(id)
        break
      case 'voyage':
        start('voyage',settings.voyage.wave)
        break
      case 'forge':
      case 'cargo':
        if(key==='forge'){
          if(game.voyage&&!game.canEquip&&game.phase!=='result')return
          if(!forge(settings.voyage))return
        }else if(!cargo(game))return
        writeLog(settings)
        sound.play('upgrade')
        if(game.canEquip)game.updateGuide()
        hud.sync()
        dialogs.refresh(key)
        break
      case 'port':
        if(!game.port||(!game.canEquip&&game.phase!=='result'))return
        {
          const fishing=collect(settings)
          if(fishing)writeLog(settings)
          dialogs.catchUp+=fishing
        }
        dialogs.open(key,game)
        break
      case 'upgrade':
      case 'captain':
        if(dialogs.current!=='port')return
        if(key==='upgrade'){
          if(!upgrade(port,id))return
          sound.play('upgrade')
        }else{
          if(!surges[id])return
          port.captain=id
          if(game.canEquip&&game.team.surge>=0)game.team.surge=id
          sound.play('change')
        }
        writeLog(settings)
        if(game.canEquip)game.updateGuide()
        hud.sync()
        dialogs.refresh(key,id)
        break
      case 'raise':
      case 'improve':
        if(dialogs.current!=='flags'||!raise(settings,id,key==='improve'))return
        sound.play(key==='improve'?'upgrade':'perk')
        writeLog(settings)
        if(game.canEquip)game.updateGuide()
        hud.sync()
        dialogs.refresh(key,id)
        break
      case 'surge':
        if(port.energy<100&&!dialogs.current){action('port');return}
        if(!game.surge())return
        hud.sync()
        if(dialogs.current==='port')dialogs.back()
        if(dialogs.current)dialogs.draw()
        else hud.tip(game.team.surge<0?notices.cancelSurge:surges[port.captain].desc)
        break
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
      case 'explain':
        dialogs.toggleDetails()
        break
      case 'draft-ammo':
        if(game.toggleRare())dialogs.draw()
        break
      case 'pace':
        if(mount(game.team.gun)>1){
          game.toggleMode()
          hud.sync()
          hud.tip(game.team.manual?notices.manual:notices.automatic)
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
      case 'archive':
      case 'tactics':
      case 'inventory':
      case 'flags':
      case 'radio':
      case 'armory':
      case 'pause':
      case 'map':
      case 'help':
        dialogs.open(key,game)
        break
      case 'close':
        if(dialogs.current==='port')dialogs.catchUp=0
        dialogs.back()
        break
      case 'speed':
        settings.speed=settings.speed===1 ? 2 : 1
        writeLog(settings)
        hud.speed(settings)
        break
      case 'motion':
      case 'sound':
      case 'music':
        settings[key]=!settings[key]
        if(key==='motion')document.documentElement.classList.toggle('still',!settings.motion)
        if(key==='sound'&&settings.sound&&!settings.soundVolume)settings.soundVolume=70
        if(key==='music'&&settings.music&&!settings.musicVolume)settings.musicVolume=56
        writeLog(settings)
        sound.mix()
        dialogs.node.querySelector('[data-act="'+key+'"]').setAttribute('aria-pressed',settings[key])
        break
      case 'pick':
        if(game.choose(id))dialogs.clear()
        break
      case 'retry': start(game.mode,game.voyage?settings.voyage.wave:game.index); break
      case 'next':
        if (game.index+1<levels.length) start('story',game.index+1)
        break
      case 'duel': start(key,game.theme); break
      case 'story':
        if ((import.meta.DEV||id<=unlocked(settings))&&levels[id]) start('story',id)
        break
    }
  }
  resume()
  el('loading').remove()
  view.canvas.addEventListener('contextrestored',()=>view.restore(settings.motion))
  window.addEventListener('resize',()=>{
    controls.reset()
    view.resize()
    view.draw(settings.motion)
  })
  document.addEventListener('visibilitychange',()=>{
    sound.visibility()
    if(document.hidden)takeOver()
    if (document.hidden && !dialogs.current && game.phase!=='aim') action('pause')
  })
  let previous=performance.now()
  function frame(now) {
    const dt=Math.min(.08,Math.max(0,(now-previous)/1000))
    previous=now
    requestAnimationFrame(frame)
    if (document.hidden) return
    if (dialogs.current) return
    if(game.cruise)pilot(dt)
    if(dialogs.current)return
    controls.adjust(dt)
    const slow=settings.motion && settings.speed===1 && game.phase==='flight' && view.fx.slow>0
    lag=Math.min(.16,lag+dt*(game.phase==='aim'?1:slow ? .46 : settings.speed))
    // High refresh displays can request several identical frames between
    // simulation ticks, especially during the impact slowdown.
    const changed=lag>=STEP
    const deadline=performance.now()+9
    while (lag>=STEP && !dialogs.current) {
      game.step(STEP)
      view.step(STEP,settings.motion)
      lag-=STEP
      // Bound catch-up on very large salvos. Slow the presentation when
      // needed, never skip collision steps or discard projectiles.
      if(game.phase==='flight'&&performance.now()>=deadline)break
    }
    hud.frame(dt)
    if (changed) view.draw(settings.motion)
  }
  requestAnimationFrame(frame)
}

boot().catch(error=>{
  console.error(error)
  const loader=el('loading')
  if (loader) loader.lastElementChild.textContent=errors.load
})
