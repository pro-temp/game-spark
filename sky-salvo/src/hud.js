import { ammo, teams, perks, clamp } from './content.js'
import { cooldown } from './battle.js'
import { countFor, gateLabel } from './flight.js'
import { icon, drawIcons } from './icons.js'

export const el = id => document.getElementById(id)
const text = (node,value) => {
  if (node.textContent!==value) node.textContent=value
}
const plate = (art,side) => `
  <div class="medal"><img src="${art['captain'+side].src}" alt=""><span class="rank"></span></div>
  <div class="plate">
    <div class="bar-title"><b>${teams[side]}</b><div class="shield"></div></div>
    <div class="hp">
      <div class="loss"></div><div class="fill"></div>
      ${icon('heart')}<strong></strong>
    </div>
  </div>`

export class Hud {
  constructor(art) {
    this.art=art
    drawIcons(el('hud'))
    this.status=[el('left'),el('right')].map((node,i)=>{
      node.innerHTML=plate(art,i)
      return {
        name:node.querySelector('.bar-title b'),
        rank:node.querySelector('.rank'),
        portrait:node.querySelector('.medal img'), mood:'captain'+i,
        hp:node.querySelector('strong'),
        layers:node.querySelectorAll('.hp div'),
        shield:node.querySelector('.shield'),
        value:-1, protection:-1
      }
    })
    this.tipTime=0
    this.instruct=false
    el('rack').innerHTML=ammo.map((a,i)=>`
      <button class="ammo" data-ammo="${i}" aria-label="${a.name}" title="${a.name} · ${a.info} (${i+1})">
        <img src="${art['icon'+a.icon].src}" alt=""><b>${a.name}</b><span></span>
      </button>`).join('')
    this.buttons=Array.from(el('rack').children)
    this.ranges=['height','reach'].map(key=>({key, input:el(key), output:document.querySelector('output[for="'+key+'"]')}))
  }

  reset(g,settings) {
    this.game=g
    this.tipTime=0
    this.instruct=g.mode==='story' && g.index===0 && !settings.stars[0]
    el('level').innerHTML=g.mode==='story' ? '<em>第 '+(g.index+1)+' 关</em>'+g.level.name : g.level.name
    this.status.forEach((s,i)=>{
      s.value=-1
      const rank=g.field.forts[i].rank+1
      s.rank.textContent=rank
      s.rank.setAttribute('aria-label',rank+' 级城堡')
    })
    this.status[1].name.textContent=g.mode==='range' ? '训练堡' : g.level.boss ? '赤尾王堡' : teams[1]
    this.speed(settings)
    this.sync()
    if (!this.instruct) this.tip(g.level.hint,5)
    else this.teach()
  }

  speed(settings) {
    el('speed').classList.toggle('quick',settings.speed===2)
    el('speed').firstElementChild.textContent=settings.speed+'×'
  }

  teach() {
    el('tip').innerHTML=this.instruct ? icon('hand')+'拖动小地图侦察，点门瞄准' : ''
  }

  tip(message,duration=2.8) {
    el('tip').textContent=message
    this.tipTime=duration
  }

  clearHint() {
    this.instruct=false
    this.tipTime=0
    this.teach()
  }

  health() {
    for (let side=0;side<2;side++) {
      const s=this.status[side], p=this.game.players[side]
      const mood=this.game.expression(side)
      if (s.mood!==mood) {
        s.mood=mood
        s.portrait.src=this.art[mood].src
      }
      if (p.hp!==s.value) {
        s.value=p.hp
        text(s.hp,p.hp+' / '+p.max)
        for (const n of s.layers) n.style.transform='scaleX('+p.hp/p.max+')'
      }
      if (p.shield!==s.protection) {
        s.protection=p.shield
        s.shield.innerHTML=p.shield>0 ? icon('shield')+p.shield : ''
      }
    }
  }

  sync() {
    const g=this.game
    const actor=g.mode==='duel' ? g.team : g.players[0]
    const red=g.side===1
    const who=g.mode==='duel' ? teams[g.side] : red ? '敌方' : '我方'
    el('turn').firstElementChild.innerHTML=g.mode==='range' ? '第 '+g.round+' 轮' :
      who+'回合 <small>· 第 '+g.round+' 轮</small>'
    el('change-range').hidden=g.mode!=='range'
    el('change-range').disabled=!g.actionable
    el('turn').classList.toggle('enemy',red)
    el('wind').hidden=g.wind===0
    if (g.wind) el('wind').lastElementChild.textContent='风力 '+Math.abs(g.wind)+(g.wind>0?' →':' ←')
    el('buffs').innerHTML=actor.perks.slice(-6).map(n=>'<img src="'+this.art['icon'+perks[n].icon].src+'" alt="'+perks[n].name+'">').join('')
    el('hud').classList.toggle('busy',!g.actionable)
    el('world').classList.toggle('busy',!g.actionable)
    el('fire').disabled=!g.actionable
    el('fire').querySelector('b').textContent=g.actionable ? '发射' : g.computer ? '敌方' : '齐射'
    el('atlas').disabled=!['aim','cpu'].includes(g.phase)
    for (const node of document.querySelectorAll('#sight button, #sight input, [data-pan]')) node.disabled=!g.actionable
    this.health()
    this.updateAim()
    if (g.phase==='flight') {
      this.clearHint()
      el('feedback').innerHTML='<b></b> 发<span></span>'
    } else if (g.phase==='settle' || g.phase==='collapse') {
      const s=g.last
      el('feedback').innerHTML=s.hits>0 ?
        '<b>'+s.hits+'</b> 命中　<strong>'+s.damage+' 伤害</strong>' :
        s.rockHits ? '击碎岩石！' : '未命中'
    } else {
      el('feedback').textContent=''
    }
  }

  updateAim() {
    const g=this.game
    const actor=g.mode==='duel' ? g.team : g.players[0]
    const {aim}=actor
    this.buttons.forEach((btn,i)=>{
      const cd=cooldown(actor,i)
      const on=aim.ammo===i
      btn.classList.toggle('on',on)
      btn.classList.toggle('cool',cd>0)
      btn.setAttribute('aria-pressed',String(on))
      btn.disabled=!g.actionable
      if (i===2) btn.title='流星弹 · 每颗分裂成 '+actor.stars+' 颗 (3)'
      const seeds=countFor(actor,g.mode,i)
      text(btn.lastElementChild,cd ? cd+' 轮' : '×'+seeds)
    })
    for (const {key,input,output} of this.ranges) {
      input.value=aim[key]
      text(output,String(aim[key]))
      const fill=100*(aim[key]-Number(input.min))/(Number(input.max)-Number(input.min))
      input.style.setProperty('--percent',clamp(fill,0,100)+'%')
    }
    if (!g.actionable) {
      text(el('forecast'),g.computer ? '敌方 · '+ammo[g.team.aim.ammo].name : '弹丸飞行中')
      if (g.phase==='settle' || g.phase==='collapse') text(el('forecast'),'本轮 '+g.last.total+' 发')
      return
    }
    const {route,count,body}=g.guide
    const combo=route.length>3 ? route.length+' 连穿' : route.map(gateLabel).join(' › ')
    const prefix=body && body.side<0 ? '撞岩前' : '预计'
    el('forecast').innerHTML=(combo ? '<small>'+combo+'</small>' : '')+prefix+' <b>'+count+'</b> 发'
  }

  frame(dt) {
    this.health()
    if (this.tipTime>0) {
      this.tipTime-=dt
      if (this.tipTime<=0) this.teach()
    }
    const g=this.game
    if (g.phase==='flight') {
      const stats=g.salvo.stats
      const feedback=el('feedback')
      text(feedback.firstElementChild,String(stats.total))
      const combo=stats.combo>1 ? ' · '+stats.combo+' 连穿' : ''
      const effect=stats.route.length ? gateLabel(stats.route[stats.route.length-1]) : '齐射'
      text(feedback.lastElementChild,combo+' · '+(stats.hits ? stats.hits+' 命中' : effect))
    }
  }
}
