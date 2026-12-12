function profile(name, color, note, delay, sound, pitch=1) {
  return {name,color,note,delay,sound,pitch}
}
export const arsenal={
  base:profile('突击步枪','#ffb633','持续自动开火',0,'shot'),
  star:profile('熔星重炮','#ff7621','发射熔核弹，命中后范围爆炸',.78,'star'),
  prism:profile('棱镜脉冲','#43f5ff','三束激光贯穿前方的敌人',.78,'prism'),
  storm:profile('磁暴线圈','#92aaff','高压雷电在八个敌人间弹射',.55,'storm'),
  void:profile('奇点引擎','#ea72ff','释放引力场，聚拢敌人后引爆',1.51,'void'),
  frost:profile('冰棱风暴','#92fffa','扇形冰刺减速并冻伤敌人',1.31,'frost'),
  swarm:profile('蜂巢飞弹','#ffce4b','六枚飞弹自动追击，集中轰炸',1.08,'swarm'),
  saw:profile('回旋飞刃','#ff8933','飞刃切入尸群，返回时再斩一次',1.13,'saw'),
  solar:profile('日冕喷流','#ff5317','喷出一片持续灼烧的火海',.83,'solar'),
  tide:profile('裂地潮汐','#37b7ff','横跨桥面的冲击波击退前排',1.38,'star',.76),
  meteor:profile('陨火天降','#ff703e','在三处落下陨石，爆破大片尸群',1.44,'solar',.74),
  helix:profile('双生灵蛇','#46ffae','两道绿色能量流交错穿行',.92,'prism',.73),
  venom:profile('蚀骨毒雾','#b7fb39','喷洒腐蚀液，在地面留下毒池',1.84,'void',.79),
  orbit:profile('星环守卫','#ffc048','四把悬浮刃环绕士兵绞杀近敌',1.79,'saw',1.32),
  bounce:profile('霓虹跳弹','#ff50bb','超速光球沿两侧护栏反复折射',.71,'frost',1.38),
  turret:profile('猎鹰哨戒','#87ffa3','部署两台哨机，自动瞄准近敌',2.2,'swarm',.79),
  cross:profile('十字断空','#ffa2e4','锁定尸群，两道刀光交叉斩击',1.05,'saw',.74),
  lotus:profile('千叶星爆','#ff6193','发射花苞，在前方绽开环状弹幕',1.22,'frost',.82),
  mark:profile('死线裁决','#ff3935','锁定高生命目标，一击贯穿重甲',1.21,'star',1.36),
  sky:profile('天穹圣光','#fff09a','光柱依次降下，横扫整排敌人',1.32,'storm',.7),
  spectrum:profile('极光折跃','#67fff6','七彩射线从一侧扫向另一侧',1.46,'prism',1.34)
}
export const weapons=Object.keys(arsenal).filter(t=>t!=='base')
