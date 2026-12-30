# The Fall of the Sand and The Fallen Gods · review log

30 December 2026 · [Build plan](fallen-gods-plan.md) · [Evidence](fallen-gods-study.md) · [Traversal milestone](https://github.com/JayDev-27/anime-world/issues/28)

## Village

Use the Shinobi Lands button on the Leaf map, then the Rain stops. A direct visit to `?play=1&journey=outer&stop=assembly` faces the base. These are ordinary visits.

Inspect local captures in `references/canon-before`, `rain-m1`, `rain-m2`, `rain-gl2` and `rain-m3`. The first construction pass left gaps on the north shore and streaks through roofs. Another pass added refineries, local rainfall and dry volumes, changed the light and metal response and opened the blocked council doorway. The last set shows the minimap with the deck network and the ward with a central rescue aisle. Flight, swimming and walking tests exposed a gap at a rotated step edge and an arrival placed partway down the overflow steps. The support tolerance is now one ten-millionth of a metre and the arrival sits on the upper landing.

Chrome for Testing on Apple M2, WebGPU, 2560 × 1440 CSS pixels at device scale 1. On the development server, 100 warmed animation frame intervals at each of eleven fixed views, including three aerial angles, gave 16.7 ms median, 16.7–16.8 ms p95 and 16.8 ms maximum. The reported JS heap ranged from 258 to 341 MB. Per-view samples are in `references/rain-m3/perf.json`. The earlier port-only measurements are in [the study](fallen-gods-study.md). The WebGL2 visual pass used a smaller viewport. These numbers exclude initial compilation, combat, transition stalls and devices other than the test Mac.

The 28 focused cases in `test/rain-village.test.js`, `test/lands-outer.test.js` and `test/expeditions.test.js` include movement between the pressure hall, western rescue route, spillway, base, relay and gallery. Test the ribbed switchback both ways, check the low swimming stair and descend onto ten destinations and three tower caps.
