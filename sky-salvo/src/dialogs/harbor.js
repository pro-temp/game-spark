import { page, dialogText, portText, facilityText, voyageText, bookText, escapeHTML as esc } from '../copy.js'
import { ammo } from '../content.js'
import { guns } from '../armory.js'
import { icon } from '../icons.js'
import { canUpgrade, facilities, fishRate, price, surges } from '../harbor.js'
import { magnitude, forgeCost, crateCost } from '../voyage.js'
import { awarded, costs, flags as banners, voyageFlags } from '../banners.js'
import { evolutions, gunIndex, needed } from '../mastery.js'
import { button, heading, close, warning, highlight, image } from './markup.js'

export function berth({game:g,art,current,catchUp}){
  const h=g.port
  if(!h)return ''
  if(current==='draft')return `<button class="berth ${canUpgrade(h)?'afford':''}" data-act="port" aria-label="${esc(page.portTip)} · ${h.coins} ${esc(dialogText.coin)}">
      <img src="${art.coin.src}" alt="">${h.coins}<b>${esc(page.port)}</b></button>`
  const last=g.players[0].report
  const payout=catchUp?portText.catch(catchUp):last?portText.last(last.stats.haul.coins):''
  return `<button class="berth ${canUpgrade(h)?'afford':''}" data-act="port">
      <img src="${art.coin.src}" alt="${esc(dialogText.coin)}">${h.coins}<b>${esc(canUpgrade(h)?portText.upgrade:page.port)}</b>
      ${payout?`<small>${esc(payout)}</small>`:''}</button>`
}

export function foundry({game:g,art,log}){
  const v=log.voyage
  const max=v.rank>=v.wave+4
  const active=g.voyage&&g.canEquip
  const locked=g.voyage&&!active&&g.phase!=='result'
  const full=g.team.hand.length===4&&g.team.rare>=0
  return `<div class="foundry">
      <div>${image(art,13)}<span>${esc(dialogText.dust)} <b>${v.dust}</b><small>${esc(voyageText.engine(v.rank,v.rank<42?Number((1.25**v.rank).toFixed(2)):magnitude(1,v.rank)))}</small></span></div>
      <button class="secondary" data-act="forge" ${max||locked||v.dust<forgeCost?'disabled':''}>
        ${esc(max?voyageText.limit:voyageText.power)}<small>${esc(max?voyageText.locked:voyageText.upgrade(forgeCost))}</small>
      </button>
      ${active?`<button class="secondary" data-act="cargo" ${full||v.dust<crateCost?'disabled':''}>
        ${esc(full?voyageText.full:voyageText.cargo)}<small>${esc(full?voyageText.turn:voyageText.price(crateCost))}</small>
      </button>`:''}
    </div>`
}

export function flags({log,art}){
  const h=log.port
  return close()+heading(portText.flags)+`
      <div class="flag-book">
      ${banners.map((f,i)=>{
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

function picture(art,book,i){
  if(i>=ammo.length)return art['crest'+(i-ammo.length+1)].src
  return evolutions[i]&&book[i]>=needed?art['evo'+i].src:art['icon'+ammo[i].icon].src
}

export function entry({entryId:index,log,art}){
  const {book}=log.port
  const level=book[index]
  const unlocked=level>=needed
  const skill=evolutions[index]
  const item=index<ammo.length?ammo[index]:guns[index-ammo.length+1]
  return `<img src="${picture(art,book,index)}" alt="">
        <div><b>${esc(item.name)} · ${esc(level?bookText.used(level):bookText.missing)}</b>
          <p>${esc(item.info)}</p>${skill?`<strong>${esc(unlocked?bookText.ready:bookText.progress(level,needed))} · ${esc(skill.name)}　${esc(skill.effect)}</strong>`:''}
        </div>`
}

export function book(dialog){
  const {log,art,entryId}=dialog
  const {book}=log.port
  const tile=(a,i)=>`<button data-act="entry" data-n="${i}" class="${book[i]?'collected':''}" aria-pressed="${i===entryId}" title="${esc(bookText.tile(a.name,book[i]))}">
      <img src="${picture(art,book,i)}" alt="${esc(a.name)}">${i<evolutions.length?`<small>${book[i]>=needed?'★':book[i]+'/'+needed}</small>`:''}</button>`
  return close()+heading(dialogText.book)+`
      <div class="entry-detail" aria-live="polite">${entry(dialog)}</div>
      <div class="book-heading">${esc(bookText.ammo(book.slice(0,ammo.length).filter(Boolean).length,ammo.length))}<small>${esc(bookText.wake(needed))}</small></div>
      <div class="tiles shells">${ammo.map(tile).join('')}</div>
      <div class="book-heading">${esc(bookText.guns(book.slice(ammo.length).filter(Boolean).length,guns.length-1))}<small>${esc(bookText.hit)}</small></div>
      <div class="tiles guns">${guns.slice(1).map(a=>tile(a,gunIndex(a.id))).join('')}</div>
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
}

export function port(dialog){
  const {game:g,log,art,catchUp}=dialog,h=log.port
  const rate=fishRate(log)
  const current=surges[h.captain]
  const canArm=g.canEquip&&h.energy===100
  const armed=g.canEquip&&g.team.surge>=0
  const hint=h.energy<100?portText.charge:armed?portText.armed:canArm?portText.ready:portText.nextSurge
  const coin='<img src="'+art.coin.src+'" alt="'+esc(dialogText.coin)+'">'
  return close()+`<div class="dock-head">${heading(portText.title)}
      <div class="balance">${coin}${h.coins}</div>
      <button class="secondary flag-tab" data-act="flags">${h.flag<0?icon('star'):'<img src="'+art['ruler'+h.flag].src+'" alt="">'}${esc(h.flag<0?portText.flag:banners[h.flag].name)}</button></div>
      <div class="dock-caption">${esc(catchUp?portText.fish(catchUp):'')}${esc(rate?portText.rate(rate):portText.fishLocked)}</div>
      ${g.voyage?foundry(dialog):''}
      <div class="shipyard">${facilities.map((f,i)=>{
        const n=h[f.key],cost=price(f,n),max=n===f.max
        const from=f.effect(n),to=max?from:f.effect(n+1)
        const label=max?f.name+' · '+to+' · '+portText.max:facilityText.upgrade(f.name,from,to,cost)
        return `<button class="facility" data-act="upgrade" data-n="${i}" aria-label="${esc(label)}" ${max||cost>h.coins?'disabled':''}>
          ${f.key==='sail'?coin:image(art,f.icon)}<b>${esc(f.name)}<small> ${n}/${f.max}</small></b>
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
