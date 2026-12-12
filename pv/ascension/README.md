# 尸潮突围 · 高阶觉醒

[1080p 成片](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Ascension.mp4)　[720p 分享版](https://github.com/pro-temp/game-spark/releases/download/media-v1/Dead-Rush-Ascension-720p.mp4)　[画面预览](preview.jpg)　[三人同框](../Dead-Rush-Ascension.jpg)　[无损立体声混音母带](soundtrack.flac)

总时长 30.4 秒，60 fps，共 1,824 帧。两个版本均使用 H.264 视频和 48 kHz 立体声 AAC。影片单独保存，离线游戏无需加载视频。

| 时间 | 内容 |
| --- | --- |
| 0.0–2.4 秒 | 桥面尸潮、沉星古神 |
| 2.4–10.4 秒 | 雷枭引雷、重拳落地，衔接实机连锁雷击 |
| 10.4–18.4 秒 | 赤鸾腾空、火凤掠过，衔接实机横扫桥面 |
| 18.4–26.4 秒 | 夜冕召出影分身、释放黑日，衔接实机聚怪和坍缩 |
| 26.4–30.4 秒 | 小队合流、标题和试用方式 |

每位角色先有 4.8 秒独立动作镜头，再切到 3.2 秒游戏画面。带「实机战斗」标记的部分由游戏引擎运行试射场脚本，调整了敌群、装备、运镜和剪辑节奏，省略普通 HUD。夜冕段落剪去了部分技能持续时间。

## 工程

- [actors.js](actors.js) 使用正面身体和头部贴图构建分段三维角色。用双骨骼逆向运动学摆放肘膝和手脚，另算肩甲、披风和发饰。[原始素材和生成记录](assets/ART.md)。
- [cinema.js](cinema.js) 按秒驱动蓄力、突进、展翅、分身、运镜、光照和碎石。火凤使用游戏中的 [Firebird](../../dead-rush/src/firebird.js) 羽片网格，并在飞越镜头中增加头冠。
- [battle.js](battle.js) 以固定步长驱动 [Game](../../dead-rush/src/game.js)、[Effects](../../dead-rush/src/effects.js) 和 [View](../../dead-rush/src/view.js)。游戏后续变化可能改变复拍效果。
- [trailer.js](trailer.js) 编排剪辑点、景深、字幕、片尾和调色。[score.py](score.py) 以 150 BPM 合成原创音乐、拟音和空间混响。[母带写入脚本](../master.py) 比对编码前后的立体声采样，完全相同才会替换 `soundtrack.flac`。沿用现有母带可跳过生成配乐的步骤。

## 在 Windows 复拍

开发机使用 Node.js 22、Python 3.14、Microsoft Edge 和 PowerShell。先按[游戏开发说明](../../dead-rush/README.md)安装游戏的 Node 依赖。以下命令在本目录执行，建议使用已有 Python 虚拟环境。脚本把中间文件放进已忽略的 `.render/`，完整复拍预留约 2 GB。

```powershell
python -m pip install playwright numpy
python -m pip install --target .render/libs --no-deps imageio-ffmpeg==0.8.2 scipy==1.18.1
python render.py --width 1120 --sample 190 352 478 666 808 1068 1158 1306 1443
```

查看 `.render/sample/` 后可继续全片。编码与封面复制会替换上级目录的同名高阶角色成片及封面，保留旧版霜翎与磐石 PV。

```powershell
python render.py
python score.py
.\encode.ps1
python verify.py
Copy-Item -LiteralPath .render/frames/1673.jpg -Destination ../Dead-Rush-Ascension.jpg
```

[render.py](render.py) 通过 [bundle.mjs](bundle.mjs) 打包并用 Edge 逐帧拍摄。可用 `--start 624 --stop 1104` 指定帧范围，起始帧包含在内，终止帧不包含。全片请保持 1920 宽。预览图是导出后从主版抽取的截图汇总，不参与编码。

[encode.ps1](encode.ps1) 在复制成片前会完整解码。[verify.py](verify.py) 另外检查分辨率、帧率、总帧数、音轨、响度和峰值。检查通过后仍须打开视频查看镜头衔接与字幕位置。
