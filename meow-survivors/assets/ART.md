# 喵喵幸存者美术

本目录的原画使用内置 ImageGen 生成。角色依据真实家猫的毛色、体态和毛长设计，围巾、招式和名字是虚构设定。原始 PNG 保留在生成端，使用仓库的 [素材导入工具](../../tools/assets.mjs) 逐张生成无损 WebP，完整 RGBA 校验记录见[原画校验表](../../tools/artwork.json)。未使用现成游戏贴图或音频。

[构建脚本](../build.mjs) 从原画切出每格的完整主体，以适合渲染的尺寸内嵌。封面同时裁出 [大厅卡片](../../lobby/meow-survivors.webp)。游戏标题用 SVG 和语言文件里的文字排版，战斗由[武器绘制](../src/vfx.js)、[尾迹](../src/trails.js)、[光束](../src/beams.js)和[命中粒子](../src/effects.js)分层绘制。黑底光效使用滤色或加亮混合，实体弹头和毛线保留透明通道。

最初的三张步态图集各有 3 行、4 列。新增的 [cats-01.webp](cats-01.webp) 到 [cats-41.webp](cats-41.webp) 每张有 4 行、4 列，每行是同一只猫的 4 个落脚姿势。[角色表](../src/cats.js) 中的 `catSheets` 按文件编号和行号排列。构建时按行找透明间隔，避免把长尾和伸出的脚掌切在相邻格子里。第四帧也是选角立绘。对局按移动距离切换动作，停止时回到收步姿势。战场保留队长、随队成员和本局可救援伙伴的动作。

新增图集沿用 [stride.webp](stride.webp) 的方向、轮廓和跑步节奏。绘制时要求整张方形透明图分成四行，每行替换成指定猫种，保留金铃和围巾，逐行规定毛色、瞳色、脸型、耳形、尾长和爪子。每行从左到右依次为伸腿腾空、落地、换脚前伸和抬爪收步。

## 夜巡扩展图集与播报

新增 14 张图由内置 ImageGen 生成。道具和场景摆件按 4 × 4 的透明间隔切分，昼夜两组地图各有九张场景图和九张对应地面。晨曦剧场的三位守幕者和狮王第二套外观单独切分。星桥集市底图与可交互摊位分层绘制。图集中的物品顺序见[装备目录](../src/arsenal.js)，切分与内嵌规则见[构建脚本](../build.mjs)。

## 武器特效与音频

内置 ImageGen 生成了三张战斗图集。[尾迹](wakes.webp)和[范围特效](rings.webp)各有 16 格，[实体部件](materials.webp)有 9 格。弯曲弹道记录最近 14 个逻辑帧的位置，反弹时在接触点结束上一段轨迹。飞散的花瓣、碎冰和水珠沿经过的位置逐渐消失。伤害结算使用原有碰撞形状。

Sound 生成了全部配乐、英文语音和短音效。母带是 48 kHz、16 位双声道 FLAC，逐份核对解码后的采样率、声道数和完整 PCM。原始录音和续作文件留在本地。

- [英文战斗播报](announcer.flac)使用同一个 VoiceCaster 声线，覆盖 12 个事件，含金爪挑战。每句单独剪去留白并调整响度。[台词](../src/locales/en-US.js)与[音频切点](../src/cues.js)共用事件 ID。播报期间音乐与音效暂时降低音量。
- [效果音](effects.flac)含 48 个独立片段。按钮、翻页、选牌、猫叫、武器出招、命中、暴击、拾取及结算各有对应录音。播放切点单位为毫秒，耗时按实际录音计算。
- [配乐打包](../soundtrack.mjs)将分段母带按原顺序接回，循环两端各用一帧相邻素材作填充，再编码成 160 kbps 立体声 MP3。[播放模块](../src/audio.js)跳过编码延迟和填充，按曲目切换淡入淡出。音频全部随 HTML 内嵌。

| 场景 | 母带 | 循环时长 |
| --- | --- | ---: |
| 大厅 | [home](music/home.flac) | 38.4 秒 |
| 月见小镇 | [town 1](music/town-1.flac)、[town 2](music/town-2.flac) | 64 秒 |
| 风暴渔港 | [harbor](music/harbor.flac) | 42.044 秒 |
| 枫火山道 | [ridge](music/ridge.flac) | 60 秒 |
| 星落天台 | [rooftop](music/rooftop.flac) | 48 秒 |
| 首领战 | [boss](music/boss.flac) | 48 秒 |

## 武器图集提示词

### [wakes.webp](wakes.webp)

```text
Use case: stylized-concept
Asset type: game VFX texture atlas, 1.5:1 landscape 1536x1024 px. Black-backed for additive in-engine glow. Sixteen separate original hand-painted 2D projectile wakes arranged in an exact 4 columns by 4 rows grid. Each invisible cell is a landscape rectangle. Each streak flies HORIZONTALLY TO THE RIGHT with a concentrated thicker leading edge at the right, wisps breaking away into tiny pieces and tapering to the LEFT. NO projectile objects at the tips, only the beautiful trails they leave. Whole shapes, centered inside their cells with clear black space all around. On a perfect pure pitch BLACK background. NO visible separators, no labels, letters, frames, UI or marks.
Style: premium fantasy action RPG anime effects, fluid tapered brush strokes with luminous white-hot glints, rich saturated color gradients and translucent light, striking value contrast. Rich chunky silhouettes with varied thickness, recognizable at thumbnail size. Each trail has a distinct material, NOT the same speed lines in different colors.
Row 1 from left to right:
1. A powerful cobalt and turquoise breaking ocean surf crest with curls of seafoam and white spray droplets.
2. A mint jade swoop of flowing wind with soft feather barbs and a small airy spiral.
3. A red-orange tongue of dragon fire with two licking flame tips, flying ember flecks and a molten gold core.
4. A crystalline ice wake made of broken cyan glacier shards and sharp little diamond splinters.
Row 2:
5. Fluttering cloud of rosy sakura petals blowing off a bright pink blossom, separated floating petals.
6. A royal violet magic mist full of sparkling butterfly scale dust with a few distinct tiny lilac butterfly silhouettes.
7. A broad spattered blue indigo calligraphy brush smear with rough bristle ends and liquid ink splashes.
8. A small rainbow shooting-star tail with parallel curved candy bands and four-point sparkles at the tip.
Row 3:
9. Brilliant forked yellow lightning crackling backward into branching narrow sparks.
10. A delicate folded silk ribbon, curling pink and peach with luminous gold trim, distinct S folds and fishtail.
11. A painterly golden orange tiger-claw rake of three tapered parallel slashing talon strokes with scattered sparks.
12. Playful jade green burst of flying narrow bamboo leaves with a curl of leaf dust.
Row 4:
13. A ghostly crescent moon streak, a broad undulating lavender wave with stardust and tiny white crescent shapes.
14. A bright brass-gold sun flare spear with an intense glow and drifting glittery sparks.
15. An iridescent pearl wake, bubbles in pearly pink, blue and white, with a short luminous soft pastel cloud.
16. A teal and gold dragon breath plume, roiling will-o'-the-wisp flame tips blowing left.
Keep all margins clean and absolutely black. 4 by 4 evenly spaced array. No crossing gutters.
```

### [rings.webp](rings.webp)

```text
Use case: stylized-concept
A SQUARE 2D fantasy action game VFX sprite sheet on a solid pure BLACK #000000 background for additive glow rendering. Production asset for a top-down hand-painted action game. EXACTLY sixteen evenly spaced, visually independent energy effects, in a perfect FOUR by FOUR grid. Each individual effect centered in one invisible square, seen orthographically straight overhead, perfect circle shape, fully contained in its own cell with 10% black padding on every side. NO grids or lines between cells, no text, no icons, no numbers, no weapons, no characters. Clean unlit negative space throughout the sheet.
Art direction: Stunning hand-painted anime action VFX with a playful fantasy feel. Luminous and saturated jewel colors, fast tapered brush strokes, vivid white hot cores, flying fragments, clean delicate gradients to pure black. High contrast readable strong shapes, energetic. Most are airy CIRCULAR shockwaves, EMPTY BLACK center to keep the hero visible inside. No solid filled discs. Each cell completely isolated with a black margin. Top-down, no perspective.
Row one, left to right:
1. Golden bell sound ring with four tiny bright ringing bells of light, thin concentric vibrating arcs, small sparkles.
2. Whirlpool of luminous blue water with three curling turquoise breaking whitecaps and foam.
3. Swirling ring of emerald green tea and windblown fresh mint leaves, tiny gold flecks on the rim.
4. Snowflake ice explosion, circle of six or eight big blue ice spires pointing outward, with ice chips scattered.
Row two:
5. Spectacular pink gold and violet festival firework burst, fine spark trails with glowing dots at the ends.
6. A bright hot pink five point star impact with little gold sparkles scattering outward and prismatic purple confetti.
7. Amethyst violet electric plasma circle of branching lightning and little sparks around black center.
8. Shattered turquoise glowing soap bubbles and foam in a circular splash with iridescent edges.
Row three:
9. Fiery ring of licking golden red-orange flames with black open center and rising cinders.
10. A brushy round splat of radiant indigo and electric blue ink droplets like a Japanese calligraphy ensō.
11. A delicate circular whirl of individual drifting pink cherry blossom petals with a few whole five-petal flowers, empty center.
12. A vigorous bright scarlet and gold Japanese festival drum shockwave, tomoe-like swirls and round gold studs around the perimeter.
Row four:
13. A circular halo of eight warm gold rotating rays, like a blazing solar corona, dark eclipse center.
14. A dense bright burst of gold and orange impact spikes with one bold cartoon feline paw print in the center, three tiny scratch arcs.
15. Explosive halo of many short triangular rose gold spikes, bright coral sparks and curls of hot pink thread.
16. A round oriental parasol canopy of fine red-gold paper spokes and scalloped luminous gossamer pink edges decorated with little flowers, viewed from directly above.
NO shapes touching other cells, generous black spacing, no ambient backgrounds.
```

### [materials.webp](materials.webp)

```text
Use case: stylized-concept
Create a TRANSPARENT PNG 2D sprite sheet for an original hand-painted cat adventure game. Landscape, 1536 by 1024. Exactly NINE independent small horizontal sprites arranged in 3 columns and 3 rows on a TRANSPARENT background. Invisible equal rectangular cells. Each shape centered with comfortable empty margins and clear open space around it. No labels, borders, grids, light effects, glows, drop shadows or background. Rich colors, crisp cute anime mobile game rendering, bold plum ink outlines, gleaming highlights, soft cel shading. These are MATERIALS flying horizontally, drawn large to read even at tiny game sizes. Gentle natural curves with depth and foreshortening. Nothing else.
Top row: three separate long wiggling trails of thick twisted yarn viewed from the side. NO ball at either end. Frayed fibers trailing at the LEFT, neatly exiting toward the RIGHT.
Top LEFT: ONE bright cherry red wool cord trailing in a loose S curve, one large loop, tufts coming off it to the left and two champagne pink highlights spiralling down the twist.
Top MIDDLE: ONE thicker red wool cord in a flowing loose loop wrapped with three conical shiny golden spikes and little golden thread around the braid.
Top RIGHT: ONE midnight violet fuzzy strand of yarn looping back on itself with purple wisps, small violet tufts and highlights.
Middle LEFT: ONE beautiful salmon-orange octopus tentacle with a single row of ivory pink suction cups. Thickest end at left, stretching out to a delicately curled pointing tip on right. A long horizontal shallow S-curve. Isolated arm only, no body.
Middle CENTER: A sharp white origami paper dart flying toward the RIGHT with vivid vermilion folded edges and a few scattered tiny cream and red folded paper triangles fluttering in its wake on the left.
Middle RIGHT: A slender jade green bamboo blow dart pointing RIGHT with gold sharp tip, red binding, little mint green fins.
Bottom LEFT: Pink satin bow with golden bell knot on the RIGHT, and two short flowing glossy forked ribbons trailing off to the left, graceful, delicate and ornate.
Bottom CENTER: A shining violet and gold calligraphy fountain pen nib, pointing RIGHT, drawing a short swooping stroke of deep purple ink which splatters off to the LEFT. No bottle.
Bottom RIGHT: A single gorgeous golden peacock feather, rich teal eye, green silk barbs, a few little tufts trailing on the LEFT. Quill points to the RIGHT.
No large ambient lighting or backgrounds. Transparent gutters. 3 columns by 3 rows. No other items.
```

## 本次新增原画提示词

### [night-tools.webp](night-tools.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Row 1: turquoise kite with pink cat face; brass acorn spinning top; red folding fan with white flowers; green bamboo blowpipe with dangling orange tassel. Row 2: Indigo calligraphy brush dipped in blue ink; round orange Japanese paper lantern; purple game die with gold pips; pink cherry blossom twig. Row 3: Red horseshoe magnet shaped tuning fork; sky-blue glass marble; spool of pink ribbon with tiny scissors; white shuttlecock with three teal feathers. Row 4: golden sun mirror; spiral turquoise sea shell; warm loaf of bread with cat face; crimson parasol umbrella.
```

### [port-tools.webp](port-tools.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Row 1: heavy blue anchor with gold rope; green straw broom; golden wind chime with blue paper; deep indigo fountain pen and black ink bottle together. Row 2: brass draw-tube telescope; vivid pink spinning wind pinwheel; red traditional drum with small mallet; green pair of peas in half-open pod. Row 3: blue lightning horseshoe; orange flame candle on brass base; shiny pink pearl in a clam; icy teal dragon mask. Row 4: small red samurai cat helmet; purple night butterfly; winged golden feather quill; lucky wicker fishing creel basket of tiny silver fish.
```

### [coast-kit.webp](coast-kit.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Row 1: orange koi fish with long golden fins; blue swordfish; inflated yellow pufferfish; violet jellyfish. Row 2: adorable red octopus; slender mint-green eel; golden mechanical sunbird; turquoise origami wolf. Row 3: purple ominous skull pendant; lucky cash money tree; orange bottle of tonic; archer quiver full of teal arrows. Row 4: bright pink cat perfume flask with heart motif; green teapot with steam; luminous red fiery heart locket; beautiful clean golden trophy with cat ears.
```

### [cat-relics.webp](cat-relics.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Row 1: wind-up baby mouse with a brass key; folded parchment map of a tiny town; brown field journal with a green bookmark; red wooden piggy-bank with a lucky cat face. Row 2: four golden cat paw prints together as one blue medallion; stack of blue cards with stars; orange hourglass with wings; a purple cracked jingle bell. Row 3: radiant four-pointed gold star on an ornate pedestal; red leather almanac with cat on its cover; glass tube with multicolored marbles; silver monocle. Row 4: fortune sticks in green bamboo pot; sealed mysterious purple scroll; silver double-sided handheld mirror; deep turquoise infinity ouroboros ring.
```

### [harbor-heirlooms.webp](harbor-heirlooms.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Row 1: purple key with a small candle attached; spool of shimmering silver thread; luminous blue crystal shard; adorable smiling mimic treasure chest with teeth. Row 2: enameled north sky blue winter snowflake brooch; ruby red southern sun brooch; western purple crescent moon brooch; emerald eastern leaf brooch. Row 3: blazing red mask of a tiger; green mask of a bird; blue mask of a whale; amethyst mask of a rabbit. Row 4: bright jade treasure chest with heart; bright violet shimmering treasure chest with sword; small elegant bronze treasure chest; striking ornate black and purple obsidian treasure chest.
```

### [night-routes.webp](night-routes.webp)

```text
Create a single SQUARE painted landscape atlas. Exactly THREE rows and THREE columns of independent scenic thumbnails for the map selection of a cozy original cat adventure game. Every thumbnail is a perfect square establishing shot in a different Japanese fantasy environment at blue hour. High budget hand-painted anime backgrounds, jewel-like lanterns, crisp, detailed, rich and vibrant, clean shapes readable even on a small screen. Harmonious mix of indigo and brilliant warm light. Place the unique landmark in the CENTER of each square to survive a horizontal crop. Full bleed, panels touching at the exact thirds with NO gutters, borders, fades, text, type, people, characters, labels, lettering, signage, symbols or UI at all. No object may cross a panel. 9 panels, same size. From left to right in rows: Top row: starlit cathedral clock tower in golden clouds; glowing red persimmon orchard near old shrine; teal steam train crossing a causeway on the sea. Second row: warm traditional wooden school with paper kites; twinkling purple flower garden with a large white windmill; blue lagoon with giant pink clams. Third row: a huge red festival drum in a street fair; emerald hedge maze and little white gazebo; round violet gladiator arena with a blood moon.
```

### [dawn-routes.webp](dawn-routes.webp)

```text
Create a single SQUARE painted landscape atlas. Exactly THREE rows and THREE columns of independent scenic thumbnails for the map selection of a cozy original cat adventure game. Every thumbnail is a perfect square establishing shot in a different Japanese fantasy environment at blue hour. High budget hand-painted anime backgrounds, jewel-like lanterns, crisp, detailed, rich and vibrant, clean shapes readable even on a small screen. Harmonious mix of indigo and brilliant warm light. Place the unique landmark in the CENTER of each square to survive a horizontal crop. Full bleed, panels touching at the exact thirds with NO gutters, borders, fades, text, type, people, characters, labels, lettering, signage, symbols or UI at all. No object may cross a panel. 9 panels, same size. From left to right in rows: Top row: deserted sandstone dunes moonrise with a buried gate; snowy icy staircase climbing a mountain lit by a green aurora; luminous multicolored kaleidoscope stone street with mismatched buildings. Middle row: wood fired pottery kilns glowing orange; huge brass clockwork wheels in a violet clock tower; splendid glowing gold proscenium theater and red curtains at dawn. Bottom row: a dark inn with vivid purple lanterns in the rain; narrow cobblestone alley covered by abundant white flowers; underground treasure vault with a giant turquoise crystal and chests of gold.
```

### [night-tiles.webp](night-tiles.webp)

```text
Create one SQUARE game texture atlas for a cozy cat survival action RPG. Exactly THREE rows and THREE columns of independent square floor swatches that are physically seamless within each panel. Strictly TOP DOWN ORTHOGRAPHIC flat ground textures, edge to edge, midnight low values, dark, matte, soft painterly anime gouache. Very subtle small repetitive details only, enough contrast for bright enemies to stand out. All nine swatches are the same size and texture intensity, clean neutral pavement across every edge. No perspective, horizon, large objects, grass tufts, light sources, framing, pathways or foreground props. Full bleed, panels touching at the exact thirds with NO gutters, borders, fades, text, type, people, characters, labels, lettering, signage, symbols or UI at all. No object may cross a panel. 9 panels, same size. From left to right in rows: Top row: dark navy marble floor and thin barely-there gold veins; muted orchard moss with tiny scattered orange leaves; dark horizontal slate blue wood planks. Second row: warm deep brown wood floor with pale falling petals; muted emerald grass with tiny violet flowers scattered sparsely; dark teal shallow rippled sand. Bottom row: smoky brown square brick road speckled with red confetti; cool dark green mossy flagstones; rich purple radial arena blocks with very subtle lines.
```

### [dawn-tiles.webp](dawn-tiles.webp)

```text
Create one SQUARE game texture atlas for a cozy cat survival action RPG. Exactly THREE rows and THREE columns of independent square floor swatches that are physically seamless within each panel. Strictly TOP DOWN ORTHOGRAPHIC flat ground textures, edge to edge, midnight low values, dark, matte, soft painterly anime gouache. Very subtle small repetitive details only, enough contrast for bright enemies to stand out. All nine swatches are the same size and texture intensity, clean neutral pavement across every edge. No perspective, horizon, large objects, grass tufts, light sources, framing, pathways or foreground props. Full bleed, panels touching at the exact thirds with NO gutters, borders, fades, text, type, people, characters, labels, lettering, signage, symbols or UI at all. No object may cross a panel. 9 panels, same size. From left to right in rows: Top row: dim aubergine sand ripples; glacial deep turquoise ice cracks; dim jewel tones of irregular cobblestones. Middle row: dark fired terracotta herringbone brick; dark midnight blue terrazzo with little brass inlays; richly colored deep burgundy theater carpet with subdued repeating gold fleur-de-lys motif. Bottom row: rain wet violet paving stones; blue-grey cobbles with just a few white jasmine petals; dark deep ocean teal octagonal floor with very small gold specks.
```

### [sky-masters.webp](sky-masters.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Legendary jeweled items. Row 1: majestic teal and gold eagle shaped kite; spinning top made of crimson lightning; elegant white folding fan with flames; bamboo blowpipe with a jade dragon head. Row 2: royal ink brush with crystal bristles; flaming red lantern with golden wings; rainbow many-sided gemstone die; miniature sakura tree in clouds. Row 3: blue resonating trident with silver rings; blue marble with rings like a planet; flying pink ribbon bow with gold stars; angelic shuttlecock made of golden feathers. Row 4: solar eclipse crown with white rays; enormous conch with a tidal wave; king cat toast loaf wearing a crown; celestial violet parasol decorated with stars.
```

### [sea-masters.webp](sea-masters.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Legendary sky weapons and enchanted shadow twins. Row 1: iridescent golden anchor coiled in sea serpent; red broom sprouting feathered wings; silver wind chimes in snowy mist; unfurled scroll filled with sparkling painted stars. Row 2: cluster of perfect luminous pearls in a crown; crowned turquoise dragon head facing right; scarlet samurai helmet with golden antlers; translucent pink and indigo butterfly with six wings. Row 3: peacock feather tipped in gold; smoky blue shadow cat paw; shadowy purple ball of yarn with fangs; enchanted black and blue ghost bell. Row 4: dark violet crystalline feather; shadow anglerfish with blue lure; indigo lightning thunderbolt; translucent dark blue folded paper crane.
```

### [post-bazaar.webp](post-bazaar.webp)

```text
A single widescreen 16:9 playable video game background illustration of a Japanese cat village night market, seen from a raised front-facing slightly top-down isometric angle, a symmetrical wide empty open-air plaza made of dark indigo cobblestones, lined above and to the sides with many small market stalls with rich vermilion, ochre, emerald and lavender awnings in the back, tiny golden festival lanterns, fireflies, sakura, a starry twilight sky with cozy Japanese shop rooftops. Cats sell magical novelties at distant stalls. Leave most of the center and bottom two thirds of the composition as continuous broad uninterrupted open blue floor with subtle detail. Strong perspective mood lighting on the outer sides, darker center. Premium hand-painted crisp anime film background, deep and rich saturated midnight blue with golden rim light and starry details. NO writing, text, numbers, symbols or signs, no UI, no foreground animals, no hero figure, no obstacles in the middle of the floor. This is a clean playable background plate.
```

### [route-props.webp](route-props.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. These are top-down game scenery props for a Japanese seaside village at night, slightly isometric, solid with darker blue-purple shadow tones, keep saturation subdued. Row 1: dark blue cathedral column on square base; full persimmon wood crate; crossing signal with yellow stripes; stack of wooden school books with folded paper crane. Row 2: purple flower hedge and picket fence; blue coral and pink shells; taiko drum on a stand; dense cubical dark green clipped mint hedge with few leaves protruding. Row 3: stone arena brazier; ancient sandstone ruin block; block of aquamarine ice; blue mosaic fountain. Row 4: little clay furnace and pots; brass cogwheel mounted on wood; purple wooden screen divider; square hedge of white jasmine flowers.
```

### [midnight-show.webp](midnight-show.webp)

```text
Create a single SQUARE transparent PNG game sprite atlas for an original cozy cat adventure. Exactly 16 isolated single handheld object icons arranged in FOUR perfectly evenly spaced rows and FOUR columns, strictly orthographic grid. Each whole object centered in its quarter-width quarter-height square, occupying at most 68% of that cell, with a generous clean fully transparent gutter. Bright, legible small-size premium hand painted cel-shaded 2D anime RPG inventory items, thick crisp midnight navy keylines, luminous juicy candy colors, silky warm rim highlights, sometimes a tiny paw motif. Charming traditional Japanese night market and cat theme. Hard alpha edges, absolutely NO floor, glow spill, text, numbers, dividers, frames, card shapes, watermarks or scenery. Do not connect or overlap items. Please render from left to right by rows. Single SQUARE transparent PNG sprite atlas of completely ORIGINAL fantasy animals as adorable but formidable chibi stage villains, exactly FOUR separate full-body character sprites in a clean two by two grid. 2 rows of 2. Each is centered in its own quarter of the canvas with 14 percent clean alpha spacing on every side, nothing overlaps. Thick clean dark indigo outline, hand painted detailed 2D anime action RPG art, expressive faces, luminous accents, crisp legibility, strong contrasting emblems and very distinct silhouettes. All portrayed facing slightly left with body facing viewer. Theme is magical bell tower theater orchestra in a Japanese night village. Top left: a stout navy-blue top-hatted tanuki stage magician dressed in a gorgeous teal and gold frock, holding a deck of glowing playing cards. Top right: a tall scarlet dancing Japanese red-crowned crane with red and white feather fan wings and violet opera ribbons, wearing a small black crown. Bottom left: a large fierce clockwork white lion with a radiant circular mane of golden clock hands resembling a sun, cobalt blue armor and a giant golden bell on chest. Bottom right: majestic fully awakened lion with a huge blazing orange clockwork mane, bright blue eyes, wings of flowing white and gold ribbons, fierce and magical, a blue star gemstone, lion holding its paw up. All feet, wings, hats, tails, crests and hands fully contained with generous space around. STRICT transparent background, hard silhouettes. No floor, drop shadows, text, letters, dividers, numbers, logo, frames, scenery or ambient effect bleed.
```

## 原画提示词

### [cover.webp](cover.webp)

```text
Use case: stylized-concept. Asset type: full bleed WIDE 16:9 cinematic title screen illustration for an original cute, action-packed arcade game about real house cats protecting a seaside fishing town against hordes of mischievous midnight spirit mice. No text. No typography. No UI. Very strong intentional ASYMMETRICAL composition designed for a title placed later on the LEFT.
On the RIGHT a large close-up irresistible heroic chubby bright orange mackerel tabby and white kitten, bold orange stripes on forehead, white muzzle, huge determined shiny amber eyes with catchlights, little fang, ears upright, tiny red fluttering scarf with a golden bell. Runs and leaps toward us, slightly facing left, four natural cat legs, one huge foreshortened adorable front paw reaching at camera, visible coral pink toe beans and magical sweeping yellow claw arcs. Its face is centered at 69 percent across, 39 percent down. A round slate blue British shorthair with copper eyes, and a cream Siamese kitten with brown face and bright blue eyes leap alongside on the far right and behind the lead. In the bottom foreground corners a few tiny round dark purple scruffy spirit mice with pink noses, bright eyes, mouse ears, little fangs look up in surprise. Loose glowing specks, a red yarn ball trailing a thread, a couple of flying golden fish snacks.
Background: Japanese-inspired tiled rooftops of a tiny fishing village on the bay, glowing orange paper lanterns, twilight indigo-blue sky, soft pink and lavender clouds, big warm creamy golden full moon like a halo behind the lead cat to the upper right, gold rim light, rich blues, violet and teal atmospheric depth. Keep entire LEFT 43% open tranquil deep blue sky and distant town at low contrast as negative space for game menu. No characters on left, no light sources on left. Lively, warm, exhilarating. Premium hand drawn 2D anime film key visual, chunkily inked dark outlines, cel shading, expressive eyes, soft painted background with visible brush strokes. Bold readable colorful silhouettes, clean confident shapes, high contrast. No humans, no clothing other than scarf, no logos, no letters, no watermark, no borders.
```

### [cats.webp](cats.webp)

```text
Use case: stylized-concept. Asset type: transparent character sprite sheet for an original professional arcade cat game. SQUARE image, strict regular three by three grid of NINE separate full-body cute cat characters on a truly transparent background. Exact 3 columns x 3 rows of equally sized square cells without visible borders. One whole cat centered in each cell with clear generous gutter space on all sides, no parts touching, NO ground shadows or effects, NO text. Every silhouette must fit entirely in its own cell including ears, tail and paws. All equally sized. A consistent premium Japanese hand-drawn 2D anime mobile game aesthetic. Bold very dark brown ink outline, cute chunky chibi shapes, smooth two tone cel shading and crisp bright highlights. Big expressive bright glossy eyes, cute little triangular noses, natural cat bodies and markings with visible fur tufts. Each kitten is standing in a lively playful action stance on four short legs, big round head, tail curled up behind, one front paw raised ready to run, facing camera slightly towards the RIGHT. Not humanized, no humans. All wear a tiny differently colored scarf and a golden bell.
Read by ROW:
Top left: orange mackerel tabby with amber eyes, white muzzle, white socks, vivid red scarf.
Top middle: chunky round British Shorthair solid blue grey with copper eyes and royal blue scarf.
Top right: elegant Siamese kitten, pale cream with dark chocolate mask, paws and ears, bright blue eyes, teal scarf.
Middle left: fluffy seal bicolor Ragdoll with inverted white V, blue eyes, lilac scarf.
Center: powerful brown striped long haired Maine Coon with tufted pointy ears, golden mane, emerald scarf.
Middle right: Bengal cat with warm gold and black leopard rosette coat, green eyes, red-orange scarf.
Bottom left: distinct calico Japanese Bobtail, white coat with orange and black patches, stubby tail, pink scarf.
Bottom middle: pure snowy white long haired Persian, round flat face, sky blue eyes and pastel blue scarf.
Bottom right: glossy solid jet black Bombay kitten with striking large golden eyes and yellow scarf.
No other objects, no lettering, no frames, no background scenery or labels, just the nine distinct adorable brave house cats.
```

### [foes.webp](foes.webp)

```text
Use case: stylized-concept. Asset: transparent sprite sheet of cute enemy monsters for an original polished 2D arcade action game about cats fighting spirit mice in a moonlit fishing town. SQUARE image with exactly SIXTEEN isolated enemy sprites in a perfectly regular 4 by 4 grid, one centered per cell. Each a single complete creature, perfectly separated from neighbors with generous blank gutters on every side, no overlaps or clipped parts, no shadows cast on the ground, NO frames, NO lettering. Transparent background. All facing slightly to the LEFT with energetic confrontational expressions, readable at tiny size. Premium Japanese hand-drawn super deformed chibi anime style, thick very dark plum ink outlines, simple, vivid colorful two-tone cel shading and crisp highlights. Bold silhouettes. A little mischievous and funny, no horror.
ROW ONE from left: (1) a very round dusky purple spirit mouse with cute huge pink rounded ears, pink nose, little buck teeth, sneaky eyes and curly tail, (2) small lavender bat with purple wings out and two white fangs, (3) mint green bubble slime with angry cute eyes, (4) spiky yellow pufferfish with orange fins.
ROW TWO: (1) tiny hooded indigo mouse sorcerer holding a hot pink crystal, (2) red hermit crab with blue armored spiny shell, (3) wispy white ghost with blue flame tail and pink cheeks, (4) angry red round paper lantern monster with two small spirit flames.
ROW THREE: (1) colorful turquoise and violet moth with two big wings, (2) dark brown charging wild boar with tusks and red headband, (3) speedy masked charcoal ninja weasel with red scarf, (4) walking toadstool monster with big red cap and white spots.
ROW FOUR: four dramatic bosses, same grid. (1) A plump purple RAT KING in a gold crown and red ermine trimmed cape wielding a big gold fork, (2) a teal armored giant sea crab samurai with two giant claws, (3) fiery orange and white fox spirit with multiple fire tipped tails and red markings, (4) dark purple celestial horned owl with a golden crescent on forehead and magic blue wings spread.
Just 16 unique sprites. Strictly four rows and four columns. No extra objects or backgrounds.
```

### [weapons.webp](weapons.webp)

```text
Use case: stylized-concept. Asset type: TRANSPARENT square sprite atlas for a premium cute anime game about cats defending a seaside fishing town. Exactly sixteen different hand illustrated loot icons in a precise uniform grid of 4 columns and 4 rows. One SINGLE clearly identifiable object per cell, floating freely, each fully visible and centered in its cell occupying 72% of its width and height with generous transparent padding between them, no overlapping whatsoever. Truly transparent background. NO square tiles, borders, text, numbers, lettering or badges. Readable at very small sizes. Japanese chibi game inventory art, crisp thick dark indigo-brown ink outlines, two-tone cel shading, rounded, highly saturated candy colors, little white shine marks, subtle bright gold trim where appropriate. No cast shadows under objects and no background effects. ROW ORDER from the left must be followed:
ROW 1: (1) Cute orange tiger striped kitten paw with four pink toe beans facing viewer, and three short white claw tips (2) bright red ball of yarn loose trailing strand (3) big golden cat jingle bell with red knot (4) turquoise feather with gold quill.
ROW 2: (1) shiny indigo blue silver flying fish curved like a boomerang (2) chunky yellow lightning bolt (3) symmetrical sparkling light blue six point ice snowflake (4) ceramic tea bowl with bright green matcha and a mint leaf.
ROW 3: (1) single chunky red and gold firecracker with lit fuse (2) gold crescent moon with deep violet jewel (3) bright pink five pointed shooting star with comet tail (4) folded white and red origami paper crane.
ROW 4: (1) big rounded golden fish-shaped taiyaki snack facing right (2) a red and gold closed pirate treasure chest with a paw lock (3) pink tin of cat food open with delicious meat (4) a glowing cut faceted diamond shaped cyan blue crystal gem.
All sixteen clean iconic silhouettes equally weighted. NO written marks.
```

### [charms.webp](charms.webp)

风格参考图为 [weapons.webp](weapons.webp) 的原始 PNG。

```text
ROW 1: (1) thick red round steak with white bone (2) bright golden stopwatch with clock hands but NO numerals (3) long flowing coral red scarf (4) single orange and white winged sneaker with turquoise laces.
ROW 2: (1) red and silver horseshoe magnet (2) shiny emerald green cat eye gemstone with vertical slit pupil set in gold rim (3) blue shield with gold paw print crest (4) plush pink heart-shaped pillow with white stitching.
ROW 3: (1) small opened brown bag of marbles containing red, yellow and blue glass marbles (2) open golden book with magical stars (3) sprig of bright green four leaf clover (4) ornate gold framed hourglass with purple sand.
ROW 4: (1) attractive red and gold gift box with large yellow ribbon (2) a handsome golden trophy cup with paw print (3) cozy little red roofed wooden cat house with cat head shaped entry hole (4) a brown leather closed field journal with a golden paw print emblem and red bookmark.
All sixteen clean iconic silhouettes equally weighted. NO written marks.
Image 1 provided is a STYLE reference only, render my list in exactly the same inked flat 2D anime cel shaded graphic style with thick dark outlines as image 1. Do not include any objects from the reference. Avoid realism.
```

### [ground.webp](ground.webp)

```text
Use case: stylized-concept. A square texture atlas with FOUR square environmental GROUND TILES for an original cute 2D top-down fantasy game in an enchanted Japanese fishing town. Full bleed exact 2x2 grid, NO borders, NO padding. Each quadrant is a different flat, seamless, endlessly repeatable terrain texture viewed directly from overhead, orthographic looking straight down. No perspective, no sky, no characters or objects. Like a handcrafted premium action RPG, hand painted brush shapes plus subtle inked edges, restrained ornamental detail. Must be low contrast and medium dark, beautiful and subtle to support brightly colored tiny characters on top. Uniform soft illumination edge to edge. Each individual tile goes all the way to its edges without vignetting.
TOP LEFT: moonlit indigo blue-grey stone paving in a Japanese fishing village square, worn irregular rounded rectangular slate cobbles in staggered horizontal rows about ten across, little tufts of muted green moss and a few tiny fallen pink cherry petals in the cracks.
TOP RIGHT: deep muted teal-blue weathered wooden boards of a harbor pier at night running horizontally, subtle rectangular hammered metal plate joints, iron nails, fine wood grain, knots and sparse barnacles, salt water stains.
BOTTOM LEFT: warm dusk reddish brown plum flagstone path of a mountain shrine blanketed in tiny scattered bright burnt orange and dark red Japanese maple leaves, fine cracks and bits of moss.
BOTTOM RIGHT: deep blue-violet purple moonlit observatory floor of large octagonal stone mosaic tiles with occasional subtle small four pointed golden stars and little faded crescent moon inlays.
Entire image contains ONLY four square pavement textures touching edge to edge, no text, no grid lines dividing the four panels, no walls, no signs, no large objects or scene, no borders.
```

### [places.webp](places.webp)

```text
Use case: stylized-concept. Asset: landscape level select artwork sheet. Wide landscape 16:9 image split into four gorgeous separate widescreen scenes arranged in a perfectly aligned 2x2 grid, no borders or margins. Anime background art of an enchanted Japanese fishing village and its surroundings in four different moods, no characters, no cats or people. Professional 2D hand painted vibrant richly atmospheric colorful animation backgrounds, clean cel shading, clouds, luminous golden highlights, painterly brush details and readable silhouettes. In each little landscape, frame a recognizable landmark in its middle with the ground near the bottom and sky towards top as viewed at eye level, expressive depth, the mood is adventurous and magical.
UPPER LEFT quadrant: village plaza with tiled Japanese rooftops, cherry blossoms, strings of glowing warm lanterns and a giant wooden beckoning lucky cat statue in the town square at blue hour beneath pink clouds and a big full moon.
UPPER RIGHT: teal turquoise stormy fishing harbor with a red and white lighthouse shining a beam over rolling waves, bobbing japanese fishing boats, fish flags and wet wooden docks, rain.
LOWER LEFT: autumn crimson mountain forest temple at sunset with a glowing huge red torii gate, stone guardian fox statues and bright orange Japanese maple trees and leaves on stone stairs.
LOWER RIGHT: fantastical indigo deep space observatory, glowing gold armillary sphere and crescent moon among majestic stone columns in an ocean of lavender clouds and sparkling stars, magical purple nebula.
Full bleed 4 equal size landscape panels, touching edge to edge. NO gutters, no divider lines, no overlays, no frames. No text anywhere, no graphic design, no UI, NO logos or watermark.
```

### [props.webp](props.webp)

```text
Use case: stylized-concept. Asset: square TRANSPARENT sprite atlas for a top-down 2D hand-drawn action game in a Japanese fishing town populated by cats. Exactly SIXTEEN different isolated small scenery props in a precise uniform 4 columns x 4 rows grid with NO visible lines. Each object in the middle of its square cell. Large empty gutters, no clipped parts, no overlapping. Very clean Japanese anime game art with dark bold ink outlines, cel shading with soft highlights, cool blue-purple night shadows and warm lantern light. A slightly overhead RPG camera looking 40 degrees down at the FRONT of each object to show its top and front faces. No ground, no external shadows or floating pieces. NO letters, labels, text, or badges.
Row 1, left to right: (1) traditional Japanese stone lantern with a glowing yellow window, (2) cute low round pink flowering azalea shrub, (3) a short wooden post and hanging glowing orange paper lantern, (4) small stone maneki neko cat statue with a red scarf.
Row 2: (1) round wooden barrel banded in iron with starfish (2) wooden lobster trap with fishing net and blue float (3) low stack of chunky coiled rope with small red buoy (4) open wooden crate full of silver fish.
Row 3: (1) short stone guardian fox statue in a red bib, (2) a dense low bush with red and orange maple leaves (3) cluster of little dark rocks with orange mushrooms and yellow grass, (4) a small wooden votive shrine with red roof.
Row 4: (1) glowing cluster of purple amethyst crystals, (2) a golden brass telescope on small tripod, (3) broken violet stone column with golden base (4) an ornate glowing gold armillary sphere globe on a pedestal.
All sixteen unique small environment props on a plain transparent background, consistent viewing angle. No characters, no tiles or frames.
```

### [evolved.webp](evolved.webp)

风格参考图为 [weapons.webp](weapons.webp) 的原始 PNG。

```text
Use case: stylized-concept. Asset type: TRANSPARENT square sprite atlas for a premium cute anime game about cats defending a seaside fishing town. Exactly sixteen different hand illustrated loot icons in a precise uniform grid of 4 columns and 4 rows. One SINGLE clearly identifiable object per cell, floating freely, each fully visible and centered in its cell occupying 72% of its width and height with generous transparent padding between them, no overlapping whatsoever. Truly transparent background. NO square tiles, borders, text, numbers, lettering or badges. Readable at very small sizes. Japanese chibi game inventory art, crisp thick dark indigo-brown ink outlines, two-tone cel shading, rounded, highly saturated candy colors, little white shine marks, subtle bright gold trim where appropriate. No cast shadows under objects and no background effects. ROW ORDER from the left must be followed:
ROW 1: (1) red and gold flaming tiger paw with sharp claws (2) a spiked golden ball of yarn with red thread (3) a big ornate purple and gold bell with angel wings (4) radiant turquoise peacock feather with gold eye spot.
ROW 2: (1) golden koi fish with long fancy orange fins (2) royal purple thundercloud with a yellow lightning bolt (3) pale blue icy snowflake crown (4) a pretty pink lotus flower on a green lily pad.
ROW 3: (1) shiny red and gold striped firework rocket (2) dark purple solar eclipse encircled in a golden ring of light (3) big rainbow star with two small stars (4) golden and red origami phoenix bird with wings open.
ROW 4: (1) simple partly open cardboard box with a heart sticker (2) sparkling blue potion in an elegant glass vial with golden stopper (3) red and white tied Japanese lucky pouch with a gold coin (4) green wrapped candy with golden stars.
Images 1 is a STYLE reference only. Render my new list in exactly the same 2D flat anime cel shaded graphic style as image 1. All sixteen clean iconic silhouettes equally weighted. NO written marks.
```

### [guardians.webp](guardians.webp)

```text
Use case: stylized-concept. A square transparent game sprite atlas, in a precise 2x2 grid with exactly four completely separate characters. Japanese hand-drawn 2D cute action game about cats defending a fishing village from mischievous spirits. Premium anime cel shaded art, vivid glowing accents, dark near-black ink contour outlines, highly readable chibi shapes. Different characters facing slightly to the LEFT. Each shows a complete figure centered in its own equal square cell with generous transparent space all around, including the tips of the ears and tails, no cast shadows, backgrounds, effects bleeding into other cells or letters.
TOP LEFT: an original ultimate boss, the magnificent Midnight Time-Eater, a fearsome magical BLACK LYNX spirit with blazing hot pink eyes, pointed tufted ears, enormous white mane, smoky black fluffy tail, golden hourglass amulet on its chest and oversized luminous crimson crescent-shaped claws, crouching on four legs aggressively. A golden spiked clock dial halo behind its head and strong violet rim light. No skeleton, no scythe, no human features.
TOP RIGHT: the same boss black lynx with same white mane, but its enraged final form, brilliant red gold fur markings blazing, huge red crescent claws, shattered glowing crimson clock halo and fierce white eyes. No humanoid.
BOTTOM LEFT: a friendly smiling brown tanuki merchant with a round straw hat and a green scarf carrying a big brown bag of shiny gold coins and a rolled-up map, tiny feet. No writing.
BOTTOM RIGHT: a round angry guardian spirit like a porcelain white and gold maneki-neko automaton with a huge bronze bell, a red cord around neck, glowing blue eyes and chunky gold paws, floating.
No other objects, borders, grid lines, frames or detached decoration, no text or numbers, transparent background.
```

### [relics.webp](relics.webp)

风格参考图为 [weapons.webp](weapons.webp) 的原始 PNG。

```text
Use case: stylized-concept. Asset type: TRANSPARENT square sprite atlas for a premium cute anime game about cats defending a seaside fishing town. Exactly sixteen different hand illustrated loot icons in a precise uniform grid of 4 columns and 4 rows. One SINGLE clearly identifiable object per cell, floating freely, each fully visible and centered in its cell occupying 72% of its width and height with generous transparent padding between them, no overlapping whatsoever. Truly transparent background. NO square tiles, borders, text, numbers, lettering or badges. Readable at very small sizes. Japanese chibi game inventory art, crisp thick dark indigo-brown ink outlines, two-tone cel shading, rounded, highly saturated candy colors, little white shine marks, subtle bright gold trim where appropriate. No cast shadows under objects and no background effects. ROW ORDER from the left must be followed:
ROW 1: (1) a beautiful gold compass with an emerald needle and cat ears (2) white and red Japanese lucky cat figurine with raised arm and gold coin (3) a large pink conch horn with gold trim (4) an ornate ocean blue water clock made of shells and pearls.
ROW 2: (1) a red maple leaf paper fan (2) a white and red Japanese fox spirit mask with a little blue flame (3) an elaborate golden astronomical astrolabe sphere with blue center gem and crescent halo (4) a beautiful deep purple magical star globe on a gold base.
ROW 3: (1) a large Japanese bronze temple bell suspended in a small red and gold wooden frame, like a tiny shrine (2) the same bell illuminated with turquoise magic light in a red shrine frame (3) a radiant cyan three point magical seal with celestial crescent moon pattern (4) a bright glowing broken red clock face with cracks and no numerals.
ROW 4: (1) a rolled out old treasure map with a dotted route and red X (2) a green and white striped market stall laden with fruit, no signs (3) a pair of ornate face-down violet tarot cards with moon and star backs (4) a red and gold treasure chest OPEN and overflowing with sparkling gems and coins.
Use image 1 as a reference for the STYLE only. Render the sixteen new icons in this style, flat, hand inked anime, two-tone cel shading. NO written marks, no text labels or numbers.
```

### [bonus.webp](bonus.webp)

```text
Use case: stylized-concept. Asset: an illustration atlas for two special bonus locations in a cute original Japanese anime cat action game. EXACT SQUARE divided into FOUR EQUAL SQUARE PANELS, 2 x 2 touching edge to edge, no margins. Two scenic promotional illustrations on the TOP row, two simple seamless ground textures on the BOTTOM row. Hand painted rich atmospheric colorful anime backgrounds, twilight and lamp lighting, chibi Japanese RPG game. No humans, no characters, no text or letters anywhere.
TOP LEFT quarter: a wide view of a joyful summer festival market street with striped orange and yellow food stalls selling cute golden fish-shaped taiyaki waffles, strings of glowing red lanterns, huge hanging golden fish bakery sign in the middle, confetti in a cotton candy sunset sky and fireworks in the distance.
TOP RIGHT quarter: magical fantasy treasure vault interior in teal turquoise and deep purple, stone arches, hanging fragrant wisteria, mountains of sparkling gold coins, blue crystals, centered massive wooden red and gold treasure chest with a golden cat-paw lock shining bright.
BOTTOM LEFT quarter: ONLY seamless top down 2D flat game floor texture of the street. Looking straight down on a low contrast medium-dark warm reddish-brown brick pavement, showing twelve rows of small irregular brick paving stones, scattered tiny colorful festive paper confetti. Uniform illumination. No scene, no stalls or objects, just the seamless dark walkway texture.
BOTTOM RIGHT quarter: ONLY seamless top down 2D flat game floor texture of the vault. Looking straight down on a low contrast medium-dark muted teal diamond mosaic stone floor inlay, gold trim and scattered tiny turquoise crystal fragments. No scene, no coins, no objects. Just consistent dark pavement texture with at least 8 rows of floor tiles.
Strict equal 2x2 grid, no gutters or borders. Absolutely NO text, writing or signs with words.
```

### [flashes.webp](flashes.webp)

```text
Use case: stylized-concept. Asset: production 2D hand-painted anime action-RPG visual effects sprite atlas, three by three equal square cells. A SQUARE IMAGE CONTAINING EXACTLY 9 SEPARATE LUMINOUS ENERGY EFFECTS. Each effect is floating on a SOLID PURE BLACK #000000 BACKGROUND for additive blending at runtime. No ambient background light. Each distinct effect centered inside its own square, with a large gutter of clean black negative space all around. No borders, numbers, grids, symbols, words, or UI. These are just light effects, not icons. Beautiful dynamic hand-inked anime slash FX with very bright white hot cores and colored edges fading into true black with lively shards and wispy trails, deliberately varied line weight, dramatic kinetic energy and polished high contrast. No objects or characters.
TOP ROW, left to right:
1. Three tightly grouped curved diagonal GOLDEN feline claw cuts, like a tiger's triple claw rake cutting through air, three fierce tapered parallel slightly curved slashes all traveling from lower LEFT to upper RIGHT with a sparkling white ignition point, golden orange energy curling off the edges, very tapered tips.
2. A single crescent of FLAMING SCARLET orange slash energy like a fiery blade arc shaped like a tall right parenthesis, open on left, molten gold heat, fierce pointed flame trail wisps floating LEFT.
3. An icy TURQUOISE wind blade crescent, shaped like a right parenthesis open on left, two tiny secondary curves, lightly feathered eddies.
MIDDLE ROW:
1. A brilliant small sharp GOLDEN STAR HIT impact FX in center with radiating long thin sparks and tiny debris.
2. A punchy hot orange comic anime explosion burst with yellow-hot center and red flames, bright angular edges, expanding in all directions.
3. Sharp light blue frost ice crystal shattering explosion with little shards, white center flash.
BOTTOM ROW:
1. A hollow, thin, luminous circular golden shockwave, seen directly from above, with small runic decorative sparks and subtle secondary rings, perfectly DARK empty black center, no perspective.
2. Hollow circular cyclone of verdant blooming green energy and little tiny leaves spinning clockwise, top down, mostly DARK black center.
3. A dazzling burst of pink and purple magic four-pointed stars with a radiant white central diamond-shaped star.
Individual effects must not touch the sides of the frame or each other, leave ample black room between them. No characters, no objects, no text, no dividers. Pure black backdrop.
```

### [stride.webp](stride.webp)

参考 [cats.webp](cats.webp) 的猫咪设定。

```text
Use case: stylized-concept. New asset: a professional 2D anime cat game animation sprite sheet, exactly FOUR columns and THREE rows, wide 4:3 landscape aspect, 12 isolated transparent sprites, with generous clean transparent gutters. Given image is a character design reference sheet, use its matching cats (specified below) to draw a four-frame CAT TROT cycle in the SAME crisp hand-inked TWO-DIMENSIONAL Japanese anime style. No printed text, frames, lines, ground, glow, labels, effects or shadows. True transparency. Every character full body (including paws, tail and ears). ALL face slightly toward viewer and to the RIGHT as in the reference, exactly same body scale, forehead and faces consistent across row. Eye highlights and red scarf flowing to the left. Each individual small character should sit CENTERED inside its own square cell occupying only 79% of available width, generous blank margins so no tail or foot of one can touch another. Even spacing. Small cute quadrupeds. Natural anatomical cat stride on four legs.
One character PER ROW repeated in four side by side distinct drawings for motion frames. Draw 4 different key poses of the SAME cat walking briskly to the right in each row. ONLY legs and tail and scarf change pose, the head and face stay stable and ON MODEL.
COLUMN 1: the near front paw stretched forward to the right over ground, near rear leg extended back.
COLUMN 2: paws under body, weight on the planted near front paw, opposite legs passing underneath in mid-stride.
COLUMN 3: near front paw now reaches backward under chest, near rear paw reaches forward, distant front paw extends forward to the right.
COLUMN 4: near front paw lifted and bent forward in mid stride as in the reference, distant legs supporting.
Exact 4 equally-spaced columns and 3 rows. A regular 4x3 sprite sheet with each row showing a smooth, small difference in paw placement for a four-frame animation. No characters jumping. Keep the kitties' faces warm, happy and very alert and all looking towards the right.
Recreate the FIRST ROW of three reference characters as follows.
ROW 1: FOUR frames of the same ORANGE mackerel tabby kitten, golden eyes, white muzzle and paws, crimson red scarf, golden bell, striped tail.
ROW 2: FOUR frames of the same BLUE GREY British Shorthair, amber eyes, bright blue scarf with golden bell.
ROW 3: FOUR frames of the same SIAMESE, seal point cream with chocolate mask, ears, paws and tail, blue eyes, turquoise scarf with golden bell.
No other cats.
```

### [stride2.webp](stride2.webp)

参考 [cats.webp](cats.webp) 的外观和 [stride.webp](stride.webp) 的步态。

```text
Use case: stylized-concept. New asset: a professional 2D anime cat game animation sprite sheet, exactly FOUR columns and THREE rows, wide 4:3 landscape aspect, 12 isolated transparent sprites, with generous clean transparent gutters. Given image is a character design reference sheet, use its matching cats (specified below) to draw a four-frame CAT TROT cycle in the SAME crisp hand-inked TWO-DIMENSIONAL Japanese anime style. No printed text, frames, lines, ground, glow, labels, effects or shadows. True transparency. Every character full body (including paws, tail and ears). ALL face slightly toward viewer and to the RIGHT as in the reference, exactly same body scale, forehead and faces consistent across row. Eye highlights and red scarf flowing to the left. Each individual small character should sit CENTERED inside its own square cell occupying only 79% of available width, generous blank margins so no tail or foot of one can touch another. Even spacing. Small cute quadrupeds. Natural anatomical cat stride on four legs.
One character PER ROW repeated in four side by side distinct drawings for motion frames. Draw 4 different key poses of the SAME cat walking briskly to the right in each row. ONLY legs and tail and scarf change pose, the head and face stay stable and ON MODEL.
COLUMN 1: the near front paw stretched forward to the right over ground, near rear leg extended back.
COLUMN 2: paws under body, weight on the planted near front paw, opposite legs passing underneath in mid-stride.
COLUMN 3: near front paw now reaches backward under chest, near rear paw reaches forward, distant front paw extends forward to the right.
COLUMN 4: near front paw lifted and bent forward in mid stride as in the reference, distant legs supporting.
Exact 4 equally-spaced columns and 3 rows. A regular 4x3 sprite sheet with each row showing a smooth, small difference in paw placement for a four-frame animation. No characters jumping. Keep the kitties' faces warm, happy and very alert and all looking towards the right.
Image 1 is the cat character reference sheet, choose ONLY the MIDDLE ROW cats. Image 2 is the actual animation template showing the precise positions and poses to repeat with the NEW cats.
ROW 1: four frames of the seal bicolor RAGDOLL, fluffy cream, brown mask with white inverted V, blue eyes, LILAC SCARF with gold bell, large fluffy tail.
ROW 2: four frames of the pointed tufted longhair MAINE COON, fluffy striped brown with tan mane, bright GREEN eyes and dark GREEN SCARF, bushy tail.
ROW 3: four frames of the golden BENGAL with dark brown leopard rosette markings, green eyes, RED ORANGE scarf with gold bell and ringed tail.
Each row is just ONE different cat in 4 different stride poses. No other cats or objects. Keep edges clear for cropping.
```

用第一版生成的中排猫咪作为输入，修复透明背景。

```text
Use case: background-extraction. Image 1 contains precisely the twelve cat animation frames we need but its background still has WHITE HAZE which needs to be removed. Erase every part of the white hazy backdrop and return a truly FULLY TRANSPARENT PNG RGBA sprite sheet. Keep the 12 sprites exactly arranged in their existing 4 columns and 3 rows just as they are now, original colors, fur patterns, dark ink outlines, faces, scarves and natural paws and tails. Retain the white fur inside the outlines. Only remove the background OUTSIDE cat silhouettes. Empty space between cats MUST have alpha=0 (transparent black). Preserve all contours, character art and running poses unchanged. Keep exact 4:3 aspect ratio, even columns and generous separation between cats. Do not add any new pixels outside the cats. No white matte, no shadow, no glow, no text.
```

### [stride3.webp](stride3.webp)

参考 [cats.webp](cats.webp) 的外观和 [stride.webp](stride.webp) 的步态。

```text
Use case: stylized-concept. New asset: a professional 2D anime cat game animation sprite sheet, exactly FOUR columns and THREE rows, wide 4:3 landscape aspect, 12 isolated transparent sprites, with generous clean transparent gutters. Given image is a character design reference sheet, use its matching cats (specified below) to draw a four-frame CAT TROT cycle in the SAME crisp hand-inked TWO-DIMENSIONAL Japanese anime style. No printed text, frames, lines, ground, glow, labels, effects or shadows. True transparency. Every character full body (including paws, tail and ears). ALL face slightly toward viewer and to the RIGHT as in the reference, exactly same body scale, forehead and faces consistent across row. Eye highlights and red scarf flowing to the left. Each individual small character should sit CENTERED inside its own square cell occupying only 79% of available width, generous blank margins so no tail or foot of one can touch another. Even spacing. Small cute quadrupeds. Natural anatomical cat stride on four legs.
One character PER ROW repeated in four side by side distinct drawings for motion frames. Draw 4 different key poses of the SAME cat walking briskly to the right in each row. ONLY legs and tail and scarf change pose, the head and face stay stable and ON MODEL.
COLUMN 1: the near front paw stretched forward to the right over ground, near rear leg extended back.
COLUMN 2: paws under body, weight on the planted near front paw, opposite legs passing underneath in mid-stride.
COLUMN 3: near front paw now reaches backward under chest, near rear paw reaches forward, distant front paw extends forward to the right.
COLUMN 4: near front paw lifted and bent forward in mid stride as in the reference, distant legs supporting.
Exact 4 equally-spaced columns and 3 rows. A regular 4x3 sprite sheet with each row showing a smooth, small difference in paw placement for a four-frame animation. No characters jumping. Keep the kitties' faces warm, happy and very alert and all looking towards the right.
Image 1 is the character design sheet, choose ONLY the BOTTOM ROW cats. Image 2 is the actual animation template, showing the positions and stride poses to repeat with the NEW cats.
ROW 1: four poses of the CALICO Japanese Bobtail, mostly white with clear patches of black and orange on head and body, golden eyes, PINK scarf, bell, short pom pom tail.
ROW 2: four poses of the pure WHITE PERSIAN, very long fluffy white coat and fur on paws, short flat muzzle, blue eyes, PALE BLUE scarf and gold bell, big fluffy tail.
ROW 3: four poses of the glossy BLACK BOMBAY cat, very black, big glowing golden amber eyes, YELLOW scarf with gold bell, long black tail.
Each row is just ONE different cat in 4 different stride poses. No other cats or objects. Keep clear margins for cropping.
```

### [trials.webp](trials.webp)

内置 ImageGen 生成。上排分别为千灯栈桥和霜钟星台的地图卡，下排为对应地面。

```text
Use case: stylized-concept. Make a single SQUARE 2 by 2 texture atlas of four separate complete square illustrations. Two equal columns and two equal rows meeting exactly at the center. No gutters, no lines, no frames, no lettering, no symbols, no UI, no characters. Original high-end hand-painted 2D adventure game scenery, cute seaside cat town in a Japanese fantasy storybook. Expressive brushwork, clean bold cel-painted shapes.
Top LEFT quarter only: eye-level cinematic landscape of a spectacular vermilion lantern festival on a high mountain path, six giant golden paper sky lanterns glowing above a red wooden shrine bridge leading up into the sky, autumn trees and dark blue rolling clouds, warm firelight against deep violet, dynamic hero shot.
Top RIGHT quarter only: eye-level cinematic landscape of an abandoned ice-blue astronomical observatory. Three tall indigo bell towers with bronze bells in snowy ruins beneath a luminous turquoise aurora and a giant round moon. A magical wintry night.
Bottom LEFT quarter only: game floor texture, absolute overhead top-down 90 degree view without perspective, flat and uniform 8 by 8 field of weathered dusty dark reddish purple timber planks with soft old grain and tiny scattered muted maple leaves, low contrast and even lighting from edge to edge. Only floor.
Bottom RIGHT quarter only: game floor texture, absolute overhead top-down 90 degree view without perspective, flat and uniform field of smooth worn midnight teal blue square flagstones with small cracks and fine pale frost between them, subtle painterly variation. Low contrast, no large decoration, no centerpiece. Only floor. The two bottom textures should be dark and quiet to let colorful sprites stand out. All art fills to the edges.
```

### [forms.webp](forms.webp)

内置 ImageGen 生成。前三行依次为焰纹虎、霜耳猞猁、星斑豹的四帧步态，保留原猫咪天赋和碰撞范围。末行为可击破的灯笼与三件装扮。

```text
Use case: stylized-concept. Asset type: a single SQUARE transparent PNG game sprite atlas in a very strict regular 4 x 4 grid. Exactly sixteen separate perfectly spaced isolated items on genuinely transparent background. Four equal-height rows and four equal-width columns of square cells. Nothing touches a neighbor. Generous empty transparent gutters. Center each character and object in its cell, same size, no clipped tails or ears. No text, no borders, no shadows on ground, no background scene, no motion lines, no lettering or symbols.
Premium hand-inked Japanese chibi adventure game art, chunky deep plum almost black outline, simplified bold forms, crisp bright specular highlights, soft two tone cel shading. Tiny adorable fantasy guardian cats with very large heads, triangular ears, short legs, huge expressive glittery eyes and plump paws. All run toward the RIGHT in side 3/4 view on four legs. No humans.
First THREE rows are three different magical cat battle forms, one cat design per row. Each of those rows contains four full body frames of the SAME cat running. From LEFT to RIGHT: (1) stretched running leap with front paws out, rear legs behind; (2) landing, paws close together; (3) spring, opposite forepaw forward, rear paws beneath belly; (4) cute standing ready, one paw up, head toward viewer and to the right.
Row ONE: fiery orange striped miniature TIGER with ivory cheeks, amber eyes and red flame-shaped scarf with golden moon bell, feline tail.
Row TWO: fluffy frost-white snow LYNX with tufted ears, feathery icy cyan blue ruff, blue eyes, little teal scarf and golden bell.
Row THREE: black-violet miniature LEOPARD cub with luminous lavender spots, emerald eyes, flowing purple scarf, pointed ears and golden bell.
Row FOUR is different. Four individual separated accessory icons only. No cats or bodies in this row. Left to right: (1) a single glowing orange hanging round festival lantern with short golden tassel, (2) a bright pink satin bow ribbon with a tiny golden star brooch in center seen straight from front, (3) a small white navy sailor cap with blue band and a gold anchor emblem with no letters, (4) a small gold fantasy crown with ruby heart jewel, three rounded points. Each object is centered in one cell. Keep rows and columns strictly aligned, no opaque pixels in the gaps.
```

### [treasures.webp](treasures.webp)

内置 ImageGen 生成。图集按行分别展示战场奖励、合铸武器与珍珠、探索目标、开局签与猫邮冒险用品。

```text
Use case: stylized-concept. A single square 4x4 game item sprite atlas, truly transparent PNG. SIXTEEN individual polished readable icons for an original fantasy arcade game about heroic house cats. Strictly FOUR equally sized rows by FOUR equal columns. Exactly one complete object centered in each cell. Allow clear empty transparent gutters on all four sides of each icon, each object fits its own cell, no overlaps and nothing cut off. Bold dark plum ink outlines, chunky cute chibi silhouettes, excellent strong two-tone cel shading and tiny crisp highlights, bright saturated colors, premium Japanese hand-drawn game item art. Large simple forms readable even at 36px. No frames, no background, zero floor shadows, no UI, NO letters, NO numbers, no text.
READ EACH ROW IN ORDER LEFT TO RIGHT.
ROW 1: (1) closed SILVER treasure chest, pale icy steel panels, silver frame, blue enamel paw lock, (2) closed brilliant GOLD treasure chest with rich red-orange panels and gold paw lock, (3) closed opalescent rainbow-colored treasure chest with violet trim and mint and pink ribbons and large yellow star on lock, (4) a plump gleaming golden yellow drawstring coin purse full of shiny golden fish treats, with red tassels.
ROW 2: (1) a flaming scarlet magic yarn ball wrapped in three curved bright gold tiger claw blades, (2) a turquoise koi fish with golden fins and crackling lightning bolts, (3) a deep purple and orange striped festival firework rocket surrounded tightly by three glittering rainbow star sparks, (4) one large iridescent ivory PEARL with a tiny golden cat paw emblem set on front and a thin gold base.
ROW 3: (1) mysterious open cardboard box with a swirling purple portal and stars inside, (2) ornate floating festival sky lantern made of warm red and gold paper with a tiny glowing paw, (3) single floating radiant golden four-point star crystal surrounded tightly by three tiny shards, (4) magical stone bell tower with a large golden bell frozen in blue icicles and snowy roof.
ROW 4: (1) a pair of pale gold wooden fortune sticks tied with a scarlet thread, (2) a pair of deep violet magical fortune sticks with a silver crescent and tiny purple ribbon, (3) a small ivory sealed envelope with a bright orange paw wax seal and little blue feather wings, (4) a single perforated turquoise postage stamp featuring an orange tabby cat head with red scarf, slight tilt, no lettering.
Precisely 16 icons arranged in four regular rows, each fully contained in its own transparent cell.
```

## 夜巡手记 · 神器与分支

两张原创 4 × 4 透明图集由内置 ImageGen 生成，经仓库导入工具逐像素核对。游戏构建时按行裁切，下列各图的条目从左到右、从上到下排列。

### [trail-keepsakes.webp](trail-keepsakes.webp)

`postbag` · `shout` · `bait` · `album` · `incense` · `pearlCoat` · `dragonCoat` · `frostCoat` · `mothCoat` · `quillCoat` · `stone` · `mutePaw` · `mercy` · `chimes` · `printBlock` · `lever`

```text
Use case: stylized-concept. One square production game sprite atlas on a fully transparent alpha background, for an original cozy cat night-patrol fantasy game. EXACTLY 4 evenly spaced rows and 4 evenly spaced columns, 16 separate special items. All sixteen individual objects are centered in their equal square cell and fit within the inner 76 percent of the cell. Strong gutters, no shared shadows, no contact between objects. No lettering, no numbers, no tile frames, no grid lines or dividers, no background or publicity art. Softly dimensional polished hand-painted chibi RPG icons with a crisp very dark wine-brown outline, thick readable silhouettes, jewel colors, bold warm gold edge lights, little enamel highlights, smooth cel shadow, clear even at 40px. All 16 are unique. Do not include anything else. Reading order, from left to right:
Row 1: A caramel leather crossbody postal bag with tiny cat ears and a sealed letter sticking out. A gold megaphone shaped like a kitty's open mouth. A turquoise fish lure wrapped in glowing blue flame. An open antique illustrated field album with a cute kitten sketch in it.
Row 2: A round brass incense censer with a glowing ruby under the lid and a single curling orange wisp. A white fluffy mantle lined with iridescent pearls, lavender clasp. A red dragon-head hood with horns and gold tiger stripes. A tiny icy-blue winter helmet with frosty triangular ear points.
Row 3: A pair of dark night-purple moth wings with crescent designs and a jewel in the center. An emerald-blue peacock feather quill in a tiny golden inkwell. A deep green faceted gemstone with a vertical glowing cat-eye slit. A single pale-blue soft mitten paw with pink pads posed palm up.
Row 4: Two soft paws cupping a glowing pink heart. A bamboo wind chime with several hanging copper pipes. A purple square wooden stamp block with a raised kitten paw print facing us. A golden railway signal lever with a large red ball handle and a short floor mounting, angled up.
```

### [tide-treasures.webp](tide-treasures.webp)

`rainWard` · `foamWard` · `bellWard` · `tideCrown` · `pawnbell` · `mistStep` · `ricochet` · `dayCoin` · `coinSpark` · `concord` · `defang` · `preserve` · `feverBloom` · `shadowBox` · `playbook` · `wardrobe`

```text
Use case: stylized-concept. One square production game sprite atlas on a fully transparent alpha background, for an original cozy cat night-patrol fantasy game. EXACTLY 4 evenly spaced rows and 4 evenly spaced columns, 16 separate special items. All sixteen individual objects are centered in their equal square cell and fit within the inner 76 percent of the cell. Strong gutters, no shared shadows, no contact between objects. No lettering, no numbers, no tile frames, no grid lines or dividers, no background or publicity art. Softly dimensional polished hand-painted chibi RPG icons with a crisp very dark wine-brown outline, thick readable silhouettes, jewel colors, bold warm gold edge lights, little enamel highlights, smooth cel shadow, clear even at 40px. All 16 are unique. Do not include anything else. Reading order, from left to right:
Row 1: an angled jade-green open paper parasol with a little hook handle. A pale opal-blue protective bubble encircled by one ocean foam wave. A bronze temple bell with gold zigzag patterns and a red cord. A magnificent golden king's crown with six tiny different colored fish circling it like a wreath.
Row 2: A coin engraved with a cat silhouette and a sparkling ruby heart. A mint translucent feline paw floating inside a puff of lilac mist. Two orange ball comets bouncing away from each other with angular zigzag trajectories. A glowing golden sun coin with radiating flame tips.
Row 3: A purse bursting with star-shaped gold pieces and red fireworks. Four colored gems tightly grouped into one clover-shaped piece of jewelry. A velvet fang-shaped charm surrounded by two little white flowers. A turquoise horseshoe decorated with a four-leaf clover.
Row 4: A red-orange fire blossom with gold leaves. A dark midnight purple chest with feline ears and a cyan eye on its lid. A closed navy battle notebook with a shooting gold star pattern and bookmark. An ornate indigo and gold little cat-ear wardrobe with two doors.
```
