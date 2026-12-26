import {
  page, hud, dialogText, voyageText, reportText, archiveText, radioText, tracks, guideText,
  mapText, labText, rangeText, duelText, treasureText, tideText, escapeHTML as esc
} from '../copy.js'
import { levels, zones, ammo, gateTypes, ranks, ammoTier } from '../content.js'
import { tiers } from '../armory.js'
import { icon } from '../icons.js'
import { unlocked } from '../progress.js'
import { island, damageCap } from '../voyage.js'
import { zones as targets, jackpotFactor, spotFactor } from '../treasure.js'
import { overflowRate, shieldLimit } from '../tides.js'
import { button, heading, close, warning, stars, highlight, caption, image } from './markup.js'
import { berth, foundry } from './harbor.js'
import { intent } from './combat.js'

export function pause(dialog){
  const {game:g,log,art}=dialog
  const list=Object.keys(g.mode==='duel'?g.team.mods:g.players[0].mods)
  const buffs='<div class="actions">'+button('inventory',reportText.view(list.length),'star')+'</div>'
  return close()+heading(reportText.paused)+`
      <div class="kicker">${esc(caption(g))} · ${esc(hud.round(g.round))}</div>
      ${g.tide?'':`<p class="level-tip">${esc(g.level.hint)}</p>`}
      ${g.raid?`<p class="objectives">${esc(treasureText.loot(g.raid.target.name,g.raid.hits,g.raid.target.goal))}</p>`:''}
      ${g.tide?intent(dialog):''}
      ${g.level.ruler?`<p class="objectives">${esc(reportText.weak(g.level.ruler.name,g.level.ruler.hint))}</p>`:''}
      ${g.mode==='story' ? '<p class="objectives">'+esc(reportText.objectives(g.level.par))+'</p>' : ''}
      ${buffs}
      ${g.port?`<div class="dock-mid">${g.canEquip?berth(dialog):''}<button data-act="book"><img src="${art.evo5.src}" alt="">${esc(dialogText.book)} ›</button></div>`:''}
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

export function radio({log,art}){
  return close()+heading(radioText.title)+`
      <div class="mix-board">${[['music',radioText.music],['sound',reportText.sound]].map(([key,label])=>{
        const level=log[key]?log[key+'Volume']:0
        return `<label>${esc(label)}<input type="range" data-volume="${key}Volume" value="${level}" min="0" max="100" style="--percent:${level}%"><output>${level}%</output></label>`
      }).join('')}</div>
      <div class="playlist">${tracks.map(([name,by],i)=>`<button data-act="song" data-n="${i}" aria-pressed="${log.song===i&&log.music}">
        ${image(art,[13,6,8,11][i])}<span>${esc(name)}<small>${esc(by)}</small></span>${icon(log.song===i&&log.music?'check':'play')}</button>`).join('')}</div>
      <div class="audition">${[['fire','cannon','icon0'],['impact','impact','icon4'],['roar','roar','ruler8'],['bolt','bolt','icon10']].map(([key,label,picture])=>`<button data-act="listen-${key}"><img src="${art[picture].src}" alt="">${esc(radioText[label])}</button>`).join('')}</div>
      <p class="map-note">${esc(radioText.license)}<br>${esc(radioText.credits)}</p>
      <p class="listen-note map-note">${esc(radioText.muted)}</p>
      <div class="actions">${button('close',dialogText.back,'check','primary')}</div>`
}

export function help({art}){
  const topic=(title,body)=>'<details><summary>'+esc(title)+'</summary>'+body+'</details>'
  const note=text=>'<p class="level-tip">'+esc(text).replaceAll('\n','<br>')+'</p>'
  const list=(items,render)=>'<div class="manual">'+items.map(render).join('')+'</div>'
  const weapons=list(ammo,(a,i)=>`
      <div>${image(art,a.icon)}<p><b>${esc(a.name)}</b>　${esc(ammoTier(i)?guideText.limited(tiers[ammoTier(i)]):a.cooldown?guideText.cooldown(a.cooldown):guideText.ready)}<br>${esc(a.info)}</p></div>`)
  const gates=list(Object.values(gateTypes),g=>`<div><b style="color:${g.color};flex:none">${esc(g.label)}</b><p>${esc(g.info)}</p></div>`)
  return close()+heading(guideText.title)+`
      <div class="manual first-steps">
        <div>${image(art,0)}<p><b>${esc(guideText.step1)}</b><br>${esc(guideText.tip1)}</p></div>
        <div>${image(art,8)}<p><b>${esc(guideText.step2)}</b><br>${esc(guideText.tip2)}</p></div>
        <div>${image(art,4)}<p><b>${esc(guideText.step3)}</b><br>${esc(guideText.tip3)}</p></div>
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
        '<div class="forts">'+ranks.map((min,i)=>`<div><img src="${art['fort'+i+'-1'].src}" alt="${esc(hud.rank(i+1))}"><b>${min ? min+'+' : esc(guideText.initial)}</b></div>`).join('')+'</div>')}
      ${topic(guideText.keys,
        note(guideText.shortcuts))}
      </div>
      <div class="actions">${button('close',dialogText.confirm,'check','primary')}</div>`
}

export function map({game:g,log,art,page:tab}){
  const last=unlocked(log)
  const total=log.stars.reduce((a,b)=>a+b,0)
  return close()+heading(page.name)+`
      <div class="map-record">${icon('star')}${total} / ${levels.length*3} <span>·</span> ${esc(mapText.record(log.best))}</div>
      <div class="map-tabs">${[mapText.near,mapText.distant,mapText.deep].map((title,i)=>`<button data-act="page" data-n="${i}" aria-pressed="${i===tab}">${esc(title)}</button>`).join('')}</div>
      <div class="routes">
      ${zones.map((name,zone)=>`
        <div class="route" ${Math.floor(zone/3)===tab?'':'hidden'} style="--place:var(--sky${zone})">
          <b><small>0${zone+1}</small>${esc(name)}</b>
          <div class="stages">
          ${levels.slice(zone*4,zone*4+4).map((l,i)=>{
            const id=zone*4+i
            const locked=!import.meta.DEV&&id>last
            const active=g.mode==='story' && id===g.index
            const portrait=l.tide&&l.boss?`<img src="${art['ruler'+zone].src}" alt="">`:l.boss?image(art,8):''
            return `<button data-act="story" data-n="${id}" ${locked?'disabled':''} class="${active?'here':''}${l.dragon?' dragon-stage':''}">
              <b>${locked ? icon('lock') : portrait+(id+1)}</b>
              <span>${esc(l.name)}</span>${stars(log.stars[id])}
            </button>`
          }).join('')}
          </div>
        </div>`).join('')}
      </div>
      <div class="modes">
        <button class="voyage-entry" data-act="expedition">${image(art,13)}<span><b>${esc(dialogText.expedition)}</b><small>${esc(mapText.endless(log.voyage.wave+1))}</small></span></button>
        <button class="treasure-entry" data-act="galleon"><img src="${art.galleon.src}" alt=""><span><b>${esc(treasureText.name)}</b><small>${esc(treasureText.short)}</small></span></button>
        ${import.meta.DEV ? `<button data-act="range">${image(art,2)}<span><b>${esc(rangeText.barrage.name)}</b><small>${esc(labText.hint)}</small></span></button>` : ''}
        <button data-act="duel"><div class="pair"><img src="${art.captain0.src}" alt=""><img src="${art.captain1.src}" alt=""></div><span><b>${esc(duelText.name)}</b><small>${esc(mapText.duel)}</small></span></button>
      </div>
      <p class="map-note">${esc(mapText.exit)}</p>${warning(log)}`
}

export function expedition(dialog){
  const {log,art}=dialog
  const v=log.voyage
  const stage=island(v.wave)
  const start=v.wave-v.wave%5
  return close()+`<div class="star-chart" style="background-image:url('${art.voyage.src}')">
        ${heading(dialogText.expedition)}<strong>${esc(voyageText.location(zones[stage.theme],v.wave+1))}</strong>
      </div>
      <div class="voyage-path">${[0,1,2,3,4].map(i=>{
        const id=start+i,l=island(id)
        return `<div class="${id===v.wave?'now':id<v.wave?'past':''}">
          <div>${id<v.wave?icon('check'):l.boss?`<img src="${art['ruler'+l.theme].src}" alt="${esc(l.ruler.name)}">`:image(art,l.prize?3:13)}</div>
          <b>${id+1} · ${esc(l.name)}</b></div>`
      }).join('')}</div>
      ${foundry(dialog)}
      <p class="level-tip">${esc(voyageText.rhythm)}</p>
      <p class="level-tip">${esc(voyageText.rewards)}</p>
      ${!stage.boss?'<p class="map-note">'+esc(voyageText.cruiseTip)+'</p>':''}
      <div class="actions">${!stage.boss?button('cruise',voyageText.cruise,'fast'):''}${button('voyage',voyageText.sail(stage.name),'play','primary')}</div>
      <p class="map-note">${esc(voyageText.exit(v.orders))}</p>${warning(log)}`
}

export function galleon({log,art}){
  const t=treasureText,h=log.port
  const high=h.treasureBest
  const score=high>damageCap?`<details><summary>${damageCap} ${icon('down')}</summary>${high}</details>`:`<b>${high}</b>`
  return close()+`<div class="ship-cover" style="background-image:url('${art.honey.src}')">
        <img src="${art.galleon.src}" alt="">${heading(t.name)}
        <span>${esc(t.short)}</span>
      </div>
      <p class="level-tip">${esc(t.intro)}</p>
      <div class="ship-plan">${targets.map(({name,goal,prize},i)=>`<div>
        <small>${esc(hud.round(i+1))}</small>
        <b>${esc(t.focus(name,goal))}</b>
        <span>${icon('lock')} ×${jackpotFactor**(i+1)}</span>
        <em><img src="${art.coin.src}" alt="${esc(dialogText.coin)}">+${prize}</em>
      </div>`).join('')}</div>
      <p class="ship-rules">${highlight(t.rules(spotFactor,jackpotFactor))}</p>
      <p class="ship-rules">${esc(t.extra)}</p>
      ${h.runs?`<div class="ship-record">${esc(t.shortRecord)} ${score}<small>${esc(t.collected(h.locks,h.runs))}</small></div>`:''}
      <div class="actions">${button('close',dialogText.back,'map')}${button('treasure',t.enter,'play','primary')}</div>
      <p class="map-note">${esc(t.depart)}</p>${warning(log)}`
}
