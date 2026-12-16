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
  <button class="${theme}" data-act="${action}">${symbol?icon(symbol):''}${caption}</button>`
const heading=title=>'<h1 id="dialog-title">'+title+'</h1>'
const close=()=>'<button class="close bead" data-act="close" aria-label="关闭">'+icon('cross')+'</button>'
const warning=log=>log.writable ? '' : '<p class="warning">浏览器未开启存储。进度只保留到当前页面关闭。</p>'
const stars=count=>'<div class="stars">'+[1,2,3].map(i=>'<i class="'+(count>=i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</div>'
const highlight=s=>s.replace(/(?:×?\d[\d,.]*%?\s*→\s*)?×?\d[\d,.]*%?/g,n=>'<strong>'+n+'</strong>')
const damageRow=digits=>'<div class="damage-row">总伤害<b>'+digits+'</b></div>'
const caption=(g)=>g.voyage?'第 '+(g.index+1)+' 岛　'+g.level.name:g.mode==='story' ? '第 '+(g.index+1)+' 关　'+g.level.name : g.level.name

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
    const payout=this.catchUp?'返航 +'+this.catchUp:last?'上轮 +'+last.stats.haul.coins:''
    return `<button class="berth ${canUpgrade(h)?'afford':''}" data-act="port">
      <img src="${this.art.coin.src}" alt="鱼币">${h.coins}<b>${canUpgrade(h)?'喵港升级':'喵港'}</b>
      ${payout?`<small>${payout}</small>`:''}</button>`
  }

  foundry(){
    const {voyage:v}=this.log,g=this.game
    const max=v.rank>=v.wave+4
    const active=g.voyage&&g.canEquip
    const locked=g.voyage&&!active&&g.phase!=='result'
    const full=g.team.hand.length===4&&g.team.rare>=0
    return `<div class="foundry">
      <div>${this.image(13)}<span>星砂 <b>${v.dust}</b><small>引擎 Lv.${v.rank} · ×${v.rank<42?Number((1.25**v.rank).toFixed(2)):magnitude(1,v.rank)}</small></span></div>
      <button class="secondary" data-act="forge" ${max||locked||v.dust<forgeCost?'disabled':''}>
        ${max?'已达本岛上限':'火力 ×1.25'}<small>${max?'过岛后解锁':'锻造 · '+forgeCost+' 砂'}</small>
      </button>
      ${active?`<button class="secondary" data-act="cargo" ${full||v.dust<crateCost?'disabled':''}>
        ${full?'已配齐':'补齐稀有装备'}<small>${full?'本轮限定':'补给 · '+crateCost+' 砂'}</small>
      </button>`:''}
    </div>`
  }

  flags(){
    const {log,art}=this,h=log.port
    return close()+heading('六海王旗')+`
      <div class="flag-book">
      ${flags.map((f,i)=>{
        const owned=awarded(log,i),n=h.flags[i],max=n===costs.length
        return `<div class="banner ${owned?'':'sealed'}">
          <img src="${art['ruler'+i].src}" alt="">
          <div><b>${f.name}</b>${owned?'<span>'+('★'.repeat(n))+'</span>':icon('lock')}
            <p>${f.effect(n)}</p></div>
          ${owned?`<div class="flag-controls">
            <button data-act="raise" data-n="${i}" aria-pressed="${h.flag===i}">${h.flag===i?'收旗':'升旗'}</button>
            <button data-act="improve" data-n="${i}" ${max||h.coins<costs[n]?'disabled':''}>${max?'满星':'升星 '+costs[n]}</button></div>`:
            `<strong>通关战役 ${(i+1)*4} 或远征 ${(i+1)*5} 岛</strong>`}
        </div>`
      }).join('')}</div>
      <div class="flag-wallet"><img src="${art.coin.src}" alt="鱼币">${h.coins}　单人模式一次只能升一面旗</div>
      <div class="summary"><div><b>${h.turns}</b>齐射轮数</div><div><b>${h.surges}</b>星潮爆发</div>
        <div><b>${h.chain}</b>最高连穿</div><div><b>${h.perfect}</b>完美助攻</div></div>
      <div class="actions">${button('close','返回','check','primary')}</div>${warning(log)}`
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
        <div><b>${item.name} · ${level?'已用 '+level+' 轮':'未收录'}</b>
          <p>${item.info}</p>${skill?`<strong>${unlocked?'★ 已觉醒':'觉醒进度 '+level+'/'+needed} · ${skill.name}　${skill.effect}</strong>`:''}
        </div>`
  }

  book(){
    const {book}=this.log.port
    const tile=(a,i)=>`<button data-act="entry" data-n="${i}" class="${book[i]?'collected':''}" aria-pressed="${i===this.entryId}" title="${a.name} · ${book[i]} 轮">
      <img src="${this.picture(i)}" alt="${a.name}">${i<evolutions.length?`<small>${book[i]>=needed?'★':book[i]+'/'+needed}</small>`:''}</button>`
    return close()+heading('舰队图鉴')+`
      <div class="entry-detail" aria-live="polite">${this.entry()}</div>
      <div class="book-heading">弹药 ${book.slice(0,ammo.length).filter(Boolean).length} / ${ammo.length}<small>每种常规弹用满 ${needed} 轮，永久觉醒</small></div>
      <div class="tiles shells">${ammo.map(tile).join('')}</div>
      <div class="book-heading">主炮 ${book.slice(ammo.length).filter(Boolean).length} / ${guns.length-1}<small>单人打中敌堡或打碎岩石才算，每轮记一次</small></div>
      <div class="tiles guns">${guns.slice(1).map(a=>tile(a,gunIndex(a.id))).join('')}</div>
      <div class="actions">${button('close','返回','check','primary')}</div>`
  }

  evolved(){
    const n=this.game.awakening
    return n===undefined?'':`<button class="unlocked-flag" data-act="book">
      <img src="${this.art['evo'+n].src}" alt="">${ammo[n].name}觉醒 · ${evolutions[n].name}　›</button>`
  }

  flagCall(){
    const g=this.game
    return g.newFlag?`<button data-act="flags" class="unlocked-flag"><img src="${this.art['ruler'+g.theme].src}" alt="">新王旗 · ${flags[g.theme].name}　›</button>`:''
  }

  expedition(){
    const v=this.log.voyage
    const stage=island(v.wave)
    const start=v.wave-v.wave%5
    return close()+`<div class="star-chart" style="background-image:url('${this.art.voyage.src}')">
        ${heading('星砂远征')}<strong>${zones[stage.theme]} · 第 ${v.wave+1} 岛</strong>
      </div>
      <div class="voyage-path">${[0,1,2,3,4].map(i=>{
        const id=start+i,l=island(id)
        return `<div class="${id===v.wave?'now':id<v.wave?'past':''}">
          <div>${id<v.wave?icon('check'):l.boss?`<img src="${this.art['ruler'+l.theme].src}" alt="${l.ruler.name}">`:this.image(l.prize?3:13)}</div>
          <b>${id+1} · ${l.name}</b></div>`
      }).join('')}</div>
      ${this.foundry()}
      <p class="level-tip">普通岛上你能连打两轮。每逢第 5 岛，王堡每轮都会还击，开局送一门稀有炮和一种稀有弹。</p>
      <p class="level-tip">打碎岩石或打中敌堡就赚星砂，完成委托再赚 16 颗。每前进一岛，敌堡的血量倍率就提高 25%。升级引擎只在远征生效。</p>
      ${!stage.boss?'<p class="map-note">巡航会帮你选装备、瞄准和开火，不花钱也不用星潮。点海图就能接手。</p>':''}
      <div class="actions">${!stage.boss?button('cruise','巡航到王堡','fast'):''}${button('voyage','出航 · '+stage.name,'play','primary')}</div>
      <p class="map-note">出航会结束当前对局，失败可从本岛重试 · 已完成 ${v.orders} 次委托</p>${warning(this.log)}`
  }

  port(){
    const {game:g,log,art}=this,h=log.port
    const rate=fishRate(log)
    const current=surges[h.captain]
    const canArm=g.canEquip&&h.energy===100
    const armed=g.canEquip&&g.team.surge>=0
    const coin='<img src="'+art.coin.src+'" alt="鱼币">'
    return close()+`<div class="dock-head">${heading('白爪喵港')}
      <div class="balance">${coin}${h.coins}</div>
      <button class="secondary flag-tab" data-act="flags">${h.flag<0?icon('star'):'<img src="'+art['ruler'+h.flag].src+'" alt="">'}${h.flag<0?'王旗':flags[h.flag].name}</button></div>
      <div class="dock-caption">${this.catchUp?'返航 +'+this.catchUp+' 鱼币 · ':''}${rate?'渔船每 3 分钟带回 '+rate+' 鱼币，最多累积 4 小时':'打赢战役第一关就能派出渔船，离线也能捕鱼'}</div>
      ${g.voyage?this.foundry():''}
      <div class="shipyard">${facilities.map((f,i)=>{
        const n=h[f.key],cost=price(f,n),max=n===f.max
        return `<button class="facility" data-act="upgrade" data-n="${i}" ${max||cost>h.coins?'disabled':''}>
          ${this.image(f.icon)}<b>${f.name}<small> ${n}/${f.max}</small></b>
          <span>${max?f.effect(n):f.effect(n+1)}</span>
          <strong>${max?'满级':coin+cost}</strong></button>`
      }).join('')}</div>
      <div class="dock-mid"><button data-act="book"><img src="${art.evo5.src}" alt="">图鉴 ${h.book.filter(Boolean).length}/${h.book.length} ›</button>
        <div class="dock-caption">上方显示升级后的效果。招财铃已响 ${h.bells%3}/3 次，第三响伤害加 50%。</div></div>
      <div class="crew-heading"><b>星潮搭档</b><div><i style="width:${h.energy}%"></i></div>${h.energy} / 100</div>
      <div class="crew">${surges.map((a,i)=>`<button data-act="captain" data-n="${i}" aria-pressed="${i===h.captain}" style="--tint:${a.color}">
        <img src="${art['mate'+i].src}" alt=""><b>${a.name}</b><span>${a.desc}</span></button>`).join('')}</div>
      <div class="dock-caption">穿门、打中敌堡或打碎岩石都能攒能量。攒满 100 点就能点燃星潮，开火时扣除，整轮有效。</div>
      <div class="actions">${canArm?button('surge',armed?'撤回星潮':'点燃 · '+current.name,'star','primary'):''}
      ${button('close','返回','check',canArm?'secondary':'primary')}</div>${warning(log)}`
  }

  mounts(){
    const g=this.game,p=g.team
    const rare=ammo[p.rare]
    const gun=guns[p.gun]
    return `<div class="gun-list ${p.hand.length===4?'four':''}">
      ${p.hand.map((id,i)=>{
        const a=guns[id]
        return `<button data-act="gun" class="guncard tier${a.tier}" data-n="${id}" aria-pressed="${id===p.gun}">
         <img src="${a.tier?this.art['crest'+id].src:mountBadge(id,this.art)}" alt=""><div><small>${'QWER'[i]} · ${types[a.mount]} ${a.mount===1?'重击':a.mount+' 炮'}</small><b>${a.name}</b></div></button>`
      }).join('')}
    </div>
    <div class="gun-detail"><b>${gun.name} · 每颗威力 ×${gun.id===8?6:[0,3,1,.5][gun.mount]}</b>　${gun.info}</div>
    ${rare?`<div class="gift">${this.image(rare.icon)}这轮可选${rare.name}　${rare.info}</div>`:''}`
  }

  armory(){
    const {game:g}=this
    const a=ammo[g.team.aim.ammo]
    const fire=loadout(g)
    return close()+heading('选择主炮')+this.mounts()+
      `<p class="level-tip">${a.name} · ${fire.counts.join(' ＋ ')} 发${fire.gun===30?'，两座副炮各打一份':''}。不管开几炮，都只算用了一次弹药。<br>${ammoInfo(g.team,fire.kind)}</p>
      <div class="actions">${button('close','瞄准','check','primary')}</div>`
  }

  draft(){
    const g=this.game
    const who=g.mode==='duel'?teams[g.side]:g.voyage?'第 '+(g.index+1)+' 岛':g.level.name
    const hand=g.team
    return `<div class="draft-head">
      <button class="secondary" data-act="map">${icon('map')}海图</button>
      ${this.berth()}
      ${heading('第 '+g.round+' 轮 · '+who)}
      <button class="secondary" data-act="pause">${icon('pause')}暂停</button></div>
      ${g.voyage?`<div class="order"><b>★ ${g.orderDone?'委托已完成':g.level.order.label+' · +16 砂'}</b>
        ${g.level.boss?'':'<button data-act="cruise" title="自动选装、瞄准和开火，不消耗星潮和货币">巡航到王堡 »</button>'}
        <button data-act="port">引擎 Lv.${g.voyage.rank}　星砂 ${g.voyage.dust}　${g.voyage.dust>=forgeCost&&g.voyage.rank<g.voyage.wave+4?'可锻造':'补给'} ›</button></div>`:''}
      ${this.mounts()}
      <div class="draft-section"><b>选 1 张强化</b><span>${g.level.ruler?'弱点 · '+g.level.ruler.hint+'，接下来伤害 ×1.85':(g.wind?'风力 '+Math.abs(g.wind)+(g.wind>0?' →':' ←'):'无风')+'　'+g.gates.filter(x=>x.factor).map(x=>'×'+x.factor).join('　')}</span>
        ${g.port&&g.port.energy===100?`<button data-act="surge" class="ignite" aria-pressed="${hand.surge>=0}"><img src="${this.art['mate'+g.port.captain].src}" alt="">${hand.surge>=0?'已点燃':'星潮就绪'}</button>`:''}
        <button class="secondary" data-act="redraw" ${hand.redrawn||!hand.redrawCount?'disabled':''}>${icon('redo')}${hand.redrawn?'已换新':'换 '+hand.redrawCount+' 张'}</button>
      </div>
      <div class="choices">${g.cards.map((id,j)=>{
        const p=cards[id],color=['blue','red','gold','violet','teal','blue','violet','teal','gold','teal','blue','prism'][id.charCodeAt(0)-65]
        const desc=describe(g,p),tag=duration(p,hand,true)
        return `<button class="choice ${color}" data-act="pick" data-n="${j}" title="${p.category} · ${tag} · ${desc}">
          <span class="ordinal">${j+1}</span><div class="illustration">${this.image(p.icon)}</div>
          <b>${p.name}</b><em>${tag}</em><span class="description">${highlight(desc)}</span>
        </button>`
      }).join('')}</div>`
  }

  inventory(){
    const actor=this.game.mode==='duel'?this.game.team:this.game.players[0]
    const active=Object.keys(actor.mods)
    const last=actor.report
    const record=last?`<div class="report"><b>第 ${last.round} 轮 · ${guns[last.gun].name} × ${ammo[last.ammo].name}</b>
      ${last.stats.parts.map((part,i)=>part.total?`<span>第 ${i+1} 炮　${part.total} 发　${part.hits} 命中　${this.game.amount(part.damage,1)} 伤害</span>`:'').join('')}
      <span>打掉 ${this.game.amount(last.stats.shield,1)} 点护盾、${this.game.amount(last.stats.loss,1)} 点血，打碎 ${last.stats.mined} 格岩石</span></div>`:''
    return close()+heading('本局强化')+record+`<div class="manual">${actor.supply?'<p class="level-tip">这轮额外多装 '+actor.supply+' 发</p>':''}
      ${actor.bore?'<p class="level-tip">晶锥钻地 · 这轮每颗弹都能穿过第一块岩石</p>':''}
      ${active.map(id=>{
        const p=cards[id]
        const term=duration(p,actor)
        return `<div>${this.image(p.icon)}<p><b>${p.name} · ${term}</b><br>${activeEffect(this.game,p,actor)}</p></div>`
      }).join('')||'<p class="level-tip">还没有持续生效的强化</p>'}
      </div>${active.some(id=>capped.includes(id))?'<p class="map-note">'+active.filter(id=>capped.includes(id)).map(id=>'「'+cards[id].name+'」').join('、')+'的追加伤害合计每轮最多相当于敌堡满血的 8%。</p>':''}
      <div class="actions">${button('close','返回','check','primary')}</div>`
  }

  pause() {
    const {game:g,log}=this
    const list=Object.keys(g.mode==='duel'?g.team.mods:g.players[0].mods)
    const buffs='<div class="actions">'+button('inventory','齐射记录与强化 · '+list.length,'star')+'</div>'
    return close()+heading('已暂停')+`
      <div class="kicker">${caption(g)} · 第 ${g.round} 轮</div>
      <p class="level-tip">${g.level.hint}</p>
      ${g.level.ruler?`<p class="objectives">${g.level.ruler.name} · ${g.level.ruler.hint}。从命中那一刻起，这轮炮弹的伤害变为 1.85 倍。</p>`:''}
      ${g.mode==='story' ? '<p class="objectives">三星目标　'+g.level.par+' 轮内取胜，至少剩一半血</p>' : ''}
      ${buffs}
      ${g.port?`<div class="dock-mid">${g.canEquip?this.berth():''}<button data-act="book"><img src="${this.art.evo5.src}" alt="">舰队图鉴 ›</button></div>`:''}
      <div class="switches">
        ${[['sound','音效'],['music','音乐'],['motion','镜头动效']].map(([key,label])=>`
          <button data-act="${key}" aria-pressed="${log[key]}">${label}<span></span></button>`).join('')}
      </div>
      <div class="actions">
        ${button('map','海图','map')}${button('retry','重开','redo')}${button('help','玩法','info')}
        ${button('radio','调音台')}
      </div>
      <div class="actions">${button('close','继续战斗','play','primary')}</div>
      ${warning(log)}`
  }

  previewSound(){
    const muted=!this.log.sound||!this.log.soundVolume
    for(const button of this.node.querySelectorAll('[data-act^="listen-"]'))button.disabled=muted
    this.node.querySelector('.listen-note').hidden=!muted
  }

  radio(){
    const log=this.log
    const music=[['跟随海域','自动切换'],['Once Upon a Time','TAD'],['Hope','MintoDog'],['Determined Pursuit','Emma_MA']]
    return close()+heading('船舱调音台')+`
      <div class="mix-board">${[['music','配乐'],['sound','音效']].map(([key,label])=>{
        const level=log[key]?log[key+'Volume']:0
        return `<label>${label}<input type="range" data-volume="${key}Volume" value="${level}" min="0" max="100" style="--percent:${level}%"><output>${level}%</output></label>`
      }).join('')}</div>
      <div class="playlist">${music.map(([name,by],i)=>`<button data-act="song" data-n="${i}" aria-pressed="${log.song===i&&log.music}">
        ${this.image([13,6,8,11][i])}<span>${name}<small>${by}</small></span>${icon(log.song===i&&log.music?'check':'play')}</button>`).join('')}</div>
      <p class="map-note">配乐与音效均来自 OpenGameArt · CC0<br>Thimras、rubberduck、NenadSimic、Kenney、Kerzoven、artisticdude、JaggedStone、EZduzziteh</p>
      <p class="listen-note map-note">音效已静音，向右拖动音效滑块即可试听。</p>
      <div class="actions">${button('listen-fire','试听开炮')}${button('listen-impact','试听爆炸')}${button('close','返回','check','primary')}</div>`
  }

  help() {
    const page=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>'
    const note=text=>'<p class="level-tip">'+text+'</p>'
    const list=(items,render)=>'<div class="manual">'+items.map(render).join('')+'</div>'
    const weapons=list(ammo,(a,i)=>`
      <div>${this.image(a.icon)}<p><b>${a.name}</b>　${ammoTier(i)?tiers[ammoTier(i)]+' · 只能用一轮':a.cooldown?'用过后等 '+a.cooldown+' 轮':'每轮都能用'}<br>${a.info}</p></div>`)
    const gates=list(Object.values(gateTypes),g=>`<div><b style="color:${g.color};flex:none">${g.label}</b><p>${g.info}</p></div>`)
    return close()+heading('船长手册')+`
      <div class="manual first-steps">
        <div>${this.image(0)}<p><b>1　选炮和强化</b><br>每轮选一张强化。不喜欢这手牌，可以免费换一次。第一关直接开火，会自动送你护盾。</p></div>
        <div>${this.image(8)}<p><b>2　点门，再调射程</b><br>点金门或绿门来瞄准。点「发射」上方的数字看落点，绿点能打到敌堡，橙点会撞岩石，黄点会打空。</p></div>
        <div>${this.image(4)}<p><b>3　开火，打掉敌堡的血条</b><br>弹飞出去后，看准指针点金色区域，能让接下来的弹打得更疼。敌人开火时也可以点，给自己加盾。</p></div>
      </div>
      <div class="topics">
      ${page('怎么选弹药？',note('遇到挡路的岩石，先用钻地弹或爆破弹开个洞，下轮换连珠弹或流星弹。选到某种弹药的强化，那种弹药马上就能用。')+weapons)}
      ${page('各种门和水晶有什么用？',note('沿着同一条路线穿过好几扇门，就能把效果连起来。橙色的火晶能连着炸，打碎浮岛底部的蓝晶能让整座岛掉下来。')+gates)}
      ${page('多装 8 发，为什么能多打 10 发？',
        note('每种弹药都有一个弹仓。炮型决定每炮从弹仓里取多少发，四舍五入。通常最多能装 100 发。')+
        note('以连珠弹为例，原本有 50 发。双联炮每炮取 60%，两炮就是 30 + 30 发。弹仓加 8 发后，每炮变成 35 发，两炮就多打了 10 发。')+
        note('单联每炮取 40%，每颗有 3 倍威力。三联每炮取 80%，每颗威力减半。个别炮有自己的规则，点炮名就能看。')+
        note('切换到「逐炮」，就能给每一炮单独瞄准。一轮里无论打几炮，冷却只算一次。发射按钮上方的数字是沿瞄准线估出的弹量，实际命中还要看炮弹散得多开、岩石有没有被打穿。'))}
      ${page('强化能用多久？护盾怎么算？',
        note('「本局」到这场战斗结束为止。「1/2 层」表示还能再拿一次，拿两次就有两份效果。写着「只在这轮」的牌，下轮会失效。')+
        note('护盾先替城堡挡伤害。加盾和回血的百分比都按满血算。满血 10,000 点，获得 6% 护盾就是 600 点。护盾最多加到满血的 35%。')+
        note('点「强化」能看已经拿到的牌和上轮战报。战役获胜得一星，按时打赢、自己至少剩一半血各加一星。'))}
      ${page('怎么用助攻和星潮？',
        note('单人模式下，每边开火后都能点一次。己方点中金区，后面的炮弹伤害提高 25%，再送 8 鱼币和 6 点能量。敌方点中金区，自己加 6.5% 护盾。错过金区也有奖励。')+
        note('每轮都能赚鱼币，去喵港升级设施、挑选搭档。能量满 100 点时，点搭档就能点燃星潮。开火前还能撤回。每种常规弹打中敌堡或打碎岩石满 5 轮就会永久觉醒。')+
        note('双人对决双方都从零开始，喵港的加成不会带进去。'))}
      ${page('星砂远征和巡航怎么玩？',
        note('点海图进入远征。普通岛上，你能连续进攻两轮再挨一次反击。每组 5 座岛，第 4 座是宝礁，第 5 座是王堡。打中王堡的弱点，接下来的炮弹会更强。')+
        note('100 颗星砂能把引擎升一级，让远征里的炮弹伤害提高 25%。最多比已攻下的岛屿数高 4 级。花 65 颗能补齐这轮缺的稀有炮和稀有弹，每类六件机会均等。')+
        note('巡航帮你一直打到王堡前，途中不会花鱼币、星砂或星潮。点海图随时接手。失败后保留已赚的奖励，从当前岛再试。'))}
      ${page('稀有装备怎么获得？',
        note('每次发牌，第四个炮位有 7.5% 的机会出现稀有炮，第六个弹药位有 9% 的机会出现稀有弹。两者分开抽，可能同时出现，只能用一轮。')+
        note('每门金色炮出现的机会是 2%，每种金色弹是 2.5%。彩色炮或弹每件都是 0.5%。远征王堡第一轮会直接补齐这两格。'))}
      ${page('头像上的数字代表什么？',
        note('那是城堡等级，由城堡满血时的血量决定。掉血和加盾都不会改变等级。')+
        '<div class="forts">'+ranks.map((min,i)=>`<div><img src="${this.art['fort'+i+'-1'].src}" alt="${i+1} 级城堡"><b>${min ? min+'+' : '初始'}</b></div>`).join('')+'</div>')}
      ${page('键盘快捷键',
        note('Q / W / E / R 选炮　1–8 选强化　1–6 选弹药<br>方向键瞄准　A / D 看战场　G 看落点<br>F 切换逐炮　空格发射、助攻或格挡<br>B 喵港　S 点燃或撤回星潮　Esc 暂停或返回'))}
      </div>
      <div class="actions">${button('close','知道了','check','primary')}</div>`
  }

  map() {
    const {game:g,log}=this
    const last=unlocked(log)
    const total=log.stars.reduce((a,b)=>a+b,0)
    return close()+heading('喵堡齐射')+`
      <div class="map-record">${icon('star')}${total} / ${levels.length*3} <span>·</span> 最高单轮 ${log.best} 发</div>
      <div class="map-tabs">${[0,1].map(i=>`<button data-act="page" data-n="${i}" aria-pressed="${i===this.page}">${i?'远星航线　13–24':'群岛航线　1–12'}</button>`).join('')}</div>
      <div class="routes">
      ${zones.map((name,zone)=>`
        <div class="route" ${Math.floor(zone/3)===this.page?'':'hidden'} style="--place:var(--sky${zone})">
          <b><small>0${zone+1}</small>${name}</b>
          <div class="stages">
          ${levels.slice(zone*4,zone*4+4).map((l,i)=>{
            const id=zone*4+i
            const locked=!import.meta.DEV&&id>last
            const active=g.mode==='story' && id===g.index
            return `<button data-act="story" data-n="${id}" ${locked?'disabled':''} class="${active?'here':''}">
              <b>${locked ? icon('lock') : (l.boss ? this.image(8) : '')+(id+1)}</b>
              <span>${l.name}</span>${stars(log.stars[id])}
            </button>`
          }).join('')}
          </div>
        </div>`).join('')}
      </div>
      <div class="modes">
        <button class="voyage-entry" data-act="expedition">${this.image(13)}<span><b>星砂远征</b><small>第 ${log.voyage.wave+1} 岛 · 无尽</small></span></button>
        ${import.meta.DEV ? `<button data-act="range">${this.image(2)}<span><b>弹雨试射场</b><small>×50 · 三图无冷却</small></span></button>` : ''}
        <button data-act="duel"><div class="pair"><img src="${this.art.captain0.src}" alt=""><img src="${this.art.captain1.src}" alt=""></div><span><b>双人对决</b><small>同屏轮流出手</small></span></button>
      </div>
      <p class="map-note">选择新航线会结束当前对局</p>${warning(log)}`
  }

  result() {
    const g=this.game
    if(g.voyage){
      const won=!g.side
      const next=island(g.voyage.wave)
      return `<div class="winner"><img src="${this.art[won?'happy0':'dizzy0'].src}" alt=""></div>
        ${heading(won?g.level.boss?'王堡陷落':'夺岛成功':'整备再战')}
        <p class="kicker">${caption(g)} · ${g.round} 轮</p>
        ${damageRow(g.amount(g.players[0].stats.damage,1))}
        <div class="summary haul-summary"><div><b>${g.players[0].stats.best}</b>最多弹量</div>
        <div><b>+${g.dust}</b>星砂</div><div><b>+${g.loot}</b>鱼币</div></div>
        ${this.flagCall()}${this.evolved()}<p class="dock-caption">${g.newOrder?'★ 委托完成 · 已含 16 星砂':won?'攻下本岛，航线进度已推进':'已保留星砂和鱼币'}</p>
        ${this.foundry()}
        <div class="actions">${button('map','海图','map')}${button('port','喵港','star')}
        ${button('voyage',won?'下一岛 · '+next.name:'再挑战','arrow','primary')}</div>${warning(this.log)}`
    }
    const local=g.mode==='duel'
    const won=g.side===0 || local
    const record=local ? g.team.stats : g.players[0].stats
    const final=g.index===levels.length-1
    const name=local ? teams[g.side]+'获胜' : won ? final ? '全海域通关' : '攻城胜利' : '城堡失守'
    const call=won && !local && !final ? button('next','下一关','arrow','primary') : button('retry','再来一局','redo','primary')
    const portrait=(won?'happy':'dizzy')+(local?g.side:0)
    const confetti=won && this.log.motion ? '<div class="confetti">'+Array.from({length:37},(_,i)=>
      '<i style="left:'+(i*67%97)+'%;animation-delay:'+(i*.237%1.4).toFixed(2)+'s"></i>').join('')+'</div>' : ''
    let verdict
    if (local) verdict='第 '+g.round+' 轮决出胜负'
    else if (!won) verdict=g.level.hint
    else verdict='击破敌堡 · '+g.level.par+' 轮内取胜 · 至少剩一半血'
    return `
      ${confetti}
      <div class="winner"><img src="${this.art[portrait].src}" alt=""></div>
      ${heading(name)}
      <p class="kicker">${caption(g)}</p>
      ${won && !local ? stars(g.stars) : ''}
      <p class="verdict">${verdict}</p>
      ${damageRow(String(record.damage))}
      <div class="summary">
        <div><b>${g.round}</b>战斗轮数</div>
        <div><b>${record.shots}</b>发射总数</div>
        <div><b>${record.hits}</b>命中弹数</div>
        <div><b>${record.best}</b>单轮最多</div>
      </div>
      ${g.port?`<div class="haul">本局 +${g.loot} 鱼币 ${this.berth()}</div>`:''}
      ${this.flagCall()}${this.evolved()}
      <div class="actions">
        ${button('map','海图','map')}
        ${won && !local && !final ? button('retry','重玩','redo') : ''}
        ${call}
      </div>${warning(this.log)}`
  }
}

function drawLab(dialog){
  const g=dialog.game
  const option=(id,label,selected)=>'<option value="'+id+'" '+(id===selected?'selected':'')+'>'+label+'</option>'
  return close()+heading('试射配装')+`
    <div class="lab-select">
    <label>主炮<select id="test-gun">${guns.slice(1).map(a=>option(a.id,tiers[a.tier]+' · '+types[a.mount]+' '+a.name,g.team.gun)).join('')}</select></label>
    <label>弹药<select id="test-kind">${ammo.map((a,i)=>option(i,a.name,g.team.aim.ammo)).join('')}</select></label>
    <label>叠加强化<select id="test-card">${option('','保持现有强化','')}${Object.values(cards).map(a=>option(a.id,a.id+' · '+a.name)).join('')}</select></label>
    <label>弹仓<select id="test-base">${option(0,'训练弹量',Number(g.team.realStock))}${option(1,'实战弹量',Number(g.team.realStock))}</select></label></div>
    <div class="actions">${button('test-roll','按实战抽取','redo')}${button('test-apply','应用','check','primary')}</div>
    <div class="actions">${button('test-clean','清空强化','redo')}${button('inventory','已装备','info')}</div>`
}
