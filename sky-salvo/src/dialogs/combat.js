import {
  page, hud, salvoText, dialogText, draftText, reportText, voyageText, resultText, treasureText,
  tideText, labText, escapeHTML as esc
} from '../copy.js'
import { teams, ammo, gateTypes, ammoTier } from '../content.js'
import { cards } from '../cards.js'
import { guns, types, tiers, loadout } from '../armory.js'
import { mountBadge } from '../turrets.js'
import { perkImage } from '../card-art.js'
import { icon } from '../icons.js'
import { surges } from '../harbor.js'
import { forgeCost } from '../voyage.js'
import { jackpotFactor } from '../treasure.js'
import { lampCount, overflowRate, shieldLimit } from '../tides.js'
import { describe, duration, ammoInfo, activeEffect, ownedFace, capped, tagFor } from '../descriptions.js'
import { button, heading, close, highlight, image } from './markup.js'
import { berth } from './harbor.js'

const tones=['blue','red','gold','violet','teal','blue','violet','teal','gold','teal','blue','prism']

function mounts({game:g,current,art}){
  const p=g.team
  const rare=ammo[p.rare]
  const gun=guns[p.gun]
  const draft=current==='draft',on=rare&&p.aim.ammo===p.rare
  const slots=p.hand.length+Number(draft&&!!rare)
  return `<div class="gun-list ${p.hand.length===4?'four':''}" style="--slots:${slots}">
      ${p.hand.map((id,i)=>{
        const a=guns[id]
        return `<button data-act="gun" class="guncard tier${a.tier}" data-n="${id}" aria-pressed="${id===p.gun}" title="${esc(a.info)}">
         <img src="${a.tier?art['crest'+id].src:mountBadge(id,art)}" alt=""><div><small>${esc(draftText.keys[i])} · ${esc(types[a.mount])}</small><b>${esc(a.name)}</b></div></button>`
      }).join('')}
      ${draft&&rare?`<button class="guncard rare-choice tier${ammoTier(p.rare)}" data-act="draft-ammo" aria-pressed="${on}"
        aria-label="${esc(on?draftText.putBack(ammo[g.draftAmmo].name):draftText.chooseRare(rare.name))}" title="${esc(rare.info)}">
        ${image(art,rare.icon)}<div><small>${esc(on?draftText.equipped:draftText.equip)}</small><b>${esc(rare.name)}</b></div></button>`:''}
    </div>
    <div class="gun-detail"><b>${esc(draftText.power(gun.name,gun.id===8?6:[0,3,1,.5][gun.mount]))}</b>　${esc(gun.info)}</div>
      ${rare?`<div class="gift">${image(art,rare.icon)}${esc(draftText.rare(rare.name,rare.info))}</div>`:''}`
}

export function armory(dialog){
  const {game:g}=dialog
  const a=ammo[g.team.aim.ammo]
  const fire=loadout(g)
  return close()+heading(page.mount)+mounts(dialog)+
    `<p class="level-tip">${esc(draftText.loadout(a.name,fire.counts.join(' ＋ '),fire.gun===30?draftText.wings:''))}<br>${esc(ammoInfo(g.team,fire.kind))}</p>
      <div class="actions">${button('close',hud.aim,'check','primary')}</div>`
}

function spellReport(g){
  const d=g.tide,t=tideText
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

export function intent({game:g,current,art}){
  const d=g.tide,t=tideText
  const name=g.level.dragon?t.phase(d.stage+1,t.phases[d.stage]):t.shifts[d.form]
  const [headline,detail]=d.spell?spellReport(g):['',t.route[d.form]]
  if(current==='draft')return `<button class="tide-order" data-act="tactics" title="${esc(t.help)}">
      <img alt="" src="${art[g.level.boss?'ruler'+g.theme:'eye'].src}">
      <strong>${esc(headline||name)}</strong><span>${esc(detail)}</span>
      ${icon('info')}</button>`
  return `<button class="tide-order" data-act="tactics">
      <img alt="" src="${art[g.level.boss?'ruler'+g.theme:'eye'].src}">
      <b>${esc(name)}${g.level.dragon?`<small>${esc(t.lamps(lampCount-d.extinguished))}</small>`:''}</b>
      ${headline?`<strong>${esc(headline)}</strong>`:''}<span>${esc(detail)}</span>
      ${icon('info')}</button>`
}

export function tactics({game:g,art}){
  const d=g.tide,t=tideText
  return close()+heading(d.spell?t.help:t.routes)+`
      ${g.level.dragon?`<div class="tactics-crown"><img alt="" src="${art.ruler8.src}">
        <b>${esc(t.phase(d.stage+1,t.phases[d.stage]))}<small>${esc(t.lamps(lampCount-d.extinguished))}</small></b>
        <div class="lanterns">${Array.from({length:lampCount},(_,i)=>`<img class="${i<d.extinguished?'out':''}" alt="" src="${art.lamp.src}">`).join('')}</div></div>`:''}
      <div class="manual">
        ${d.spell?`<div><img src="${art.eye.src}" alt="">
          <p><b>${esc(spellReport(g)[0])}</b><br>${highlight(t.counter(d.instruction,d.goal))}
          <small>${esc(t[d.spell])}</small></p></div>`:''}
        <div>${image(art,1)}<p><b>${esc(t.shifts[d.form])}</b>　${esc(t.route[d.form])}</p></div>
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

export function draft(dialog){
  const {game:g,art,expanded}=dialog
  const who=g.mode==='duel'?teams[g.side]:g.voyage?hud.island(g.index+1):g.level.name
  const hand=g.team
  return `<div class="draft-head">
      <button class="secondary" data-act="map" aria-label="${esc(dialogText.map)}">${icon('map')}</button>
      ${heading(draftText.turn(who,g.round))}
      ${berth(dialog)}
      <button class="secondary" data-act="pause" aria-label="${esc(dialogText.pause)}">${icon('pause')}</button></div>
      ${g.voyage?`<div class="order"><b>★ ${esc(g.orderDone?salvoText.complete:draftText.order(g.level.order.label))}</b>
        ${g.level.boss?'':'<button data-act="cruise" title="'+esc(draftText.cruise)+'">'+esc(voyageText.cruise)+' »</button>'}
        <button data-act="port">${esc(draftText.engine(g.voyage.dust,g.voyage.dust>=forgeCost&&g.voyage.rank<g.voyage.wave+4?draftText.upgrade:draftText.supply))}</button></div>`:''}
      ${g.raid?`<div class="order ship-order"><b>${icon('lock')}${esc(treasureText.order(g.raid.target.name,g.raid.target.goal,g.raid.factor*jackpotFactor))}</b>
        <span>${esc(treasureText.prize(g.raid.target.prize))}</span></div>`:''}
      ${g.tide?intent(dialog):''}
      ${mounts(dialog)}
      ${g.level.ruler?`<div class="draft-weak">${esc(draftText.weakness(g.level.ruler.hint))}</div>`:''}
      <div class="draft-section"><b>${esc(draftText.choose)}</b>
        <button class="explain" data-act="explain" aria-expanded="${expanded}">${icon('info')}<span>${esc(expanded?draftText.brief:draftText.details)}</span></button>
        ${g.port&&g.port.energy===100?`<button data-act="surge" class="ignite" aria-pressed="${hand.surge>=0}" title="${esc(surges[g.port.captain].name)}"><img src="${art['mate'+g.port.captain].src}" alt="">${esc(hand.surge>=0?draftText.disarm:draftText.arm)}</button>`:''}
        <button class="secondary" data-act="redraw" ${hand.redrawn||!hand.redrawCount?'disabled':''}>${icon('redo')}${esc(hand.redrawn?draftText.redrawn:draftText.reroll)}</button>
      </div>
      <div class="draft-extra">${esc(g.wind?hud.wind(Math.abs(g.wind),g.wind>0?'→':'←'):draftText.calm)}　${g.gates.filter(x=>x.factor).map(x=>esc(gateTypes[x.type].label)+' ×'+x.factor).join('　')}</div>
      <div class="choices">${g.cards.map((id,j)=>{
        const p=cards[id],color=tones[id.charCodeAt(0)-65]
        const {value,condition,detail:desc}=describe(g,p)
        const term=duration(p,hand,true),tag=tagFor(p,hand)
        const cost=['A02','A07','A12','C12','J10'].includes(id)
        return `<button class="choice ${color}" data-act="pick" data-n="${j}" aria-label="${esc(p.name)} · ${esc(term)} · ${esc(desc)}">
          <span class="ordinal">${j+1}</span><span class="illustration"><img alt="" src="${perkImage(p,art)}"></span>
          ${tag?`<small class="badge">${esc(tag)}</small>`:''}
          <span class="benefit">${highlight(value)}</span>
          <span class="trigger${cost?' cost':''}">${esc(condition)}</span>
          <b>${esc(p.name)}</b><em>${esc(term)}</em><span class="description">${highlight(desc)}</span>
        </button>`
      }).join('')}</div>`
}

export function inventory({game:g,art}){
  const actor=g.mode==='duel'?g.team:g.players[0]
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
          <summary><img alt="" src="${perkImage(card,art)}">
            <span>${highlight(main)}<small>${esc(when)}</small></span>
            <em>${esc(duration(card,actor))}</em>${icon('down')}</summary>
          <p><b>${esc(card.name)}</b>　${esc(activeEffect(g,card,actor))}${capped.includes(id)?' '+esc(t.cap):''}</p>
        </details>`
      }).join('')||`<p class="level-tip">${esc(t.empty)}</p>`}
      </div><div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
}

export function lab({game:g}){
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
