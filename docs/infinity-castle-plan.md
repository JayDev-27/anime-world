# Infinity Castle build plan

Follows the [study](infinity-castle-study.md). East is +x, south is +z. One unit is one metre. Levels are deck heights above the arrival deck. All of it lives in `maps/infinity-castle/`: `plan.js` for every shape the feet, lens and drawing share, `house.js` for the drawing, `nodes.js` for the materials.

```text
                        N (-z)
              Endless Corridor  z -146 and on, +30
                              |
                 Biwa Chamber (0,-128) +30
                              |  stair
 Stacked Court      Lattice Bridge          Open Deck
 (-74,-78) +18 ---- (0,-78) +18 ----------- (74,-78) +18
                              |  stair            :
 Lotus Pond Pier    Lantern Cube Hall        Crimson Hall
 (-80,6) +8 ------- (0,0) +8 --------------- (80,6) +8
          :                   |  stair
          : drifting room     |              : rising room
          ......... Hall of Pillars (0,72) 0
                              |
                    Threshold Room (0,122) 0
```

| Place | Centre | Level | Must be recognizable |
| --- | --- | --- | --- |
| Threshold Room | 0, 122 | 0 | Tatami, screen walls, the red gate home |
| Hall of Pillars | 0, 72 | 0 | Dark columns lit blue and orange, doorways beyond doorways |
| Lantern Cube Hall | 0, 0 | 8 | Ranks of lantern boxes overhead and on every side |
| Lotus Pond Pier | -80, 6 | 8 | The red temple across teal water with lotus |
| Crimson Hall | 80, 6 | 8 | Red posts, red walls, square lamps in the ceiling |
| Stacked Court | -74, -78 | 18 | A ring of lit storeys round a tower |
| Lattice Bridge | 0, -78 | 18 | Tall lattice fences and post lanterns |
| Open Deck | 74, -78 | 18 | Wide boards under hanging lamps, storeys all round |
| Biwa Chamber | 0, -128 | 30 | Curved roof, screen walls, the biwa on its dais |
| Endless Corridor | 0, -146 on | 30 | Equal bays that never end |

## Looking endless

Around the walkable rooms stand several hundred buildings at every height, some sideways or upside down, then rings of windows with no building left, then far lamps. Nine halls rise, fall and turn. The corridor sets the traveler back a whole number of bays, so it cannot be walked to its end.

## The way in

A ruined hall stands at -46, 27 in the valley forest, near Wisteria Hollow. A torn banner hangs in its back wall. Walking through it opens the castle. The red gate in the Threshold Room offers the valley first and leads back to the same banner. Other realm gates list the castle last, so their usual next stop is unchanged.

## Material layers

Lacquered and oiled timber with lamp streaks, paper screens with their own light, tatami, brass, tiled roofs, pond water and lotus. All are procedural. Name boards are drawn to a canvas when the map loads. No image files.

## Movement and collision

Every surface is a deck, a disc or a ramp with its own height. The floor under the feet is the highest surface at or below the feet plus one step. Edges have rails except at landings and docks. Whoever falls is set down on the last safe deck. Two rooms slide between decks on a timetable and carry anyone on board. Both ends of each ride can also be reached on foot.

## Views for review

The ten stops, each as the atlas lands on it, plus the ruin in the valley, the atlas and a phone.

## Tests

`test/infinity-castle.test.js`: every stop stands on a deck; every place is reachable on foot and back; ramps are gentle and meet their decks; rails leave no gap except at a way through; rides touch both docks; the lens stops at screens; no floating lantern blocks a floor or a ride; no ride dips into the pond; the corridor sets travelers back onto solid floor. `scripts/verify-infinity-castle.mjs` plays it in a browser. The shared [realm rules](realm-rules.md) apply.
