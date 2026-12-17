import cover from '../assets/rescue.webp'
import { jobs, objectives, sectors } from './harbor.js'
import { unlocked } from './log.js'

const $ = id => document.getElementById(id)
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'
const number = i => String(i + 1).padStart(2, '0')
const action = (id, label, image = '', style = 'soft') =>
  '<button class="' + style + '" data-command="' + id + '">' + (image ? icon(image) : '') + label + '</button>'
const primary = (id, label, img = 'play') => action(id, label, img, 'primary')
const line = (...cells) => '<div class="line">' + cells.join('') + '</div>'
const star = met => '<svg class="' + (met ? 'bright' : '') + '" aria-hidden="true"><use href="#star"/></svg>'
const rule = (name, text) => '<p class="rule"><b>' + name + '</b><span>' + text + '</span></p>'

const guidance = {
  weapon: '自动开火 · 击碎箱子换步枪',
  gate: '沿蓝门移动，每道门增援一人',
  collect: '到缺口捡金币，攒钱建塔',
  build: '站定在地块上，用金币架设机炮',
  cache: '靠近补给箱，解锁支援',
  hold: '守住缺口，准备迎战',
  boss: '集中火力击退巨人',
  dodge: '离开红圈！',
  leap: '避开重砸 · 深红区致命',
  recover: '落地硬直 · 伤害提升 50%'
}

function notice(e, game) {
  switch (e.type) {
    case 'drone': return '步行机甲就位'
    case 'frost': return '寒潮穿透'
    case 'build': return '机炮就位'
    case 'surge': return '新一波感染者'
    case 'charge': return '巨人冲锋 · 向侧面闪避'
    case 'boss': return game.sector.boss + ' 来袭'
  }
}

function copy(el, text) {
  if (el.textContent !== String(text)) el.textContent = text
}

export class Hud {
  constructor(log, dispatch) {
    document.documentElement.style.setProperty('--cover', 'url("' + cover + '")')
    this.log = log
    this.panel = $('panel')
    this.bank = $('bank')
    this.count = $('count')
    this.hearts = [...$('life').children]
    this.bulletin = $('bulletin')
    this.hint = $('task')
    this.progress = $('progress')
    this.bar = this.progress.querySelector('i')
    this.phase = $('phase')
    this.timer = $('timer')
    this.current = ''
    this.sound()
    document.addEventListener('click', e => {
      const button = e.target.closest('button[data-command]')
      if (button) {
        button.blur()
        dispatch(button.dataset.command)
      }
    })
    this.panel.addEventListener('cancel', event => {
      event.preventDefault()
      dispatch('close')
    })
  }

  sound(enabled = this.log.sound) {
    $('sound').innerHTML = icon(enabled ? 'on' : 'off')
    $('sound').setAttribute('aria-label', enabled ? '关闭声音' : '开启声音')
  }

  mode(value, g) {
    document.body.dataset.mode = value
    $('selector').querySelector('span').textContent = number(g.index) + '　' + g.sector.name
    this.bulletin.hidden = true
    this.until = 0
  }

  update(g) {
    copy(this.bank, g.bank)
    copy(this.count, g.crew.length)
    this.hearts.forEach((node, i) => node.classList.toggle('empty', i >= g.player.hp))
    const b = g.boss
    const left = Math.ceil(g.sector.time - g.time)
    this.progress.hidden = !b && left > 6
    this.progress.classList.toggle('boss', !!b)
    this.count.parentElement.hidden = g.crew.length === 1
    $('life').hidden = g.player.hp === 3
    copy(this.phase, b ? g.sector.boss : '巨人抵达')
    copy(this.timer, b ? Math.ceil(b.hp) : '0:' + String(left).padStart(2,'0'))
    this.bar.style.transform = 'scaleX(' + (b ? b.hp / g.sector.health : g.time / g.sector.time) + ')'
    const danger = b && b.targets.length > 0
    let hint = g.hint
    if (danger) hint = b.phase === 'storm' ? 'dodge' : 'leap'
    else if (b && b.phase === 'recover') hint = 'recover'
    this.hint.classList.toggle('danger', !!danger)
    const paying = g.pads.find(p => p.active)
    if (hint !== this.lastHint || g.time < this.hintStart) {
      this.lastHint = hint
      this.hintStart = g.time
    }
    const brief = hint !== 'weapon' && g.time-this.hintStart < 1.72
    this.hint.hidden = !danger && !paying && !brief
    if (!danger && paying) {
      const left = paying.cost - paying.paid
      copy(this.hint, g.bank ? '架设机炮 · ' + paying.paid + ' / ' + paying.cost : '还差 ' + left + ' 枚金币')
    } else copy(this.hint, guidance[hint])
    for (const e of g.events) {
      const message = notice(e, g)
      if (message) {
        this.until = g.time + 1.38
        this.bulletin.hidden = false
        copy(this.bulletin, message)
      }
    }
    if (!this.bulletin.hidden && g.time > this.until) this.bulletin.hidden = true
  }

  show(kind, title, eyebrow, html) {
    this.current = kind
    $('heading').textContent = title
    $('eyebrow').textContent = eyebrow
    $('content').innerHTML = html
    $('dismiss').hidden = kind === 'result'
    $('storage').hidden = this.log.writable
    if (!this.panel.open) this.panel.showModal()
    this.panel.scrollTop = 0
    this.panel.querySelector('.primary, .zone.active').focus({preventScroll: true})
  }

  close() {
    this.current = ''
    this.panel.close()
  }

  options() {
    const log = this.log
    return line(action('sound', log.sound ? '音效开' : '音效关', log.sound ? 'on' : 'off'),
      action('motion', log.motion ? '震屏开' : '震屏关'))
  }

  guide(g) {
    this.show('guide', '行动指南', number(g.index) + '  /  ' + g.sector.name,
      rule('移动', '按住拖动、点地前往，或用 WASD 和方向键。自动瞄准，打碎白箱换步枪。') +
      rule('增援', '沿蓝门前进，每门增援一名士兵。蓝门会再生，最多 12 人。') +
      rule('建塔', '走近拾币，站定在标价地块上付款。离开保留进度，付清后自动架设机炮。') +
      rule('支援', '靠近前线补给箱，击破后获得步行机甲和寒潮穿透。') +
      rule('迎战', '横移躲开冲锋。巨人跃起时离开红圈，深红区的重砸会消灭全队。趁它落地反击。') +
      this.options() + primary('close', '知道了', ''))
  }

  paused(g) {
    this.show('pause', '行动暂停', number(g.index) + '  /  ' + g.sector.name,
      '<p>' + g.sector.briefing + '</p>' + this.options() +
      line(action('guide', '玩法说明', 'help'), action('restart', '重新开始', 'restart')) +
      line(action('home', '返回整备', 'home'), primary('resume', '继续行动')))
  }

  sectors(g) {
    const log = this.log
    const list = sectors.map((s, i) => {
      const locked = i > unlocked(log)
      const best = log.times[i] ? ' · 最快 ' + log.times[i].toFixed(1) + ' 秒' : ''
      const stars = jobs.map((_, j) => star(log.medals[i] & (1 << j))).join('')
      return '<button data-command="sector-' + i + '" class="zone' + (i === g.index ? ' active' : '') +
        '"' + (locked ? ' disabled' : '') + '><b>' + number(i) + '</b><span>' + s.name +
        '<small>' + (locked ? '通过上一港区后解锁' : s.boss + best) + '</small></span>' +
        (locked ? icon('lock') : '<div class="stars">' + stars + '</div>') + '</button>'
    }).join('')
    this.show('sectors', '选择港区', 'RUST BAY  /  港区海图',
      list + '<p>击退巨人、架设双塔、开启两箱补给各得一星。通关后可以重返港区补星。</p>')
  }

  result(g, practice) {
    if (practice) {
      this.show('result', g.outcome === 'won' ? '防守成功' : '防线失守', '演示局  /  ' + g.sector.name,
        '<p>演示局不计入港区记录。独立完成行动即可获得星星并解锁下一港区。</p>' +
        primary('restart', '正式出击') + line(action('home', '返回整备', 'home'), action('demo', '再看一次', 'restart')))
      return
    }
    const won = g.outcome === 'won', next = won && g.index < sectors.length - 1
    const goals = objectives(g)
    const title = won ? next ? '港区守住了' : '锈湾已收复' : '防线失守'
    const stars = '<div class="medals">' + jobs.map((name, i) => '<div class="stars">' +
      star(goals[i]) + name + '</div>').join('') + '</div>'
    const stats = '<div class="summary"><span><b>' + g.kills + '</b>击退</span><span><b>' +
      g.collected + '</b>金币</span><span><b>' + g.time.toFixed(1) + 's</b>用时</span></div>'
    const tip = g.boss ? '看准红圈再移动，避开落点后趁机反击。' :
      g.topCrew < 5 ? '先连续穿过几道蓝门，人多了再到缺口拾币。' : '先在缺口收集金币，回来架炮，再去前线开启补给。'
    this.show('result', title, number(g.index) + '  /  ' + g.sector.name,
      (won ? stars : '<p>' + tip + '</p>') + stats +
      primary(next ? 'next' : 'restart', next ? '下一港区' : '再来一局', next ? 'play' : 'restart') +
      line(action('home', '返回整备', 'home'), next ? action('restart', '重玩本关', 'restart') : action('sectors', '选择港区', 'map')))
  }
}
