# Hidden Leaf rooftop cameras

[Village traversal #46](https://github.com/JayDev-27/anime-world/issues/46) · [District layout](leaf-districts.md)

Keep the existing scale and door landings. In local roof coordinates (metres), the hospital sign sits at (0, 7.6), beyond the walk boundary. Its tanks sit at (±7, −3). Ichiraku has two tanks near (0, 0.8) and (−1.96, 0.74). The exam tower has a 1.84 m walk radius and a tank at (−1.15, 0.7).

Separate lens clearance from walk limits. Check unobstructed diagonals, signs, tanks and landing positions with unit tests. Review street, landing and transformed views from the same doors in Chrome. Check the settings control by pointer and Escape.

## 17 December 2026 review

Chrome 159 on Apple M2, 1280 × 720. Run `npm run build && node scripts/verify-roofs.mjs --capture`. The [market gear](captures/roof-clearance/street.jpg) opened Settings and Escape dismissed it. Each trip used the map door, Q to ascend, Y to transform and X to return to the entrance.

| Landing | Base | Sage Mode | Camera check |
| --- | --- | --- | --- |
| Hospital | [View](captures/roof-clearance/hospital.jpg) | [View](captures/roof-clearance/hospital-active.jpg) | The sign shortens the camera arm. The elevated view keeps the boots and scroll visible between the tanks. |
| Ichiraku | [View](captures/roof-clearance/ichiraku.jpg) | [View](captures/roof-clearance/ichiraku-active.jpg) | The near tank stays to the right of the player. |
| Hokage Residence | [View](captures/roof-clearance/tower.jpg) | [View](captures/roof-clearance/tower-active.jpg) | The cap and its perimeter remain visible. |
| Exam tower | [View](captures/roof-clearance/exam-tower.jpg) | [View](captures/roof-clearance/exam-tower-active.jpg) | The tank stays clear of the silhouette and the camera extends beyond the circular deck. |

All four returns passed. These are fixed arrival views. Free orbit at every edge, other transformations, Windows, physical touch devices and new 1440p frame and memory measurements remain unverified. See [earlier performance evidence](river-detail.md) and [#6](https://github.com/JayDev-27/anime-world/issues/6).

## District walk

The [locomotion test](../test/motion.test.js) follows a 923 m waypoint route at a simulated 60 Hz. It carries one player position and velocity from the gate through Ichiraku, the apartment, Training Ground 3, Hyūga district, Academy, residence and hospital. It crosses east on the north bridge to the shrine and police district, west on the middle bridge and east on the south bridge to the arena. All legs passed collision and ground-height checks without a jump, reset or map transfer.

The connecting lanes and bridge approaches are inferred from the [district study](leaf-districts.md). No listed stop was unreachable in static collision. This check omits moving villagers, gate timing and the live camera. A manual uninterrupted trip is still outstanding.

## Continuous browser route

[Fixed waypoints](../scripts/village-route.mjs) · [Chrome check](../scripts/verify-walk.mjs) · [Frame samples](captures/village-walk/checks.json)

Run `npm run build && node scripts/verify-walk.mjs --capture`. Starting at the main gate in exploration with Naruto, the check sends movement and sprint keys and reads the atlas marker for steering. It keeps one player and camera throughout. No jumps, map transfers, teleports or collision overrides are used. The route runs up the centre of the gate before turning east at Ichiraku. The lengths of the first two segments total 60 m, keeping the full route at 923 m.

| Route | Captures | Review |
| --- | --- | --- |
| Market to training ground | [Ichiraku](captures/village-walk/market.jpg) · [Apartment](captures/village-walk/apartment.jpg) · [Field](captures/village-walk/field.jpg) | Check the main gate opens and shuts, then pass oncoming villagers on the west side of the market. |
| Clan and civic districts | [Hyūga](captures/village-walk/hyuga.jpg) · [Academy](captures/village-walk/academy.jpg) · [Residence](captures/village-walk/residence.jpg) · [Hospital](captures/village-walk/hospital.jpg) | Visit the doorway approaches and residence steps without entering a room. |
| River loop | [North](captures/village-walk/northBridge.jpg) · [Shrine](captures/village-walk/shrine.jpg) · [Police](captures/village-walk/police.jpg) · [Middle](captures/village-walk/middleBridge.jpg) · [South](captures/village-walk/southBridge.jpg) · [Arena](captures/village-walk/arena.jpg) | Cross east, return west, cross east again, then approach the arena from the south. |

The first browser run reached the arena. Repeating the route exposed a blockage around (−3, 15.79). A pedestrian could choose the player's side of the lane, then freeze because a forward step would collide. Walkers now steer away from the player and can finish a sideways step while waiting for forward clearance. [Street tests](../test/street.test.js) cover both sides, a blocked verge and 360 sprint encounters across four update rates.

The next run uncovered a second conflict near (−55, 16). A villager stepping sideways could stay ahead of a player crossing the lane. Approaching villagers now wait at the crossing or retreat along their own lane if already inside it. The westbound crossing has its own regression test. The turn from the shrine toward the police station now follows X 148 to allow a full metre of steering margin beyond the wall. This changes the test route only.

The [motion suite](../test/motion.test.js) repeats the full route with six pedestrian start times at 10, 30, 60 and 120 Hz. All 24 simulated runs passed. The browser run also includes named visitors, animated gates, the live third-person camera and rendering. It uses scripted keyboard events. Manual navigation without waypoint guidance and physical touch controls remain untested.

### Chrome 159 on Apple M2 · 17 December 2026

The production build reached all 13 checkpoints at 2560 × 1440. The captures show the traveler at each stop. The gate opened and shut behind the player. The three river exits were reachable and no listed stop was missing. The apartment, Academy, hospital and estate still share very similar door treatments. The test looks north, so it cannot assess every camera angle.

Across 3,071 moving frame intervals, median was 33.3 ms, p95 was 116.7 ms and the longest stall was 166.7 ms. All 225 intervals above 100 ms fell on the approaches to Training Ground 3 (64), the Hyūga estate (102) and the Academy (59). Profile those legs first in [#6](https://github.com/JayDev-27/anime-world/issues/6). These timings exclude checkpoint screenshots. Sampled JS heap ranged from 118 to 132 MiB and finished at 124 MiB. This is one pass, with no proof of repeated-trip memory stability or Windows performance.
