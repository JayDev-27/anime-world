# Great toad study

The toad that Naruto summons in `Toad crash` follows Gamabunta. Checked on 23 December 2026. No reference picture is stored in the game.

| Source | Supports |
| --- | --- |
| [Gamabunta, daddyjim.ai](https://daddyjim.ai/naruto/character/Gamabunta), author and date not shown | Dull rust hide, brighter red around the eyes, lips and chest, scar over the left eye, blue happi coat with 蝦 on the back, dosu blade at the hip, kiseru pipe |
| [Gamabunta, Comic Vine](https://comicvine.gamespot.com/gamabunta/4005-49330/), community wiki | Overall character and an estimate of his height. Sources disagree on the height |
| [Cane toad, Australian Museum](https://australian.museum/learn/animals/frogs/cane-toad/) | Dry warty skin and the large parotoid glands on the shoulders |
| [Rhinella marina redescription, Plazi](https://treatment.plazi.org/id/03FACA00FFDF3E2DFF3AFF17EA72E4FB/3) | Head wider than long, rounded snout, strong cranial crests, glands longer than wide |

## Observed and inferred

- Observed in the sources: colours, scar, coat, kanji, blade, pipe, glands, crests, wide head.
- General knowledge, not confirmed by these pages: level bar pupils, four front fingers, five webbed hind toes.
- Inferred: the size in the game, the coat's hem pattern, the sash and its knot, the sword's fittings, and where each wart sits.

## Build

`src/world/naruto/character/toad.js` makes the toad. `src/shared/solid.js` melts about 90 ellipsoids and limbs into one distance field and meshes it once, so shoulders, thighs and toes have no joints. About 400 warts, skin folds, lips and the scar move the surface. A skin material adds finer grain and a wet shine. Phones use a coarser mesh.

Units are a toad three metres tall. The summoning scales it by 1.4. It is a still sculpture that drops, lands and leaves. It does not blink or walk.
