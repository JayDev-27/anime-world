# The Fall of the Sand and The Fallen Gods · review log

30 December 2026 · [Build plan](fallen-gods-plan.md) · [Evidence](fallen-gods-study.md) · [Traversal milestone](https://github.com/JayDev-27/anime-world/issues/28)

## Village

Use the Shinobi Lands button on the Leaf map, then the Rain stops. A direct visit to `?play=1&journey=outer&stop=assembly` faces the base. These are ordinary visits.

Inspect local captures in `references/canon-before`, `rain-m1`, `rain-m2`, `rain-gl2` and `rain-m3`. The first construction pass left gaps on the north shore and streaks through roofs. Another pass added refineries, local rainfall and dry volumes, changed the light and metal response and opened the blocked council doorway. The last set shows the minimap with the deck network and the ward with a central rescue aisle. Flight, swimming and walking tests exposed a gap at a rotated step edge and an arrival placed partway down the overflow steps. The support tolerance is now one ten-millionth of a metre and the arrival sits on the upper landing.

Chrome for Testing on Apple M2, WebGPU, 2560 × 1440 CSS pixels at device scale 1. On the development server, 100 warmed animation frame intervals at each of eleven fixed views, including three aerial angles, gave 16.7 ms median, 16.7–16.8 ms p95 and 16.8 ms maximum. The reported JS heap ranged from 258 to 341 MB. Per-view samples are in `references/rain-m3/perf.json`. The earlier port-only measurements are in [the study](fallen-gods-study.md). The WebGL2 visual pass used a smaller viewport. These numbers exclude initial compilation, combat, transition stalls and devices other than the test Mac.

The 28 focused cases in `test/rain-village.test.js`, `test/lands-outer.test.js` and `test/expeditions.test.js` include movement between the pressure hall, western rescue route, spillway, base, relay and gallery. Test the ribbed switchback both ways, check the low swimming stair and descend onto ten destinations and three tower caps.

## Encounter cast

The [owner's character pack](canon-cast.md) supports 25 subjects. The story module has 29 procedural entries including the existing Gaara and Jiraiya, Sasori in his cloak and Nagato after the theft. Team 7 and Itachi use the existing fitted models separately. `test/chapter-cast.test.js` inspects 29 meshes after binding and movement. It checks their bone weights, indices, finite attributes, heights, deployed extensions, seated focus point and ground contact. The range was 8,798 to 75,388 triangles before outline and shadow passes.

The local Chromium studio recorded 174 WebGPU views under `references/canon-actor-gpu` and 145 WebGL2 views under `references/canon-actor-gl`. The first fittings hid lower facial details on the collar, let studs sink into cheeks, showed a dark fan reverse, separated moving coat buttons and aimed a seated camera at the torso. Adjusted those, the armature bend on Hiruko, the returning cable, instrument rods, fringe and leg wraps. Studio framing clips tall blades and the very top of the tail. Check the actual blocking in the arena separately. Creating a close figure can take more than a frame, so prepare the cast outside active combat.
