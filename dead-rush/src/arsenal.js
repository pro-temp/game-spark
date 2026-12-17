function profile(name, color, note, delay, sound, pitch=1) {
  return {name,color,note,delay,sound,pitch}
}
export const arsenal={
  base:profile('突击步枪','#ffb633','持续自动开火',0,'shot'),
  star:profile('高爆榴弹','#ff7621','发射高爆熔核弹，命中范围爆炸',.78,'star'),
  prism:profile('三束激光','#43f5ff','发射三道激光贯穿前方敌人',.78,'prism'),
  storm:profile('闪电步枪','#92aaff','高压闪电在 8 个敌人间连续弹射',.55,'storm'),
  void:profile('黑洞重炮','#ea72ff','释放引力场，聚拢敌人后引爆',1.51,'void'),
  frost:profile('寒冰霰弹','#92fffa','发射扇形冰刺，减速并冻伤敌人',1.31,'frost'),
  swarm:profile('追踪导弹','#ffce4b','齐射 6 枚追踪导弹自动寻敌轰炸',1.08,'swarm'),
  saw:profile('回旋锯刃','#ff8933','锯刃切入尸群，飞回时再斩一次',1.13,'saw'),
  solar:profile('烈焰喷枪','#ff5317','喷出大片持续灼烧的火海',.83,'solar'),
  tide:profile('冲击重炮','#37b7ff','横扫全场的冲击波击退前排敌人',1.38,'star',.76),
  meteor:profile('陨石天降','#ff703e','在三处降下陨石，轰炸大片尸群',1.44,'solar',.74),
  helix:profile('双蛇射线','#46ffae','两道能量射线交错穿行清怪',.92,'prism',.73),
  venom:profile('强酸毒枪','#b7fb39','喷洒腐蚀毒液，在地面留下毒池',1.84,'void',.79),
  orbit:profile('浮游护刃','#ffc048','4 把浮游刀刃环绕自身绞杀近敌',1.79,'saw',1.32),
  bounce:profile('弹射光球','#ff50bb','高速光球沿两侧护栏反复弹射',.71,'frost',1.38),
  turret:profile('自动炮塔','#87ffa3','部署 2 座自动炮塔瞄准附近敌人',2.2,'swarm',.79),
  cross:profile('十字斩炮','#ffa2e4','锁定尸群落下两道交叉刀光',1.05,'saw',.74),
  lotus:profile('爆裂花炮','#ff6193','射出花苞，在前方绽放环形弹幕',1.22,'frost',.82),
  mark:profile('重型狙击','#ff3935','锁定最高血量目标，一枪贯穿重甲',1.21,'star',1.36),
  sky:profile('天基光束','#fff09a','召唤光柱依次落下，横扫整排敌人',1.32,'storm',.7),
  spectrum:profile('彩虹激光','#67fff6','七彩激光从一侧横扫至另一侧',1.46,'prism',1.34)
}
export const weapons=Object.keys(arsenal).filter(t=>t!=='base')
