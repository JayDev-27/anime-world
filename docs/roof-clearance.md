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
