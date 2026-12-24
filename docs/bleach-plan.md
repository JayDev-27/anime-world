# Soul Society build plan

Follows the [study](bleach-study.md). East is +x, south is +z, north is −z. One unit is one metre. The scale is compressed: a walk from the north gate to Sōkyoku Hill takes about a minute.

## Scale diagram

```text
                         N (−z)
          Rukongai NW         Rukongai NE        Districts 1 by the wall,
          (ring 1–5)  ┌──────── gate ─────────┐  20 per quadrant in five rings
                      │  Division 13     Div 1│
          West gate ──│ Div 12   ·  Senkaimon  │── East gate
                      │   Central 46  ·  ·  Div 2│
                      │   Sōkyoku ▲ Senzaikyū ◆  Div 3│
                      │  Div 11      ·      Div 4│   Kuchiki Manor (134, 134)
                      │     Academy (−170, 332)    │
                      └────────── gate ─────────┘
          Rukongai SW          South gate          Rukongai SE
                         S (+z)
```

| Place | Centre (x, z) | Size | Height | Recognizable by |
| --- | --- | --- | --- | --- |
| City wall | 0, 0 · radius 440 | 22 high, 6 thick | 22 | Pale stone ring, four open gates |
| Sōkyoku Hill | 0, 0 · radius 58 | Mesa | 40 | Sheer cliff with the execution stand |
| Senzaikyū | −104, 0 · radius 13 | Tower | 104 | White tower on a rise, pink trees |
| Senkaimon | 150, −170 · radius 40 | Courtyard, gate 34 wide | 26 platform, 44 gate | Gate of two pillars under a broad roof |
| Thirteen barracks | ring 300 | 50 × 44 compounds | halls 9 | Gate facing the centre, crest colour per squad |
| Central 46 | −134, −134 | 84 × 74 compound | hall 12 | Government hall, court |
| Kuchiki Manor | 134, 134 | 84 × 74 compound | hall 12 | Pond, pines, a hall with gold roof |
| Shin'ō Academy | −170, 332 | 66 × 48 compound | hall 14 | Tiered hall and training ground |
| Rukongai | rings 500–980, 4 quadrants | 104 × 104 districts, 10 m streets | houses 6–8 | Wood houses, tiled roofs, dirt streets |
| Soul King Palace | 0, −1400 | Five discs at 300 m | sky | Discs and a conical tower, seen only from afar |

## Material layers

Ground: pale paving inside the wall, dirt in Rukongai, grass beyond the edge. Walls: pale ashlar, then plaster with timber. Roofs: grey and gold tile. Trees: pink blossom on Senzaikyū and in Kuchiki Manor, dark green pine elsewhere. All are in world space, so nothing repeats at a seam.

## Movement and collision

Solids are boxes from one list shared by walking and drawing. The wall ring blocks everything but the four gates. Sōkyoku Hill and the Senkaimon courtyard are cliffs: they show as landmarks and cannot be climbed yet.

## Camera views

1. From the north gate toward the centre (`?realm=bleach&stop=gate`).
2. Sōkyoku Hill and Senzaikyū from the south.
3. Senkaimon from the north-east, low.
4. Barracks row from the centre at eye height.
5. Central 46 from its east gate.
6. Rukongai street, District 1, looking outward.
7. Aerial view over the whole city.

## Tests

`test/bleach.test.js` checks that every stop, gate and district stands on open ground, that the thirteen barracks do not overlap, that compounds keep clear of the ring, that every gate opens onto the centre, and that the realm meets the [realm rules](realm-rules.md).

## Not in this pass

Interiors, the thirteen squads' people, Soul King Palace walking, the Academy's classrooms and training ground, and the outer districts beyond the first twenty of each quadrant. Frame times are measured after the build, on the views above.
