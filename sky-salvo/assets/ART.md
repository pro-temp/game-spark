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
