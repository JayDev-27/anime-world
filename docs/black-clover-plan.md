# Black Clover build plan

Follows the [study](black-clover-study.md). East is +x, south is +z, north is −z. One unit is one metre. The kingdom is compressed: a run from Hage to the capital takes about a minute and a half.

```text
                       N (−z)
        Skull (−165,−720)
                 Hage (−40,−640)          · Forsaken Realm
                    |
   Black Bulls      |            Nean (270,−330)
   (−330,−300)   Kikka (0,−330)           · Common Realm
         \          |  Colosseum (112,−352)
          \    North gate (0,−172)
           Royal Capital (0,0)            Kiten (520,30)
           castle on the hill             great tree
                                          · Noble Realm
      Golden Dawn (−330,110)     Raque (235,330)
   ~~~~~~~~~~~~~~~~~~~ sea ~~~~~~~~~~~~~~~~~~~
```

| Place | Centre | Ground | Must be recognizable |
| --- | --- | --- | --- |
| Royal Capital | 0, 0 · wall radius 172 | 64 | Round wall on a cliff, blue roofs, magic dome |
| Clover Castle | 0, 14 · radius 50 | 88 | White walls, blue spires, gate with stairs, three estates |
| Magic Knights Headquarters | −104, −20 | 64 | Banner hall |
| Magic Parliament | 106, −14 | 64 | Domed hall |
| Kikka | 0, −330 | 40 | Stone street, market, palace view |
| Colosseum | 118, −356 | 40 | Three arcades, sand floor, statue |
| Hage | −40, −640 | 5 | Church, fields, schoolhouse |
| Grimoire Tower | 52, −690 | 9 | Brick drum, forest stair, floating books |
| Demon skull | −165, −720 | 7 | Three sockets, two horns, stone king on top |
| Nean | 270, −330 | 24 | Twin red steeples, fountain |
| Black Bulls base | −330, −300 | 20 | Crooked stack of houses, round tower |
| Golden Dawn base | −330, 110 | 34 | Stepped pale tower, domed court |
| Kiten | 520, 30 | 14 | Ring wall, square towers, great tree |
| Raque | 235, 330 | 2–22 | Beach, arcade, stacked red roofs |

## Material layers

Ground: grass, dry grass, ploughed soil, path, cliff, sand, mixed by height, slope and distance to a road. Walls: coursed ashlar, brick with mortar, lime plaster with timber. Roofs: overlapping slates and clay tiles. All are procedural node materials in world space, so nothing repeats at a seam.

## Movement and collision

Buildings are oriented boxes or circles in one spatial grid. The castle hill and the tower stair are ramps in the height function, so feet, camera and residents share one ground. B calls a broom, which is how mages cross the kingdom. It keeps above the ground and roofs and lands where there is room.

## Views for review

1. Hage fields toward the skull. 2. Foot of the Grimoire Tower. 3. Kikka street toward the castle. 4. Capital from outside the north gate. 5. Castle court. 6. Black Bulls clearing. 7. Broom view of the whole kingdom.

## Tests

The plan keeps every stop on clear ground, every place on its own land, roads walkable end to end, and the shared [realm rules](realm-rules.md). Frame times are measured on the seven views at 2560 × 1440.

## Order

The portal stands north of Hage at −40, −704 and faces the kingdom.

First pass, built and checked in the [review](black-clover-review.md): whole terrain, every place in the table, residents, broom, map, portal. Second pass, also in the review: a door and a room in every building, the Black Bulls and other people of the kingdom, new trees, a new castle, city halls and hideout. Later passes: upper floors, the black market, Rayaka, Sosshi, the Witches' Forest, and the magic of the cast.

## Trees

A trunk and forking limbs are swept tubes with a flared foot. Twigs end in crossed cards. One small texture, computed at start-up, holds each leaf as a distance to its edge, so outlines stay sharp up close. Four levels share one silhouette: full to 30 m, fewer cards to 72 m, large sprays to 190 m, then solid shards. Trees behind the camera are not drawn unless their shadow could fall into view.
