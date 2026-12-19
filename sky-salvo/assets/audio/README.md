# 喵堡齐射 · 音源

下列作者在 OpenGameArt 或 Freesound 上将对应作品标为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。表中列出作品页、原文件或包内文件名，以及游戏素材名。所有音频随游戏内嵌，游玩时无需联网。

## 循环配乐

| 作品与作者 | 原文件 | 游戏母带 | 场景 |
| --- | --- | --- | --- |
| [Once Upon a Time (loop)](https://opengameart.org/content/once-upon-a-time-loop) · TAD | `once_upon_a_time_loop.wav` | voyage-1、2 | 晴空、极光、熔星、千瀑、日蚀 |
| [Hope](https://opengameart.org/content/hopeorchestral-battle-music) · MintoDog | `hope_orchestral_battle_music_bpm165.flac` | hope-1、2 | 落日、绯樱、星环、雷鸣、双人 |
| [Determined Pursuit](https://opengameart.org/content/determined-pursuit-epic-orchestra-loop) · Emma_MA | `determined_pursuit_loop.wav` | pursuit-1、2、3 | 王堡 |

母带为 44.1 kHz、双声道、16 位 FLAC。为满足每份文件 5 MiB 的预算，按采样帧切为两段或三段。依次解码拼接，分别为 2,539,957、3,078,982、4,762,800 帧。导入时按采样率、声道数和拼接后的 PCM 逐字节核验。原始取样不做响度处理，音量差在播放时调平。

[构建器](../../soundtrack.mjs)先拼回每首曲子，再将环首和环尾各延拓 1,152 帧，编码成一条 128 kbps 立体声 MP3。播放器设置循环起止采样点，避开编码延迟。启动后按当前海域解码，换曲时淡入淡出。编码器和 FLAC 转码工具只在构建时使用。

## 短音效

| 原作与作者 | 原文件 | 对应素材名，顺序相同 |
| --- | --- | --- |
| [Cat Purr & Meow](https://opengameart.org/content/cat-purr-meow) · Kerzoven | cat_mewfood、cat_mewpurr | mew、purr |
| [51 UI sound effects](https://opengameart.org/content/51-ui-sound-effects-buttons-switches-and-clicks) · Kenney | click2、switch8 | tap、switch |
| [85 Short music jingles](https://opengameart.org/content/85-short-music-jingles) · Kenney | jingles_PIZZA 02、01、04、10 | rise、fall、pair、perk |
| [Sci-Fi Sounds](https://opengameart.org/content/sci-fi-sounds) · Kenney | lowFrequency_explosion_000 | bass |
| [Magic Spell SFX](https://opengameart.org/content/magic-spell-sfx) · JaggedStone | magical_1_0、magical_2、magical_4 | chime、swirl、warp |
| [Explosions](https://opengameart.org/content/explosions-4) · EZduzziteh | explosion3、explosions4 | boom、thud |
| [Battle at sea](https://opengameart.org/content/battle-at-sea) · Thimras | cannon_fire、cannon_hit_ship_short、cannon_hit_wall_no_splash | salvo、detonate、rubble |
| [25 CC0 bang / firework SFX](https://opengameart.org/content/25-cc0-bang-firework-sfx) · rubberduck | cannon_02、bang_09、bang_04 | report、burst、volley |
| [Muffled Distant Explosion](https://opengameart.org/content/muffled-distant-explosion) · NenadSimic | Muffled Distant Explosion | rumble |
| [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) · artisticdude | coin2、coin3、metal-ringing、bubble2、swing3、beads | coin、cash、bell、splash、whoosh、beads |
| [75 CC0 breaking / falling / hit sfx](https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx) · rubberduck | bfh1_ 系列的 hit_07、hit_02、rock_falling_03、rock_breaking_01、glass_breaking_02、glass_hit_01、wood_hit_02 | hit、stone、crash、crack、glass、ting、wood |
| [Dragon: Snarl, Roar + Attack](https://freesound.org/people/Breviceps/sounds/466830/) · Breviceps | Freesound 公开高品质试听版 `466830_9159316-hq.mp3`，44.1 kHz 立体声，整段保留 | roar |
| [Thunder, Close](https://freesound.org/people/Fission9/sounds/505113/) · Fission9 | Freesound 公开高品质试听版 `505113_9395330-hq.mp3`，48 kHz 立体声，取 0.50 到 3.80 秒的近雷 | clap |

短音效内嵌 FLAC。保留取样文件的采样率和声道数，16 位源按 16 位核验，Vorbis 和 MP3 解码结果取 24 位 PCM 后逐字节核验。两段 Freesound 录音分别用于龙王现身、转阶段和落雷。游戏配音、混音与触发间隔见[声音模块](../../src/audio.js)。
