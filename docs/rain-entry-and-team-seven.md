# Hidden Rain entry and Team 7 fit

30 December 2026 · [Character rigs #14](https://github.com/JayDev-27/anime-world/issues/14) · [Movement #16](https://github.com/JayDev-27/anime-world/issues/16) · [Campaign route #24](https://github.com/JayDev-27/anime-world/issues/24)

## Source and viewpoints

Use the owner's [two supplied studies](shinobi-study.md), the installed Sakura Morphora mesh and the existing Sasuke rig for this revision. Preserve the Shippuden road outfits and abilities. The separately playable younger Sasuke and traveling variant have different looks. Do not transplant a different age onto the first rig. The [Rain study](fallen-gods-study.md) covers the tower site.

| Study | What to check | Limits |
| --- | --- | --- |
| Naruto Official Site editors and Masashi Kishimoto, [Sakura](https://naruto-official.com/en/news/01_1743), 28 March 2024 | Chapters 245–246 front and three-quarter, 265–270 action. Hair part, swept sides, shoulder clearance, gloves and stride | The manga spans several outfits. The base game has a red sleeveless vest. |
| Naruto Official Site editors and Masashi Kishimoto, [Sasuke](https://naruto-official.com/en/news/01_1858), 23 July 2024 | Early close views and later action for eye shape, pointed rear tufts and high collar | Different eras. Avoid copying the adult proportions. |
| TV Tokyo and Pierrot, [Reunion](https://naruto-official.com/en/anime/naruto2/list/01_495) and [Team 7](https://naruto-official.com/en/anime/naruto2/list/01_817), web dates not specified | Compare the shoulder line, crest, collar in low and high view, and group scale | The later seal belongs to an advanced form. The undersides of the hair and inner seams are design estimates. |

## Plan

1. Add a destination to the title, passage strip, traveler menu, loading art and Auto presets. Land at (220, 135.4), on the bridge facing the Akatsuki Base, and preserve the saved traveler and a valid stop on reload. Keep the same Shinobi Lands simulation, atlas and Leaf return, with no extra ring or story credit.
2. Use neutral front, 45°, 90°, rear and overhead views under identical light. The initial study in `references/leaf-design0` shows hard ledges at Sakura's shoulders and an outline separated from her band. Sasuke has a ring of short stumps, repeated vertical bangs and visible breaks in the open collar. Check the full bodies and motion as well.
3. Use the existing skeleton, skin weights and foot placement. Keep the eye line at the same portrait aim, approximately 1.50 m and 1.58 m in the studio. Fit hair along the cranium, shape the garment borders, keep ink away from small face parts and preserve complementary shadow and highlight layers. Check hidden undersides during running, head turns and transformation.
4. Exercise direct, menu and return travel, both slots, saved campaign continuity, loading marks, portrait sizes, WebGPU and WebGL. Inspect the same body in exploration, story and preview. Check animation bounds and draw costs. Keep local review images out of runtime content.
