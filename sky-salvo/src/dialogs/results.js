import {
  page, hud, salvoText, dialogText, bookText, reportText, resultText, treasureText,
  tideText, escapeHTML as esc
} from '../copy.js'
import { teams, ammo } from '../content.js'
import { guns } from '../armory.js'
import { icon } from '../icons.js'
import { jackpot } from '../hud.js'
import { island } from '../voyage.js'
import { rounds as treasureRounds } from '../treasure.js'
import { lampCount } from '../tides.js'
import { flags } from '../banners.js'
import { evolutions } from '../mastery.js'
import { button, heading, warning, stars, caption } from './markup.js'
import { berth, foundry } from './harbor.js'

function damageRow(g,art,n){
  const digits=g.amount(n,1)
  if(n<=g.displayLimits[1])return '<div class="damage-row">'+esc(dialogText.damage)+'<b>'+digits+'</b></div>'
  return `<details class="damage-receipt">
    <summary>${jackpot(art)}<span>${esc(salvoText.exact)} ${icon('down')}</span></summary>
    <p>${esc(salvoText.actual(digits))}</p></details>`
}

function evolved(g,art){
  const n=g.awakening
  return n===undefined?'':`<button class="unlocked-flag" data-act="book">
      <img src="${art['evo'+n].src}" alt="">${esc(bookText.unlocked(ammo[n].name,evolutions[n].name))}</button>`
}

function flagCall(g,art){
  return g.newFlag?`<button data-act="flags" class="unlocked-flag"><img src="${art['ruler'+g.theme].src}" alt="">${esc(bookText.newFlag(flags[g.theme].name))}</button>`:''
}

function bounty({game:g,art,log}){
  const t=treasureText,{locks,record,reports}=g.raid
  const title=locks===treasureRounds?t.all:locks?t.done:t.noLoot
  return `<div class="ship-trophy"><img src="${art.galleon.src}" alt="">${heading(title)}
        ${record?`<b>${esc(t.newRecord)}</b>`:''}</div>
      ${damageRow(g,art,g.team.stats.damage)}
      <p class="ship-earn"><img src="${art.coin.src}" alt="">${esc(t.payout(locks,g.loot))}</p>
      <div class="ship-totals">${reports.map(({target,hits,prize,damage,gun,ammo:kind},i)=>`<details>
        <summary><b>${icon(prize?'check':'lock')}${esc(target.name)}</b>
          <span>${esc(prize?t.prize(prize):t.missed(target.goal-hits))}</span>
          <strong>${g.damageDigits(damage)}</strong>${icon('down')}</summary>
        <p>${esc(reportText.round(i+1,guns[gun].name,ammo[kind].name))}<br>${esc(t.report(hits,damage))}</p>
      </details>`).join('')}</div>
      ${evolved(g,art)}
      <div class="actions">${button('map',dialogText.map,'map')}${button('port',page.port,'star')}
        ${button('treasure',t.again,'redo','primary')}</div>${warning(log)}`
}

function finale({game:g,art,log}){
  const d=g.tide,t=tideText
  const won=g.side===0
  const wave=log.voyage.wave
  const cause=g.last.spell?t.why[d.spell]:t.defend
  return `<div class="final-title" style="background-image:url('${art.eclipse.src}')">
        <img src="${art[won?'happy0':'ruler8'].src}" alt="">
        ${heading(won?t.clear:t.lost)}
        ${won?stars(g.stars):''}
      </div>
      <p class="kicker">${esc(t.summary(d.extinguished,lampCount,g.round))}</p>
      ${damageRow(g,art,g.players[0].stats.damage)}
      <div class="summary"><div><b>${d.counters}</b>${esc(t.intercepts)}</div>
        <div><b>${d.saved}</b>${esc(t.saved)}</div><div><b>+${g.loot}</b>${esc(dialogText.coin)}</div></div>
      ${flagCall(g,art)}${evolved(g,art)}
      ${won?`<div class="beyond">
        <b>${esc(t.chart)}</b>
        <p>${g.dust?`<strong>${esc(t.firstPrize(g.dust))}</strong>`:''}${esc(t.onward)}</p></div>
        <div class="actions">${button('map',dialogText.map,'map')}${button('expedition',t.forge,'star')}
        ${button('voyage',wave?t.resume(wave+1):t.sail,'arrow','primary')}</div>`:
        `<p class="level-tip">${esc(cause)}</p>
        <div class="actions">${button('map',dialogText.map,'map')}${button('port',page.port,'star')}
          ${button('retry',resultText.restart,'redo','primary')}</div>`}
      ${warning(log)}`
}

export function result(dialog){
  const {game:g,art,log}=dialog
  if(g.level.dragon)return finale(dialog)
  if(g.raid)return bounty(dialog)
  if(g.voyage){
    const won=!g.side
    const next=island(g.voyage.wave)
    return `<div class="winner"><img src="${art[won?'happy0':'dizzy0'].src}" alt=""></div>
        ${heading(won?g.level.boss?resultText.royal:resultText.island:resultText.defeat)}
        <p class="kicker">${esc(caption(g))} · ${esc(hud.rounds(g.round))}</p>
        ${damageRow(g,art,g.players[0].stats.damage)}
        <div class="summary haul-summary"><div><b>${g.players[0].stats.best}</b>${esc(resultText.max)}</div>
        <div><b>+${g.dust}</b>${esc(dialogText.dust)}</div><div><b>+${g.loot}</b>${esc(dialogText.coin)}</div></div>
        ${flagCall(g,art)}${evolved(g,art)}<p class="dock-caption">${esc(g.newOrder?resultText.order:won?resultText.advance:resultText.retained)}</p>
        ${foundry(dialog)}
        <div class="actions">${button('map',dialogText.map,'map')}${button('port',page.port,'star')}
        ${button('voyage',won?resultText.nextIsland(next.name):resultText.challenge,'arrow','primary')}</div>${warning(log)}`
  }
  const local=g.mode==='duel'
  const won=g.side===0 || local
  const record=local ? g.team.stats : g.players[0].stats
  const name=local ? resultText.winner(teams[g.side]) : won ? resultText.win : resultText.lost
  const call=won && !local ? button('next',resultText.next,'arrow','primary') : button('retry',resultText.restart,'redo','primary')
  const portrait=(won?'happy':'dizzy')+(local?g.side:0)
  const confetti=won && log.motion ? '<div class="confetti">'+Array.from({length:37},(_,i)=>
    '<i style="left:'+(i*67%97)+'%;animation-delay:'+(i*.237%1.4).toFixed(2)+'s"></i>').join('')+'</div>' : ''
  let verdict
  if (local) verdict=resultText.duel(g.round)
  else if (!won) verdict=g.level.hint
  else verdict=resultText.goals(g.level.par)
  return `
      ${confetti}
      <div class="winner"><img src="${art[portrait].src}" alt=""></div>
      ${heading(name)}
      <p class="kicker">${esc(caption(g))}</p>
      ${won && !local ? stars(g.stars) : ''}
      <p class="verdict">${esc(verdict)}</p>
      ${damageRow(g,art,record.damage)}
      <div class="summary">
        <div><b>${g.round}</b>${esc(resultText.rounds)}</div>
        <div><b>${record.shots}</b>${esc(resultText.shots)}</div>
        <div><b>${record.hits}</b>${esc(resultText.hits)}</div>
        <div><b>${record.best}</b>${esc(resultText.best)}</div>
      </div>
      ${g.port?`<div class="haul">${esc(resultText.loot(g.loot))} ${berth(dialog)}</div>`:''}
      ${flagCall(g,art)}${evolved(g,art)}
      <div class="actions">
        ${button('map',dialogText.map,'map')}
        ${won && !local ? button('retry',resultText.replay,'redo') : ''}
        ${call}
      </div>${warning(log)}`
}
