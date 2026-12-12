# 首领与精英怪贴图

六张贴图均通过内置 ImageGen 工具独立生成，参考图为 [mutant.webp](mutant.webp)。每张图均为 1024 × 1536 像素，使用灰色背景和正面 A 姿势。下表坐标以图像左上角为原点，供 3D 模型贴图时参考。

| 用途 | 贴图 | 主要特征位置 |
| --- | --- | --- |
| 第 6 波 | [熔核暴君](boss-2.webp) | 眼睛在 (487,124) 和 (545,124)，炉芯在 (514,377)。 |
| 第 9 波 | [百眼疫母](boss-3.webp) | 八只眼覆盖 x=450–580、y=105–180，胸口眼群在 (514,399)。 |
| 第 12 波 | [深渊司祭](boss-4.webp) | 双排眼睛覆盖 x=454–575、y=121–180，中央须尖延伸到 (526,660)。 |
| 第 15 波 | [裂界之喉](boss-5.webp) | 头部无眼。巨口覆盖 x=270–754、y=185–611，紫色旋涡在 (519,446)。 |
| 第 18 波 | [沉星古神](boss-6.webp) | 金色竖瞳在 (512,166)，胸口日食在 (512,414)。 |
| 精英怪 | [破甲卫士](elite.webp) | 蓝眼位于 (486,113) 和 (539,113)，下颌底端在 y=207。盾牌由游戏单独绘制。 |

## 生成提示词

每次调用均传入参考图，关闭透明背景。完整提示词由下方通用部分、一个换行符和对应角色部分依次连接。

### 通用部分

```text
Use case: stylized-concept
Asset type: realistic 3D character skin reference for an original gritty post-apocalyptic action horror game. A studio texture plate, not cover art.
Input image 1: existing mutant.png as an exact body placement and A-pose template only. Preserve the biped proportions and matching landmarks while replacing the entire monster design and detailed surfaces. Keep the same pixels occupied by the figure as precisely as possible for UV registration.
Camera and framing: 1024 x 1536 PORTRAIT, straight on from FRONT, orthographic, one single complete monstrous humanoid facing the viewer, symmetrical standing A-pose. Full-body, towering and MASSIVE, fill virtually the entire frame, clear margins of only a few pixels. At 1024 wide and 1536 high, head centered around (512,135) with the eyes around y=116. Broad shoulders slope into thick armored biceps; waist at y=630. Two huge muscular arms hang to each side with fists centered near x=95 and x=929 at y=850. Clear gaps between fists and thighs. Two thick legs, feet apart, both feet fully visible, soles at y=1518. Do not pull the camera back. Empty fists.
Rendering: AAA survival-horror game creature render, hyperreal, incredibly tactile high-resolution materials, cinematic sculptural highlights. The color of the creature and its highly readable face, chest and shoulders must be recognizable even in a thumbnail. Soft neutral frontal studio lighting from above, subtle cool fill, high contrast without crushing shadows. Absolutely plain uniform medium neutral grey seamless background. Do not show a location, a floor, cast shadows on the floor, smoke or particles.
Constraints: fully fictional nonhuman monster entirely covered by opaque armor, shell or clothing from neck to boots, no nudity, no blood, no explicit gore. No labels, no text, logo, watermark, no guides, collage, other views or additional characters. Never crop off hands or feet.
```

### 熔核暴君

```text
Subject: a unique molten furnace tyrant, evolved into a monstrous living VOLCANIC BEHEMOTH. No human skin or face. Sculpt a compact snarling demonic volcanic skull with two white-hot amber eye slits and incandescent cracked jaws lined with black jagged fangs. An armored crown of obsidian horns curls back along its head and over huge black basalt shoulders. Molten magma glows intensely orange through deep bright angular fissures in a coal black crust covering its whole body. A giant round incandescent solar furnace core at the sternum is the brightest shape and reads at a distance. Thick broken riveted iron bands and ancient heat-blackened steel plates fused into the shoulder and gauntlet armor. Fists like huge blocks of cooling lava. The legs are armored in cracked black basalt greaves with molten seams, ending in heavy basalt boots. Remove all original construction straps and fabric. Shoulder silhouette is a sawtooth volcanic ridge. Strong direct scorched orange light bleeding onto the black rock around cracks. Black charcoal, red and molten gold palette.
```

### 百眼疫母

```text
Subject: an utterly inhuman and terrifying chitinous ARACHNID PLAGUE MATRIARCH. Broad hunched carapace, venomous jade-green eyes, a dark plum and black iridescent spider exoskeleton with patches of weathered ivory. Its head is a grotesque spider face made of EIGHT oversized glossy bioluminescent chartreuse compound eyes and two huge pale scythe-like downward-pointing mandibles. Full black shell helmet, no human eyes, nose, ears or mouth. A cluster of luminous green wet glassy eyes grows from the upper chest and the face is echoed on each shoulder with additional smaller eye clusters. Bulbous cream armored larvae-like sacs near trapezius. Several folded, jointed barbed spider limbs arch like a crown behind both shoulders, staying within the picture frame. Curved serrated chitin blades on forearms. Fists are masses of curled black talons. Lower body including boots is fully armored in overlapping translucent purple-black chitin leg plates. No original straps or fabric, no visible skin. Disturbing, unsettling and unmistakably arachnoid. Green and plum, NOT orange.
```

### 深渊司祭

```text
Subject: an ORIGINAL eldritch abyssal hierophant, an ancient bioluminescent ocean horror from the lightless trenches. Completely alien cephalopod head, smooth wet blue-green domed cranial mantle with a luminous double row of cold cyan eyes on a black mask, numerous thick, leathery squid tentacles cascading down its chin over the neck and the center of its chest like a writhing beard. Visible ivory suckers and sharp hooked tips. Enormous flared fins like a priest's ceremonial collar rise behind its head, ridged and encrusted with barnacles and coral. Broad shoulders encrusted in turquoise-black shell plates and ancient oxidized bronze ceremonial armor. Forearms, fists and legs fully clad in weathered deep ocean armor with faded concentric engravings, intertwined cords, seams of teal bioluminescence. Heavy armored worn boots. Flowing shapes but clear frontal silhouette. No human face, hair, skull, terrestrial facial features, modern straps or clothing. Dark wet petrol blue, seafoam, cyan and bronze, unmistakably maritime.
```

### 裂界之喉

```text
Subject: the dimensional rupture maw. A terrifying original cosmic horror of the void, ABSOLUTELY FACELESS, a living, almost circular split portal. The entire upper torso from the base of the armored head to belly is dominated by ONE gigantic abyssal gaping circular lamprey maw with thick concentric spiraling rows of jagged hooked ivory teeth and a luminous abyssal deep purple vortex far within. The small central head above this is a faceless crown of pointed ivory splitting black shell around a secondary open fanged vertical mouth, NO HUMAN FACE AT ALL. Large fleshy armored tendrils lined with teeth twist out of the sides of the maw and coil asymmetrically around the shoulders and ribs, with several curled behind the head. Pale bone hooks and black-purple leathery hide. Fists, lower torso and legs encased in segmented unearthly black obsidian armored plates veined with bright hot-magenta luminescence. Heavy plated boot-like feet. No modern straps, fabric or skin. Hallucinatory monstrous violet, black, ivory, fuchsia color palette. No disconnected floating pieces.
```

### 沉星古神

```text
Subject: the final starfallen ancient deity, an original, incomprehensibly powerful winged cosmic elder horror. A celestial judge of the drowned stars. A nonhuman face of polished bone and midnight indigo crowned by an immense single brilliant white-gold vertical eye where its face would be, luminous golden iris and dark slit, with NO human features. A corona of jagged gilded spines and overlapping gold-trimmed ivory plated wing feathers forms a sunburst halo behind it. Two folded alien wings must rise up behind the shoulders and fan around its torso like an imperial mantle, fit INSIDE the frame without zooming out. Numerous smaller bright golden eyes with dark pupils, each in its own ornate bony socket, stare back from the shoulders, chest, forearms, folded wings, fists and knees. Slender iridescent tendrils curl around the upper torso. Body covered in midnight-blue star-spangled dark armor with sweeping ridged ivory-gold filigree and deep space nebula patterns visible in the recesses. The breastplate contains concentric golden orbital rings around a small eclipse. Towering armored greaves, heavy boot-like golden talon feet. Solemn, exquisite and absolutely nightmarish. No modern straps or original clothing, no human skin. A commanding dark indigo, black and white-gold palette. Strong visual contrast.
```

### 破甲卫士

```text
Subject: a terrifying undead plated GUARDIAN, an elite hulking infected former heavy infantryman in scuffed military riot armor. Bleached, sharply sculpted decayed skeletal face with grinning rows of exposed clenched teeth and two intense icy blue ghost eyes deep in black sockets. He wears a broken, dented and rusting dark steel military helmet with a jagged crack and a single chipped faded yellow vertical stripe on the center of the dome, visor completely missing so the whole skull face is clearly visible. Broad tarnished dark gunmetal overlapping shoulder pauldrons and a battered dusty khaki-steel armored tactical breastplate with two large angular diagonal chipped yellow warning stripes across its rigid metal surface. Thick reinforced armbands, heavy iron forearm bracers and closed black fist gauntlets. Muscular thick hunchback frame entirely clad in heavy weathered armor. Baggy dark olive military cargo pants with armored kneeplates and thick military boots. Two massive arms hang down naturally along the sides. No horns. Detailed rust, scratches and paint chips. No weapons and ABSOLUTELY NO SHIELD on his arms or in front of him. Exposed skull only, no gore. Desaturated charcoal, tarnished steel, muted olive, chipped safety yellow details.
```
