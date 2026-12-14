# 美术素材

本作使用内置 ImageGen 生成菜单插图与模型、路面、背景贴图。此处保留无损 WebP 源图，透明像素的颜色一并保留。构建脚本沿用原有参数压缩后再嵌入游戏。角色动作、弹道、形变、火焰和武器特效由程序实时计算。

[后续首领和盾卫贴图的生成提示与定位](boss-prompts.md)

[新增角色、选人头像和封面的提示词](hero-prompts.md)

[三位角色的开大立绘和提示词](ultimate-prompts.md)

[高阶主角的头像、海报、立绘和装备贴图](champions.md)

[通关角色星澜的海报、立绘与战斗贴图](tide.md)

[困难和地狱通关角色刻昼、绯璃的海报、立绘与战斗贴图](legends.md)

[四章战役、六场终战、流派巨像、全身神像和登场音](campaign.md)

## 桥头巨像

[战盔守卫](warden.webp)和[兜帽骷髅](reaper.webp)是两张独立的 1024 × 1536 透明原画。其余十座使用五张 1448 × 1086 透明双联图，每幅占 724 × 1086。全部由内置 ImageGen 生成，保留风化石面、桥墩、锈蚀钢索和边缘火光。

| 原画 | 左半幅 | 右半幅 |
| --- | --- | --- |
| [狮王与疾风](statues-lion-wind.webp) | 狮王震吼 | 疾风女神 |
| [冰川与冥卫](statues-frost-jackal.webp) | 冰川神谕 | 冥卫壁垒 |
| [鸦医与独眼](statues-raven-cyclops.webp) | 鸦医汲魂 | 独眼猎杀 |
| [日冕与虚空](statues-sun-void.webp) | 日冕神皇 | 虚空女皇 |
| [苍龙与绯翼](statues-dragon-seraph.webp) | 苍龙天尊 | 绯翼圣裁 |

[图集切片](../src/statue-art.js)供试射场和战斗共用。两侧的石雕会朝向桥心。[巨像渲染](../src/statues.js)将画面投射到带起伏的表面，按视口调整位置和大小。受击裂隙、金属反光、边路光环与坍塌碎块由游戏实时绘制。[增益模型](../src/relic-models.js)和[光效](../src/relic-light.js)使用相同的运动轨迹。[音效](../src/audio.js)在本机预合成石裂、落石和高位钟鸣。

## 原图与提示词

### [poster.webp](poster.webp)

```text
Use case: stylized-concept
Asset type: original premium survival horror shooter video game main menu background key art, WIDE LANDSCAPE 16:9. Epic photorealistic cinematic poster. NO words, NO logos, NO UI.
RIGHT HALF: high impact shot of a battle-weary, handsome adult male HUMAN special forces infantry soldier in his thirties in charcoal and faded olive green tactical gear and thick field backpack, short rolled sleeves, black gloves, olive scuffed military helmet with a single orange stripe down middle, orange scarf around neck trailing behind, face smeared with soot, dark stubble and intense gaze. Struggling for survival on a ruined suspension bridge. Waist up, large in frame centered around x 65%, dynamic three quarter view, aiming and firing futuristic industrial heavy energy rifle towards bottom right, searing orange muzzle flash, flying embers. He is pursued by a menacing horde of grotesque roaring bald undead with leathery grey skin and glowing amber eyes, lanky clawed hands and stretched out mouths, tattered burgundy shirts, emerging from behind smoky wrecked cars, and above them one gigantic terrifying bald hunchback infection boss with huge arms, fanged roaring mouth, bone spikes and yellow industrial straps. Boss looming at x85% across y27% down behind human. No gore. Burning ruined city skyscrapers, broken suspension bridge cables and fire, cool grey teal overcast haze, warm shafts of firelight edge-lighting human soldier. Realistic skin texture, cinematic drama, AAA game quality. Human is clear main focus.
Composition CRITICAL: cluster all faces, main subjects and action on RIGHT 55% of frame. LEFT 43% of the picture remains extremely dark petrol smoky navy negative space throughout with subtle ruined city silhouettes, a few embers for a future text overlay. No abrupt cutoff, no hard divide. Hero helmet must be on RIGHT side. No type or titles anywhere. Full bleed, no border.
```

### [logo.webp](logo.webp)

```text
Use case: logo-brand
Asset: transparent cutout of an original, beautifully typeset professional arcade game title logotype, wide landscape 3:2 canvas. Only the logo, no scene. Transparent background.
The ONLY words are “尸潮突围” (these FOUR simplified Chinese characters, in this order on ONE single horizontal line: 尸 潮 突 围) with “DEAD RUSH” in tightly designed English below.
The logotype is loud, vivid and bold with custom chunky highly legible angular racing Chinese display type, thick tightly packed fast forward italic leaning to the right, very slight upwards tilt like a Japanese arcade game logo. 尸潮 in warm bone-white with light cool grey 3D bottom bevel. 突围 in radiant yellow shaded to deep yellow-orange at bottom. Letter faces printed with subtle battle-worn black chipped ink grain, dry brush details and little slash cuts, hard graphic black outline, a solid deep midnight navy chunky extruded drop shadow. Behind it a few sharp vivid red-orange brush stroke speed slashes and small black ink spatter. Centered immediately beneath the title in smaller but bold wide tracked condensed italic white uppercase letters “DEAD RUSH” on a black brush stripe with yellow speed streaks flanking it. Modern high-end game design, meticulously drawn, sharp ink, energetic comic book style, pairs with deep navy setting. Pure wordmark, absolutely no people, no zombies, no scenery, no weapons, no props, no emblems, no other letters, no rectangles, no UI. Keep the complete logo including splashes safely inside frame, use width fully.
```

### [soldier.webp](soldier.webp)

```text
Use case: stylized-concept
Asset: orthographic texture plate of adult soldier from BEHIND, full body from head to boots, in a neutral upright A-pose, back presented square to the camera, facing away from the viewer. Centered exactly, hands empty and apart from hips, legs slightly apart. Portrait 1024x1536. Neutral grey seamless empty background.
An athletic muscular real human male tactical infantry survivor with short sleeves, exposed muscular bare forearms, black tactical gloves, charcoal grey cloth uniform, realistic worn olive drab helmet with thin orange stripe running down center from top to back, side comms and ear protection, orange bandanna bunched around neck. Detailed bulky weathered olive and tan tactical pack, big high contrast stenciled faded white military star on backpack with straps on shoulders. Utility belt. Camouflage cargo trousers tucked into black military boots. A very distinct arm band in rescue orange. Iconic and heroic. Bright crisp contrast and lots of accurate fabric detail, AAA modern game character render, realistic studio lighting from above left. No guns or weapons, no logos or words. Must be the rear view and one body only.
```

### [infected.webp](infected.webp)

```text
Use case: stylized-concept
Asset type: texture reference plate for an original 3D zombie model. Tall narrow portrait image, orthographic straight FRONT view, full body from head to boots, arms slightly outstretched down to each side in a symmetrical letter A reference pose, legs straight, feet slightly separated. Subject fills frame vertically and is exactly centered. Seamless medium gray studio background. 
Subject: Very scary, realistic survival horror game infected former adult male civilian, a bald ghoul, unsettling oversized head, terrifying gaunt face, blank jaundiced glowing amber-white eyes staring at viewer, very wide open howling dark mouth, asymmetrical jagged teeth, leathery pale ashen green sick skin, branched black veins, strong sculptural cheekbones, strange stretched tendons on the neck. Wiry muscular humanoid anatomy. Distressed, sleeveless shredded blood-rust burgundy work shirt hanging open and torn exposing sickly skin ON CHEST under torn fabric. Worn grimy charcoal blue work pants with ragged tears and brown worn boots. Tough gnarled forearms and unnaturally long curved clawed fingers reaching downwards. Opaque clothing covers hips. No explicit gore.
Art direction: highly realistic textured AAA 3D game model render, incredible skin and fabric detail, haunting and nightmarish. Strong contrast. Neutral studio lighting from high front left, soft fill light. No horror scene, no shadows on background. One body only. ABSOLUTELY square to camera, looking straight forward, no twist or movement, arms and hands must be well CLEAR of torso from armpits to fingers for 3D rigging as in a modeling reference sheet. Hands empty. Fingers down. No titles, no guides, no labels or words.
```

### [mutant.webp](mutant.webp)

```text
Use case: stylized-concept
Asset: texture reference plate for an original 3D mutant zombie BOSS model. Orthographic straight front view, full body from head to boots, centered exactly, imposing broad symmetrical A-pose. Arms hanging down and slightly extending out to both sides to leave empty space between fists and thighs. On uniform middle grey. Subject filling frame. Portrait format 1024x1536.
A truly ghastly post-apocalyptic infection brute that once was an adult male, heavily mutated hulking anatomy, towering muscular, grotesque but no exposed gore. Massive bulbous hunchback body towering over all, wide huge shoulders, powerful giant fists and deformed elongated arms with huge knuckles. Bald, stone-grey mottled sickly zombie skin with glowing orange cracks, yellow blazing sunken eyes, enormous terrifying screaming mouth of jagged sharp teeth. Jagged spikes of bone and rusty metal emerging from his back and shoulders. Distorted cracked steel construction restraints on arms. Big diagonal industrial black straps and hazard yellow construction webbing on chest. Torn dark full length heavy work trousers and grimy combat boots. Empty fists. High end survival horror videogame character. Photorealistic, finely textured, very high contrast, light from front and above. No backdrop features, no text, no frames, no watermark. One subject only.
```

### [road.webp](road.webp)

```text
Use case: stylized-concept
Asset type: a square, seamless repeating game floor texture. Directly overhead looking perfectly straight down at a wide post-apocalyptic asphalt highway with digitally photoreal details, camera exactly 90 degrees to the flat plane. Straight very long length of a ruined THREE LANE road with faded BROKEN WHITE DASHED lane divider lines running VERTICALLY from bottom to top at exactly 1/3 AND 2/3 of the width, old solid worn yellow edge lines running vertically parallel very near both outer edges. Entire image is FULL BLEED dark grey mottled asphalt surface. No horizons. Deep organic fractures in pavement, grit, faded patches of dirt, worn old tire skid marks looping, black stains and small clusters of scattered gravel mainly on sides. Clear center area. Highly textured nuanced charcoal grey pavement, diffuse overcast daylight, two sets of white dashed vertical lines at x 33% and x 66%, yellow shoulder lines at x 4% and x 96%. Uniform neutral light with NO cast shadows. Perfect orthographic texture, top and bottom tile seamlessly. Nothing else. No raised objects, no sidewalks, NO vehicles, no people, NO lettering, no barriers.
```

### [ruins.webp](ruins.webp)

```text
Use case: stylized-concept
Asset type: expansive atmospheric background matte painting for original survival action game, wide 16:9 panorama.
Extremely cinematic realistic aerial view looking down at a burning post-apocalyptic flooded American industrial city, looking forward and DOWN at 30 degrees OVER DARK TEAL GUNMETAL WATER from 100 feet up. Entire lower half murky slate grey water with scattered driftwood, ruined pylons, reflections of fires and floating wreckage. Top half hard-edged shore of collapsed concrete skyscrapers, ruined port, collapsed cranes and charcoal skeletal smashed abandoned high rise buildings clustered along the FAR LEFT AND RIGHT edges, several distinct active orange fires with sparks, billowing black smoke. A river channel in the center leads to receding layers of towers in smog, a tiny sliver of bright dusty cloudy yellow grey sky at the very top. Atmospheric perspective. Gritty detailed realistic dark sci-fi survival environment, striking teal and rusty orange color grading, muted contrast, gray dramatic daylight through smoke. Environment only. NO roads or bridges across the water, no text, no logos, no characters, no foreground objects, no HUD.
```
