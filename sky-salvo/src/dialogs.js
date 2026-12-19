import {
  page, hud, salvoText, dialogText, portText, facilityText, voyageText, bookText, draftText, reportText, archiveText,
  radioText, tracks, guideText, mapText, resultText, labText, rangeText, duelText, treasureText, tideText, escapeHTML as esc
} from './copy.js'
import { levels, zones, teams, ammo, gateTypes, ranks, ammoTier } from './content.js'
import { cards } from './cards.js'
import { guns, types, tiers, loadout } from './armory.js'
import { mountBadge } from './turrets.js'
import { perkImage } from './card-art.js'
import { icon } from './icons.js'
import { el, jackpot } from './hud.js'
import { unlocked, exportLog, importLog } from './progress.js'
import { canUpgrade, facilities, fishRate, price, surges } from './harbor.js'
import { island, magnitude, forgeCost, crateCost, damageCap } from './voyage.js'
import { rounds as treasureRounds, zones as targets, jackpotFactor, spotFactor } from './treasure.js'
import { lampCount, overflowRate, shieldLimit } from './tides.js'
import { awarded, costs, flags, voyageFlags } from './banners.js'
import { evolutions, gunIndex, needed } from './mastery.js'
import { describe, duration, ammoInfo, activeEffect, ownedFace, capped, tagFor } from './descriptions.js'

const button=(action,caption,symbol,theme='secondary')=>`
  <button class="${theme}" data-act="${action}">${symbol?icon(symbol):''}${esc(caption)}</button>`
const heading=title=>'<h1 id="dialog-title">'+esc(title)+'</h1>'
const close=()=>'<button class="close bead" data-act="close" aria-label="'+esc(dialogText.close)+'">'+icon('cross')+'</button>'
const warning=log=>log.writable ? '' : '<p class="warning">'+esc(dialogText.storage)+'</p>'
const stars=count=>'<div class="stars">'+[1,2,3].map(i=>'<i class="'+(count>=i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</div>'
const highlight=s=>esc(s).replace(/[+−×-]?\d+(?:[,.]\d+)*%?/g,n=>'<strong>'+n+'</strong>')
const tones=['blue','red','gold','violet','teal','blue','violet','teal','gold','teal','blue','prism']
function damageRow(g,art,n){
  const digits=g.amount(n,1)
  if(n<=g.displayLimits[1])return '<div class="damage-row">'+esc(dialogText.damage)+'<b>'+digits+'</b></div>'
  return `<details class="damage-receipt">
    <summary>${jackpot(art)}<span>${esc(salvoText.exact)} ${icon('down')}</span></summary>
    <p>${esc(salvoText.actual(digits))}</p></details>`
}
const caption=(g)=>g.voyage?hud.island(g.index+1)+'　'+g.level.name:g.mode==='story' ? hud.level(g.index+1)+'　'+g.level.name : g.level.name

export class Dialogs {
  constructor(art,log) {
    this.art=art
    this.log=log
    this.node=el('dialog')
    this.stack=[]
    if(import.meta.DEV)this.lab=()=>drawLab(this)
  }
  get current() { return this.stack[this.stack.length-1] }

  image(i) {
    return '<img src="'+this.art['icon'+i].src+'" alt="">'
  }

  clear() {
    this.incoming=null
    this.stack.length=0
    this.node.replaceChildren()
    this.node.className=''
    el('shade').hidden=true
    el('hud').inert=false
  }

  back() {
    if(this.current==='review')this.incoming=null
    if (this.stack.length===1) this.clear()
    else {
      this.stack.pop()
      this.draw()
    }
  }

  open(id,game) {
    this.game=game
    if(id==='draft')this.expanded=false
    if(id==='book')this.entryId=game.awakening===undefined?game.players[0].aim.ammo:game.awakening
    if(id==='map')this.page=game.mode==='story'?Math.floor(game.index/12):Math.floor(game.theme/3)
    this.stack.push(id)
    el('hud').inert=true
    el('shade').hidden=false
    this.draw()
  }

  draw() {
    const sameHand=this.current==='draft'&&this.shownCards===this.game.cards
    const y=sameHand?this.node.scrollTop:0
    this.node.className='dialog-'+this.current
    if(this.current==='draft'){
      this.node.classList.toggle('expanded',this.expanded)
      this.node.classList.toggle('dealt',!sameHand)
      this.shownCards=this.game.cards
    }
    this.node.innerHTML=this[this.current]()
    if(this.current==='radio')this.previewSound()
    this.node.scrollTop=y
    this.node.setAttribute('tabindex','-1')
    this.node.focus({preventScroll:true})
  }

  toggleDetails(){
    this.expanded=!this.expanded
    this.node.classList.toggle('expanded',this.expanded)
    const button=this.node.querySelector('[data-act="explain"]')
    button.setAttribute('aria-expanded',this.expanded)
    button.lastElementChild.textContent=this.expanded?draftText.brief:draftText.details
    this.node.scrollTop=0
  }

  refresh(key,id){
    const y=this.node.scrollTop
    this.draw()
    this.node.scrollTop=y
    const target=this.node.querySelector('[data-act="'+key+'"]'+(id===undefined?'':'[data-n="'+id+'"]'))
    target.focus({preventScroll:true})
    target.classList.add('bought')
  }

  berth(){
    const g=this.game,h=g.port
    if(!h)return ''
    if(this.current==='draft')return `<button class="berth ${canUpgrade(h)?'afford':''}" data-act="port" aria-label="${esc(page.portTip)} · ${h.coins} ${esc(dialogText.coin)}">
      <img src="${this.art.coin.src}" alt="">${h.coins}<b>${esc(page.port)}</b></button>`
    const last=g.players[0].report
    const payout=this.catchUp?portText.catch(this.catchUp):last?portText.last(last.stats.haul.coins):''
    return `<button class="berth ${canUpgrade(h)?'afford':''}" data-act="port">
      <img src="${this.art.coin.src}" alt="${esc(dialogText.coin)}">${h.coins}<b>${esc(canUpgrade(h)?portText.upgrade:page.port)}</b>
      ${payout?`<small>${esc(payout)}</small>`:''}</button>`
  }

  foundry(){
    const {voyage:v}=this.log,g=this.game
    const max=v.rank>=v.wave+4
    const active=g.voyage&&g.canEquip
    const locked=g.voyage&&!active&&g.phase!=='result'
    const full=g.team.hand.length===4&&g.team.rare>=0
    return `<div class="foundry">
      <div>${this.image(13)}<span>${esc(dialogText.dust)} <b>${v.dust}</b><small>${esc(voyageText.engine(v.rank,v.rank<42?Number((1.25**v.rank).toFixed(2)):magnitude(1,v.rank)))}</small></span></div>
      <button class="secondary" data-act="forge" ${max||locked||v.dust<forgeCost?'disabled':''}>
        ${esc(max?voyageText.limit:voyageText.power)}<small>${esc(max?voyageText.locked:voyageText.upgrade(forgeCost))}</small>
      </button>
      ${active?`<button class="secondary" data-act="cargo" ${full||v.dust<crateCost?'disabled':''}>
        ${esc(full?voyageText.full:voyageText.cargo)}<small>${esc(full?voyageText.turn:voyageText.price(crateCost))}</small>
      </button>`:''}
    </div>`
  }

  flags(){
    const {log,art}=this,h=log.port
    return close()+heading(portText.flags)+`
      <div class="flag-book">
      ${flags.map((f,i)=>{
        const owned=awarded(log,i),n=h.flags[i],max=n===costs.length
        return `<div class="banner ${owned?'':'sealed'}">
          <img src="${art['ruler'+i].src}" alt="">
          <div><b>${esc(f.name)}</b>${owned?'<span>'+('★'.repeat(n))+'</span>':icon('lock')}
            <p>${esc(f.effect(n))}</p></div>
          <small>${esc(f.when)}</small>
          ${owned?`<div class="flag-controls">
            <button data-act="raise" data-n="${i}" aria-pressed="${h.flag===i}">${esc(h.flag===i?portText.lower:portText.raise)}</button>
            <button data-act="improve" data-n="${i}" ${max||h.coins<costs[n]?'disabled':''} title="${esc(max?portText.maxStars:f.effect(n+1))}">${esc(max?portText.maxStars:portText.improve(costs[n]))}</button></div>`:
            `<strong>${esc(i<voyageFlags?portText.unlock((i+1)*4,(i+1)*5):portText.campaignFlag((i+1)*4))}</strong>`}
        </div>`
      }).join('')}</div>
      <div class="flag-wallet"><img src="${art.coin.src}" alt="${esc(dialogText.coin)}">${h.coins}　${esc(portText.oneFlag)}</div>
      <div class="summary"><div><b>${h.turns}</b>${esc(portText.turns)}</div><div><b>${h.surges}</b>${esc(portText.surges)}</div>
        <div><b>${h.chain}</b>${esc(portText.chain)}</div><div><b>${h.perfect}</b>${esc(portText.perfect)}</div></div>
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>${warning(log)}`
  }

  picture(i){
    if(i>=ammo.length)return this.art['crest'+(i-ammo.length+1)].src
    return evolutions[i]&&this.log.port.book[i]>=needed?this.art['evo'+i].src:this.art['icon'+ammo[i].icon].src
  }

  selectEntry(index){
    const tile=i=>this.node.querySelector('[data-act="entry"][data-n="'+i+'"]')
    tile(this.entryId).setAttribute('aria-pressed','false')
    this.entryId=index
    tile(index).setAttribute('aria-pressed','true')
    this.node.querySelector('.entry-detail').innerHTML=this.entry()
  }

  entry(){
    const index=this.entryId
    const level=this.log.port.book[index]
    const unlocked=level>=needed
    const skill=evolutions[index]
    const item=index<ammo.length?ammo[index]:guns[index-ammo.length+1]
    return `<img src="${this.picture(index)}" alt="">
        <div><b>${esc(item.name)} · ${esc(level?bookText.used(level):bookText.missing)}</b>
          <p>${esc(item.info)}</p>${skill?`<strong>${esc(unlocked?bookText.ready:bookText.progress(level,needed))} · ${esc(skill.name)}　${esc(skill.effect)}</strong>`:''}
        </div>`
  }

  book(){
    const {book}=this.log.port
    const tile=(a,i)=>`<button data-act="entry" data-n="${i}" class="${book[i]?'collected':''}" aria-pressed="${i===this.entryId}" title="${esc(bookText.tile(a.name,book[i]))}">
      <img src="${this.picture(i)}" alt="${esc(a.name)}">${i<evolutions.length?`<small>${book[i]>=needed?'★':book[i]+'/'+needed}</small>`:''}</button>`
    return close()+heading(dialogText.book)+`
      <div class="entry-detail" aria-live="polite">${this.entry()}</div>
      <div class="book-heading">${esc(bookText.ammo(book.slice(0,ammo.length).filter(Boolean).length,ammo.length))}<small>${esc(bookText.wake(needed))}</small></div>
      <div class="tiles shells">${ammo.map(tile).join('')}</div>
      <div class="book-heading">${esc(bookText.guns(book.slice(ammo.length).filter(Boolean).length,guns.length-1))}<small>${esc(bookText.hit)}</small></div>
      <div class="tiles guns">${guns.slice(1).map(a=>tile(a,gunIndex(a.id))).join('')}</div>
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
  }

  evolved(){
    const n=this.game.awakening
    return n===undefined?'':`<button class="unlocked-flag" data-act="book">
      <img src="${this.art['evo'+n].src}" alt="">${esc(bookText.unlocked(ammo[n].name,evolutions[n].name))}</button>`
  }

  flagCall(){
    const g=this.game
    return g.newFlag?`<button data-act="flags" class="unlocked-flag"><img src="${this.art['ruler'+g.theme].src}" alt="">${esc(bookText.newFlag(flags[g.theme].name))}</button>`:''
  }

  expedition(){
    const v=this.log.voyage
    const stage=island(v.wave)
    const start=v.wave-v.wave%5
    return close()+`<div class="star-chart" style="background-image:url('${this.art.voyage.src}')">
        ${heading(dialogText.expedition)}<strong>${esc(voyageText.location(zones[stage.theme],v.wave+1))}</strong>
      </div>
      <div class="voyage-path">${[0,1,2,3,4].map(i=>{
        const id=start+i,l=island(id)
        return `<div class="${id===v.wave?'now':id<v.wave?'past':''}">
          <div>${id<v.wave?icon('check'):l.boss?`<img src="${this.art['ruler'+l.theme].src}" alt="${esc(l.ruler.name)}">`:this.image(l.prize?3:13)}</div>
          <b>${id+1} · ${esc(l.name)}</b></div>`
      }).join('')}</div>
      ${this.foundry()}
      <p class="level-tip">${esc(voyageText.rhythm)}</p>
      <p class="level-tip">${esc(voyageText.rewards)}</p>
      ${!stage.boss?'<p class="map-note">'+esc(voyageText.cruiseTip)+'</p>':''}
      <div class="actions">${!stage.boss?button('cruise',voyageText.cruise,'fast'):''}${button('voyage',voyageText.sail(stage.name),'play','primary')}</div>
      <p class="map-note">${esc(voyageText.exit(v.orders))}</p>${warning(this.log)}`
  }

  galleon(){
    const t=treasureText,h=this.log.port
    const high=h.treasureBest
    const score=high>damageCap?`<details><summary>${damageCap} ${icon('down')}</summary>${high}</details>`:`<b>${high}</b>`
    return close()+`<div class="ship-cover" style="background-image:url('${this.art.honey.src}')">
        <img src="${this.art.galleon.src}" alt="">${heading(t.name)}
        <span>${esc(t.short)}</span>
      </div>
      <p class="level-tip">${esc(t.intro)}</p>
      <div class="ship-plan">${targets.map(({name,goal,prize},i)=>`<div>
        <small>${esc(hud.round(i+1))}</small>
        <b>${esc(t.focus(name,goal))}</b>
        <span>${icon('lock')} ×${jackpotFactor**(i+1)}</span>
        <em><img src="${this.art.coin.src}" alt="${esc(dialogText.coin)}">+${prize}</em>
      </div>`).join('')}</div>
      <p class="ship-rules">${highlight(t.rules(spotFactor,jackpotFactor))}</p>
      <p class="ship-rules">${esc(t.extra)}</p>
      ${h.runs?`<div class="ship-record">${esc(t.shortRecord)} ${score}<small>${esc(t.collected(h.locks,h.runs))}</small></div>`:''}
      <div class="actions">${button('close',dialogText.back,'map')}${button('treasure',t.enter,'play','primary')}</div>
      <p class="map-note">${esc(t.depart)}</p>${warning(this.log)}`
  }

  port(){
    const {game:g,log,art}=this,h=log.port
    const rate=fishRate(log)
    const current=surges[h.captain]
    const canArm=g.canEquip&&h.energy===100
    const armed=g.canEquip&&g.team.surge>=0
    const hint=h.energy<100?portText.charge:armed?portText.armed:canArm?portText.ready:portText.nextSurge
    const coin='<img src="'+art.coin.src+'" alt="'+esc(dialogText.coin)+'">'
    return close()+`<div class="dock-head">${heading(portText.title)}
      <div class="balance">${coin}${h.coins}</div>
      <button class="secondary flag-tab" data-act="flags">${h.flag<0?icon('star'):'<img src="'+art['ruler'+h.flag].src+'" alt="">'}${esc(h.flag<0?portText.flag:flags[h.flag].name)}</button></div>
      <div class="dock-caption">${esc(this.catchUp?portText.fish(this.catchUp):'')}${esc(rate?portText.rate(rate):portText.fishLocked)}</div>
      ${g.voyage?this.foundry():''}
      <div class="shipyard">${facilities.map((f,i)=>{
        const n=h[f.key],cost=price(f,n),max=n===f.max
        const from=f.effect(n),to=max?from:f.effect(n+1)
        const label=max?f.name+' · '+to+' · '+portText.max:facilityText.upgrade(f.name,from,to,cost)
        return `<button class="facility" data-act="upgrade" data-n="${i}" aria-label="${esc(label)}" ${max||cost>h.coins?'disabled':''}>
          ${f.key==='sail'?coin:this.image(f.icon)}<b>${esc(f.name)}<small> ${n}/${f.max}</small></b>
          <span>${!max?`${esc(from)} → `:''}<em>${esc(to)}</em></span>
          <strong>${max?esc(portText.max):coin+cost}</strong></button>`
      }).join('')}</div>
      <div class="dock-mid"><button data-act="book"><img src="${art.evo5.src}" alt="">${esc(portText.book(h.book.filter(Boolean).length,h.book.length))}</button>
        <div class="dock-caption">${esc(portText.bells(h.bells%3))}</div></div>
      <div class="crew-heading"><b>${esc(portText.skill)}</b><div><i style="width:${h.energy}%"></i></div>${h.energy} / 100</div>
      <div class="crew">${surges.map((a,i)=>`<button data-act="captain" data-n="${i}" aria-pressed="${i===h.captain}" style="--tint:${a.color}">
        <img src="${art['mate'+i].src}" alt=""><b>${esc(a.name)}</b><span>${a.effects.map(highlight).join('<br>')}</span></button>`).join('')}</div>
      <div class="dock-caption">${esc(hint)}</div>
      <div class="actions">${canArm?button('surge',armed?portText.cancel:portText.activate(current.name),'star','primary'):''}
      ${button('close',dialogText.back,'check',canArm?'secondary':'primary')}</div>${warning(log)}`
  }

  mounts(){
    const g=this.game,p=g.team
    const rare=ammo[p.rare]
    const gun=guns[p.gun]
    const draft=this.current==='draft',on=rare&&p.aim.ammo===p.rare
    const slots=p.hand.length+Number(draft&&!!rare)
    return `<div class="gun-list ${p.hand.length===4?'four':''}" style="--slots:${slots}">
      ${p.hand.map((id,i)=>{
        const a=guns[id]
        return `<button data-act="gun" class="guncard tier${a.tier}" data-n="${id}" aria-pressed="${id===p.gun}" title="${esc(a.info)}">
         <img src="${a.tier?this.art['crest'+id].src:mountBadge(id,this.art)}" alt=""><div><small>${esc(draftText.keys[i])} · ${esc(types[a.mount])}</small><b>${esc(a.name)}</b></div></button>`
      }).join('')}
      ${draft&&rare?`<button class="guncard rare-choice tier${ammoTier(p.rare)}" data-act="draft-ammo" aria-pressed="${on}"
        aria-label="${esc(on?draftText.putBack(ammo[g.draftAmmo].name):draftText.chooseRare(rare.name))}" title="${esc(rare.info)}">
        ${this.image(rare.icon)}<div><small>${esc(on?draftText.equipped:draftText.equip)}</small><b>${esc(rare.name)}</b></div></button>`:''}
    </div>
    <div class="gun-detail"><b>${esc(draftText.power(gun.name,gun.id===8?6:[0,3,1,.5][gun.mount]))}</b>　${esc(gun.info)}</div>
      ${rare?`<div class="gift">${this.image(rare.icon)}${esc(draftText.rare(rare.name,rare.info))}</div>`:''}`
  }

  armory(){
    const {game:g}=this
    const a=ammo[g.team.aim.ammo]
    const fire=loadout(g)
    return close()+heading(page.mount)+this.mounts()+
      `<p class="level-tip">${esc(draftText.loadout(a.name,fire.counts.join(' ＋ '),fire.gun===30?draftText.wings:''))}<br>${esc(ammoInfo(g.team,fire.kind))}</p>
      <div class="actions">${button('close',hud.aim,'check','primary')}</div>`
  }

  spellReport(){
    const g=this.game,d=g.tide,t=tideText
    if(!g.players[1].hp)return [g.level.dragon?t.victory:resultText.win, t.shifts[d.form]]
    if(d.broken)return [t.broken(d.name),g.computer||g.phase==='settle'?t.stillFires:t.boost]
    if(d.cast){
      const stats=g.salvo?g.salvo.stats:g.last
      return [
        stats.spell?t.struck(d.name,stats.spell):t.avoided(d.name),
        stats.drain?t.drained(stats.drain):t.missed(d.hits,d.goal)
      ]
    }
    if(g.computer||g.phase==='settle')return [t.cast(d.name,d.threat),t.missed(d.hits,d.goal)]
    return [t.warning(d.name,d.threat),d.hits?t.remaining(d.instruction,d.goal-d.hits):t.counter(d.instruction,d.goal)]
  }

  intent(){
    const g=this.game,d=g.tide,t=tideText
    const name=g.level.dragon?t.phase(d.stage+1,t.phases[d.stage]):t.shifts[d.form]
    const [headline,detail]=d.spell?this.spellReport():['',t.route[d.form]]
    if(this.current==='draft')return `<button class="tide-order" data-act="tactics" title="${esc(t.help)}">
      <img alt="" src="${this.art[g.level.boss?'ruler'+g.theme:'eye'].src}">
      <strong>${esc(headline||name)}</strong><span>${esc(detail)}</span>
      ${icon('info')}</button>`
    return `<button class="tide-order" data-act="tactics">
      <img alt="" src="${this.art[g.level.boss?'ruler'+g.theme:'eye'].src}">
      <b>${esc(name)}${g.level.dragon?`<small>${esc(t.lamps(lampCount-d.extinguished))}</small>`:''}</b>
      ${headline?`<strong>${esc(headline)}</strong>`:''}<span>${esc(detail)}</span>
      ${icon('info')}</button>`
  }

  tactics(){
    const g=this.game,d=g.tide,t=tideText
    return close()+heading(d.spell?t.help:t.routes)+`
      ${g.level.dragon?`<div class="tactics-crown"><img alt="" src="${this.art.ruler8.src}">
        <b>${esc(t.phase(d.stage+1,t.phases[d.stage]))}<small>${esc(t.lamps(lampCount-d.extinguished))}</small></b>
        <div class="lanterns">${Array.from({length:lampCount},(_,i)=>`<img class="${i<d.extinguished?'out':''}" alt="" src="${this.art.lamp.src}">`).join('')}</div></div>`:''}
      <div class="manual">
        ${d.spell?`<div><img src="${this.art.eye.src}" alt="">
          <p><b>${esc(this.spellReport()[0])}</b><br>${highlight(t.counter(d.instruction,d.goal))}
          <small>${esc(t[d.spell])}</small></p></div>`:''}
        <div>${this.image(1)}<p><b>${esc(t.shifts[d.form])}</b>　${esc(t.route[d.form])}</p></div>
      </div>
      ${d.spell?`<dl class="tactic-stats">
        <div><dt>${esc(t.interrupt)}</dt><dd>${esc(t.boost)}</dd></div>
        ${g.level.dragon?`<div><dt>${esc(salvoText.perfectBlock)}</dt><dd>${esc(t.reduced)}</dd></div>
        <div><dt>${esc(t.lampRule)}</dt><dd>${esc(t.perTurn)}</dd></div>
        <div><dt>${esc(t.overflow(overflowRate*100))}</dt><dd>${esc(t.shieldMax(Math.round(g.players[0].max*shieldLimit)))}</dd></div>
        <div><dt>${esc(t.stageStart)}</dt><dd>${esc(t.gift)}</dd></div>`:''}
      </dl>`:''}
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
  }

  draft(){
    const g=this.game
    const who=g.mode==='duel'?teams[g.side]:g.voyage?hud.island(g.index+1):g.level.name
    const hand=g.team
    return `<div class="draft-head">
      <button class="secondary" data-act="map" aria-label="${esc(dialogText.map)}">${icon('map')}</button>
      ${heading(draftText.turn(who,g.round))}
      ${this.berth()}
      <button class="secondary" data-act="pause" aria-label="${esc(dialogText.pause)}">${icon('pause')}</button></div>
      ${g.voyage?`<div class="order"><b>★ ${esc(g.orderDone?salvoText.complete:draftText.order(g.level.order.label))}</b>
        ${g.level.boss?'':'<button data-act="cruise" title="'+esc(draftText.cruise)+'">'+esc(voyageText.cruise)+' »</button>'}
        <button data-act="port">${esc(draftText.engine(g.voyage.dust,g.voyage.dust>=forgeCost&&g.voyage.rank<g.voyage.wave+4?draftText.upgrade:draftText.supply))}</button></div>`:''}
      ${g.raid?`<div class="order ship-order"><b>${icon('lock')}${esc(treasureText.order(g.raid.target.name,g.raid.target.goal,g.raid.factor*jackpotFactor))}</b>
        <span>${esc(treasureText.prize(g.raid.target.prize))}</span></div>`:''}
      ${g.tide?this.intent():''}
      ${this.mounts()}
      ${g.level.ruler?`<div class="draft-weak">${esc(draftText.weakness(g.level.ruler.hint))}</div>`:''}
      <div class="draft-section"><b>${esc(draftText.choose)}</b>
        <button class="explain" data-act="explain" aria-expanded="${this.expanded}">${icon('info')}<span>${esc(this.expanded?draftText.brief:draftText.details)}</span></button>
        ${g.port&&g.port.energy===100?`<button data-act="surge" class="ignite" aria-pressed="${hand.surge>=0}" title="${esc(surges[g.port.captain].name)}"><img src="${this.art['mate'+g.port.captain].src}" alt="">${esc(hand.surge>=0?draftText.disarm:draftText.arm)}</button>`:''}
        <button class="secondary" data-act="redraw" ${hand.redrawn||!hand.redrawCount?'disabled':''}>${icon('redo')}${esc(hand.redrawn?draftText.redrawn:draftText.reroll)}</button>
      </div>
      <div class="draft-extra">${esc(g.wind?hud.wind(Math.abs(g.wind),g.wind>0?'→':'←'):draftText.calm)}　${g.gates.filter(x=>x.factor).map(x=>esc(gateTypes[x.type].label)+' ×'+x.factor).join('　')}</div>
      <div class="choices">${g.cards.map((id,j)=>{
        const p=cards[id],color=tones[id.charCodeAt(0)-65]
        const {value,condition,detail:desc}=describe(g,p)
        const term=duration(p,hand,true),tag=tagFor(p,hand)
        const cost=['A02','A07','A12','C12','J10'].includes(id)
        return `<button class="choice ${color}" data-act="pick" data-n="${j}" aria-label="${esc(p.name)} · ${esc(term)} · ${esc(desc)}">
          <span class="ordinal">${j+1}</span><span class="illustration"><img alt="" src="${perkImage(p,this.art)}"></span>
          ${tag?`<small class="badge">${esc(tag)}</small>`:''}
          <span class="benefit">${highlight(value)}</span>
          <span class="trigger${cost?' cost':''}">${esc(condition)}</span>
          <b>${esc(p.name)}</b><em>${esc(term)}</em><span class="description">${highlight(desc)}</span>
        </button>`
      }).join('')}</div>`
  }

  inventory(){
    const g=this.game,actor=g.mode==='duel'?g.team:g.players[0]
    const active=Object.keys(actor.mods)
    const last=actor.report,report=g.raid&&g.raid.reports.at(-1)
    const t=reportText
    const record=last?`<div class="report"><b>${esc(t.round(last.round,guns[last.gun].name,ammo[last.ammo].name))}</b>
      <table><thead><tr>${t.columns.map(s=>`<th scope="col">${esc(s)}</th>`).join('')}</tr></thead><tbody>
      ${last.stats.parts.map((part,i)=>part.total?`<tr><th scope="row">${esc(t.salvo(i+1))}</th>
        <td>${part.total}</td><td>${part.hits}</td><td>${g.amount(part.damage,1)}</td></tr>`:'').join('')}
      </tbody></table>
      <span>${esc(report?treasureText.loot(report.target.name,report.hits,report.target.goal):
        t.damage(g.amount(last.stats.shield,1),g.amount(last.stats.loss,1),last.stats.mined))}</span></div>`:''
    return close()+heading(t.inventory)+record+`<div class="buff-list">
      ${actor.supply?`<p class="level-tip">${esc(t.supply(actor.supply))}</p>`:''}
      ${actor.bore?`<p class="level-tip">${esc(t.bore)}</p>`:''}
      ${active.map(id=>{
        const card=cards[id],[main,when]=ownedFace(g,card,actor)
        return `<details>
          <summary><img alt="" src="${perkImage(card,this.art)}">
            <span>${highlight(main)}<small>${esc(when)}</small></span>
            <em>${esc(duration(card,actor))}</em>${icon('down')}</summary>
          <p><b>${esc(card.name)}</b>　${esc(activeEffect(g,card,actor))}${capped.includes(id)?' '+esc(t.cap):''}</p>
        </details>`
      }).join('')||`<p class="level-tip">${esc(t.empty)}</p>`}
      </div><div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
  }

  pause() {
    const {game:g,log}=this
    const list=Object.keys(g.mode==='duel'?g.team.mods:g.players[0].mods)
    const buffs='<div class="actions">'+button('inventory',reportText.view(list.length),'star')+'</div>'
    return close()+heading(reportText.paused)+`
      <div class="kicker">${esc(caption(g))} · ${esc(hud.round(g.round))}</div>
      ${g.tide?'':`<p class="level-tip">${esc(g.level.hint)}</p>`}
      ${g.raid?`<p class="objectives">${esc(treasureText.loot(g.raid.target.name,g.raid.hits,g.raid.target.goal))}</p>`:''}
      ${g.tide?this.intent():''}
      ${g.level.ruler?`<p class="objectives">${esc(reportText.weak(g.level.ruler.name,g.level.ruler.hint))}</p>`:''}
      ${g.mode==='story' ? '<p class="objectives">'+esc(reportText.objectives(g.level.par))+'</p>' : ''}
      ${buffs}
      ${g.port?`<div class="dock-mid">${g.canEquip?this.berth():''}<button data-act="book"><img src="${this.art.evo5.src}" alt="">${esc(dialogText.book)} ›</button></div>`:''}
      <div class="switches">
        ${[['sound',reportText.sound],['music',reportText.music],['motion',reportText.motion]].map(([key,label])=>`
          <button data-act="${key}" aria-pressed="${log[key]}">${esc(label)}<span></span></button>`).join('')}
      </div>
      <div class="actions">
        ${button('map',dialogText.map,'map')}${button('retry',dialogText.retry,'redo')}${button('help',dialogText.help,'info')}
        ${button('radio',dialogText.radio)}
      </div>
      <div class="actions">${button('archive',archiveText.entry,'archive')}${button('close',dialogText.resume,'play','primary')}</div>
      ${warning(log)}`
  }

  archiveStats(incoming){
    const a=archiveText
    const rows=[
      [a.story,log=>a.totals(log.stars.reduce((n,s)=>n+s,0),levels.length*3)],
      [a.stage,log=>hud.island(log.voyage.wave+1)],
      [a.engine,log=>log.voyage.rank],
      [a.gear,log=>facilities.reduce((n,f)=>n+log.port[f.key],0)],
      [dialogText.coin,log=>log.port.coins],
      [dialogText.dust,log=>log.voyage.dust],
      [dialogText.book,log=>a.totals(log.port.book.filter(Boolean).length,log.port.book.length)],
      [a.best,log=>log.best]
    ]
    if(this.log.port.treasureBest||incoming&&incoming.port.treasureBest)rows.push([treasureText.record,log=>log.port.treasureBest])
    const label=incoming===this.log.previous?a.backup:a.incoming
    return `<table class="archive-stats">
      ${incoming?`<thead><tr><td></td><th scope="col">${esc(a.current)}</th><th scope="col">${esc(label)}</th></tr></thead>`:''}
      <tbody>${rows.map(([name,value])=>`<tr><th scope="row">${esc(name)}</th><td>${esc(String(value(this.log)))}</td>
        ${incoming?`<td>${esc(String(value(incoming)))}</td>`:''}</tr>`).join('')}</tbody>
    </table>`
  }

  archive(){
    const {log}=this,a=archiveText
    const date=new Date().toISOString().slice(0,10)
    const filename=import.meta.DEV?a.devFilename(date):a.filename(date)
    return close()+heading(a.title)+`
      <p class="level-tip">${esc(log.writable?a.saved:a.session)}</p>
      ${this.archiveStats()}
      <p class="map-note">${esc(a.guide)}</p>
      <p class="warning" role="alert" hidden></p>
      <div class="actions">
        <a class="secondary" download="${esc(filename)}" href="data:application/json;charset=utf-8,${encodeURIComponent(exportLog(log))}">${icon('download')}${esc(a.save)}</a>
        ${button('choose-file',a.choose,'upload')}
        <input id="archive-file" type="file" accept=".json,application/json" aria-label="${esc(a.choose)}" hidden>
        ${button('close',dialogText.back,'check','primary')}
      </div>
      ${log.previous?`<button class="archive-undo" data-act="rollback">${icon('redo')}${esc(a.undo)}</button>`:''}`
  }

  archiveWarning(message){
    const node=this.node.querySelector('[role="alert"]')
    node.textContent=message
    node.hidden=false
    node.scrollIntoView({block:'nearest'})
  }

  async inspectFile(input){
    const file=input.files[0]
    if(!file)return
    input.value=''
    if(file.size>65536){this.archiveWarning(archiveText.invalid);return}
    const pick=this.node.querySelector('[data-act="choose-file"]')
    pick.disabled=true
    let contents
    try{contents=await file.text()}
    catch(error){
      if(input.isConnected)this.archiveWarning(archiveText.unreadable)
      return
    }finally{pick.disabled=false}
    if(!input.isConnected)return
    const saved=importLog(contents)
    if(!saved){this.archiveWarning(archiveText.invalid);return}
    this.compare(saved)
  }

  compare(saved){
    this.incoming=saved
    this.open('review',this.game)
  }

  review(){
    const a=archiveText
    return close()+heading(a.compare)+this.archiveStats(this.incoming)+`
      <p class="level-tip">${esc(this.log.writable?a.replace:a.volatile)}</p>
      <p class="warning" role="alert" hidden></p>
      <div class="actions">${button('close',a.cancel)}${button('restore',a.use,'check','primary')}</div>`
  }

  previewSound(){
    const muted=!this.log.sound||!this.log.soundVolume
    for(const button of this.node.querySelectorAll('[data-act^="listen-"]'))button.disabled=muted
    this.node.querySelector('.listen-note').hidden=!muted
  }

  radio(){
    const log=this.log
    return close()+heading(radioText.title)+`
      <div class="mix-board">${[['music',radioText.music],['sound',reportText.sound]].map(([key,label])=>{
        const level=log[key]?log[key+'Volume']:0
        return `<label>${esc(label)}<input type="range" data-volume="${key}Volume" value="${level}" min="0" max="100" style="--percent:${level}%"><output>${level}%</output></label>`
      }).join('')}</div>
      <div class="playlist">${tracks.map(([name,by],i)=>`<button data-act="song" data-n="${i}" aria-pressed="${log.song===i&&log.music}">
        ${this.image([13,6,8,11][i])}<span>${esc(name)}<small>${esc(by)}</small></span>${icon(log.song===i&&log.music?'check':'play')}</button>`).join('')}</div>
      <div class="audition">${[['fire','cannon','icon0'],['impact','impact','icon4'],['roar','roar','ruler8'],['bolt','bolt','icon10']].map(([key,label,picture])=>`<button data-act="listen-${key}"><img src="${this.art[picture].src}" alt="">${esc(radioText[label])}</button>`).join('')}</div>
      <p class="map-note">${esc(radioText.license)}<br>${esc(radioText.credits)}</p>
      <p class="listen-note map-note">${esc(radioText.muted)}</p>
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
  }

  help() {
    const topic=(title,body)=>'<details><summary>'+esc(title)+'</summary>'+body+'</details>'
    const note=text=>'<p class="level-tip">'+esc(text).replaceAll('\n','<br>')+'</p>'
    const list=(items,render)=>'<div class="manual">'+items.map(render).join('')+'</div>'
    const weapons=list(ammo,(a,i)=>`
      <div>${this.image(a.icon)}<p><b>${esc(a.name)}</b>　${esc(ammoTier(i)?guideText.limited(tiers[ammoTier(i)]):a.cooldown?guideText.cooldown(a.cooldown):guideText.ready)}<br>${esc(a.info)}</p></div>`)
    const gates=list(Object.values(gateTypes),g=>`<div><b style="color:${g.color};flex:none">${esc(g.label)}</b><p>${esc(g.info)}</p></div>`)
    return close()+heading(guideText.title)+`
      <div class="manual first-steps">
        <div>${this.image(0)}<p><b>${esc(guideText.step1)}</b><br>${esc(guideText.tip1)}</p></div>
        <div>${this.image(8)}<p><b>${esc(guideText.step2)}</b><br>${esc(guideText.tip2)}</p></div>
        <div>${this.image(4)}<p><b>${esc(guideText.step3)}</b><br>${esc(guideText.tip3)}</p></div>
      </div>
      <div class="topics">
      ${topic(guideText.ammo,note(guideText.ammoTip)+weapons)}
      ${topic(guideText.gates,note(guideText.gatesTip)+gates)}
      ${topic(guideText.magazine,
        note(guideText.base)+
        note(guideText.barrels)+
        note(guideText.pace))}
      ${topic(guideText.durations,
        note(guideText.durationTip)+
        note(guideText.shield)+
        note(guideText.stars))}
      ${topic(guideText.port,
        note(guideText.assist)+
        note(guideText.surge)+
        note(guideText.duel))}
      ${topic(guideText.voyage,
        note(guideText.islands)+
        note(guideText.dust)+
        note(guideText.cruise)+
        note(guideText.digits(damageCap)))}
      ${topic(guideText.dragon,
        note(guideText.terrain)+note(guideText.interrupt)+note(guideText.mark)+
        note(tideText.intro)+note(tideText.guard(overflowRate*100,shieldLimit*100))+note(tideText.timing))}
      ${topic(guideText.ship,
        note(guideText.treasure)+note(treasureText.rules(spotFactor,jackpotFactor)))}
      ${topic(guideText.rare,
        note(guideText.chance)+note(guideText.gifts))}
      ${topic(guideText.rank,
        note(guideText.rankTip)+
        '<div class="forts">'+ranks.map((min,i)=>`<div><img src="${this.art['fort'+i+'-1'].src}" alt="${esc(hud.rank(i+1))}"><b>${min ? min+'+' : esc(guideText.initial)}</b></div>`).join('')+'</div>')}
      ${topic(guideText.keys,
        note(guideText.shortcuts))}
      </div>
      <div class="actions">${button('close',dialogText.confirm,'check','primary')}</div>`
  }

  map() {
    const {game:g,log}=this
    const last=unlocked(log)
    const total=log.stars.reduce((a,b)=>a+b,0)
    return close()+heading(page.name)+`
      <div class="map-record">${icon('star')}${total} / ${levels.length*3} <span>·</span> ${esc(mapText.record(log.best))}</div>
      <div class="map-tabs">${[mapText.near,mapText.distant,mapText.deep].map((title,i)=>`<button data-act="page" data-n="${i}" aria-pressed="${i===this.page}">${esc(title)}</button>`).join('')}</div>
      <div class="routes">
      ${zones.map((name,zone)=>`
        <div class="route" ${Math.floor(zone/3)===this.page?'':'hidden'} style="--place:var(--sky${zone})">
          <b><small>0${zone+1}</small>${esc(name)}</b>
          <div class="stages">
          ${levels.slice(zone*4,zone*4+4).map((l,i)=>{
            const id=zone*4+i
            const locked=!import.meta.DEV&&id>last
            const active=g.mode==='story' && id===g.index
            const portrait=l.tide&&l.boss?`<img src="${this.art['ruler'+zone].src}" alt="">`:l.boss?this.image(8):''
            return `<button data-act="story" data-n="${id}" ${locked?'disabled':''} class="${active?'here':''}${l.dragon?' dragon-stage':''}">
              <b>${locked ? icon('lock') : portrait+(id+1)}</b>
              <span>${esc(l.name)}</span>${stars(log.stars[id])}
            </button>`
          }).join('')}
          </div>
        </div>`).join('')}
      </div>
      <div class="modes">
        <button class="voyage-entry" data-act="expedition">${this.image(13)}<span><b>${esc(dialogText.expedition)}</b><small>${esc(mapText.endless(log.voyage.wave+1))}</small></span></button>
        <button class="treasure-entry" data-act="galleon"><img src="${this.art.galleon.src}" alt=""><span><b>${esc(treasureText.name)}</b><small>${esc(treasureText.short)}</small></span></button>
        ${import.meta.DEV ? `<button data-act="range">${this.image(2)}<span><b>${esc(rangeText.barrage.name)}</b><small>${esc(labText.hint)}</small></span></button>` : ''}
        <button data-act="duel"><div class="pair"><img src="${this.art.captain0.src}" alt=""><img src="${this.art.captain1.src}" alt=""></div><span><b>${esc(duelText.name)}</b><small>${esc(mapText.duel)}</small></span></button>
      </div>
      <p class="map-note">${esc(mapText.exit)}</p>${warning(log)}`
  }

  bounty(){
    const g=this.game,t=treasureText,{locks,record,reports}=g.raid
    const title=locks===treasureRounds?t.all:locks?t.done:t.noLoot
    return `<div class="ship-trophy"><img src="${this.art.galleon.src}" alt="">${heading(title)}
        ${record?`<b>${esc(t.newRecord)}</b>`:''}</div>
      ${damageRow(g,this.art,g.team.stats.damage)}
      <p class="ship-earn"><img src="${this.art.coin.src}" alt="">${esc(t.payout(locks,g.loot))}</p>
      <div class="ship-totals">${reports.map(({target,hits,prize,damage,gun,ammo:kind},i)=>`<details>
        <summary><b>${icon(prize?'check':'lock')}${esc(target.name)}</b>
          <span>${esc(prize?t.prize(prize):t.missed(target.goal-hits))}</span>
          <strong>${g.damageDigits(damage)}</strong>${icon('down')}</summary>
        <p>${esc(reportText.round(i+1,guns[gun].name,ammo[kind].name))}<br>${esc(t.report(hits,damage))}</p>
      </details>`).join('')}</div>
      ${this.evolved()}
      <div class="actions">${button('map',dialogText.map,'map')}${button('port',page.port,'star')}
        ${button('treasure',t.again,'redo','primary')}</div>${warning(this.log)}`
  }

  finale(){
    const g=this.game,d=g.tide,t=tideText
    const won=g.side===0
    const wave=this.log.voyage.wave
    const cause=g.last.spell?t.why[d.spell]:t.defend
    return `<div class="final-title" style="background-image:url('${this.art.eclipse.src}')">
        <img src="${this.art[won?'happy0':'ruler8'].src}" alt="">
        ${heading(won?t.clear:t.lost)}
        ${won?stars(g.stars):''}
      </div>
      <p class="kicker">${esc(t.summary(d.extinguished,lampCount,g.round))}</p>
      ${damageRow(g,this.art,g.players[0].stats.damage)}
      <div class="summary"><div><b>${d.counters}</b>${esc(t.intercepts)}</div>
        <div><b>${d.saved}</b>${esc(t.saved)}</div><div><b>+${g.loot}</b>${esc(dialogText.coin)}</div></div>
      ${this.flagCall()}${this.evolved()}
      ${won?`<div class="beyond">
        <b>${esc(t.chart)}</b>
        <p>${g.dust?`<strong>${esc(t.firstPrize(g.dust))}</strong>`:''}${esc(t.onward)}</p></div>
        <div class="actions">${button('map',dialogText.map,'map')}${button('expedition',t.forge,'star')}
        ${button('voyage',wave?t.resume(wave+1):t.sail,'arrow','primary')}</div>`:
        `<p class="level-tip">${esc(cause)}</p>
        <div class="actions">${button('map',dialogText.map,'map')}${button('port',page.port,'star')}
          ${button('retry',resultText.restart,'redo','primary')}</div>`}
      ${warning(this.log)}`
  }

  result() {
    const g=this.game
    if(g.level.dragon)return this.finale()
    if(g.raid)return this.bounty()
    if(g.voyage){
      const won=!g.side
      const next=island(g.voyage.wave)
      return `<div class="winner"><img src="${this.art[won?'happy0':'dizzy0'].src}" alt=""></div>
        ${heading(won?g.level.boss?resultText.royal:resultText.island:resultText.defeat)}
        <p class="kicker">${esc(caption(g))} · ${esc(hud.rounds(g.round))}</p>
        ${damageRow(g,this.art,g.players[0].stats.damage)}
        <div class="summary haul-summary"><div><b>${g.players[0].stats.best}</b>${esc(resultText.max)}</div>
        <div><b>+${g.dust}</b>${esc(dialogText.dust)}</div><div><b>+${g.loot}</b>${esc(dialogText.coin)}</div></div>
        ${this.flagCall()}${this.evolved()}<p class="dock-caption">${esc(g.newOrder?resultText.order:won?resultText.advance:resultText.retained)}</p>
        ${this.foundry()}
        <div class="actions">${button('map',dialogText.map,'map')}${button('port',page.port,'star')}
        ${button('voyage',won?resultText.nextIsland(next.name):resultText.challenge,'arrow','primary')}</div>${warning(this.log)}`
    }
    const local=g.mode==='duel'
    const won=g.side===0 || local
    const record=local ? g.team.stats : g.players[0].stats
    const name=local ? resultText.winner(teams[g.side]) : won ? resultText.win : resultText.lost
    const call=won && !local ? button('next',resultText.next,'arrow','primary') : button('retry',resultText.restart,'redo','primary')
    const portrait=(won?'happy':'dizzy')+(local?g.side:0)
    const confetti=won && this.log.motion ? '<div class="confetti">'+Array.from({length:37},(_,i)=>
      '<i style="left:'+(i*67%97)+'%;animation-delay:'+(i*.237%1.4).toFixed(2)+'s"></i>').join('')+'</div>' : ''
    let verdict
    if (local) verdict=resultText.duel(g.round)
    else if (!won) verdict=g.level.hint
    else verdict=resultText.goals(g.level.par)
    return `
      ${confetti}
      <div class="winner"><img src="${this.art[portrait].src}" alt=""></div>
      ${heading(name)}
      <p class="kicker">${esc(caption(g))}</p>
      ${won && !local ? stars(g.stars) : ''}
      <p class="verdict">${esc(verdict)}</p>
      ${damageRow(g,this.art,record.damage)}
      <div class="summary">
        <div><b>${g.round}</b>${esc(resultText.rounds)}</div>
        <div><b>${record.shots}</b>${esc(resultText.shots)}</div>
        <div><b>${record.hits}</b>${esc(resultText.hits)}</div>
        <div><b>${record.best}</b>${esc(resultText.best)}</div>
      </div>
      ${g.port?`<div class="haul">${esc(resultText.loot(g.loot))} ${this.berth()}</div>`:''}
      ${this.flagCall()}${this.evolved()}
      <div class="actions">
        ${button('map',dialogText.map,'map')}
        ${won && !local ? button('retry',resultText.replay,'redo') : ''}
        ${call}
      </div>${warning(this.log)}`
  }
}

function drawLab(dialog){
  const g=dialog.game
  const option=(id,label,selected)=>'<option value="'+id+'" '+(id===selected?'selected':'')+'>'+esc(label)+'</option>'
  return close()+heading(labText.title)+`
    <div class="lab-select">
    <label>${esc(labText.gun)}<select id="test-gun">${guns.slice(1).map(a=>option(a.id,tiers[a.tier]+' · '+types[a.mount]+' '+a.name,g.team.gun)).join('')}</select></label>
    <label>${esc(labText.ammo)}<select id="test-kind">${ammo.map((a,i)=>option(i,a.name,g.team.aim.ammo)).join('')}</select></label>
    <label>${esc(labText.card)}<select id="test-card">${option('',labText.keep,'')}${Object.values(cards).map(a=>option(a.id,a.id+' · '+a.name)).join('')}</select></label>
    <label>${esc(labText.stock)}<select id="test-base">${option(0,labText.test,Number(g.team.realStock))}${option(1,labText.real,Number(g.team.realStock))}</select></label></div>
    <div class="actions">${button('test-roll',labText.roll,'redo')}${button('test-apply',labText.apply,'check','primary')}</div>
    <div class="actions">${button('test-clean',labText.clear,'redo')}${button('inventory',labText.inventory,'info')}</div>`
}
