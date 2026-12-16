# Village expansion study and build plan

[Terrain #7](https://github.com/JayDev-27/anime-world/issues/7) · [Avenue review #12](https://github.com/JayDev-27/anime-world/issues/12) · 16 December 2026

The owner has reviewed the first avenue, requested the full map and supplied a panoramic monument reference. The two human protagonists remain with the collaborator. Continue from the [first register](hidden-leaf.md) and [route review](leaf-review.md).

## Additional evidence

The official frames below are from the Naruto Official Site, Kishimoto / Shueisha / TV Tokyo / Pierrot. Individual artists and photo posting dates are unlisted. Inspected 16 December 2026. Local codes in ignored references/konoha/districts. These earlier scenes inform the details while the town keeps one era.

| Source and viewpoint | Observation and application | Limits |
| --- | --- | --- |
| Owner upload image-1.png, frontal panorama 2172 × 724, creator and publication date unknown | Five separate stone portraits. Long left locks, short spikes with cheek plates, layered helmet and pointed beard, starburst hair and a diamond beneath a split fringe. Use the supplied outlines, heights and facial spacing directly to construct the reliefs. | Depth, side surfaces and scale inferred. Keep the image outside the build. |
| [Episode 1](https://naruto-official.com/en/anime/naruto1/list/01_225), k1 from class | Plank flooring and large chalkboard | Desk layout estimated |
| [Episode 4](https://naruto-official.com/en/anime/naruto1/list/01_228) k6–7 oblique and [episode 5](https://naruto-official.com/en/anime/naruto1/list/01_229) k9 wide view | Exposed soil patches, forest fringe, three flat-topped training posts | Spacing and path to memorial unknown |
| [Episode 59](https://naruto-official.com/en/anime/naruto1/list/01_283) k13, k15 elevated and [episode 60](https://naruto-official.com/en/anime/naruto1/list/01_284) k17–19 from the field | Packed earth, green edges, tiered ring with high wall and spectator rows | Seating count and radius inferred |
| [Episode 107](https://naruto-official.com/en/anime/naruto1/list/01_331) k22–23 low angle and [episode 108](https://naruto-official.com/en/anime/naruto1/list/01_332) k25–26 across rooftop | Water tank, roof fence, gray paving and neighboring tile roofs | No reliable ground plan |
| [Anime Expo report](https://naruto-official.com/en/news/01_1537), official staff, July 2023, e2 and e5 | Layered canopies, curtain and flower shop reference | Exhibit scale |
| [FANQ atlas](https://naruto.fanq.me/maps) and [AniMapVerse](https://animapverse.com/en/naruto/locations), fan indexes, undated | Cross-check names for river, shrine, arena and commercial district | Secondary sources only. Do not treat coordinates as canon. |
| [Konoha Aviary](https://naruto-wiki.com/wiki/konoha-aviary/), Naruto Wiki contributors, publication date unknown, read 16 December 2026 | Secondary location description only. The upper flight cage and message storage were designed for this build. | Room, elevation and address are inferred. |

## Concept plan · inferred grid

One metre per unit. North is −Z. Road modules use 18 m cells with centres 28 + 18i east and west. All blocks use shared boundaries. Reserve larger lots for civic buildings, arena and fields. Normalize ground to 0 m, river below grade, crown around 80 m. Road widths vary with parcel depth. The first street stays on the central axis. Coordinates and occupancy in the district registry are authoritative for this build.

```text
         -180        -100       -46       0       46       100     154      180 m
-145       ─────────────── five rock reliefs and high forest ──────────────────
 -82       west estate    streets    path behind tower    river     shrine
 -64          courts          academy  tower    hospital    │       clan
 -46       ─────────────────────── plaza ──────────────────bridge───────
 -28            memorial         side streets   baths       │      district
 -10       ─────────────────────── market ────────────────bridge───────
   8       training field     apartments  │    shops        │      arena
  26         woodland        homes    ramen street          │     seating
  44       ─────────────────── gate road ─────────────────bridge───────
  54       ────────────────────── main gate ───────────────────────────
```

Side concept for a missing angle, 1 m divisions along a typical ground floor

```text
+4   ╱────── timber ceiling and tile deck ──────╲
+3   │ shelves           rafters             sill│
+2   │       eye •                  window grid │
+1   │ low table      clear path         storage│
 0   └─────┬─────┬─────┬─────┬─────┬─────┬─────┘
           1     2     3     4     5     6   m
```

Extend weathered plaster, stone, timber, brass and tiles with region-specific signs, fabrics and furnishings. Use stable building IDs, a radius around the player and sliding collision against walls, props and banks. Enter at the marked door, render a furnished interior on demand and return to the same entrance. Dispose interior GPU resources when leaving. Use a shared map for routes and travel. Check each entrance with a flood fill, verify walking and return trips in Chrome, inspect at eye height and above, and repeat the 1440p profile.

## Summit concept

The [basin panoramas and roof views](hidden-leaf.md) and owner photograph establish a wooded crown. They do not show a surveyed trail. Add an inferred ledge above the carvings for the reverse view toward the tower and gate. From the foot at (0, −94) take the trail to a separate walk surface near (0, −155), 82.5 m above street grade. The plateau should span the five portraits, block cliff-edge movement and return to the same footpath. Use stone, earth and perimeter foliage. Inspect from above and from the market. Check approach, lateral movement, return and switching views.
