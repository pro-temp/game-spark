import { page, hud, guidance, notices, atlas, codex, rules, menu, result, escapeHTML } from './copy.js'
import cover from '../assets/rescue.webp'
import { compact, fraction } from './numbers.js'
import { Gallery, silhouette } from './gallery.js'
import { surfaceURL } from './yard.js'
import { jobs, objectives, sectorAt } from './harbor.js'
import { unlocked } from './log.js'

const $ = id => document.getElementById(id)
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'
const number = i => String(i + 1).padStart(2, '0')
const action = (id, label, image = '', style = 'soft') =>
  '<button class="' + style + '" data-command="' + id + '">' + (image ? icon(image) : '') + escapeHTML(label) + '</button>'
const primary = (id, label, img = 'play') => action(id, label, img, 'primary')
const line = (...cells) => '<div class="line">' + cells.join('') + '</div>'
const star = met => '<svg class="' + (met ? 'bright' : '') + '" aria-hidden="true"><use href="#star"/></svg>'
const rule = (name, text) => '<p class="rule"><b>' + escapeHTML(name) + '</b><span>' + escapeHTML(text) + '</span></p>'

function copy(el, text) {
  if (el.textContent !== String(text)) el.textContent = text
}

// A tap immediately following a battlefield drag can end on the new result
// dialog without a compatibility click. Complete a stationary touch here and
// cancel its synthetic click. Scrolling and multi-touch stay with the browser.
function resultTouches(panel) {
  let tap=null
  panel.addEventListener('touchstart',event=>{
    const button=event.target.closest('button[data-command]')
    tap=panel.dataset.kind==='result' && button && event.touches.length===1 ?
      {button,point:event.touches[0]} : null
  },{passive:true})
  panel.addEventListener('touchmove',event=>{
    if(!tap)return
    const point=event.touches[0]
    if(Math.hypot(point.clientX-tap.point.clientX,point.clientY-tap.point.clientY)>9)tap=null
  },{passive:true})
  panel.addEventListener('touchcancel',()=>{tap=null})
  panel.addEventListener('touchend',event=>{
    const current=tap
    tap=null
    if(!current || !event.cancelable || event.touches.length)return
    const point=event.changedTouches[0]
    if(!current.button.contains(document.elementFromPoint(point.clientX,point.clientY)))return
    event.preventDefault()
    current.button.click()
  },{passive:false})
}

export class Hud {
  constructor(log, dispatch) {
    document.documentElement.style.setProperty('--cover', 'url("' + cover + '")')
    this.log = log
    this.panel = $('panel')
    resultTouches(this.panel)
    this.bank = $('bank')
    this.count = $('count')
    this.hearts = [...$('life').children]
    this.bulletin = $('bulletin')
    this.hint = $('task')
    this.progress = $('progress')
    this.bar = this.progress.querySelector('i')
    this.phase = $('phase')
    this.timer = $('timer')
    this.current = ''
    this.sound()
    document.addEventListener('click', e => {
      const button = e.target.closest('button[data-command]')
      if (button) {
        if(!this.panel.open)button.blur()
        dispatch(button.dataset.command)
      }
    })
    this.panel.addEventListener('input',event=>{
      if(event.target.id==='level')this.preview()
    })
    this.panel.addEventListener('change',event=>{
      if(event.target.id==='pickModel')this.gallery.jump(Number(event.target.value))
    })
    document.addEventListener('keydown',event=>{
      if(this.current==='catalog' && event.target.id!=='pickModel' && ['ArrowLeft','ArrowRight'].includes(event.key)){
        event.preventDefault()
        this.turn(event.key==='ArrowLeft'?'prev':'next')
      }
      if(event.target.id==='level' && event.key==='Enter')dispatch('trial')
    })
    this.panel.addEventListener('cancel', event => {
      event.preventDefault()
      dispatch('close')
    })
  }

  sound(enabled = this.log.sound) {
    $('sound').innerHTML = icon(enabled ? 'on' : 'off')
    $('sound').setAttribute('aria-label', enabled ? page.soundOff : hud.soundOn)
  }

  mode(value,g,practice) {
    document.body.dataset.mode=value
    const selector=$('selector')
    selector.querySelector('span').textContent=hud.sector(number(g.index),g.sector.name)
    selector.title=menu.pattern(this.condition(g.sector))
    $('drill').hidden=practice!=='trial'||value!=='play'
    this.bulletin.hidden=true
    this.messagePriority=0
    this.until=0
    this.lastHint=''
    this.loadout=''
    if(value==='play' && g.index>0){
      this.bulletin.hidden=false
      copy(this.bulletin,g.sector.landmark?menu.checkpoint(g.sector.number):this.condition(g.sector))
      this.until=1.43
    }
  }

  condition(sector) {
    return menu.marked(atlas.missions[sector.rule][0],sector.second && atlas.missions[sector.second][0])
  }

  weapons(g){
    const belt=$('belt'),key=g.armory.join()+'|'+g.weapon
    if(this.loadout===key)return
    this.loadout=key
    belt.hidden=!g.armory.length
    copy($('multiplier'),hud.fire(compact(g.power)))
    $('slots').replaceChildren(...g.armory.map((id,i)=>{
      const el=document.createElement('button'),key=document.createElement('i')
      const name=codex[id][0],active=id===g.weapon
      el.dataset.command='gun-'+id
      el.setAttribute('aria-label',(active?hud.armed:hud.firing)(name))
      el.setAttribute('aria-pressed',String(active))
      el.title=hud.fieldGun(i+1,name)
      const pic=new Image()
      pic.src=silhouette(id)
      pic.alt=''
      key.textContent=i+1
      el.append(pic,key)
      return el
    }))
  }

  announce(g,e) {
    let label=notices[e.type],priority=1
    switch(e.type){
      case 'offensive': label=menu.pattern(atlas.missions[g.sector.rule][0]);priority=2; break
      case 'wave': label=hud.waveAlert(e.value,compact(g.unit*g.sector.volunteers)); break
      case 'boss': label=notices.boss(g.sector.boss); priority=4; break
      case 'promote': label=hud.promotion(codex[g.pads.find(p=>p.x===e.x).turret.type][0],e.value); priority=3; break
      case 'build': label=hud.tower(codex[e.value][0]); priority=3; break
      case 'airdrop': label=hud.drop(codex[e.value][0]); break
      case 'upgrade': label=g.power===1n?hud.open(codex[e.value][0]):hud.acquire(codex[e.value][0],compact(g.power)); priority=3; break
      case 'equip': label=hud.equip(codex[e.value][0]); priority=3; break
      case 'shortfall': label=hud.shortfall(compact(e.value)); priority=3; break
      case 'charge': case 'rage': case 'fuse': case 'airRaid': priority=2; break
    }
    if (!label || (g.time<this.until-0.45 && this.messagePriority>priority))return
    this.messagePriority=priority
    this.until=g.time+1.361
    this.bulletin.hidden=false
    copy(this.bulletin,label)
  }

  update(g) {
    copy(this.bank,compact(g.bank))
    copy(this.count,compact(g.troops))
    if(g.bank!==this.bankRaw){
      this.bankRaw=g.bank
      this.bank.title=hud.absolute(page.funds,g.bank)
    }
    if(g.troops!==this.troopsRaw){
      this.troopsRaw=g.troops
      this.count.title=hud.absolute(page.units,g.troops)
    }
    this.weapons(g)
    this.hearts.forEach((node,i)=>node.classList.toggle('empty',i>=g.player.hp))
    const b=g.boss,left=Math.ceil(g.sector.time-g.time)
    this.progress.classList.toggle('boss',!!b)
    $('life').hidden=g.player.hp===3
    const wave=g.sector.number>=10000000?hud.compactWave:hud.wave
    copy(this.phase,b?g.sector.boss:left<=5?hud.arrival:wave(g.sector.number,g.wave+1,g.sector.beats+1))
    copy(this.timer,b?compact(b.hp):hud.countdown(left))
    this.bar.style.transform='scaleX('+(b?fraction(b.hp,g.sector.health):g.time/g.sector.time)+')'
    const danger=b && b.targets.length>0
    let hint=g.slow>0?'slow':g.hint
    if (danger) hint=b.phase==='storm'?'dodge':'leap'
    else if (b && b.phase==='recover')hint='recover'
    this.hint.classList.toggle('danger',!!danger)
    const paying=g.pads.find(p=>p.active)
    if(hint!==this.lastHint){
      this.lastHint=hint
      this.hintStart=g.time
    }
    const brief=hint!=='weapon' && g.time-this.hintStart<1.96
    this.hint.hidden=!danger && !paying && !brief
    if(!danger && paying)copy(this.hint,g.bank?hud.paying(compact(paying.paid),compact(paying.cost)):hud.shortfall(compact(paying.cost-paying.paid)))
    else copy(this.hint,guidance[hint])
    for(const e of g.events)this.announce(g,e)
    if(!this.bulletin.hidden && g.time>this.until)this.bulletin.hidden=true
  }

  show(kind, title, eyebrow, html) {
    this.current = kind
    this.panel.dataset.kind=kind
    $('heading').textContent = title
    $('eyebrow').textContent = eyebrow
    $('content').innerHTML = html
    $('dismiss').hidden = kind === 'result'
    $('storage').hidden = this.log.writable
    if (!this.panel.open) this.panel.showModal()
    this.panel.scrollTop = 0
    const focused=this.panel.querySelector('.primary, .zone.active') || this.panel.querySelector('#content button:enabled')
    focused.focus({preventScroll:true})
  }

  close() {
    this.current = ''
    this.panel.close()
  }

  options() {
    const log = this.log
    return line(action('sound', log.sound ? menu.soundOn : menu.soundOff, log.sound ? 'on' : 'off'),
      action('motion', log.motion ? menu.motionOn : menu.motionOff))
  }

  guide(g) {
    this.show('guide', menu.guide, menu.sector(number(g.index), g.sector.name),
      rules.map(([name, text]) => rule(name, text)).join('') + this.options() + primary('close', menu.confirm, ''))
  }

  paused(g) {
    const s=g.sector
    const mods=[s.rule,s.second].filter(Boolean).map(id=>rule(...atlas.missions[id])).join('')
    this.show('pause',menu.paused,menu.sector(number(g.index),s.name),
      '<p class="objectives">'+escapeHTML(hud.medal(g.pads.filter(p=>p.level).length,g.caches.filter(c=>!c.hp).length))+'</p>'+
      (s.landmark?'<p>'+escapeHTML(menu.overrun)+'</p>':'')+mods+rule(menu.roster,menu.rollcall(s.guns.map(id=>codex[id][0])))+
      rule(menu.opposition,menu.rollcall(s.threats.map(id=>codex[id][0])))+
      this.options()+line(action('guide',page.help,'help'),action('catalog',menu.armory,'book'))+
      line(action('home',menu.home,'home'),action('restart',menu.restart,'restart'))+
      primary('resume',menu.resume))
  }

  sectors(g,chapter=Math.floor(g.index/8)) {
    const log=this.log, frontier=unlocked(log)
    const start=chapter*8
    const missions=Array.from({length:8},(_,offset)=>sectorAt(start+offset))
    const list=missions.map(s=>{
      const i=s.index,locked=i>frontier
      const detail=log.times[i]?menu.record(s.boss,log.times[i].toFixed(1)):this.condition(s)
      const stars=jobs.map((_,j)=>star(log.medals[i] & (1<<j))).join('')
      return '<button data-command="sector-'+i+'" class="zone'+(i===g.index?' active':'')+(s.landmark?' landmark':'')+
        '" title="'+escapeHTML(locked?menu.locked:s.briefing)+'"'+(locked?' disabled':'')+'><b>'+number(i)+'</b><span>'+escapeHTML(s.name)+
        '<small>'+escapeHTML(detail)+'</small></span>'+(locked?icon('lock'):'<div class="stars">'+stars+'</div>')+'</button>'
    }).join('')
    const pager=(dir,label,iconId,disabled)=>'<button class="soft" aria-label="'+escapeHTML(label)+'" data-command="page-'+
      (chapter+dir)+'"'+(disabled?' disabled':'')+'>'+icon(iconId)+'</button>'
    this.show('sectors',menu.route(start+1,start+8),menu.map,
      '<div class="pages">'+pager(-1,menu.pageBack,'prev',chapter===0)+
      action('frontier',menu.milestones(frontier+1),'map')+pager(1,menu.pageNext,'next',start+16>Number.MAX_SAFE_INTEGER)+'</div>'+
      '<div id="zones">'+list+'</div><p class="mapHelp">'+escapeHTML(menu.stars)+'</p>'+
      '<div id="exercise"><label for="level">'+escapeHTML(menu.trial)+'</label>'+
      '<input id="level" type="text" inputmode="numeric" autocomplete="off" maxlength="16" value="'+
      (g.index+1)+'" aria-label="'+escapeHTML(menu.levelInput)+'">'+
      action('trial',menu.trialButton,'play')+'</div>'+
      '<div id="presets" role="group" aria-label="'+escapeHTML(menu.jump)+'">'+
      [10,100,1000,10000].map(n=>action('sample-'+n,menu.region(n))).join('')+'</div>'+
      '<p id="preview" aria-live="polite"></p><p id="trialNote">'+escapeHTML(menu.trialNote)+'</p>')
    $('zones').querySelectorAll('.zone').forEach((button,i)=>{
      button.style.setProperty('--map','url("'+surfaceURL(missions[i].area)+'")')
    })
    this.preview()
  }

  preview(value) {
    const el=$('level')
    if(value)el.value=value
    el.removeAttribute('aria-invalid')
    copy($('trialNote'),menu.trialNote)
    const n=Number(el.value)
    if(!/^[0-9]+$/.test(el.value) || !Number.isSafeInteger(n) || n<1){
      copy($('preview'),'')
      return
    }
    const sector=sectorAt(n-1)
    copy($('preview'),menu.preview(sector.name,this.condition(sector),compact(sector.unit*sector.volunteers)))
  }

  trial(){
    const field=$('level'),number=Number(field.value)
    if(!/^[0-9]+$/.test(field.value) || !Number.isSafeInteger(number) || number<1){
      copy($('trialNote'),menu.invalid)
      field.setAttribute('aria-invalid','true')
      field.focus()
      return -1
    }
    return number-1
  }

  catalog(g){
    const arrow=(id,caption)=>'<button class="round" data-command="book-'+id+'" aria-label="'+escapeHTML(caption)+'">'+icon(id)+'</button>'
    this.show('catalog',menu.armory,menu.sector(number(g.index),g.sector.name),
      '<div id="bookTabs">'+menu.sections.map((caption,i)=>action('book-'+i,caption)).join('')+'</div>'+
      '<div id="turntable"><div id="inspection"></div>'+arrow('prev',page.prev)+arrow('next',page.next)+
      '<span id="bookCount"></span><span id="objectStatus"></span><small>'+escapeHTML(menu.spin)+'</small></div>'+
      '<div id="description"><h3><select id="pickModel" aria-label="'+escapeHTML(menu.selectItem)+'"></select></h3><p id="objectHelp"></p></div><div id="objectStats"></div>')
    if(!this.gallery)this.gallery=new Gallery()
    this.gallery.mount(g)
  }

  turn(action){
    this.gallery.turn(action)
  }

  result(g,practice) {
    const won=g.outcome==='won',goals=objectives(g),trial=practice==='trial'
    const stars='<div class="medals">'+jobs.map((name,i)=>'<div class="stars">'+star(goals[i])+escapeHTML(name)+'</div>').join('')+'</div>'
    const stat=(value,label)=>'<span><b>'+escapeHTML(String(value))+'</b>'+escapeHTML(label)+'</span>'
    const stats='<div class="summary">'+stat(compact(g.topCrew),result.peak)+stat(g.gateCount,result.gates)+stat(g.kills,result.kills)+
      stat(compact(g.collected),result.coins)+stat(result.seconds(g.time.toFixed(1)),result.time)+'</div>'
    if(practice==='demo'){
      this.show('result',won?result.defended:result.lost,result.demo(g.sector.name),stats+
        '<p>'+escapeHTML(result.demoNote)+'</p>'+primary('deploy',result.deploy)+
        line(action('home',menu.home,'home'),action('demo',result.replay,'restart')))
      return
    }
    const tip=g.boss?result.bossTip:g.topCrew<g.sector.unit*5n?result.recruitTip:result.buildTip
    const canAdvance=won && g.sector.number<Number.MAX_SAFE_INTEGER
    const title=trial ? won?result.trialWon:result.trialLost : won?result.won:result.lost
    const proceed=canAdvance?primary(trial?'nextTrial':'next',trial?result.nextTrial:result.next):
      primary('restart',trial?result.trialAgain:result.retry,'restart')
    this.show('result',title,menu.sector(number(g.index),g.sector.name),
      (won?trial?'':stars:'<p>'+escapeHTML(tip)+'</p>')+stats+
      '<p>'+escapeHTML(trial?result.trialSummary:result.newRound)+'</p>'+proceed+
      line(action('home',trial?result.home:menu.home,'home'),
        canAdvance?action('restart',result.restart,'restart'):action('sectors',page.sectors,'map')))
  }
}
