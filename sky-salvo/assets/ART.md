# 喵堡齐射 · 美术记录

本目录保存无损 WebP 图稿和最终提示词。透明像素的颜色保留，便于复用图集。均用内置 ImageGen 工具制作，表情、皇家双堡和两套季节岩柱以本项目的原图为底图。画面没有使用广告的原始帧、角色、标志或音频。城堡、岩柱、角色和道具图保留透明通道。

[构建脚本](../build.mjs) 按图集的透明间隔裁切，按原画质参数导出游戏用 WebP 并嵌入 `index.html`。每张切片的透明度参与计算实际击穿区域。修改城堡或岩柱轮廓后要重新试玩关卡。角色动作、旗帜、天气、弹道、飞行物、倍率门和爆炸由 [Canvas 渲染](../src/view.js)。[音效和配乐](../src/audio.js) 使用 Web Audio 实时合成。

## 晴空群岛 · [azure.webp](azure.webp)

```text
Use case: stylized-concept. A beautiful wide landscape 16:9 full bleed 2D side-scrolling mobile game backdrop painting. High-end hand-painted animation background, rich clear saturated cyan and azure summer sky, huge soft sunlit cumulus cloud banks with peach ivory highlights, whimsical high fantasy air kingdom. Cheerful afternoon sunshine coming from upper left, atmospheric depth soft blue ultramarine shadows, vibrant clean shapes and brush accents. COMPOSITION is crucial: the top 60 percent is wide open blue sky, rich clear blue at the top fading to luminous milky cyan at the low horizon. Light streaks in the atmosphere. A few beautiful puffy clouds frame the far LEFT and RIGHT edges, keeping the ENTIRE MIDDLE HALF horizontally completely open calm blue, perfect negative space. Lower third has distant layered soft hazy mint and cobalt mountain islands receding in mist, tiny villages with whimsical windmills and waterfalls falling from high plateaus in the distance, an aquamarine blue sea with sun reflections across the bottom fifth. Tiny flock of soaring white birds in distance. All landscape elements should be far away and pale. Nothing in foreground, no near islands or trees, NO platforms, no towers in the foreground, NO arena, NO characters, no airships or balloons, no projectiles, no HUD, no interface, no letters or text, no border, no watermark. The sky and ocean create a vast sense of space. Art directed for a gorgeous whimsical colorful hand-painted adventure game, bold stylized shapes, clear silhouettes. Wide 16:9.
```

## 落日海湾 · [honey.webp](honey.webp)

```text
Use case: stylized-concept. One WIDE panoramic 16:9 edge-to-edge 2D side-view colorful adventure game BACKGROUND. Beautiful hand-painted Japanese animation scenic concept art. High-end whimsical air kingdom. Composition is CRUCIAL: upper 65 percent is vast OPEN colorful gradient SKY left almost empty, cloud banks ONLY framing the distant far sides and bottom, keep the middle open. Below, layered distant landscape along low horizon fades away into the mist, dreamy atmospheric depth. Bottom fifth is an open blue sea with glints of light. No foreground element of any kind, no platforms or near cliffs, no characters, no text or UI, no objects in front, no border, no logos. Spectacular sunset scenery, upper sky intense deep rich lavender purple fading to glowing saturated tangerine, luminous peach and golden yellow above the sea. Warm glints on tall puffy clouds, tiny distant white gulls, extremely distant floating plateau islands with windmills, a small glowing setting sun at far left horizon, thin waterfalls falling down to the soft purple sea. Crisp cel shading, happy magical late summer mood. Very wide.
```

## 极光海域 · [aurora.webp](aurora.webp)

```text
Use case: stylized-concept. One WIDE panoramic 16:9 edge-to-edge 2D side-view colorful adventure game BACKGROUND. Beautiful hand-painted Japanese animation scenic concept art. High-end whimsical air kingdom. Composition is CRUCIAL: upper 65 percent is vast OPEN colorful gradient SKY left almost empty, cloud banks ONLY framing the distant far sides and bottom, keep the middle open. Below, layered distant landscape along low horizon fades away into the mist, dreamy atmospheric depth. Bottom fifth is an open blue sea with glints of light. No foreground element of any kind, no platforms or near cliffs, no characters, no text or UI, no objects in front, no border, no logos. Starlit night polar summer violet and aquamarine blue sky, graceful delicate teal aurora arcs through deep cobalt towards the top edge, tiny twinkling stars, a small warm crescent moon on upper right, masses of soft purple clouds in the very far distance. The distant landscape has snowy mountain peaks, tiny scattered lights of fairytale towns and graceful windmills on distant islands reflected in a magical turquoise sea. Clear luminous silhouettes, gentle and peaceful, deep color and luminous rim lights, vibrant soft gradients, wide.
```

## 竖屏三海域 · [skylines.webp](skylines.webp)

```text
Use case: stylized-concept. Wide landscape TRIPTYCH. THREE different equally wide tall portrait BACKGROUND PAINTINGS side by side, three exactly equal vertical panels, hard cuts at exactly 1/3 and 2/3, NO gaps, no margins, no separators. Each panel a highly polished hand painted 2D mobile fantasy game VERTICAL background, incredibly luminous and colorful with stylized chunky cloud shapes like a hand painted animation still. Same arrangement in each: dreamy vast open bright sky, brilliant banks of puffy fluffy clouds with sunlit edges entering from left and right sides framing the calm clear blue center. Keep center empty. In the bottom third distant mountain islands covered in green grass and TINY distant white windmills and castles with distant waterfalls rising from a shimmering turquoise sea with dappled light across the bottom 25 percent. Dramatic sense of height and atmosphere. ALL LAND IS VERY FAR AWAY. LEFT THIRD: bright fresh rich azure and cyan summer afternoon sky, puffy white sunlit cumulus clouds and golden sunbeams from upper left, bright cheerful vibe. CENTER THIRD: sunset orange, peach and lavender sky with pale gold clouds and pink mountains. RIGHT THIRD: deep periwinkle indigo magical night sky with luminous mint green northern lights and tiny stars, pale lavender mountains. No foreground elements, no big islands, no platforms, no characters, no people, no text, no UI, no panel borders. Full bleed. Exact triptych of three different equal width TALL phone backgrounds, entire canvas is landscape 3:2.
```

## 白爪和赤尾 · [skippers.webp](skippers.webp)

```text
Use case: stylized-concept. Make a horizontal 2:1 TRANSPARENT PNG game sprite sheet of EXACTLY TWO separate character busts for an original playful fantasy airship game. Both adorable but confident iconic animal pilots in cozy steampunk aviator gear. Premium professional mobile-game art, glossy cel-painted cartoon illustration, crisp thick warm dark navy outlines, bright enamel highlights, beautiful soft rim light, meticulously shaded with simple blocky forms, vivid blue vs red. Clear iconic silhouettes that can be read when tiny. Left half: cute round white kitten sky captain with large triangular white ears, bright sapphire eyes and an eager determined grin, dark honey leather aviator cap, brass goggles with cyan lenses pushed up on forehead, flying brilliant royal blue neck scarf flowing to the LEFT. Three-quarter front face looking slightly to the RIGHT. Right half: cute confident burnt orange red fox pirate pilot with big ears and a white muzzle and mischievous slanted eyebrows, black little pirate tricorn hat with golden trim and a simple ivory pawprint emblem, red neck scarf flying to the RIGHT. Three-quarter front face looking slightly to the LEFT. Both are head and upper chest only, same size, strong lively personality, no arms, no bodies, no objects. Leave transparent space all around and between subjects, no cut off ears, no cropping, no overlap. NO background, NO panel, NO coins, no circle framing, no stickers or white border, no ground or shadows, no logos, no letters, no words, no typography. Clean isolated sprites.
```

## 命中与结算表情 · [moods.webp](moods.webp)

参考底图为 [skippers.webp](skippers.webp)。

```text
Use case: identity-preserve. Turn my original game character sprites into a SQUARE transparent expression sheet of FOUR individual busts separated by clear gutters in a 2 x 2 exact grid. Preserve the exact identities, ears, hair, costume details, scarf, color scheme, gaze direction, framing and cel shaded mobile game rendering of the two supplied characters. Left column is the same white flying kitty with blue scarf facing RIGHT, right column the same orange pirate fox with red scarf facing LEFT. TOP row shows both WINNING, eyes happily squeezed shut as joyful crescent arcs, huge open laughing smiles and visible pink tongues, charming rosy cheeks and little golden star sparkles at the sides. BOTTOM row shows both taking a comical defeat, very surprised silly dizzy expressions, bold black cartoon spiral eyes, tiny wide open O mouths, a couple of dark soot smudges on cheeks and a little blue sweat drop, no injury. Expressions read clearly even when very small. Four busts of identical size at centers of their cells, fully visible, no cropping, no arms, no other elements. No frames, no lettering, true transparent background. Leave ample space around all sprites and clear gaps at 50% both horizontally and vertically.
```

## 双堡 · [keeps.webp](keeps.webp)

```text
Use case: stylized-concept. WIDE 2:1 transparent game sprite atlas. Exactly TWO standalone separate and equally large colorful fantasy castle FACADE sprites for an original side view 2D mobile game. Premium hand-painted cartoon adventure game art, crisp thick dark navy outlines, polished high-end cel shading, strong shapes with chunky readable details, vivid colors. Straight-on flat FRONT elevations perfectly parallel to picture plane, no perspective, no isometric. Each castle is a chunky squat group of ivory white stone brick towers with crenellations, dark arched window slits, gorgeous conical tiled roofs with gold finials, colorful heraldry, gold edges, arched wooden portcullis. LEFT HALF: friendly blue castle with royal blue tiled roofs, blue banners with a golden paw print insignia, tall turret on the LEFT side, and a lower flat crenelated platform on the right side. RIGHT HALF: rival red pirate castle, scarlet red tiled roofs with dark slate accents, red banners with gold diamond insignia, tallest turret on the RIGHT and lower flat battlements on the left. Fairytale kingdom design. Sun from upper left. Both stand on perfectly HORIZONTAL FLAT BOTTOM of flat straight stone foundations, nearly square overall proportions, sturdy and beautiful. Each castle fills its half. Leave a clear vertical transparent gap between the two castles, keep both separate and show the entire structures without cropping. No grass, NO ground, NO rocks, NO cliff, NO trees, no environment at all, no shadows below, no characters, no cannons or weapons, no UI, no framing, NO TEXT, no letters, no watermark, fully transparent PNG.
```

## 皇家双堡 · [royals.webp](royals.webp)

参考底图为 [keeps.webp](keeps.webp)。

```text
Use case: stylized-concept. Edit this supplied original transparent fantasy game asset sheet, maintaining its EXACT dimensions and positions of its TWO protagonist castles in their own separate halves, including the clear gap, front elevations, footprint, flat horizontal bases, small flat side turrets and the highest tower located on the VERY SAME SIDE of each castle as before. Same stylized cartoon vertical side view adventure game art with thick dark outlines, high gloss rendered cel shading, bold chunky forms with very clear silhouettes. Turn the pair of humble castles into fabulous ROYAL level 3 fortresses: the LEFT blue castle should become a beautiful opulent sky palace with rich sapphire blue roofs, glowing cyan crystal tips, creamy white brick and gold-winged paw heraldry and arched gate. The RIGHT red castle should become an imposing distinct red and black villain's royal citadel of heavy deep cool charcoal indigo stone bricks, blazing red ruby spires, red banners, brass gold-trimmed crimson roofs, gold winged red diamond crest over huge iron gate, narrow fiery amber window slits. Prestige final boss of an adorable animal fantasy game. Preserve silhouettes, tower positions, silhouette heights, overall geometry, transparent background and original spacing. No other objects, no ground, no flags outside the silhouette, no backdrop, no shadows on the ground, no letters or typographic marks, no characters. Show both castles entirely edges uncropped.
```

## 晴空岩柱 · [cliffs.webp](cliffs.webp)

```text
Use case: stylized-concept. WIDE transparent PNG sprite sheet for a polished colorful 2D side scrolling fantasy game. Straight-on orthographic SIDE view. There are exactly THREE COMPLETELY SEPARATE isolated stone cliffs with bright fresh lime grassy caps on top, small draping vines, tiny wildflowers, ferns and clumps of bushes for scale. Golden sun from upper left. Premium professional hand-painted cartoon environment art, strong blocky silhouettes, gorgeous stylized brushstrokes and cel shading, dark blue crisp contours, bright sunlit edges on large angular warm honey brown sandstone boulders getting deep cool blue-violet shadows toward bottom, mossy seams. LEFT HALF of the sheet is a single big WIDE SQUARE chunk of land with a completely FLAT grassy straight horizontal top edge, full width for placing a big building later, with a sheer vertical drop cliff face that extends to the bottom. RIGHT HALF of sheet contains TWO distinct individual very TALL THIN narrow rock spires like sea stacks rising vertically to the same height with irregular grassy tops crowned with little bushes and tiny rounded trees. The two narrow spires are separate from each other with clear space between them from top to bottom. All three cliffs extend all the way down with flat base ends, not floating pointed islands. No shadows below. Full view, transparent empty vertical gap between each object. NO backdrop, NO sky, NO water, NO buildings, NO UI, no text, no characters, no frame. Transparent background.
```

## 枫林岩柱 · [autumn.webp](autumn.webp)

参考底图为 [cliffs.webp](cliffs.webp)。

```text
Use case: stylized-concept. Edit the supplied transparent sprite sheet as an alternate biome in the SAME original game. Preserve exactly the dimensions, arrangement, relative size, outer shape and silhouette of all three sprites in the reference, with identical transparent gutters and transparent background. Keep every platform top, entire long edge and both individual spires in the same positions. Same professionally illustrated cartoon vibrant polished game art, confident colored outlines and chunky clear shapes. No lettering or backdrop or shadows. Change summer to a gorgeous sunlit maple autumn with golden grass, brilliant vermilion, russet and scarlet red leaves, orange maple trees and small clumps of bright red flowers. Rocky exteriors are now rich warm reddish terracotta with violet-brown shadows and gold highlights from the setting sun. Tiny fallen leaves lie on the grassy edges. Bold luminous golden sunset light. No floating particles. Keep all original padding.
```

## 冰晶岩柱 · [tundra.webp](tundra.webp)

参考底图为 [cliffs.webp](cliffs.webp)。

```text
Use case: stylized-concept. Edit the supplied transparent sprite sheet as an alternate biome in the SAME original game. Preserve exactly the dimensions, arrangement, relative size, outer shape and silhouette of all three sprites in the reference, with identical transparent gutters and transparent background. Keep every platform top, entire long edge and both individual spires in the same positions. Same professionally illustrated cartoon vibrant polished game art, confident colored outlines and chunky clear shapes. No lettering or backdrop or shadows. Change summer into a gorgeous winter polar level in the moonlight. Replace grass and bushes with thick pristine white snow caps with lovely soft cyan highlights, icicles and soft snow drifts. Rich indigo and cool slate blue rock facades accented with a few brilliant luminous angular cyan crystals and sparkling blue ice seams. Frosted dwarf pine trees on the two narrow spires. The platforms themselves are still opaque. Crisp winter outlines. No atmosphere effects like falling snow. Keep all original padding.
```

## 弹种和强化 · [relics.webp](relics.webp)

```text
Use case: stylized-concept. Square transparent PNG SPRITE SHEET of EXACTLY 9 hand-painted game power-up item icons for a cute high polished fantasy mobile game. Perfectly regular 3 columns by 3 rows, same size square cells. One isolated large object composition exactly in center of each cell, with generous transparent padding and clear horizontal and vertical gaps, no overlap. High-end glossy stylized casual game art, very crisp thick dark navy outlines, bright chunky shapes with strong silhouette, gorgeous saturated vibrant colors, warm highlights, blue shadows, golden trim. Readable at tiny size. No backdrop, no tile, no frames, no text or labels or numbers or watermark. ROW ONE: first icon a trio of shiny dark navy spheres with bright orange flame trails flying diagonally up-right, second icon a whimsical big silver conical spiral drill with brass cuff and blue base bursting through bits of rock, third icon a large purple glowing meteor splitting into three smaller purple stars with pink fiery trails. ROW TWO: first icon a stack of shiny blue round orbs in a wooden supply crate, second icon a bursting fiery red comic explosion star with yellow core, third icon a large blue shield with bold golden pawprint emblem. ROW THREE: first icon a red heart with white plus and ivory wings, second icon an electric gold lightning bolt with aqua sparkles, third icon a golden royal crown embedded with a red ruby. All items fully inside frame including all effects. TRANSPARENT background.
```

## 第二档 · 双重塔楼 · [ramparts.webp](ramparts.webp)

参考底图为 [keeps.webp](keeps.webp)。

```text
Use case: stylized-concept. Edit these original castle sprites to be the second-stage upgraded version. Match the same hand painted, chunky cartoon mobile game sprite look and lighting. Same 2:1 transparent PNG sheet with exactly two separate castles. Keep the entire original layout, straight-on flat facade and horizontal foundation and transparent gutters EXACTLY. Keep outer tallest towers, inner open flat platforms. Add a second tier of slightly smaller pointy spires behind the buildings with golden ball finials, a huge shiny heraldic shield over each door and gold crossed braces on the wood gates. Left castle is white with vivid royal blue roofs, paw print motif and bright warm lantern windows, right castle is a sturdy smoky grey brick fortress with intense red roofs and glowing amber windows, diamond motif. Keep simple clear iconic silhouettes and bright legible shapes. No sparkles, no flames, no decals outside the silhouettes, no ground, NO text, no shadows outside the sprites, no crew, no pole flags, no background.
```

## 第四档 · 星窗王宫 · [spires.webp](spires.webp)

参考底图为 [royals.webp](royals.webp)。

```text
Use case: stylized-concept. Modify this transparent game sprite atlas into the grander fourth evolution of both castles: create a spectacular city of tightly clustered elegant tall spires and a large tiered palace with many gold trimmed pointed roofs and radiant arched windows. Front center should have a large ornate round glowing stained-glass rose window and a gold gate. KEEP the highest OUTER spire on the outside with its diamond crystal on top, inner side with a flat area for the game crew at the height of the crenelations. Same 2:1 wide transparent PNG sheet with exactly two isolated separate castles, preserving foundation, horizontal spacing and transparent gutter. Left side luminous blue and white castle, gold and cyan crystal trims with winged golden paw crest. Right side dark stone with bright crimson red roofs, gold diamond crest and glowing amber and ruby red highlights. Retain chunky premium hand-painted adorable cartoon 2D game art style, deep blue-black outlines, saturated colors. Perfectly flat front elevation, no perspective. No floor, no ground, no drop shadows, no flags on poles, no crew, no writing, no sky, actual transparent background.
```

## 第五档 · 双翼帝宫 · [imperials.webp](imperials.webp)

参考底图为 [royals.webp](royals.webp)。

```text
Use case: stylized-concept. Transparent 2:1 game sprite sheet, exactly two separate cutout castles side by side. Edit this original 2D adventure game castle atlas into the ULTIMATE LEVEL 5 celestial imperial palaces. Keep exactly the layout of the reference, both castles on the same level with absolutely flat horizontal bases, no cropping, no perspective, straight-on front facade. Leave a transparent gap at 50%. Keep a lower flat crenelated platform on the INNER edge toward the center gap of both castles (at 58 percent down the canvas for the existing game crew to stand). Maintain main tallest towers on OUTER sides and the same visual language, bright jewel tones, chunky details, glossy hand-painted cel shading, crisp dark navy outline. Dramatic upgrade: many layered extra soaring spires, huge ornate radiant golden winged CROWNS embracing big faceted luminous crystals at the top of the tallest towers, celestial gold halos, massive winged gilded cathedral doors, opulent gold armor and filigree and gemstone inlays, especially rich and regal. Left: heroic ivory white marble walls and sapphire blue tiled roofs with luminous cyan gems and golden winged PAW heraldry. Right: dark obsidian violet walls, crimson roofs with fiery ruby gems, menacing majestic pointed golden sun motifs, red diamond banners. Same size, rendered as a matched set. No people, no flags on poles, no grass, no terrain, no shadows outside the shapes, no glow outside, no text or UI. Entire sprites fully in frame surrounded by a little clear space including above spires. Transparent background.
```

## 第六档 · 日冕圣殿 · [suns.webp](suns.webp)

参考底图为 [imperials.webp](imperials.webp)。使用无损入库前的原始 PNG。

```text
Use case: stylized-concept. Original transparent PNG 2:1 double game sprite sheet. Create a final dramatic upgrade from these two game castles, fantastical high fantasy GOD TIER twin celestial palaces overbrimming with soaring spires. Keep them separate, same proportions, identical straight-on front view and a flat horizontal base, no perspective. Centered behind EACH palace a huge golden winged sun disk with many long golden rays adorned with colored gemstones frames a massive floating brilliant diamond crystal as big as the front gate, with little spire towers flanking it. Make the sun and shining crystal the centerpiece of the UPPER half over the clustered towers. Left a heavenly ivory and luminous sapphire BLUE colored castle with brilliant electric cyan crystal and sacred angelic WHITE feather wings and gold paw emblem above the monumental cathedral door. Right a dark obsidian-black palace with scarlet crimson roofs, black and scarlet wing ornaments and gigantic fiery red ruby crystal, shining red diamond motif. Gleaming luxurious gold decoration on every tower. Keep lower open terraces at the INNER sides (toward the gap between sprites) at the height of the crenelations. Same gorgeous glossy hand painted chunky cute fantasy adventure game style, bold iconic readable shapes, thick very dark outlines, bright glints, vivid colors. Do not let the castles touch. Keep entirely inside their halves, no cropping, generous transparent vertical gap between sprites. No floating decorations beyond the castle, no shadows outside, no ground, no halos outside frame, no people, no flags, no background, no writing.
```

## 万弹齐鸣新增美术

本次新增 11 份内置 ImageGen 原画。以下为成图提示词集，前三张横屏海景、潮鲸、不死鸟和奇迹弹按成图规格整理。新海景分别使用横屏和竖屏原图。三组岸台与岩柱的透明轮廓参与碰撞。

[稀有演出](../src/spectacle.js) 根据实际发射、穿门和命中事件选择姿态，实时绘制水滴、星光、折返、漩涡、雷电和时针。[普通特效](../src/effects.js) 逐帧播放爆炸。构建只在图集留白处切开，项目之外的原始 PNG 无需随游戏分发。

### 绯樱列岛 · [blossom.webp](blossom.webp)

```text
Use case: stylized-concept. A full bleed wide 16:9 premium Japanese animation hand-painted fantasy mobile sidescroller BACKGROUND. Upper 65% calm open sky with soft luminous clouds at the edges. Low distant islands, glinting reflections in a sea occupying the bottom 18%, dramatic atmospheric depth, clean silhouettes and vivid colors. Keep the center portrait-friendly. No near foreground terrain, no characters, no UI or text. A blossom archipelago at sunrise, clear cyan-teal sky fading into luminous peach at the horizon, distant cherry trees, tiny elegant Japanese pagodas, and islands amid the turquoise sea.
```

### 熔星裂海 · [caldera.webp](caldera.webp)

```text
Use case: stylized-concept. A full bleed wide 16:9 premium Japanese animation hand-painted fantasy mobile sidescroller BACKGROUND. Upper 65% calm open sky with soft luminous clouds at the edges. Low distant islands, glinting reflections in a sea occupying the bottom 18%, dramatic atmospheric depth, clean silhouettes and vivid colors. Keep the center portrait-friendly. No near foreground terrain, no characters, no UI or text. Indigo twilight fading into blazing crimson in the distance. An archipelago of distant basalt islands and majestic volcanoes with glowing lava, a few sparks and a calm reflective ocean.
```

### 星环遗迹 · [orbit.webp](orbit.webp)

```text
Use case: stylized-concept. A full bleed wide 16:9 premium Japanese animation hand-painted fantasy mobile sidescroller BACKGROUND. Upper 65% calm open sky with soft luminous clouds at the edges. Low distant islands, glinting reflections in a sea occupying the bottom 18%, dramatic atmospheric depth, clean silhouettes and vivid colors. Keep the center portrait-friendly. No near foreground terrain, no characters, no UI or text. A midnight blue and purple starry ocean, luminous moon with giant rings, ancient Greek ruins floating above distant islands, ethereal blue and gold light.
```

### 竖屏远星航线 · [farskies.webp](farskies.webp)

```text
Use case: stylized-concept. WIDE TRIPTYCH. EXACTLY THREE equally wide portrait paintings side by side filling the entire landscape 1536x1024 canvas 3:2. Hard cuts at 1/3 and 2/3, no borders, no panel gaps, no margins. Each of the THREE TALL smartphone background panoramas is a polished 2D side-scrolling fantasy adventure anime game scene. Rich nuanced luminous Japanese animation background painting, incredibly beautiful dreamy atmospheric depth, stylized forms, tiny magical details. All three are over the sea. Composition in EVERY panel: vast calm gradient sky occupying upper 62%, sparse high cloud wisps. Distant land and island silhouettes low in the image occupying 62% to 80%, glimmering open sea in bottom 20%. No foreground objects. No close-up elements. No HUD, no text, no lettering, no game platforms, no characters, no weapons, no frames.
LEFT THIRD: a dreamy cherry blossom archipelago at sunrise, soaring open light teal and cyan sky becoming peachy pink at dawn, beautiful soft sunlit clouds, pink flowering forests below, tiny elegant pagodas, torii, hazy distant snow-capped conical mountain, sparkling turquoise sea.
MIDDLE THIRD: high fantasy volcanic archipelago at dusk, deep rich purple indigo sky fading to molten crimson and luminous amber, imposing distant volcanic island with glowing lava flowing down the sides towards a dark blue sea with reflected fiery glints, firefly-sized embers. Upper sky is clear, very little smoke.
RIGHT THIRD: celestial floating ruins against a deep ultramarine night sky with lavender nebulae and stars, one spectacular luminous white crescent moon slightly above center, giant arcing pale golden planetary ring, floating ancient Greek ruins on distant islands low in the image, a glimmering deep blue sea below.
All three are different scenes from the same game, same layout and horizon height. Full bleed, aspect ratio landscape 3:2 split into three equal tall vertical images with no gaps.
```

### 三组岸台与岩柱 · [frontiers.webp](frontiers.webp)

```text
Use case: stylized-concept. Transparent 2D side-scrolling fantasy game TERRAIN SPRITE ATLAS in a wide 1536x1024 image, 3 horizontal shelves of identical height. No background. Transparent empty gaps between every sprite. In EACH shelf: Left half contains ONE wide, square-ish coastal cliff platform with a flat horizontal grassy top large enough for a tower, flat cut bottom and vertical layered sides. To its right TWO separate skinny tall crags like tall sea stacks, both very narrow about 1/3 as wide as tall, with flat bases and decorated rocky tops. All three assets in the row must be nearly as tall as their shelf. TOTAL 9 objects: exactly three cliffs (one wide and two skinny) in each of three rows. Different biome each row. TOP ROW: pink cherry trees and blossoms on emerald moss over warm, sunlit coral sandstone. MIDDLE ROW: charcoal black basalt with fiery orange and yellow molten lava flowing in cracks and clusters of red crystal. BOTTOM ROW: lilac violet blue magical crystals with glimmering golden seams and mint grass on moon rocks. Beautiful high-detail polished cel shaded fantasy adventure game, chunky facets, colorful dramatic highlights and confident dark outline, adorable fairytale style. Front view, side-scroller flat, no perspective, NO words, NO HUD, NO characters, NO structures, no background, no grid, NO text. Each object fully visible with transparent margin around the object, consistent spacing and padding between rows.
```

### 潮鲸四姿 · [tidewhale.webp](tidewhale.webp)

```text
Use case: stylized-concept. A transparent 1536 x 1024 game animation sprite atlas, regular 2 by 2 grid of four separate poses of the SAME beautiful celestial fantasy humpback whale heading RIGHT. Deep indigo and sapphire back with star pattern, bright white belly, gold arabesques and ornate golden markings, long luminous turquoise fins. Upper left breaching diagonally up and to the right. Upper right gliding level. Lower left diving head down toward the right. Lower right arching body with curved tail lifted for a tail slap. Dynamic polished Japanese anime game art. Full silhouette in each cell including fins and tail, leave transparent gutters, no ocean, no scenery, no UI, no text, true alpha cutout.
```

### 不死鸟四姿 · [firebird.webp](firebird.webp)

```text
Use case: stylized-concept. 1536 x 1024 transparent sprite atlas, two columns by two rows. Four animation frames of one original beautiful fiery golden phoenix, flying to the RIGHT in side view. Same bright fiery orange plumage, elegant golden head and long trailing ribbon-like flame tail. Wings swept high, horizontal, downstroke, and swept back folded in a dive. Polished cel-shaded Japanese action game art, sharp highlights and clear warm red contours. Keep each complete bird separate, no scenery, no text, no other subjects, real transparent background.
```

### 六种奇迹弹 · [marvels.webp](marvels.webp)

```text
Use case: stylized-concept. Landscape 1536 x 1024 transparent item sprite atlas of SIX different fantasy mobile game icons in a 3-column 2-row grid. Top row, a luminous faceted blue ice crystal, a purple thunder cloud with golden lightning, and a gold and orange phoenix. Bottom row, a violet swirling black hole, a rainbow six-pointed shooting star, and a celestial blue whale with gold markings and water. Bright polished anime fantasy art with confident dark outlines, strong silhouettes legible at small size and glossy highlights. One complete object centered in each cell with transparent gutters. No panels, typography, UI, stickers or borders.
```

### 六门稀有炮纹章 · [regalia.webp](regalia.webp)

```text
Use case: stylized-concept. A 3:2 landscape 1536 x 1024 true transparent PNG sprite atlas of SIX original, separate magical fantasy 2D action game effect sprites. Precise REGULAR GRID three evenly spaced columns by two rows of perfect square cells. EXACTLY SIX items, one fully inside each square, aligned at cell centers. Leave 6% transparent padding around each one and transparent gutters between all. NO background, NO letters, no digits, no words, no interface, NO frames, no lines between the six. Polished anime game illustration cel shaded with jewel-like enamel highlights, luminous rim light, rich royal colors and luminous magical particles, crisp bold contours, coherent and highly readable. Very beautiful detailed fairy tale action game for cute flying cat captains.
TOP LEFT: a royal golden heavenly crown with a large glowing star-shaped RED ruby, gilded filigree, tiny wing ornaments on both sides pointing upward, glowing light bursting out from inside. TOP CENTER: one beautiful pearl silver crescent moon crossed by curling translucent sea-blue tidal waves at its base and tiny stars around, glowing turquoise ornaments. TOP RIGHT: an elegant fantastic multicolored rainbow crystal faceted diamond in the center with two outstretched white feathered angel wings and golden sapphire details.
BOTTOM LEFT: a powerful dramatic BLACK SUN total solar eclipse, perfect black circle with a corona of detailed curved golden orange fire tongues and ruby plasma flares whirling into a ring, luminous rim, bright starburst on one side. BOTTOM CENTER: a magical circular ornate antique gold chronometer face with violet starry sky as dial, gold tick marks and dots around the perimeter, turquoise gems and golden gears on the outer edge, FRONT VIEW looking straight on. NO hands, NO numbers, NO Roman numerals. BOTTOM RIGHT: a bright gold cat paw print insignia with four oval gold toebeans and purple faceted gem paw pad, radiant purple and gold starry flares, no lettering, no cat body.
No shadow on the floor, no black background, each is a real alpha silhouette. Every asset must have a clear gap from the others, all six fit completely within the canvas.
```

### 爆炸六帧 · [bursts.webp](bursts.webp)

```text
Use case: stylized-concept. TRUE TRANSPARENT game VFX sprite sheet, landscape 1536 by 1024. SIX HAND-PAINTED TRANSPARENT animation keyframes of a single cheerful magical fantasy game starburst explosion, in a perfect 3 columns × 2 rows grid. Each round effect is centered within one equal 512 x 512 cell. All particles must fit completely inside their cells, 8 percent transparent margin, strong clear gutters. No boxes, no background, NO CHARACTERS, no faces, no lettering, no numbers or text. Premium polished Japanese 2D anime game animation, energetic soft-edged luminous cel-shaded effects, dimensional puffy curls of fiery anime smoke sharply lit by a hot glowing core from within. Rich gold and bright vermilion orange with burgundy shadow outlines, white-hot center, tiny rising star sparks and orange streaks shooting out radially. Irregular whimsical magical explosive firework, slightly asymmetric lively shapes.
Progressive poses LEFT to RIGHT. Upper left frame 1: small bright four-pointed white spark with yellow and orange spikes bursting. Upper center frame 2: large brilliant white core with jagged tangerine flares and several small fire curls. Upper right frame 3: huge fireball expands, white-hot center, detailed puffy gorgeous golden and orange fire curls and flaming fragments, very dynamic. Bottom left frame 4: rolling curling outward fiery clouds of red and orange surrounding a molten yellow core splitting up. Bottom center frame 5: core has dissipated into a fully transparent hole, red-hot and brown curling smoke ring with many glowing ember accents. Bottom right frame 6: just a few disconnected scattered pieces of darker mauve smoke and orange embers separating outward with empty transparent center. Absolutely NO ground line, each full shape isolated from all others. 6 sprites, exactly two rows and three columns, perfect centered alignment. Real alpha cutout.
```

### 涌潮、飞沫与浪墙 · [breaker.webp](breaker.webp)

```text
Use case: stylized-concept. 1536 x 1024 wide landscape transparent sprite atlas consisting of EXACTLY FOUR VERY BEAUTIFUL BLUE WATER SPLASHES, 2 columns and 2 rows of separate isolated 2D VFX game animation frames. Each of the four is centered neatly within its own equal cell of 768 x 512 and has a transparent buffer on all sides. Background is completely transparent. Absolutely NO lines, NO beach, NO sea, NO ground, NO text, no characters, no animals at all. Perfect for a luminous magical sky adventure game. Energetic hand-drawn anime keyframes, dynamic aquamarine and cobalt blue waves, thick white sea foam, sculpted turquoise and deep sapphire facets with crisp cel shading, sunlit glinting droplets and delicate spray, magical white sparks. Strong arcs, appealing forms that look beautiful when seen small against the sky. Side view.
TOP LEFT: short swelling crest of a splash just emerging from a horizontal base with rings of white seafoam spreading to the sides. TOP RIGHT: an enormous tall burst of two curving sheets of water thrown outward to the sides with the center open, high splashing waves and bright white foam. BOTTOM LEFT: large high wild curling blue wave breaking over in foamy spray toward the right, for a big tidal impact. BOTTOM RIGHT: dissipating low splash spreading outwards at both sides with white foam falling and fine droplets. Each distinct effect stands alone and completely fills its given cell without touching any edge or touching one another. Every splash touches a FLAT baseline about 90% down within its cell, like cut out at water level. No checkerboard, no enclosing frames. Real alpha cutout.
```

### 喵港搭档与鱼币 · [mates.webp](mates.webp)

透明四格图集。左上为魔法师花猫，右上为戴鲸鱼兜帽的探险猫，左下为雷爪黑猫，右下为鱼币。制作时使用的构图与造型说明如下。

```text
Square game sprite atlas, transparent background, two by two. Four perfectly isolated sprites with very generous empty gutters at the midlines. Crisp dark navy ink outlines, saturated cel colors and white gleams. Top left, joyful winking calico star magician, tilted purple hat with gold stars, fuchsia scarf and pink star wand. Top right, cheerful aqua gray tiger striped explorer kitten wearing a turquoise whale hood and aviator goggles, waving a paw. Bottom left, determined black tuxedo cat with golden eyes, swept back golden tuft, yellow lightning wings and golden cape. Bottom right, thick brilliant gold coin with an embossed fish at its center, angled slightly to see the grooved rim. No letters, numbers, frames or backdrop.
```

### 星砂远征航图 · [voyage.webp](voyage.webp)

```text
Panoramic fantasy adventure sky chart. An ornate cobalt blue and gold sailing airship with a small white pilot cat and a red scarf approaches from the left. On the right, a floating island with a golden and purple cat-ear citadel, bright violet star crystal, teal waterfalls and luminous clouds. Leave open sapphire sky between the subjects. A stream of gold stardust, aurora and tiny crescent moon. Vivid cel shaded anime key art. No text, UI, borders or panels.
```

### 六海守将 · [rulers.webp](rulers.webp)

```text
Landscape transparent sprite atlas, three columns and two rows of chibi cat head and shoulder portraits, no backgrounds or text. Vivid cel shading, navy outlines, distinct ears and whiskers, fierce mischievous eyes, facing slightly left. Top row, white admiral with a tricorne hat trimmed gold, red coral and aqua pearls, orange tabby sun priest with a winged gold sun circlet, snowy leopard with a blue ice crown. Lower row, ivory calico with cherry blossoms and a pink kimono collar, charcoal lynx in a volcanic helmet with an orange scarf, indigo cat with a gold crescent moon diadem and galaxy cape.
```

### 招财铃与招财猫 · [fortune.webp](fortune.webp)

```text
An original two-by-two landscape atlas of four isolated transparent game sprites. A polished round gold cat bell with a red bow and upward white wings, then the same bell with lowered wings. Below, an ornate winged gold cat bell with a purple star-shaped jewel, and a joyous calico lucky kitten raising a paw from a crimson treasure sack overflowing with coins. Rich red and tangerine gold, dark navy outlines, glossy cel shading.
```

### 觉醒弹与舰队图鉴 · [evolved.webp](evolved.webp)

```text
Transparent two-row atlas of six vivid glossy game icons with strong outlines and wide gutters. Top row, sapphire blue magic orb with gold cat paw emblem and comet tail, spiral crystal drill and cluster of pink shooting stars. Bottom row, volcanic bomb with glowing molten cracks, golden lightning bolt with two small white wings, open blue book with a golden paw print.
```

### 常规主炮徽记 · [第一组](insignia.webp) · [第二组](insignia2.webp)

```text
Two atlases of twelve emblems each. Four columns by three rows, evenly spaced. Transparent background and generous gutters, distinct silhouettes, hand painted saturated colors, thick navy contours. First sheet, white kitten paw, emerald cat eye, wind chime, ladder in clouds, dolphin, violet star comb, golden crescent, sun, blue festival drum, swallow, curling wave, twin rainbows. Second sheet, festival lion, winged star, rabbit moon, lighthouse, calico kitten, cherry blossom fan, whale, snowflake and snowball, wooden clappers, pinwheel, clapping paws, wrapped candy.
```
