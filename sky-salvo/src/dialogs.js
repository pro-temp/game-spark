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
        ${max?'已达本岛上限':'火力 ×1.25'}<small>${max?'过岛后解锁':'升级 · '+forgeCost+' 砂'}</small>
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
      <div class="flag-wallet"><img src="${art.coin.src}" alt="鱼币">${h.coins}　单人模式同时只能装备 1 面王旗</div>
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
      <div class="book-heading">弹药 ${book.slice(0,ammo.length).filter(Boolean).length} / ${ammo.length}<small>常规弹用满 ${needed} 轮即可永久觉醒</small></div>
      <div class="tiles shells">${ammo.map(tile).join('')}</div>
      <div class="book-heading">主炮 ${book.slice(ammo.length).filter(Boolean).length} / ${guns.length-1}<small>单人模式下命中敌堡或岩石即计 1 轮</small></div>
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
      <p class="level-tip">普通岛可先连攻 2 轮再挨敌方反击；每第 5 岛为王堡，敌方每轮反击，但开局免费补齐稀有炮和稀有弹。</p>
      <p class="level-tip">破岩或命中敌堡均可赚星砂，完成委托额外 +16 砂。每前进 1 岛，敌堡血量提高 25%；升级引擎仅在远征生效。</p>
      ${!stage.boss?'<p class="map-note">自动巡航会代为配装、瞄准并开火，不花鱼币/星砂/星潮；随时点顶部海图接管。</p>':''}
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
      <div class="dock-caption">${this.catchUp?'返航 +'+this.catchUp+' 鱼币 · ':''}${rate?'渔船每 3 分钟带回 '+rate+' 鱼币（最多存 4 小时）':'通关战役第 1 关即可派出离线捕鱼船'}</div>
      ${g.voyage?this.foundry():''}
      <div class="shipyard">${facilities.map((f,i)=>{
        const n=h[f.key],cost=price(f,n),max=n===f.max
        return `<button class="facility" data-act="upgrade" data-n="${i}" ${max||cost>h.coins?'disabled':''}>
          ${this.image(f.icon)}<b>${f.name}<small> ${n}/${f.max}</small></b>
          <span>${max?f.effect(n):f.effect(n+1)}</span>
          <strong>${max?'满级':coin+cost}</strong></button>`
      }).join('')}</div>
      <div class="dock-mid"><button data-act="book"><img src="${art.evo5.src}" alt="">图鉴 ${h.book.filter(Boolean).length}/${h.book.length} ›</button>
        <div class="dock-caption">设施显示升级后的累计加成 · 招财铃已响 ${h.bells%3}/3 次（第 3 响伤害 +50%）</div></div>
      <div class="crew-heading"><b>星潮大招</b><div><i style="width:${h.energy}%"></i></div>${h.energy} / 100</div>
      <div class="crew">${surges.map((a,i)=>`<button data-act="captain" data-n="${i}" aria-pressed="${i===h.captain}" style="--tint:${a.color}">
        <img src="${art['mate'+i].src}" alt=""><b>${a.name}</b><span>${a.desc}</span></button>`).join('')}</div>
      <div class="dock-caption">穿门、命中敌堡或破岩均可充能；满 100 点即可激活星潮，开火时消耗、整轮有效。</div>
      <div class="actions">${canArm?button('surge',armed?'取消激活':'激活 · '+current.name,'star','primary'):''}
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
      `<p class="level-tip">${a.name} · ${fire.counts.join(' ＋ ')} 发${fire.gun===30?'（两座副炮各同步打一份）':''}，同轮无论连开几炮只算 1 次冷却。<br>${ammoInfo(g.team,fire.kind)}</p>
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
        <button data-act="port">引擎 Lv.${g.voyage.rank}　星砂 ${g.voyage.dust}　${g.voyage.dust>=forgeCost&&g.voyage.rank<g.voyage.wave+4?'可升级':'补给'} ›</button></div>`:''}
      ${this.mounts()}
      <div class="draft-section"><b>选 1 张强化</b><span>${g.level.ruler?'弱点 · '+g.level.ruler.hint+'（触发后伤害 ×1.85）':(g.wind?'风力 '+Math.abs(g.wind)+(g.wind>0?' →':' ←'):'无风')+'　'+g.gates.filter(x=>x.factor).map(x=>'×'+x.factor).join('　')}</span>
        ${g.port&&g.port.energy===100?`<button data-act="surge" class="ignite" aria-pressed="${hand.surge>=0}"><img src="${this.art['mate'+g.port.captain].src}" alt="">${hand.surge>=0?'已激活':'星潮就绪'}</button>`:''}
        <button class="secondary" data-act="redraw" ${hand.redrawn||!hand.redrawCount?'disabled':''}>${icon('redo')}${hand.redrawn?'已换牌':'换 '+hand.redrawCount+' 张'}</button>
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
      <span>破盾 ${this.game.amount(last.stats.shield,1)} · 伤血 ${this.game.amount(last.stats.loss,1)} · 破岩 ${last.stats.mined} 格</span></div>`:''
    return close()+heading('本局强化')+record+`<div class="manual">${actor.supply?'<p class="level-tip">本轮额外弹量 +'+actor.supply+' 发</p>':''}
      ${actor.bore?'<p class="level-tip">透岩钻头 · 本轮所有炮弹可穿透第 1 块岩石</p>':''}
      ${active.map(id=>{
        const p=cards[id]
        const term=duration(p,actor)
        return `<div>${this.image(p.icon)}<p><b>${p.name} · ${term}</b><br>${activeEffect(this.game,p,actor)}</p></div>`
      }).join('')||'<p class="level-tip">暂无持续生效的强化</p>'}
      </div>${active.some(id=>capped.includes(id))?'<p class="map-note">'+active.filter(id=>capped.includes(id)).map(id=>'「'+cards[id].name+'」').join('、')+'的追加伤害合计每轮上限为敌堡满血的 8%。</p>':''}
      <div class="actions">${button('close','返回','check','primary')}</div>`
  }

  pause() {
    const {game:g,log}=this
    const list=Object.keys(g.mode==='duel'?g.team.mods:g.players[0].mods)
    const buffs='<div class="actions">'+button('inventory','齐射记录与强化 · '+list.length,'star')+'</div>'
    return close()+heading('已暂停')+`
      <div class="kicker">${caption(g)} · 第 ${g.round} 轮</div>
      <p class="level-tip">${g.level.hint}</p>
      ${g.level.ruler?`<p class="objectives">王堡弱点 · ${g.level.ruler.name}：${g.level.ruler.hint}，触发后本轮后续伤害 ×1.85。</p>`:''}
      ${g.mode==='story' ? '<p class="objectives">三星条件：'+g.level.par+' 轮内获胜，且己方剩余血量 ≥50%</p>' : ''}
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
      <div>${this.image(a.icon)}<p><b>${a.name}</b>　${ammoTier(i)?tiers[ammoTier(i)]+' · 仅用 1 轮':a.cooldown?'冷却 '+a.cooldown+' 轮':'无冷却'}<br>${a.info}</p></div>`)
    const gates=list(Object.values(gateTypes),g=>`<div><b style="color:${g.color};flex:none">${g.label}</b><p>${g.info}</p></div>`)
    return close()+heading('玩法指南')+`
      <div class="manual first-steps">
        <div>${this.image(0)}<p><b>1　挑主炮与强化</b><br>每轮选 1 张强化卡，不满意可免费换 1 次牌。第 1 关直接发射会自动赠送护盾。</p></div>
        <div>${this.image(8)}<p><b>2　点门瞄准，再调射程</b><br>点击金门或绿门可快速对准高度；点「发射」上方预估条看落点（绿=命中、橙=撞岩、黄=打空）。</p></div>
        <div>${this.image(4)}<p><b>3　开火与时机助攻</b><br>炮弹升空后，指针划入金色区时点按可增伤；敌方开火时点按可为己方加护盾。</p></div>
      </div>
      <div class="topics">
      ${page('弹药怎么搭配？',note('岩石挡路时，先用钻地弹或爆破弹开道，下轮换连珠弹/流星弹吃满倍率。拿到某弹药专属强化会立即解除其冷却。')+weapons)}
      ${page('功能门与水晶效果',note('一发炮弹可连续穿过多个门叠加效果。橙色火晶可连锁引爆；击碎浮岛底部蓝晶可令整座浮岛坠落。')+gates)}
      ${page('弹量与炮型换算',
        note('每种弹药有基础弹仓（常规上限 100 发），再按炮型比例装填到每炮（四舍五入）：')+
        note('单联：每炮取 40% 弹仓，单发威力 ×3。<br>双联：每炮取 60% 弹仓，单发威力 ×1（如 50 发变 30+30；弹仓 +8 后变 35+35，共多 10 发）。<br>三联：每炮取 80% 弹仓，单发威力 ×0.5。')+
        note('切至「逐炮」可为每炮单独调路线；同轮无论连开几炮只算 1 次冷却。预估数字按主弹道估算，实际命中取决于散布与破岩进度。'))}
      ${page('强化时长与护盾规则',
        note('「本局有效」持续至本关结束；「1/2 层」最多叠加 2 次；「仅限本轮」下轮自动失效。')+
        note('护盾优先抵挡伤害，加盾和回血百分比均按满血计算（护盾上限为满血 35%）。点「强化」可查已拿卡牌与上轮战报。')+
        note('战役三星条件：获胜、达到目标轮数、剩余生命 ≥50%。'))}
      ${page('助攻、喵港与星潮',
        note('单人每轮飞行可点 1 次助战条：己方命中金区伤害 +25%、鱼币 +8、能量 +6；敌方回合命中金区获 6.5% 护盾（错过金区也有保底奖励）。')+
        note('赚鱼币可在喵港永久升级设施、切换星潮大招。能量满 100 可激活星潮（开火前可随时取消）。常规弹累计有效使用 5 轮即永久觉醒。')+
        note('双人对决采用公平开局，不带入任何喵港加成。'))}
      ${page('星砂远征与自动巡航',
        note('在海图进入无尽远征：普通岛可连攻 2 轮再挨反击；每 5 岛一组，第 4 岛是宝礁、第 5 岛是王堡。命中王堡弱点可令本轮后续伤害 ×1.85。')+
        note('100 星砂升 1 级远征引擎（伤害 ×1.25，最多领先已破岛数 4 级）；65 星砂补齐本轮空缺的稀有炮与稀有弹。')+
        note('自动巡航会一路代打至王堡前，不消耗货币和星潮，随时点海图接管。战败保留全部星砂和鱼币，可在本岛重试。'))}
      ${page('稀有装备抽取概率',
        note('每轮发牌独立判定：第 4 炮位有 7.5% 概率出稀有炮（金色各 2%，彩色各 0.5%），第 6 弹位有 9% 概率出稀有弹（金色各 2.5%，彩色各 0.5%），均仅限本轮使用。远征王堡首轮必定补齐。'))}
      ${page('城堡等级说明',
        note('头像角标数字为城堡等级，仅由满血上限决定，掉血或加盾不会降级。')+
        '<div class="forts">'+ranks.map((min,i)=>`<div><img src="${this.art['fort'+i+'-1'].src}" alt="${i+1} 级城堡"><b>${min ? min+'+' : '初始'}</b></div>`).join('')+'</div>')}
      ${page('快捷键一览',
        note('Q / W / E / R 选炮　1–8 选强化　1–6 选弹药<br>方向键调瞄准　A / D 移视角　G 看落点<br>F 切换逐炮/连开　空格 发射 / 助攻 / 格挡<br>B 打开喵港　S 激活/取消星潮　Esc 暂停/返回'))}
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
