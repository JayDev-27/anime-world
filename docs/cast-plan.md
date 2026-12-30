# Cast plan

## Rules

- A supplied Morphora file may go into the game after `scripts/slim-model.mjs` has reduced it. Files stay under `src/world/<realm>/character/` and load through `src/shared/figure.js`.
- Use original designs unless the owner supplies the character material. The [Sand and Rain cast](canon-cast.md) uses the owner’s chapter pack. Keep reference images out of the game.
- A playable character ships with five attacks, icons, body animation, effects and sounds, as [the realm rules](realm-rules.md) ask.
- Budget: up to 81,000 triangles and 2.1 MB for one figure close by, and about 7,000 beyond 22 meters in the valley and 24 in the kingdom.

## Supplied models

| Figure | Before | In the game | Used |
| --- | --- | --- | --- |
| Naruto | 100,827 triangles, 8.0 MB | 38,337, 1.1 MB | Party |
| Sakura | 57,050, 4.5 MB | 30,422, 0.7 MB | Party |
| Kakashi | 81,559, 10.7 MB | 45,301, 2.0 MB | Party |
| Itachi | 161,354, 11.8 MB | 34,636, 1.0 MB | Party |
| Hinata | 90,691, 10.1 MB | 36,171, 1.0 MB | Reduced copy kept out of the build. The file has no mouth or eye animation, which the rescue scene needs. |
| Neji | 92,049, 6.1 MB | 33,429, 0.9 MB | Reduced copy kept out of the build |

Sasuke and Tsunade have no v2 file. They keep their present bodies until files are supplied.

## Original mages of the Clover Kingdom

The owner decided on 23 December 2026 that these eight are residents, only of the Clover Kingdom, and cannot be chosen as a character. They walk a short way near the place listed, talk, show a power to a visitor who comes close, and answer a blow with one. Their powers do no harm.

| Figure | Where | Silhouette and colors | Powers |
| --- | --- | --- | --- |
| Linnea Roe, grove keeper | Hage | Green cloak, copper curls, linen skirt | Thorn, roots, bloom, old oak, seed storm |
| Maren Voss, ink mage (the owner's own Morphora recipe) | Grimoire Tower | Plum coat, gold sash, copper hair | Ink blade, paper birds, blot, living page, gilded script |
| Ren, lamplighter | Kikka | Tall, indigo work coat, lantern on a pole | Lantern arc, moth swarm, noon flash, long shadow, lamp road |
| Odo Fenwick, glazier | Royal Capital | Pale blue tunic, linen trousers | Shard, prism wall, lens, cathedral, skylight |
| Suzu, bell keeper | Clover Castle | Short, vermilion half-cape, white hair in a loop | Ringing cut, echo step, still air, great bell, ribbon dance |
| Thessaly Quill, alchemist | Kiten | Thin, plum jacket, glass flasks | Glass toss, tonic, fog, frost and storm flasks |
| Isolde Marr, captain | Raque | Broad, sea-green greatcoat, gray hair, anchor | Anchor swing, tide wall, chain haul, broadside, maelstrom |
| Pip Okoro, rigger | Raque | Small, mustard overalls, rope and pulleys | Line whip, sail glide, net drop, mast fall, crate rain |

Places are in `src/world/black-clover/character/residents.js`. The powers are the `shows` in `src/shared/combat/kits.js`.

## Swordsmith valley

The ten villagers have Morphora bodies of their own, written as recipes in `scripts/cast-recipes.mjs`. They keep their routines, tools and conversations. Two share the names Ren and Suzu with people of the Clover Kingdom, but not a body.

## Swordsmith Village fighters

The owner asked for these on 23 December 2026. Morphora lists 13 Demon Slayer names and holds no models for them, so `scripts/corps-recipes.mjs` writes a recipe for each. All 13 can join the party in free roam. The same bodies stand in the valley, where they still talk and spar.

Morphora has no boar mask, bamboo, earrings, crown, white snake or prayer beads, and no patterned cloth. `gear.js` and `weapons.js` in `src/world/demon-slayer/character/` make the objects and `src/shared/weave.js` colors the coats. Heights and colors are in `corps-cast.js`. Morphora always paints dark pupils, so `scripts/blind-eyes.mjs` makes Gyomei's eyes pale.

The files in the game leave out Morphora's morph targets, so its muscle and shoulder sliders have no effect here. `scripts/build-physique.mjs` runs last and gives a body its own build. Inosuke gets thicker arms and neck, and a chest, abdominals, ribs and back sculpted into a finer skin. Gyomei gets wider shoulders and hips and much heavier limbs. The owner asked for him to be bigger, so he stands 2.35 m here. The source gives 2.2 m.

[Characters page](captures/swordsmith/fighters-page.jpg) · [Four of them in the Clover Kingdom](captures/swordsmith/fighters-clover.jpg)

A few points differ from the source designs. Bodies come from Morphora's own garment and hair parts, so cuts of cloth and strands of hair are close and not exact.

## Making a file

1. `scripts/cast-recipes.mjs` writes the recipes. Morphora bakes each one to a GLB.
2. `node scripts/slim-model.mjs <in.glb> <out.glb> 44000 7000` reduces it. The second number is the coarse body for people far away.
3. The script drops the lining of cloth below the waist. Garments are closed shells a millimeter or two thick, and a swinging leg pushed the lining through.
