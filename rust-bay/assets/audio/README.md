# 《锈湾防线》音效

23 个音效及短曲均使用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 素材。下表 17 个音效来自 [Kenney](https://kenney.nl/)，原包内的 License.txt 标注 CC0。游戏内无需联网。各行原文件与项目文件按顺序对应。

| 原包 | 原始 Ogg Vorbis 文件名，不含扩展名 | FLAC 文件名，不含扩展名 | 用途 |
| --- | --- | --- | --- |
| [Sci-fi Sounds](https://kenney.nl/assets/sci-fi-sounds) | laserSmall_000、laserSmall_003、laserLarge_002 | pulse、bolt、beam | 寒潮弹、步行机甲、机炮通电 |
| [Sci-fi Sounds](https://kenney.nl/assets/sci-fi-sounds) | explosionCrunch_000、lowFrequency_explosion_001、forceField_003 | break、slam、field | 补给箱破碎、落地冲击、起跳 |
| [Impact Sounds](https://kenney.nl/assets/impact-sounds) | impactMetal_heavy_001、impactGeneric_light_003、impactPunch_heavy_003、impactGlass_light_002 | clank、tick、thump、coin | 机炮组装与换枪、连射节拍、冲击、拾币 |
| [Casino Audio](https://kenney.nl/assets/casino-audio) | chips-collide-4 | chips | 向建造区投入金币、连续拾币 |
| [Interface Sounds](https://kenney.nl/assets/interface-sounds) | select_007、confirmation_002、error_003、maximize_006 | ui、power、alarm、gate | 按钮、获得强化、危险预警、招募队员 |
| [Music Jingles](https://kenney.nl/assets/music-jingles) | jingles_STEEL02、jingles_STEEL01 | win、lose | 胜利与失守短曲 |

手枪、自动步枪和重炮的枪声使用实录片段。三种枪声和三种感染者声音来自 OpenGameArt 的 CC0 作品。

| 作品与作者 | 原始文件 | 截取的采样帧范围，从零开始，末端不含 | FLAC 文件名 |
| --- | --- | --- | --- |
| [The Free Firearm Sound Library](https://opengameart.org/node/21826) · Ben Jaszczak 等 | AK-47/C_29P.wav | 101703–108903 | crack |
| 同上 | Model 1894/L_23P.wav | 54016–89536 | report |
| 同上 | CD/H_21P.wav | 43616–98816 | blast |
| [Zomby sfx pack](https://opengameart.org/content/zomby-sfx-pack) · saturn91 | 04_zombey_0.mp3、06_zombey.mp3、07_zombey.mp3 | 全部 | snarl、growl、roar |

金币开始吸附时会播放短促的 `field`，实际入账时 `coin` 按连拾次数升调并叠加 `chips`。门流、换枪、引力、火炮和能量武器按事件组合不同音色。混音总线在压缩后保留额外余量，不修改录音母带。

导入时使用 libsndfile，保留原始采样率与声道数。WAV 取原有 96 kHz 双声道 24 位 PCM 的指定区间，Vorbis 和 MP3 以 44.1 kHz 解码并舍入到 24 位，无损写入 FLAC。再解码逐样本比较声道数、采样率和全部选定的 PCM。[声音模块](../../src/audio.js)负责实时控制音量、声像、变调、片段收尾和同类音效的最小间隔。
