import { levels, zones, teams, perks, ammo, gateTypes, ranks } from './content.js'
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

  draft() {
    const g=this.game
    const who=g.mode==='duel' ? teams[g.side] : '第 '+g.round+' 轮'
    return heading('选择强化')+`
      <p class="kicker">${who} · 选 1 张带入本场余下战斗</p>
      <div class="choices">
        ${g.cards.map((id,j)=>{
          const p=perks[id]
          return `<button class="choice ${p.color}" data-act="pick" data-n="${j}">
            <span class="ordinal">${j+1}</span><div class="illustration">${this.image(p.icon)}</div>
            <b>${p.name}</b><span class="description">${p.desc}</span>
          </button>`
        }).join('')}
      </div>`
  }

  pause() {
    const {game:g,log}=this
    const list=g.mode==='duel' ? g.team.perks : g.players[0].perks
    const buffs=list.length ? '<div class="perks">'+list.map(id=>'<span title="'+perks[id].desc+'">'+this.image(perks[id].icon)+perks[id].name+'</span>').join('')+'</div>' : ''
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
      <p class="level-tip">拖动小地图侦察，点门对准高度，拖动战场调整弹道。虚线表示中间一发，穿门会变色。先攻破对方城堡就赢！</p>
      <div class="manual">${ammo.map(a=>`
        <div>${this.image(a.icon)}<p><b>${a.name}</b>　${a.info}${a.cooldown ? ' 冷却 '+a.cooldown+' 轮。' : ' 随时可用。'}</p></div>`).join('')}
      </div>
      <p class="level-tip">岩壁上的橙色火晶会连锁爆炸。摧毁浮岛底部的蓝晶，岛体就会坠落。</p>
      <div class="manual">${Object.values(gateTypes).map(g=>`
        <div><b style="color:${g.color};flex:none">${g.label}</b><p>${g.info}</p></div>`).join('')}</div>
      <p class="level-tip">头像角标是城堡等级，由最大耐久决定。受损和护盾不会改变等级。</p>
      <div class="forts">${ranks.map((min,i)=>`<div><img src="${this.art['fort'+i+'-1'].src}" alt="${i+1} 级城堡"><b>${min ? min+'+' : '初始'}</b></div>`).join('')}</div>
      <p class="level-tip">每轮结束时选一项强化。过关得 1 星，在目标轮数内获胜、保留至少一半耐久各加 1 星。</p>
      <p class="key-help">A / D 侦察　方向键调整　1–5 选弹　1–3 强化　空格发射　Esc 暂停</p>
      <div class="actions">${button('close','知道了','check','primary')}</div>`
  }

  map() {
    const {game:g,log}=this
    const last=unlocked(log)
    const total=log.stars.reduce((a,b)=>a+b,0)
    return close()+heading('喵堡齐射')+`
      <div class="map-record">${icon('star')}${total} / 36 <span>·</span> 最高单轮 ${log.best} 发</div>
      <div class="routes">
      ${zones.map((name,zone)=>`
        <div class="route">
          <b><small>0${zone+1}</small>${name}</b>
          <div class="stages">
          ${levels.slice(zone*4,zone*4+4).map((l,i)=>{
            const id=zone*4+i
            const locked=id>last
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
        <button data-act="range">${this.image(2)}<span><b>弹雨试射场</b><small>×50 · 三图无冷却</small></span></button>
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
