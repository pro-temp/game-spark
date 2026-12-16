import { levels, zones, teams, ammo, gateTypes, ranks, ammoTier } from './content.js'
import { cards } from './cards.js'
import { guns, types, tiers, loadout } from './armory.js'
import { mountBadge } from './turrets.js'
import { icon } from './icons.js'
import { el } from './hud.js'
import { unlocked } from './progress.js'

const button=(action,caption,symbol,theme='secondary')=>`
  <button class="${theme}" data-act="${action}">${symbol?icon(symbol):''}${caption}</button>`
const heading=title=>'<h1 id="dialog-title">'+title+'</h1>'
const close=()=>'<button class="close bead" data-act="close" aria-label="关闭">'+icon('cross')+'</button>'
const warning=log=>log.writable ? '' : '<p class="warning">浏览器未开启存储。进度只保留到当前页面关闭。</p>'
const stars=count=>'<div class="stars">'+[1,2,3].map(i=>'<i class="'+(count>=i?'lit':'')+'">'+icon('star')+'</i>').join('')+'</div>'
const caption=(g)=>g.mode==='story' ? '第 '+(g.index+1)+' 关　'+g.level.name : g.level.name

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
    if(id==='map')this.page=game.mode==='story'?Math.floor(game.index/12):Math.floor(game.theme/3)
    this.stack.push(id)
    el('hud').inert=true
    el('shade').hidden=false
    this.draw()
  }

  draw() {
    this.node.className='dialog-'+this.current
    this.node.innerHTML=this[this.current]()
    this.node.scrollTop=0
    this.node.setAttribute('tabindex','-1')
    this.node.focus({preventScroll:true})
  }

  mounts(){
    const g=this.game,p=g.team
    const rare=ammo[p.rare]
    const gun=guns[p.gun]
    return `<div class="gun-list ${p.hand.length===4?'four':''}">
      ${p.hand.map((id,i)=>{
        const a=guns[id]
        return `<button data-act="gun" class="guncard tier${a.tier}" data-n="${id}" aria-pressed="${id===p.gun}">
         <img src="${a.tier?this.art['crest'+id].src:mountBadge(id)}" alt=""><div><small>${'QWER'[i]} · ${types[a.mount]} ${a.mount===1?'重击':a.mount+' 炮'}</small><b>${a.name}</b></div></button>`
      }).join('')}
    </div>
    <div class="gun-detail"><b>${gun.name} · 单发 ×${gun.id===8?6:[0,3,1,.5][gun.mount]}</b>　${gun.info}</div>
    ${rare?`<div class="gift">${this.image(rare.icon)}本轮额外弹药 · ${rare.name}　${rare.info}</div>`:''}`
  }

  armory(){
    const {game:g}=this
    const a=ammo[g.team.aim.ammo]
    const fire=loadout(g)
    return close()+heading('选择主炮')+this.mounts()+
      `<p class="level-tip">${a.name} · ${fire.counts.join(' ＋ ')} 发起始弹${fire.gun===30?'，两座副炮同步':''}。一轮共用一次冷却。</p>
      <div class="actions">${button('close','瞄准','check','primary')}</div>`
  }

  draft(){
    const g=this.game
    const who=g.mode==='duel'?teams[g.side]:g.level.name
    const hand=g.team
    const tag=c=>c.max>1?(hand.mods[c.id]||0)+1+' / 2 层':c.ammo>=0?'专精 · 就绪':c.term
    const slot=guns[hand.hand[guns[hand.gun].mount-1]].name
    return `<div class="draft-head">
      <button class="secondary" data-act="map">${icon('map')}海图</button>
      ${heading('第 '+g.round+' 轮 · '+who)}
      <button class="secondary" data-act="pause">${icon('pause')}暂停</button></div>
      ${this.mounts()}
      <div class="draft-section"><b>选 1 张强化</b><span>${g.wind?'风力 '+Math.abs(g.wind)+(g.wind>0?' →':' ←'):'无风'}　${g.gates.filter(x=>x.factor).map(x=>'×'+x.factor).join('　')}</span>
        <button class="secondary" data-act="redraw" ${hand.redrawn||!hand.redrawCount?'disabled':''}>${icon('redo')}${hand.redrawn?'已换新':'换 '+hand.redrawCount+' 张'}</button>
      </div>
      <div class="choices">${g.cards.map((id,j)=>{
        const p=cards[id],color=['blue','red','gold','violet','teal','blue','violet','teal','gold','teal','blue','prism'][id.charCodeAt(0)-65]
        return `<button class="choice ${color}" data-act="pick" data-n="${j}" title="${p.category} · ${p.term} · ${p.desc}">
          <span class="ordinal">${j+1}</span><div class="illustration">${this.image(p.icon)}</div>
          <b>${p.name}</b><em>${tag(p)}</em><span class="description">${id==='I07'?'下轮保留'+slot+'，其余普通炮照常抽取':id==='I10'?'立刻将'+slot+'换成另一门同联装普通炮':p.desc}</span>
        </button>`
      }).join('')}</div>`
  }

  inventory(){
    const actor=this.game.mode==='duel'?this.game.team:this.game.players[0]
    const active=Object.keys(actor.mods)
    const last=actor.report
    const record=last?`<div class="report"><b>第 ${last.round} 轮 · ${guns[last.gun].name} × ${ammo[last.ammo].name}</b>
      ${last.stats.parts.map((part,i)=>part.total?`<span>第 ${i+1} 炮　${part.total} 发　${part.hits} 命中　${part.damage} 伤害</span>`:'').join('')}
      <span>共削盾 ${last.stats.shield}　伤城 ${last.stats.loss}　清岩 ${last.stats.mined} 格</span></div>`:''
    return close()+heading('本局强化')+record+`<div class="manual">${actor.supply?'<p class="level-tip">本轮临时补给 ＋'+actor.supply+' 发</p>':''}
      ${active.map(id=>{
        const p=cards[id]
        const term=actor.timers[id]?'剩 '+actor.timers[id]+' 轮':p.max>1?actor.mods[id]+' 层':p.term
        return `<div>${this.image(p.icon)}<p><b>${p.name} · ${term}</b><br>${p.desc}</p></div>`
      }).join('')||'<p class="level-tip">本轮暂无持续强化</p>'}
      </div><div class="actions">${button('close','返回','check','primary')}</div>`
  }

  pause() {
    const {game:g,log}=this
    const list=Object.keys(g.mode==='duel'?g.team.mods:g.players[0].mods)
    const buffs='<div class="actions">'+button('inventory','齐射记录与强化 · '+list.length,'star')+'</div>'
    return close()+heading('已暂停')+`
      <div class="kicker">${caption(g)} · 第 ${g.round} 轮</div>
      <p class="level-tip">${g.level.hint}</p>
      ${g.mode==='story' ? '<p class="objectives">三星目标　'+g.level.par+' 轮内取胜，剩余耐久至少 50%</p>' : ''}
      ${buffs}
      <div class="switches">
        ${[['sound','音效'],['music','音乐'],['motion','镜头动效']].map(([key,label])=>`
          <button data-act="${key}" aria-pressed="${log[key]}">${label}<span></span></button>`).join('')}
      </div>
      <div class="actions">
        ${button('map','海图','map')}${button('retry','重开','redo')}${button('help','玩法','info')}
      </div>
      <div class="actions">${button('close','继续战斗','play','primary')}</div>
      ${warning(log)}`
  }

  help() {
    return close()+heading('船长手册')+`
      <p class="level-tip">拖动小地图侦察，点门对准高度，拖动战场调整弹道。虚线表示各炮中线，穿门会变色。先攻破对方城堡就赢！</p>
      <p class="level-tip">单联蓄力重击，双联与三联可一键打完或逐炮改线。每轮只计算一次冷却。选到弹药专精，对应弹种立即就绪。主炮和弹药独立加抽，稀有炮每轮 7.5%，稀有弹 9%，只在本轮生效。</p>
      <p class="level-tip">每门金炮 2%，每种金弹 2.5%。彩色炮或弹每件均为 0.5%。金色和彩色主炮出现在第四格，稀有弹在第六格。</p>
      <div class="manual">${ammo.map((a,i)=>`
        <div>${this.image(a.icon)}<p><b>${a.name}</b>　${a.info}${ammoTier(i)?' '+tiers[ammoTier(i)]+'限定。':a.cooldown ? ' 冷却 '+a.cooldown+' 轮。' : ' 随时可用。'}</p></div>`).join('')}
      </div>
      <p class="level-tip">岩壁上的橙色火晶会连锁爆炸。摧毁浮岛底部的蓝晶，岛体就会坠落。</p>
      <div class="manual">${Object.values(gateTypes).map(g=>`
        <div><b style="color:${g.color};flex:none">${g.label}</b><p>${g.info}</p></div>`).join('')}</div>
      <p class="level-tip">头像角标是城堡等级，由最大耐久决定。受损和护盾不会改变等级。</p>
      <div class="forts">${ranks.map((min,i)=>`<div><img src="${this.art['fort'+i+'-1'].src}" alt="${i+1} 级城堡"><b>${min ? min+'+' : '初始'}</b></div>`).join('')}</div>
      <p class="level-tip">每轮选一张强化，可整手换新一次。首关直接发射自动领盾。过关得 1 星，在目标轮数内获胜、保留至少一半耐久各加 1 星。</p>
      <p class="key-help">A / D 侦察　方向键调整　Q/W/E/R 选炮　1–6 选弹　1–8 强化　F 逐炮　空格发射　Esc 暂停</p>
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
        ${import.meta.DEV ? `<button data-act="range">${this.image(2)}<span><b>弹雨试射场</b><small>×50 · 三图无冷却</small></span></button>` : ''}
        <button data-act="duel"><div class="pair"><img src="${this.art.captain0.src}" alt=""><img src="${this.art.captain1.src}" alt=""></div><span><b>双人对决</b><small>同屏轮流出手</small></span></button>
      </div>
      <p class="map-note">选择新航线会结束当前对局</p>${warning(log)}`
  }

  result() {
    const g=this.game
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
    else verdict='击破敌堡 · '+g.level.par+' 轮内取胜 · 剩余耐久 ≥ 50%'
    return `
      ${confetti}
      <div class="winner"><img src="${this.art[portrait].src}" alt=""></div>
      ${heading(name)}
      <p class="kicker">${caption(g)}</p>
      ${won && !local ? stars(g.stars) : ''}
      <p class="verdict">${verdict}</p>
      <div class="summary">
        <div><b>${g.round}</b>战斗轮数</div>
        <div><b>${record.shots}</b>发射总数</div>
        <div><b>${record.hits}</b>命中弹数</div>
        <div><b>${record.best}</b>单轮最多</div>
      </div>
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
