import {
  page, hud, salvoText, dialogText, portText, voyageText, bookText, draftText, reportText,
  radioText, tracks, guideText, mapText, resultText, labText, rangeText, duelText, escapeHTML as esc
} from './copy.js'
import { levels, zones, teams, ammo, gateTypes, ranks, ammoTier } from './content.js'
import { cards } from './cards.js'
import { guns, types, tiers, loadout } from './armory.js'
import { mountBadge } from './turrets.js'
import { icon } from './icons.js'
import { el } from './hud.js'
import { unlocked } from './progress.js'
import { canUpgrade, facilities, fishRate, price, surges } from './harbor.js'
import { island, magnitude, forgeCost, crateCost } from './voyage.js'
import { awarded, costs, flags } from './banners.js'
import { evolutions, gunIndex, needed } from './mastery.js'
import { describe, duration, ammoInfo, activeEffect, capped } from './descriptions.js'

const button=(action,caption,symbol,theme='secondary')=>`
  <button class="${theme}" data-act="${action}">${symbol?icon(symbol):''}${esc(caption)}</button>`
const heading=title=>'<h1 id="dialog-title">'+esc(title)+'</h1>'
const close=()=>'<button class="close bead" data-act="close" aria-label="'+esc(dialogText.close)+'">'+icon('cross')+'</button>'
const warning=log=>log.writable ? '' : '<p class="warning">'+esc(dialogText.storage)+'</p>'
const stars=count=>'<div class="stars">'+[1,2,3].map(i=>'<i class="'+(count>=i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</div>'
const highlight=s=>esc(s).replace(/(?:×?\d[\d,.]*%?\s*→\s*)?×?\d[\d,.]*%?/g,n=>'<strong>'+n+'</strong>')
const damageRow=digits=>'<div class="damage-row">'+esc(dialogText.damage)+'<b>'+digits+'</b></div>'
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
    this.stack.length=0
    this.node.replaceChildren()
    this.node.className=''
    el('shade').hidden=true
    el('hud').inert=false
  }

  back() {
    if (this.stack.length===1) this.clear()
    else {
      this.stack.pop()
      this.draw()
    }
  }

  open(id,game) {
    this.game=game
    if(id==='book')this.entryId=game.awakening===undefined?game.players[0].aim.ammo:game.awakening
    if(id==='map')this.page=game.mode==='story'?Math.floor(game.index/12):Math.floor(game.theme/3)
    this.stack.push(id)
    el('hud').inert=true
    el('shade').hidden=false
    this.draw()
  }

  draw() {
    this.node.className='dialog-'+this.current
    this.node.innerHTML=this[this.current]()
    if(this.current==='radio')this.previewSound()
    this.node.scrollTop=0
    this.node.setAttribute('tabindex','-1')
    this.node.focus({preventScroll:true})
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
          ${owned?`<div class="flag-controls">
            <button data-act="raise" data-n="${i}" aria-pressed="${h.flag===i}">${esc(h.flag===i?portText.lower:portText.raise)}</button>
            <button data-act="improve" data-n="${i}" ${max||h.coins<costs[n]?'disabled':''}>${esc(max?portText.maxStars:portText.improve(costs[n]))}</button></div>`:
            `<strong>${esc(portText.unlock((i+1)*4,(i+1)*5))}</strong>`}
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

  port(){
    const {game:g,log,art}=this,h=log.port
    const rate=fishRate(log)
    const current=surges[h.captain]
    const canArm=g.canEquip&&h.energy===100
    const armed=g.canEquip&&g.team.surge>=0
    const coin='<img src="'+art.coin.src+'" alt="'+esc(dialogText.coin)+'">'
    return close()+`<div class="dock-head">${heading(portText.title)}
      <div class="balance">${coin}${h.coins}</div>
      <button class="secondary flag-tab" data-act="flags">${h.flag<0?icon('star'):'<img src="'+art['ruler'+h.flag].src+'" alt="">'}${esc(h.flag<0?portText.flag:flags[h.flag].name)}</button></div>
      <div class="dock-caption">${esc(this.catchUp?portText.fish(this.catchUp):'')}${esc(rate?portText.rate(rate):portText.fishLocked)}</div>
      ${g.voyage?this.foundry():''}
      <div class="shipyard">${facilities.map((f,i)=>{
        const n=h[f.key],cost=price(f,n),max=n===f.max
        return `<button class="facility" data-act="upgrade" data-n="${i}" ${max||cost>h.coins?'disabled':''}>
          ${this.image(f.icon)}<b>${esc(f.name)}<small> ${n}/${f.max}</small></b>
          <span>${esc(max?f.effect(n):f.effect(n+1))}</span>
          <strong>${max?esc(portText.max):coin+cost}</strong></button>`
      }).join('')}</div>
      <div class="dock-mid"><button data-act="book"><img src="${art.evo5.src}" alt="">${esc(portText.book(h.book.filter(Boolean).length,h.book.length))}</button>
        <div class="dock-caption">${esc(portText.bells(h.bells%3))}</div></div>
      <div class="crew-heading"><b>${esc(portText.skill)}</b><div><i style="width:${h.energy}%"></i></div>${h.energy} / 100</div>
      <div class="crew">${surges.map((a,i)=>`<button data-act="captain" data-n="${i}" aria-pressed="${i===h.captain}" style="--tint:${a.color}">
        <img src="${art['mate'+i].src}" alt=""><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></button>`).join('')}</div>
      <div class="dock-caption">${esc(portText.charge)}</div>
      <div class="actions">${canArm?button('surge',armed?portText.cancel:portText.activate(current.name),'star','primary'):''}
      ${button('close',dialogText.back,'check',canArm?'secondary':'primary')}</div>${warning(log)}`
  }

  mounts(){
    const g=this.game,p=g.team
    const rare=ammo[p.rare]
    const gun=guns[p.gun]
    return `<div class="gun-list ${p.hand.length===4?'four':''}">
      ${p.hand.map((id,i)=>{
        const a=guns[id]
        return `<button data-act="gun" class="guncard tier${a.tier}" data-n="${id}" aria-pressed="${id===p.gun}">
         <img src="${a.tier?this.art['crest'+id].src:mountBadge(id,this.art)}" alt=""><div><small>${esc(draftText.keys[i])} · ${esc(types[a.mount])} ${esc(a.mount===1?hud.strike:draftText.shots(a.mount))}</small><b>${esc(a.name)}</b></div></button>`
      }).join('')}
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

  draft(){
    const g=this.game
    const who=g.mode==='duel'?teams[g.side]:g.voyage?hud.island(g.index+1):g.level.name
    const hand=g.team
    return `<div class="draft-head">
      <button class="secondary" data-act="map">${icon('map')}${esc(dialogText.map)}</button>
      ${this.berth()}
      ${heading(draftText.round(g.round,who))}
      <button class="secondary" data-act="pause">${icon('pause')}${esc(dialogText.pause)}</button></div>
      ${g.voyage?`<div class="order"><b>★ ${esc(g.orderDone?salvoText.complete:draftText.order(g.level.order.label))}</b>
        ${g.level.boss?'':'<button data-act="cruise" title="'+esc(draftText.cruise)+'">'+esc(voyageText.cruise)+' »</button>'}
        <button data-act="port">${esc(draftText.engine(g.voyage.rank,g.voyage.dust,g.voyage.dust>=forgeCost&&g.voyage.rank<g.voyage.wave+4?draftText.upgrade:draftText.supply))}</button></div>`:''}
      ${this.mounts()}
      <div class="draft-section"><b>${esc(draftText.choose)}</b><span>${esc(g.level.ruler?draftText.weakness(g.level.ruler.hint):(g.wind?hud.wind(Math.abs(g.wind),g.wind>0?'→':'←'):draftText.calm)+'　'+g.gates.filter(x=>x.factor).map(x=>'×'+x.factor).join('　'))}</span>
        ${g.port&&g.port.energy===100?`<button data-act="surge" class="ignite" aria-pressed="${hand.surge>=0}"><img src="${this.art['mate'+g.port.captain].src}" alt="">${esc(hand.surge>=0?draftText.active:salvoText.surgeReady)}</button>`:''}
        <button class="secondary" data-act="redraw" ${hand.redrawn||!hand.redrawCount?'disabled':''}>${icon('redo')}${esc(hand.redrawn?draftText.redrawn:draftText.redraw(hand.redrawCount))}</button>
      </div>
      <div class="choices">${g.cards.map((id,j)=>{
        const p=cards[id],color=['blue','red','gold','violet','teal','blue','violet','teal','gold','teal','blue','prism'][id.charCodeAt(0)-65]
        const desc=describe(g,p),tag=duration(p,hand,true)
        return `<button class="choice ${color}" data-act="pick" data-n="${j}" title="${esc(p.category)} · ${esc(tag)} · ${esc(desc)}">
          <span class="ordinal">${j+1}</span><div class="illustration">${this.image(p.icon)}</div>
          <b>${esc(p.name)}</b><em>${esc(tag)}</em><span class="description">${highlight(desc)}</span>
        </button>`
      }).join('')}</div>`
  }

  inventory(){
    const actor=this.game.mode==='duel'?this.game.team:this.game.players[0]
    const active=Object.keys(actor.mods)
    const last=actor.report
    const record=last?`<div class="report"><b>${esc(reportText.round(last.round,guns[last.gun].name,ammo[last.ammo].name))}</b>
      ${last.stats.parts.map((part,i)=>part.total?`<span>${esc(reportText.salvo(i+1,part.total,part.hits,this.game.amount(part.damage,1)))}</span>`:'').join('')}
      <span>${esc(reportText.damage(this.game.amount(last.stats.shield,1),this.game.amount(last.stats.loss,1),last.stats.mined))}</span></div>`:''
    return close()+heading(reportText.inventory)+record+`<div class="manual">${actor.supply?'<p class="level-tip">'+esc(reportText.supply(actor.supply))+'</p>':''}
      ${actor.bore?'<p class="level-tip">'+esc(reportText.bore)+'</p>':''}
      ${active.map(id=>{
        const p=cards[id]
        const term=duration(p,actor)
        return `<div>${this.image(p.icon)}<p><b>${esc(p.name)} · ${esc(term)}</b><br>${esc(activeEffect(this.game,p,actor))}</p></div>`
      }).join('')||'<p class="level-tip">'+esc(reportText.empty)+'</p>'}
      </div>${active.some(id=>capped.includes(id))?'<p class="map-note">'+esc(reportText.cap(active.filter(id=>capped.includes(id)).map(id=>cards[id].name)))+'</p>':''}
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
  }

  pause() {
    const {game:g,log}=this
    const list=Object.keys(g.mode==='duel'?g.team.mods:g.players[0].mods)
    const buffs='<div class="actions">'+button('inventory',reportText.view(list.length),'star')+'</div>'
    return close()+heading(reportText.paused)+`
      <div class="kicker">${esc(caption(g))} · ${esc(hud.round(g.round))}</div>
      <p class="level-tip">${esc(g.level.hint)}</p>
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
      <div class="actions">${button('close',dialogText.resume,'play','primary')}</div>
      ${warning(log)}`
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
      <p class="map-note">${esc(radioText.license)}<br>${esc(radioText.credits)}</p>
      <p class="listen-note map-note">${esc(radioText.muted)}</p>
      <div class="actions">${button('listen-fire',radioText.cannon)}${button('listen-impact',radioText.impact)}${button('close',dialogText.back,'check','primary')}</div>`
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
        note(guideText.cruise))}
      ${topic(guideText.rare,
        note(guideText.chance))}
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
      <div class="map-tabs">${[0,1].map(i=>`<button data-act="page" data-n="${i}" aria-pressed="${i===this.page}">${esc(i?mapText.distant:mapText.near)}</button>`).join('')}</div>
      <div class="routes">
      ${zones.map((name,zone)=>`
        <div class="route" ${Math.floor(zone/3)===this.page?'':'hidden'} style="--place:var(--sky${zone})">
          <b><small>0${zone+1}</small>${esc(name)}</b>
          <div class="stages">
          ${levels.slice(zone*4,zone*4+4).map((l,i)=>{
            const id=zone*4+i
            const locked=!import.meta.DEV&&id>last
            const active=g.mode==='story' && id===g.index
            return `<button data-act="story" data-n="${id}" ${locked?'disabled':''} class="${active?'here':''}">
              <b>${locked ? icon('lock') : (l.boss ? this.image(8) : '')+(id+1)}</b>
              <span>${esc(l.name)}</span>${stars(log.stars[id])}
            </button>`
          }).join('')}
          </div>
        </div>`).join('')}
      </div>
      <div class="modes">
        <button class="voyage-entry" data-act="expedition">${this.image(13)}<span><b>${esc(dialogText.expedition)}</b><small>${esc(mapText.endless(log.voyage.wave+1))}</small></span></button>
        ${import.meta.DEV ? `<button data-act="range">${this.image(2)}<span><b>${esc(rangeText.barrage.name)}</b><small>${esc(labText.hint)}</small></span></button>` : ''}
        <button data-act="duel"><div class="pair"><img src="${this.art.captain0.src}" alt=""><img src="${this.art.captain1.src}" alt=""></div><span><b>${esc(duelText.name)}</b><small>${esc(mapText.duel)}</small></span></button>
      </div>
      <p class="map-note">${esc(mapText.exit)}</p>${warning(log)}`
  }

  result() {
    const g=this.game
    if(g.voyage){
      const won=!g.side
      const next=island(g.voyage.wave)
      return `<div class="winner"><img src="${this.art[won?'happy0':'dizzy0'].src}" alt=""></div>
        ${heading(won?g.level.boss?resultText.royal:resultText.island:resultText.defeat)}
        <p class="kicker">${esc(caption(g))} · ${esc(hud.rounds(g.round))}</p>
        ${damageRow(g.amount(g.players[0].stats.damage,1))}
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
    const final=g.index===levels.length-1
    const name=local ? resultText.winner(teams[g.side]) : won ? final ? resultText.complete : resultText.win : resultText.lost
    const call=won && !local && !final ? button('next',resultText.next,'arrow','primary') : button('retry',resultText.restart,'redo','primary')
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
      ${damageRow(String(record.damage))}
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
        ${won && !local && !final ? button('retry',resultText.replay,'redo') : ''}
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
