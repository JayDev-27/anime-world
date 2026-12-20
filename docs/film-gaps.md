# Film gap pass: wharf, Ichiraku front and market spill

Goal: add the scenery the reference film shows that the village map lacked.
Branch: `codex/premium-finish` (uncommitted, alongside the premium finish pass).

## Source

| Field | Value |
| --- | --- |
| URL | https://x.com/EHuanglu/status/2132033447434895560 |
| Author | el.cine (@EHuanglu) |
| Date | 13 Dec 2026, 14:12 |
| Viewpoints | Frames at 11.2 s (lantern street from a bridge), 17.5 s and 46 s (canal at water level), 24 s (ramen stand exterior), 40.5 s (wall and spilled fruit close-up) |
| Supports | Canal edge treatment, props on the quay, street furniture at the ramen stand, ground debris |
| Uncertainty | The film is a rendered, AI-assisted piece, not a survey. Distances are judged from the frame, and the canal there sits about 1.5 m below the walk. Ours sits 0.18 m below it (see risks). |

The frames were viewed in the browser and not downloaded. Nothing from the film is used at runtime.

## Observed in the film and what the map had

| Film feature (observed) | Before | Now |
| --- | --- | --- |
| Coursed ashlar canal walls with stone coping | Reed and grass banks along the whole river | Three ashlar courses on a dark mortar bed, a damp band and coping, along z −33…31.4 on both banks |
| Paved walk at the water's edge | Earth and grass | Staggered stone paving out to 8.5 m from the channel centre |
| Stone steps down to the water | None | Six-tread water steps at the existing climb-out breaks (west z 14, east z 6) |
| Wooden mooring posts with rope | Only on the piers | A post every 2.35 m with rope coils, plus fender piles in the water |
| Moored skiffs with crates and sacks | 5 berthed boats | 6 more skiffs: cargo, produce and empty, inside and beyond the wharf, with mooring lines |
| Crates, barrels and sacks on the quay | None | 6 cargo stacks |
| Lanterns at the bridge feet | None | 12 standing paper-box lanterns |
| Utility poles, wires, pennant bunting | Market street only | 12 riverside poles with crossarms and insulators, wires, pennant lines |
| Paper lantern strings over the water | None | Two strings spanning the river |
| Ramen stand: noren, lanterns, stools, planters | Present | Unchanged |
| Ramen stand: 営業中 tag, A-frame menu, barrels | Missing | Added |
| Spilled persimmons and broken crate on cobbles | 11 fruit in a straight line | Fan of 26 fruit from a tipped crate, split fruit, loose slats, splinters and stone grit |
| Second, flatter bridge in the distance | Three arched bridges exist | Unchanged |
| Banners, lantern strings and poles near the tower street | Present in the market | Unchanged |

Inferred (not shown clearly in the film): the coping profile, step count, fender spacing and rope coils on the posts.
Not built: the cracked plaster wall with exposed lath at 40.5 s. In our build that beat belongs to the rescue wall, which already breaks apart during the scene.

## Build plan as built

Plan view of the wharf. The channel centre line is x = 100. Distances are measured from it.

```
 x: 91.3  91.6    93.25  94.95  95   100   105   106.75  108.4  108.7
     |pole|apron  cargo |wall | water ... water|wall | cargo  apron |pole|
     8.7       6.75      5.05 face          5.05 face  6.75          8.7
 z: wharf.north −33 ........ bridge −1 (gap ±3.7) ........ wharf.south 31.4
```

- **Data.** `src/world/naruto/maps/quay.js` is the single source for the wharf extent, wall face (5.05), runs, steps, andons, cargo, skiffs, poles and lantern spans. Collision and geometry both read it.
- **Geometry.** `src/world/naruto/maps/wharf.js` is the `wharfFront(b, kit)` workshop pass, all procedural and instanced.
  - Materials: `rock` for ashlar, paving and coping; `wood` for posts, crates, hulls and poles; `metal` for hoops; `paper` and `plaster` for lanterns, sacks and pennants.
  - Pennants use a new two-sided triangle shape.
- **Collision.** In `src/world/naruto/maps/city.js`:
  - The kerb-height wall is deliberately open, so the river stays wadeable everywhere it was before.
  - Mooring posts, cargo, skiffs, andons and poles are solid.
  - Poles stand at 8.7 m from the centre, clear of the footpaths at 89.5–90.5 and 109.5–110.5.
- **Clean-up.**
  - `banks.js` and `districts.js` skip rushes, bank rocks and shrubs that would sit on the paving or inside the wall (`onQuay`).
  - Paving skips the bridge decks.
- **Ramen and market.** `src/world/naruto/maps/ramen.js` adds the street furniture; `src/world/naruto/maps/market.js` rebuilds the spill with its own seed.
- **Cameras.** Two fixed views were added at the end of the list, so existing indices are unchanged:
  - `quay`: from the river at z 29.5, looking north up the wharf;
  - `stand`: Ichiraku from the street.

## Captures and comparison

Captures are in [captures/film](captures/film), taken at 2560×1440 on High and downsized to 1600 px. `before-*` is this branch without the film pass; `after-*` is with it. The cameras and light are the same.

- **quay.** The reed banks become a stone wharf with lantern strings, pennants, poles, standing lanterns and mooring posts. The skyline, bridge and Hokage relationship are unchanged.
- **canal.** The existing view now shows the quay and steps along both banks.
- **stand.** The 営業中 tag, menu board and barrels sit inside the stall frontage. The noren and lanterns are unchanged.
- **market, skyline.** No change expected. The spill is too small to read at this distance.

Closer checks in the browser pane:
- the crates and stone joints from the east apron;
- the steps and wall from water level;
- the fruit scatter from the market street.

## Benchmark

Setup: M2, Chrome 159.0.8154.107, 2560×1440, High preset. Command: `scripts/profile-finish.mjs`, run back to back on the same machine with the dev server and browser pane open.

| Build | Trips | Median (ms) | p95 (ms) | Heap (MB) |
| --- | --- | --- | --- | --- |
| Before (`before.json`) | 3 | 16.7–33.3 | 16.8–33.4 | 117–144 |
| After (`after.json`) | 3 | 16.7–66.7 | 33.4–83.4 | 110–780 |
| Before rerun (`before-rerun.json`) | 2 | 16.7 (one 33.3) | 33.4 | 116–136 |
| After rerun (`after-rerun.json`) | 2 | 16.7 (one 33.2) | 16.8–33.4 | 112–395 |

Notes on the numbers:
- Trip 1 of the first "after" run was a cold run at 66 ms. The reruns show the two builds at the same vsync-quantised medians.
- Heap is sampled once per fresh page load, so the high single readings are GC timing rather than growth across trips. `verify-water` reported 129 → 134 → 140 MB over its repeated trips.
- The machine was busy: both builds flip between 16.7 ms and 33.4 ms. A quiet-machine run is still needed before claiming headroom.
- Untested: other GPUs, Safari and Firefox.

## Verification

Commands run:
- `npm run check`: lint, 70 tests and build all pass. This adds `test/wharf.test.js`, which covers:
  - wall runs never cross bridges, piers or steps;
  - the river is still wadeable while props are solid;
  - steps open onto the apron;
  - props stay off footpaths and water;
  - both cameras exist.
- `scripts/verify-leaf.mjs`: 14 distinct cameras, including `quay` and `stand`.
- `scripts/verify-water.mjs` and `scripts/verify-opening.mjs`: pass.

## Open risks

- **Wall height.** The river surface is 0.18 m below street level, so the quay shows about 0.5 m of stone instead of the film's roughly 1.5 m. Raising the walk or lowering the water changes swimming depth, bridge decks and the water tests, so it needs its own issue.
- **Crossing the wall.** The wall is not solid, so the player can step from the coping straight into the water. This is intended, but the posts are the only edge cue.
- **Unbuilt film beat.** The cracked plaster and lath wall at 40.5 s is left to the rescue scene.
