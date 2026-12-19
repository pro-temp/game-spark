import { hud, page, combat, salvoText, training, escapeHTML as esc } from './copy.js'
import { ammo, teams, clamp, regularCount, ammoTier } from './content.js'
import { cooldown, guns, loadout, types } from './armory.js'
import { cards } from './cards.js'
import { gateLabel } from './aim.js'
import { mountBadge } from './turrets.js'
import { icon, drawIcons } from './icons.js'
import { canUpgrade, estimate, surges } from './harbor.js'
import { evolutions, mastered, needed } from './mastery.js'
import { ammoInfo, activeEffect } from './descriptions.js'

export const el = id => document.getElementById(id)
const countHTML=(text,count)=>esc(text).replace('{count}',()=>'<b>'+count+'</b>')
const text = (node,value) => {
  if (node.textContent!==value) node.textContent=value
}
function levelLabel(g) {
  const number=g.voyage?hud.island(g.index+1):g.mode==='story'?hud.level(g.index+1):''
  return (number?'<em>'+esc(number)+'</em>':'')+esc(g.level.name)
}
const plate = (art,side) => `
  <div class="medal"><img src="${art['captain'+side].src}" alt=""><span class="rank"></span></div>
  <div class="plate">
    <div class="bar-title"><b>${esc(teams[side])}</b><div class="shield"></div></div>
    <div class="hp">
      <div class="loss"></div><div class="fill"></div>
      ${icon('heart')}<strong></strong>
    </div>
  </div>`

export class Hud {
  constructor(art) {
    this.art=art
    el('port').firstElementChild.src=art.coin.src
    if (import.meta.DEV) {
      document.title=training.title(document.title)
      el('turn').insertAdjacentHTML('beforeend','<button id="change-range" hidden title="'+esc(training.reset)+'">'+esc(training.change)+'<i data-icon="arrow"></i></button>')
    }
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
      <button class="ammo tier${ammoTier(i)}" data-ammo="${i}" aria-label="${esc(a.name)}" title="${esc(a.name)} · ${esc(a.info)} (${Math.min(i+1,6)})">
        <img src="${art['icon'+a.icon].src}" alt=""><b>${esc(a.name)}</b><span></span>
      </button>`).join('')
    this.buttons=Array.from(el('rack').children)
    this.ranges=['height','reach'].map(key=>({key, input:el(key), output:document.querySelector('output[for="'+key+'"]')}))
  }

  reset(g,settings) {
    this.game=g
    this.tipTime=0
    this.instruct=g.mode==='story' && g.index===0 && !settings.stars[0]
    el('level').innerHTML=levelLabel(g)
    el('hud').classList.toggle('voyage',!!g.voyage)
    this.status.forEach((s,i)=>{
      s.value=-1
      s.protection=-1
      const rank=g.field.forts[i].rank+1
      s.rank.textContent=rank
      s.rank.setAttribute('aria-label',hud.rank(rank))
    })
    this.status[1].name.textContent=import.meta.DEV && g.mode==='range' ? training.fort :
      g.level.ruler?g.level.ruler.name:g.level.boss?hud.royal:teams[1]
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
    el('tip').innerHTML=this.instruct ? icon('hand')+esc(hud.tutorial) : ''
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
        const hp=this.game.amount(p.hp,side),max=this.game.amount(p.max,side)
        const full=hp+' / '+max
        const visible=max.length>7?hp:full
        text(s.hp,visible)
        s.hp.title=full
        s.hp.style.setProperty('--digits',visible.length)
        s.hp.classList.toggle('long-value',visible.length>30)
        for (const n of s.layers) n.style.transform='scaleX('+p.hp/p.max+')'
      }
      if (p.shield!==s.protection) {
        s.protection=p.shield
        const value=this.game.amount(p.shield,side)
        s.shield.innerHTML=p.shield>0 ? icon('shield')+'<span>'+value+'</span>' : ''
        s.shield.style.setProperty('--digits',value.length)
        s.shield.classList.toggle('wide-shield',value.length>7)
      }
    }
  }

  sync() {
    const g=this.game
    if(!g.quickStart)this.instruct=false
    const actor=g.mode==='duel' ? g.team : g.players[0]
    el('dock').hidden=!g.port||!g.actionable
    el('hud').classList.toggle('solo',!!g.port)
    el('payout').hidden=true
    el('wind').classList.toggle('quiet',!!g.port&&!g.actionable)
    const assist=el('assist')
    assist.hidden=true
    if(g.port&&g.actionable){
      const h=g.port,skill=surges[h.captain],burst=el('surge')
      text(el('port').lastElementChild,String(h.coins))
      el('port').classList.toggle('afford',canUpgrade(h))
      el('port').disabled=!g.canEquip
      const armed=actor.surge>=0
      burst.disabled=!g.canEquip
      burst.firstElementChild.src=this.art['mate'+h.captain].src
      burst.setAttribute('aria-pressed',armed)
      burst.style.setProperty('--charge',h.energy+'%')
      burst.classList.toggle('full',h.energy===100)
      text(burst.children[1],armed?hud.active(skill.short):h.energy===100?skill.short:hud.surge)
      text(burst.lastElementChild,armed?hud.cancel:h.energy===100?hud.activate:h.energy+'%')
      burst.title=hud.surgeTip(skill.name,skill.desc)
    }
    const red=g.side===1
    const who=g.mode==='duel' ? teams[g.side] : red ? hud.enemy : hud.ally
    const round=esc(hud.round(g.round))
    el('turn').firstElementChild.innerHTML=import.meta.DEV && g.mode==='range' ? round :
      g.voyage&&!red?round+' · '+esc(g.encore?hud.encore:hud.counter):
      esc(hud.turn(who))+' <small>· '+round+'</small>'
    if (import.meta.DEV) {
      el('change-range').hidden=g.mode!=='range'
      el('change-range').disabled=!g.actionable
    }
    el('turn').classList.toggle('enemy',red)
    el('wind').hidden=g.wind===0
    if (g.wind) {
      const strength=Math.abs(g.wind),direction=g.wind>0?'→':'←'
      el('wind').lastElementChild.textContent=g.team.mods.H07?
        hud.windNext(strength,direction,g.wind>0?'←':'→'):hud.wind(strength,direction)
    }
    const active=Object.keys(actor.mods)
    el('buffs').hidden=!g.actionable||!active.length
    el('buffs').title=active.map(id=>cards[id].name+' · '+activeEffect(g,cards[id],actor)).join('\n')
    el('buffs').innerHTML=active.slice(-6).map(id=>'<img src="'+this.art['icon'+cards[id].icon].src+'" alt="'+esc(cards[id].name)+'" title="'+esc(cards[id].name)+'">').join('')
    if(g.actionable){
      for(let i=0;i<regularCount;i++){
        const btn=this.buttons[i],a=ammo[i]
        const ready=mastered(actor,i)
        if(ready!==btn.classList.contains('evolved')){
          btn.classList.toggle('evolved',ready)
          btn.firstElementChild.src=this.art[ready?'evo'+i:'icon'+a.icon].src
        }
        const buffs=active.filter(id=>cards[id].ammo===i||id==='K11'&&actor.fast===i)
        btn.classList.toggle('boosted',buffs.length>0)
        btn.setAttribute('aria-label',buffs.length?hud.buffed(a.name):a.name)
        const base=i===2?ammoInfo(actor,i):a.info
        const mastery=g.port?(ready&&i!==2?'\n'+evolutions[i].effect:ready?'':'　'+hud.mastery(actor.gear.book[i],needed)):''
        btn.title=a.name+' · '+base+mastery+buffs.map(id=>'\n'+cards[id].name+' · '+activeEffect(g,cards[id],actor)).join('')
      }
    }
    const gun=guns[g.team.gun]
    const mount=el('mount')
    mount.firstElementChild.src=mountBadge(gun.id,this.art)
    mount.querySelector('span').innerHTML='<small>'+esc(hud.mount(types[gun.mount],gun.mount))+'</small>'+esc(gun.name)
    mount.dataset.tier=gun.tier
    mount.classList.toggle('special',g.team.hand.length===4&&!gun.tier)
    mount.title=gun.info
    mount.disabled=!g.canEquip
    el('outfit').hidden=!g.actionable
    const manual=g.team.manual&&gun.mount>1
    el('pace').textContent=manual?hud.manual:hud.automatic
    el('pace').hidden=gun.mount===1
    el('pace').setAttribute('aria-pressed',String(manual))
    el('pace').title=manual?hud.automaticTip:hud.manualTip
    el('bonus').classList.toggle('fresh',g.quickStart)
    el('bonus').textContent=g.quickStart?hud.chooseBuff:hud.buffs(active.length)
    if(import.meta.DEV&&g.mode==='range'){
      el('bonus').textContent=training.loadout
      el('bonus').disabled=!!g.salvo
    }else el('bonus').disabled=false
    el('hud').classList.toggle('busy',!g.actionable)
    el('world').classList.toggle('busy',!g.actionable)
    el('fire').disabled=!g.actionable
    el('fire').querySelector('b').textContent=g.actionable ? manual?hud.shot(g.salvo?g.salvo.fired+1:1):gun.mount===1?hud.strike:g.salvo?hud.rapid:page.fire : g.computer ? hud.enemy : hud.salvo
    el('atlas').disabled=!g.cruise&&!['aim','cpu'].includes(g.phase)
    el('atlas').classList.toggle('pilot',!!g.cruise)
    el('atlas').setAttribute('aria-label',g.cruise?hud.stop:page.map)
    if(g.voyage)el('level').innerHTML=g.cruise?esc(hud.cruise):levelLabel(g)
    for (const node of document.querySelectorAll('#sight button, #sight input, [data-pan]')) node.disabled=!g.actionable
    this.health()
    this.updateAim()
    el('salvo-stage').textContent=''
    this.beat=0
    this.pulse=0
    el('feedback').classList.remove('pulse')
    el('feedback').classList.toggle('settled',g.phase==='settle'||g.phase==='collapse')
    if (g.phase==='flight') {
      this.clearHint()
      el('feedback').innerHTML=countHTML(salvoText.shots,'')+'<span></span><div class="damage-total" hidden></div>'
      this.tally=0
      if(g.port&&!red){
        el('payout').innerHTML='<img alt="" src="'+this.art.coin.src+'"><b></b><span></span>'
        el('payout').hidden=false
      }
      if(g.port&&g.salvo.cursor<=1&&!g.salvo.tap){
        assist.hidden=false
        assist.className=g.computer?'protect':''
        assist.querySelector('i').style.left=g.salvo.beatTarget*100+'%'
        assist.firstElementChild.src=g.computer?this.art.icon5.src:this.art['mate'+g.port.captain].src
        text(assist.children[1],g.computer?salvoText.guard:salvoText.assist)
        text(assist.lastElementChild,page.assist)
      }
    } else if (g.phase==='settle' || g.phase==='collapse') {
      const s=g.last
      if(s.haul){
        el('payout').hidden=false
        el('payout').innerHTML='<img alt="" src="'+this.art.coin.src+'">+'+s.haul.coins+
          (g.voyage?' <span>'+esc(s.order?salvoText.order(s.haul.dust):salvoText.dust(s.haul.dust))+'</span>':'')+
          ' <span> '+esc(g.port.energy===100?salvoText.surgeReady:salvoText.surgeGain(s.haul.gain))+'</span>'
      }
      const terrain=[s.mined?salvoText.rocks(s.mined):'',s.gems?salvoText.gems(s.gems):'',s.islands?salvoText.islands(s.islands):''].filter(Boolean)
      const parts=s.parts.filter(p=>p.total).map(p=>g.amount(p.damage)).join(' ＋ ')
      el('salvo-stage').textContent=s.hits?(parts.length<=27?gun.name+'  '+parts:salvoText.landed(gun.name,s.parts.filter(p=>p.hits).length)):terrain.join(' · ')
      el('feedback').innerHTML=countHTML(salvoText.shots,s.total)+' · '+esc(salvoText.hits(s.hits))+
        (s.hits?'<div class="damage-total"></div>':'')
      if(s.hits)this.showDamage(s.damage)
    } else {
      el('feedback').textContent=''
      if(g.phase==='cpu')el('salvo-stage').textContent=salvoText.enemy(gun.name,ammo[g.team.aim.ammo].name)
      if(g.actionable&&g.salvo)this.tip(salvoText.remaining(gun.mount-g.salvo.fired),5)
      else if(g.actionable&&g.voyage&&!g.encore&&!g.level.boss)this.tip(salvoText.encore(g.orderDone?salvoText.complete:g.level.order.label),3)
    }
  }

  showDamage(damage){
    this.tally=damage
    const total=el('feedback').lastElementChild
    const digits=this.game.amount(damage)
    total.hidden=false
    total.style.setProperty('--digits',digits.length+4)
    total.classList.toggle('long-value',digits.length>90)
    text(total,salvoText.damage(digits))
  }

  updateAim() {
    const g=this.game
    const actor=g.mode==='duel' ? g.team : g.players[0]
    if(!g.actionable)return
    const {aim}=actor
    const rare=actor.rare
    el('rack').classList.toggle('six',rare>=regularCount)
    this.buttons.forEach((btn,i)=>{
      btn.hidden=i>=regularCount&&i!==rare
      const on=aim.ammo===i
      btn.classList.toggle('on',on)
      btn.setAttribute('aria-pressed',String(on))
      if(btn.hidden)return
      const cd=g.salvo?0:cooldown(actor,i)
      btn.classList.toggle('cool',cd>0)
      btn.disabled=!g.canEquip
      const seeds=g.salvo?g.salvo.load.counts.slice(g.salvo.fired).reduce((a,b)=>a+b,0)*(g.salvo.gun===30?3:1):loadout(g,i).total
      text(btn.lastElementChild,g.salvo&&!on?hud.lock:cd ? hud.rounds(cd) : '×'+seeds)
    })
    for (const {key,input,output} of this.ranges) {
      input.value=aim[key]
      text(output,String(aim[key]))
      const fill=100*(aim[key]-Number(input.min))/(Number(input.max)-Number(input.min))
      input.style.setProperty('--percent',clamp(fill,0,100)+'%')
    }
    const {route,count,body,combo:chain,paths,x}=g.guide
    const combo=route.length>2 ? combat.combo(chain) : route.map(gateLabel).join(' › ')
    const contact=paths.filter(p=>p.body&&p.body.side>=0).length
    const prefix=contact?contact===paths.length?hud.aim:hud.aimed(contact,paths.length):
      body?hud.rock:(g.side?x:g.level.width-x)>360?hud.near:hud.far
    const forecast=el('forecast')
    forecast.dataset.route=contact?'clear':body?'rock':'miss'
    forecast.innerHTML=(combo?'<small>'+esc(combo)+'</small>':'')+icon('aim')+countHTML(hud.forecast(prefix),count)
    forecast.title=hud.forecastTip(contact,paths.length)
  }

  frame(dt) {
    this.health()
    if (this.tipTime>0) {
      this.tipTime-=dt
      if (this.tipTime<=0) this.teach()
    }
    const g=this.game
    if (g.phase==='flight') {
      const {stats,launched,load,ending}=g.salvo
      if(g.port&&!g.computer){
        const tally=el('payout')
        const {coins,gain}=estimate(g.port,stats,g.index)
        text(tally.children[1],'+'+coins)
        text(tally.lastElementChild,stats.lucky?salvoText.lucky:stats.bell?salvoText.bell(g.port.bells%3+1):g.port.energy+gain===100?salvoText.surgeReady:salvoText.energy(g.port.energy+gain))
      }
      const assist=el('assist')
      if(!assist.hidden){
        const {time,tap,tapTime,cursor,beatTarget,guard}=g.salvo
        if(tap){
          const perfect=tap===2
          assist.classList.add('struck')
          assist.classList.toggle('perfect',perfect)
          text(assist.children[1],g.computer?(perfect?salvoText.perfectBlock:salvoText.block):(perfect?salvoText.perfectHelp:salvoText.help))
          text(assist.lastElementChild,g.computer?guard?salvoText.shield(guard):salvoText.full:perfect?salvoText.perfectPower:salvoText.power)
          if(time-tapTime>1.19)assist.hidden=true
        }else if(cursor>1)assist.hidden=true
        else{
          assist.querySelector('b').style.left=cursor*100+'%'
          assist.classList.toggle('in-zone',Math.abs(cursor-beatTarget)<=.106)
        }
      }
      const progress=stats.parts.map((part,i)=>part.hits?'✓ ':i<launched?'● ':'○ ').join('')
      const stage=ending==='whale'?salvoText.whale:ending==='eclipse'?salvoText.eclipse:ending==='thunder'?salvoText.thunder:ending==='paw'?salvoText.paw:stats.weak?salvoText.weak:g.salvo.rewound?salvoText.rewind:
        (launched?progress:salvoText.charging)+'  '+guns[load.gun].name+' · '+(load.awakened?evolutions[load.kind].name:ammo[load.kind].name)
      text(el('salvo-stage'),g.salvo.surge>=0&&!ending?surges[g.salvo.surge].name+' · '+stage:stage)
      const feedback=el('feedback')
      if(g.salvo.beat>this.beat){
        this.beat=g.salvo.beat
        this.pulse=.17
      }
      this.pulse=Math.max(0,this.pulse-dt)
      feedback.classList.toggle('pulse',this.pulse>0)
      text(feedback.firstElementChild,String(stats.total))
      const combo=stats.combo>1 ? ' · '+combat.combo(stats.combo) : ''
      const effect=stats.route.length ? gateLabel(stats.route[stats.route.length-1]) : hud.salvo
      text(feedback.children[1],combo+' · '+(stats.hits ? salvoText.hits(stats.hits) : effect))
      if(stats.damage!==this.tally)this.showDamage(stats.damage)
    }
  }
}
