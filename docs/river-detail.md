# Naka and Market Street detail pass

For [#46](https://github.com/JayDev-27/anime-world/issues/46) after the first [river route](river-review.md). Studied the complete [el.cine video on X](https://x.com/EHuanglu/status/2132033447434895560) in Chrome, by @EHuanglu, posted 13 December 2026, viewed 16 December. The post labels the video as AI-made. It shows edited views and cannot establish continuous distances, gameplay, rendering speed or assets. Compare with the earlier [anime views](hidden-leaf.md) and [owner's five-carving study](leaf-districts.md). No footage or textures from X enter the build.

| Shot | Observation | Interpretation |
| --- | --- | --- |
| 0–9 s | Colored roof ridges, reservoir tanks, elevated view toward the cliff | Retain existing skyline, introduce fine roof relief and chimney bands. |
| 9–15 s | Pennants and lantern cables frame the street | Hang segmented cables across the existing open road. |
| 15–22 and 44–50 s | Arched red span, stacked stone banks, shallow roofed boats in both directions | Reinforce the bridge profile and place moorings away from the swim route. |
| 22–37 s | Standing counter, hanging strips, stock pots and a close bowl with noodles, eggs and garnish | Build ceramic, broth and toppings as procedural meshes. |
| 37–44 s | Fallen produce on rough stone | Add small debris beside market crates. |
| 50–60 s | Framed disk, pipe bands, roof courses and four reliefs | Preserve the five carvings in the supplied study. |

## Geometry and camera plan

All positions are in meters. The three bridges span X 93–107 at Z −55, −1 and 35. Use a shared arched deck height and tangent. Keep moorings at the two banks, centered about 2.8 m off the channel axis, with collision matching each hull and dock. Leave the diagonal swimming line from (91.7,14) to (103,6.5) clear. Preserve the active ford, residence steps and all current entrances. Center the tasting counter view on (5.91,1.37,18) with a 48° lens. Check a low upstream camera, counter close-up, skyline, tower and market under the same light. Test bridge walking, mooring clearance, camera transitions, fast travel and the gate-to-river route.

## Playable extent and vegetation

The reference has no survey or continuous outer loop. The following dimensions are design estimates. Expand the urban width from 372 to 572 m, keeping the tower, red bridges and five supplied reliefs registered. Place public lanes in two outer neighborhoods on either side of the existing east arena and western training field. Curve the lanes from Z −90 to +46, alternate roof heights, and leave landscaped courts. Use the same coordinates for rooms, roof travel, collision and the atlas. Extend ground and forest cover past the walls and check the backdrop never intersects town.

Branch and crown proportions should vary by position. Give conifers, open pines, flowering trees and broadleaf clusters different trunk lean, radial reach, vertical envelope and lower branch height. Maintain a permanent opaque inner mass under individual leaf geometry, preserve the same branching structure at distance and test backtracking. Sample fixed daylight and dusk across the existing gate road, river wharf, two additions and skyline.

## What changed after the first camera pass

The old west and east limits were −186 m and 186 m. The new limits are −286 m and 286 m. The two outer districts add 58 enterable buildings and 12 planted courts across 70 lots. The four new travel pins lead to reading halls and inns. The central avenue, river and exam tower retain their world coordinates. The timber galleries sit beyond the northern walking limit. They are scenery and do not count as rooms.

```text
                          north
 z −140              five stone reliefs
   −100  ┌────────────────┬──────────────────┐
    −66  │ west lanes  residence  │ east lanes│
     −1  │ training    market     ╪    arena  │
    +54  └───────────── gate ─────┴───────────┘
    +69  ────────────────┼─────────────────────
    +79             south road    exam gate
   +181                  │      tower (133,181)
   +300                  │
         −286            0        100      +286 m
```

The first skyline pass showed bare poles beneath the outlying buildings. Rock outcrops, cross-bracing and stair runs now join the galleries. The outer inns had blank middle levels, so window courses now follow wall height. The first boat blocked the swim line. Its new berth clears the crossing. The river shader reduces ambient ripples while keeping the stronger player wake.

The forest contains 1,471 roadside trees and 376 inside the fence. Their seeded profiles include 462 pines, 467 cedars, 472 maples and 446 zelkova trees. Some village courts have a separate flowering profile. Timber and bark use separate surface functions. The base crown has five overlapping lobes in every detail tier. The nearest trees add folded leaves, while distant trees retain the branching structure. Fine grass, bushes and ferns still have a distance cutoff.

## Browser captures

| Route | Review |
| --- | --- |
| [Skyline](captures/detail/skyline.jpg) · [residence](captures/detail/residence.jpg) | Check the galleries against the cliff edge, fire disk, flues and roof ridges. |
| [Street](captures/detail/market.jpg) · [counter](captures/detail/counter.jpg) · [serving](captures/detail/broth.jpg) | Look for banners crossing the walking line, counter height and the bowl silhouette. |
| [Wharf](captures/detail/canal.jpg) | Check the bow against the piles, bridge handrails and reflections. |
| [Gate](captures/detail/gate.jpg) · [forest road](captures/detail/road.jpg) · [west trail](captures/detail/forest.jpg) · [tower trail](captures/detail/canopy.jpg) · [return at dusk](captures/detail/dusk.jpg) | Compare trunk lean, lower branch height and the transition from dirt to grass. |
| [West](captures/detail/west-lane-8.jpg) · [east](captures/detail/east-lane-28.jpg) | Confirm that both neighborhoods have accessible street fronts. |
| [Village atlas](captures/detail/atlas.jpg) · [portrait](captures/detail/mobile.jpg) | Review the full footprint and use zoom for the smaller pins. |

The recorded views use separately named files. The camera smoke test downsamples the actual WebGL canvas to 24 × 14 pixels and compares every pair of camera stops. This catches a frozen world even if the on-screen name changes. It does not establish that every frame is artifact-free.

The plan is an interpretation of the edited shots. Room templates repeat. Story events, seasons and the cinematic are outside this pass. The gate, forest and river remain parts of one contiguous world.

## Test record

Run `npm ci`, `npm run check` and `npm audit --audit-level=high`. The review passed lint, 51 tests and the production build with zero reported vulnerabilities. Vite flagged the size of the dynamically loaded game bundle.

- `node scripts/verify-leaf.mjs` checked 12 distinct camera images, movement, dusk and resize.
- `node scripts/districts.mjs --movement --expansion` visited 45 destinations and exercised 151 room round trips, six roof returns, a walk through the exam tower and four touch doorways in a 390 × 844 emulation. The atlas was zoomed, dragged and reset before selecting a roof.
- `node scripts/verify-launch.mjs` covered both slots, interrupted loading and blank-frame detection.
- `node scripts/verify-water.mjs --detail` exercised both gates, the residence, the path out of town, the swim and jump, and all five conversations. See the [recorded frame times and heap samples](captures/detail/checks.json).

### Frame times

Chrome 159.0.8154.107 on an Apple M2 with Metal at 2560 × 1440. Each trip sampled the gate, forest road, river, exam canopy and ramen stall for 45 frame intervals per stop. Across 675 steady-state intervals the median was 16.7 ms, p95 was 33.4 ms and the maximum was 50 ms. There were 0 intervals above 50.1 ms. The JS heap after each trip measured 116.0, 118.7, 121.0 MiB respectively. These samples exclude startup and the first 320 ms after each jump. Heap size includes objects awaiting collection and excludes GPU buffers.

The forest road was the slowest stop. In a separate trial, indexing the five crown lobes and reducing the distant leaf fringe brought each distant cluster from 489 to 141 stored vertices. A four-run comparison alternated the two builds in A/B/B/A order. At each stop we sampled 60 intervals. The forest road, tower trail and ramen shop all measured 33.3 ms median and 33.4 ms p95 for both versions. The denser original foliage remains in the release. Performance varies between runs and the 16.67 ms frame budget remains open. Physical phones, other GPUs and other browser engines have not been profiled.
