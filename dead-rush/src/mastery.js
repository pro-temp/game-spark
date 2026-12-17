import { lane } from './gates.js'

const ratio=(n,total)=>Math.min(n,total)+' / '+total
const tally=(label,n,total)=>n<total?label+' '+ratio(n,total):''
const sides=(left,right,total)=>'左 '+ratio(left,total)+' · 右 '+ratio(right,total)
const missing=mask=>['左','中','右'].filter((_,i)=>!(mask&1<<i)).join('、')
const seconds=time=>Math.max(1,Math.round(time*10))/10+' 秒'

// Both challenges belong to a single living enemy. Never add partial hits
// from different enemies or a previous cast of the same prayer.
function enchantments(g,s){
  let best=[]
  for(const m of g.targets){
    const times=m.hp>0&&s.elements.get(m)
    if(!times)continue
    const active=['雷','冰','火'].filter((_,i)=>times[i]>=g.time-4)
    if(active.length>best.length)best=active
  }
  return best.length&&best.length<3?'同一目标已中'+best.join('、'):''
}
function frozenHits(g,d){
  let best=null,score=0
  for(const m of g.targets){
    if(m.hp<=0||!m.directHits||m.rewindRound!==d.remaining)continue
    const n=m.directHits.size+Number(m.hitBySkill)
    if(n>score){score=n;best=m}
  }
  if(!best||score===3)return ''
  return '齐射 '+ratio(best.directHits.size,2)+(best.hitBySkill?' · 大招已命中':' · 待大招命中')
}

function divineProgress(g,key){
  const d=g.divine,c=d.prayer
  if(key!==d.id||!c)return ''
  switch(key){
    case 0:return c.lanes&&c.lanes!==7?'本轮还差'+missing(c.lanes)+'路':''
    case 1:return g.boss&&g.boss.magma?tally('熔岩灼烧',g.boss.magma-1,3):''
    case 2:return d.frozen?frozenHits(g,d):''
    case 3:{
      const [a,b]=c.kills
      if(c.changed&&Math.min(a,b)>=3)return ''
      return sides(a,b,3)+(c.changed?' · 已换路':' · 待换路')
    }
    case 4:return c.shattered?'本轮护盾已受损':tally('无损反震',c.tides.length,4)
    case 5:return g.boss&&c.deadline>g.time?'巨剑已命中 · 还剩 '+seconds(c.deadline-g.time):''
    default:return ''
  }
}

function bridge(f,s){
  const [a,b]=f.stats.best||[0,0]
  if(a&&b&&a+b>=10)return ''
  if(s.start&&s.start.until>f.now)return '再击中'+(s.start.k===0?'右':'左')+'侧雕像光环'
  if(!a&&!b)return ''
  if(!a||!b)return (a?'左':'右')+'端最佳 '+Math.max(a,b)+' · 待从'+(a?'右':'左')+'端拦敌'
  return tally('两端最佳合计',a+b,10)
}

// Delayed goals (sentry, pulse, seeker) can still fail after reaching the
// quota. The wave-end event alone decides whether to award them.
export function masteryProgress(g,key){
  if(g.run&&g.run.completed.includes(key))return ''
  if(typeof key==='number')return divineProgress(g,key)
  const f=g.flow,s=f.state
  if(!key||f.id!==key)return ''
  if(!f.formed&&['volley','ice','fuse','rage','ward','pulse','charge','burn'].includes(key))return ''
  switch(key){
    case 'blood':return tally('本波有效回补',s.count,3)
    case 'elements':return enchantments(g,s)
    case 'surge':
      if(s.casts!==1)return ''
      if(s.refunded)return '已返能 · 再开一次大招'
      if(s.orbs&&g.charge<100)return '再命中 '+(5-s.count%5)+' 轮吸收能量球'
      return g.activeSkill?'首次大招进行中':''
    case 'sentry':
      if(s.middleTouch)return '本波中路已有敌人撞到你'
      if(s.count>=3&&s.statue)return '已破雕像 · 守住中路到波末'
      return '中路击杀 '+ratio(s.count,3)+(s.statue?' · 已破雕像':' · 待破雕像')
    case 'rail':return tally('本波一穿四',s.combo,3)
    case 'volley':
      return Math.min(s.wingKills[0],s.wingKills[2])>=5?'双翼已达标 · 合击精英':
        sides(s.wingKills[0],s.wingKills[2],5)
    case 'ice':return s.check>g.time?'再坚持 '+seconds(s.check-g.time)+'不受伤':''
    case 'fuse':
      if(!s.fuse||s.fuse.hp<=0)return ''
      if(f.path===1)return s.fuse.s>8?'在目标近身前引爆':'近身强爆不会触发连锁小爆'
      return '已贴弹 · 留意相邻敌人'
    case 'hunt':
      if(!g.boss)return ''
      return tally('限时触发必暴',s.boss===g.boss?s.count:0,4)
    case 'dash':
      if(s.turn>=2&&s.combo===3)return ''
      return '闪避 '+ratio(s.turn,2)+' · '+['先过左路','再过中路','再过右路','已过三路'][s.combo]
    case 'rage':return s.recovered?'已回血 · 再触发一次回旋锯刃':s.low?'已跌破 40 · 回血到 60 生命':''
    case 'well':return tally('本波聚满四敌',s.count,3)
    case 'ward':return s.mask===1?'格挡环刃已命中 · 待闪避':s.mask===2?'闪避环刃已命中 · 待格挡':''
    case 'pulse':
      if(s.touched)return '本波已有敌人撞到你'
      return s.combo>=5?'碰撞已达标 · 守到波末':tally('本波碰撞',s.combo,5)
    case 'charge':
      if(s.holding&&s.evaded&&f.until('hold'))return '已闪避 · 停稳续上蓄力'
      return tally('闪避后续蓄',s.count,2)
    case 'seeker':
      if(s.fastTouch)return '本波已有快怪撞到你'
      return Math.min(s.wings[0],s.wings[2])>=3?'拦截已达标 · 守到波末':sides(s.wings[0],s.wings[2],3)
    case 'burn':return tally('本局传火',f.stats.transfers||0,5)
    case 'cut':return s.prev>g.time-4?seconds(s.prev+4-g.time)+'内再斩'+missing(s.mask)+'路':''
    case 'traps':
      if(s.mask===7)return s.chained?'':'三路已命中 · 待连续炸雷'
      return s.mask?'还差'+missing(s.mask)+'路'+(s.chained?' · 已连续炸雷':''):''
    case 'prism':return s.mask&&s.mask!==7?'还差'+missing(s.mask)+'门':''
    case 'fireline':
      if(!f.weapon)return '先装备'+f.plan.gear
      if(s.mines.length!==2)return tally('已埋雷',s.mines.length,2)
      return '双雷就绪 · 换到'+missing(s.mines.reduce((mask,m)=>mask|1<<lane(m.x),0))+'路'
    case 'hangar':return g.activeSkill?s.departed?'已离开机库 · 等待返航':'先离开机库所在路':''
    case 'circuit':return bridge(f,s)
    case 'rampart':
      if(s.raised&&s.dodged&&s.count>=5)return ''
      return '碎墙击杀 '+ratio(s.count,5)+(s.raised?s.dodged?' · 已闪避':' · 待闪避':' · 待近敌触发')
    case 'rhythm':
      if(s.ticksHit>=6&&s.moves>=2)return ''
      return '连中 '+ratio(s.ticksHit||0,6)+' 拍 · 换路 '+ratio(s.moves,2)
    case 'lotus':{
      const a=s.picks
      if(a.length===3&&a[0]!==a[2])return ''
      return a.length<2?tally('主动接莲',a.length,3):'下一朵接'+(a[a.length-2]<0?'右':'左')+'侧门缝'
    }
    default:return ''
  }
}
