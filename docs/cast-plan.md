# Cast plan

## Rules

- A supplied Morphora file may go into the game after `scripts/slim-model.mjs` has reduced it. Files stay under `src/world/<realm>/character/` and load through `src/shared/figure.js`.
- New playable characters are original. Each has its own name, silhouette, colors and powers. None is modeled on a character from an existing series.
- A character ships with five attacks, icons, body animation, effects and sounds, as [the realm rules](realm-rules.md) ask.
- Budget: about 45,000 triangles and 2 MB for one figure, drawn as two meshes and their ink lines.

## Supplied models

| Figure | Before | In the game | Used |
| --- | --- | --- | --- |
| Naruto | 100,827 triangles, 8.0 MB | 38,337, 1.1 MB | Party |
| Sakura | 57,050, 4.5 MB | 30,422, 0.7 MB | Party |
| Kakashi | 81,559, 10.7 MB | 45,301, 2.0 MB | Party |
| Itachi | 161,354, 11.8 MB | 34,636, 1.0 MB | Party |
| Hinata | 90,691, 10.1 MB | 36,171, 1.0 MB | Reduced copy kept out of the build. The file has no mouth or eye animation, which the rescue scene needs. |
| Neji | 92,049, 6.1 MB | 33,429, 0.9 MB | Reduced copy kept out of the build |

Sasuke and Tsunade have no v2 file. Morphora lists 13 Demon Slayer names and holds no models for them. These characters keep their present bodies until files are supplied.

## Original cast to build

| Realm | Figure | Silhouette and colors | Powers |
| --- | --- | --- | --- |
| Valley | Ren Asagiri, lamp-keeper | Tall, indigo work coat, copper lantern on a pole | Lantern arcs, moth swarm, noon flash, long shadow |
| Valley | Suzu Kagami, bell-dancer | Short, vermilion half-cape, white hair in a loop, ring blades | Ringing cut, echo step, still air, great bell |
| Sea | Captain Isolde Marr | Broad, sea-green greatcoat, gray braid, anchor-headed staff | Anchor swing, tide wall, chain haul, broadside |
| Sea | Pip Okoro, rigger | Small, mustard overalls, goggles, rope and pulleys | Line whip, sail glide, net drop, mast fall |
| Sea | Doctor Thessaly Quill | Thin, plum waistcoat, glass flasks on a bandolier | Tonic, fog flask, frost flask, storm flask |
| Clover | Maren Voss, ink mage (the owner's own Morphora recipe) | Plum coat, gold sash, copper hair, scarred eye, open folio | Ink blade, paper birds, blot, living page |
| Clover | Odo Fenwick, glass mage | Heavy, pale blue plate over linen | Shard, prism wall, lens, cathedral |
| Clover | Linnea Roe, root mage | Moss cloak, copper curls, wooden bracers | Thorn, root bridge, bloom, old oak |

Build one figure per realm first. Judge it at street, interior and close range before starting the next.
