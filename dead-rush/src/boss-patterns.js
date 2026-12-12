const titles=['巨颚屠夫','熔核暴君','百眼疫母','深渊司祭','裂界之喉','沉星古神']
const colors=['#ff9522','#ff4b15','#abfd54','#27ffed','#ff459e','#ffda65']
export function profile(rank) {
  if (rank<=6) return {rank,name:titles[rank-1],form:rank,color:colors[rank-1]}
  // After the first six creatures the abyss recombines limbs, skins and attacks.
  const n=rank-7
  const form=4+n%3
  const prefix=['噬梦','溺星','渊火','万相','腐月','无光','逆潮','血雾'][n%8]
  const title=['母巢','吞世者','先知','孽龙','织魂者','冥王','神使'][Math.floor(n/8)%7]
  const color='hsl('+Math.round((rank*137.508)%360)+',95%,65%)'
  return {rank,name:prefix+title,form,color}
}
const lanes=[-4.1,0,4.1]
const moves=['','裂地重拳','熔岩喷发','孵化狂潮','深渊鞭笞','巨口吞噬','群星坠落']
export function attack(g,b) {
  const angry=b.enraged
  const x=g.hero.x
  const sign=x>0 ? 1:-1
  const wind=angry?.96:1.23
  const form=b.rank>6 && b.round%2 ? 2+(b.rank+b.round)%5 : b.form
  const hit=(center,width,duration,base,kind)=>{
    g.warn(center,width,duration,Math.round(base*g.threat))
    const zone=g.danger[g.danger.length-1]
    zone.kind=kind
    zone.color=b.color
  }
  const both=(index,time,kind,damage)=>{
    lanes.forEach((lx,i)=>{if(i!==index)hit(lx,2.055,time,damage,kind)})
  }
  const pin=Math.max(-4.6,Math.min(4.6,x))
  const far=x>0?0:2
  b.skill=moves[form]
  b.windup=wind
  if (form===1) {
    if(b.round%3===2) {
      b.windup+=.31
      both(far,b.windup,form,22)
    } else hit(pin,1.95,wind,20,form)
  } else if (form===2) {
    if (b.round%2) {
      b.windup+=.27
      both(far,b.windup,form,27)
    } else {
      hit(pin,1.79,wind,23,form)
      hit(pin-sign*3.23,1.61,wind+.39,20,form)
    }
  } else if (form===3) {
    const safe=b.round%2?far:1
    both(safe,wind+.22,form,20)
    g.pack(10.1,7,0,12,'crawler')
    if(angry)g.pack(13.5,2,0,8,'screamer')
  } else if (form===4) {
    const dir=b.round%2?sign:-sign
    const first=pin
    const next=Math.max(-5,Math.min(5,first-dir*3.4))
    hit(first,1.69,wind,22,form)
    hit(next,1.71,wind+.48,21,form)
    if(angry)hit(-sign*4.16,1.75,wind+.86,17,form)
  } else if (form===5) {
    if (b.round%2===0) hit(pin*.61,3.35,wind+.14,24,form)
    else {
      const gap=Math.sin(b.age)*2.57
      hit((gap-1.6-6.6)*.5,(gap-1.6+6.6)*.5,wind+.22,22,form)
      hit((gap+1.6+6.6)*.5,(6.6-gap-1.6)*.5,wind+.22,22,form)
    }
  } else {
    const safe=(b.round+b.rank)%3
    both(safe,wind+.28,form,23)
    // Warn the follow-up lane only after the first strike has cleared.
    b.follow={x:lanes[safe],wait:wind+.28,damage:Math.round(20*g.threat),kind:form}
    if(angry) g.pack(9.5,4,0,11,['runner','shield'])
  }
  b.round++
  const cadence=(angry?2.27:3.14)-g.overtime*.066
  b.attack=Math.max(form>=4?2.37:1.89,cadence)
}
