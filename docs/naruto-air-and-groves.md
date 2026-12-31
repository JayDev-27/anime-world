# Sand, Rain and Leaf field checks

30 December 2026 · [Movement #16](https://github.com/JayDev-27/anime-world/issues/16) and [village #46](https://github.com/JayDev-27/anime-world/issues/46)

The Naruto Official Site pages below credit Masashi Kishimoto and the animation partners including Studio Pierrot. Artist and posting dates for individual backgrounds are unknown. See [the forest study](forest-study.md) and [the two village studies](fallen-gods-study.md) for still numbers and local reference sets.

| Angles | Use and limits |
| --- | --- |
| [Perimeter](https://naruto-official.com/en/anime/naruto1/list/01_251) and [ground](https://naruto-official.com/en/anime/naruto1/list/01_258) | Olive understory and dark trunks. Species and leaf shapes are design choices. |
| [Overhead attack](https://naruto-official.com/en/anime/naruto2/list/01_448) and [shield](https://naruto-official.com/en/anime/naruto2/list/01_449) | Overlapping roof silhouettes at different heights. No measured clearance. |
| [Lake approach](https://naruto-official.com/en/anime/naruto2/list/01_573) and [reverse](https://naruto-official.com/en/anime/naruto2/list/01_575) | Towers and elevated routes. Use game geometry to check headroom. |

## Design and acceptance

- Sand, in metres. Test the convoy (0,362), gate tower (10,53), canyon (8,100) and northern basin (0,-705). The existing floor returns Infinity for walls at the tower and canyon even at 65 m and 70 m. The flight clamp changes the northern starting Z by 185 m. Sweep sideways in short steps, preserve the actual floor on descent and keep non-landable obstacles out of the walking state. Check hover, reverse, view switch and return to street. Hold the hero above props, keep the camera and body finite, and leave combat on the ground.
- Rain. Cross the bridge at (220,135.4) and test the gallery at (220,94.5) using the shared movement code. Check contact, ceilings, ascent and return. Keep existing deck heights.
- Leaf. Retain placement and light. Match the market at (±18,25), summit at Z −161 and understory in the forest. Use Clover's procedural cutouts, twig folds and wind on trees and shrubs, plus the 14 m pine scaled to local heights. Compare close, skyline and moving views, LOD cost and shadows. No new layout or character assets.

### Side concept for unseen clearance

    240 m  flight ceiling
    165 m  clear of isolated canyon stacks
     24 m  clear of gate towers
      0 m  walkable street / tower footprint / walkable street

Conservative clearance values are gameplay estimates. The air above a blocked footprint is for crossing only.

## Results and limits

- Targeted Node tests covered the gate and lintel, blocked canyon crossing, takeoff north of the former limit, the Rain tower gallery, all Rain destinations, shadow and tree bounds, LOD return and procedural spray geometry. The four new checks in `test/naruto-air-and-groves.test.js` passed. ESLint passed on the changed maps and test.
- Sand's convoy test on headless Chrome 160 with WebGPU Apple Metal 3 at 800 × 450 passed takeoff, hover, outbound and reverse travel, V and return to ground. The baseline had a 16.7 ms median and 17.8 ms p95. The flight fix measured 16.7 ms median and 18.7 ms p95, with 243 MB JS heap and 223 MB tracked GPU allocations. This capture predates the final approach grove and lintel refinements. See `references/naruto-air-before` and `references/naruto-air-after`.
- The live reload server interrupted the Leaf and Rain probes. A separate run with reload disabled in `references/naruto-air-final` measured a 945 ms Leaf tap interval and opened the wardrobe during the pitch test. Leaf clocks under load were 46.3 ms median and 75.3 ms p95 with a 217.4 ms stall. That input sequence does not validate flight. Retest without concurrent load and inspect the summit via `?view=foliage`. No 1440p, mobile, long return-trip memory or non-Apple GPU measurements here. The tower silhouette still uses stepped collision approximations and narrow trim is decorative.
- Reproduce with `TEST_BROWSER` set to the Chrome binary, `ORIGIN` unset and `WIDTH=800 HEIGHT=450 IDS=leaf,rain,sand SHOTS=references/naruto-air-final node scripts/verify-flight.mjs`.
- The loaded Rain browser pass missed the 320 ms tap window. It measured 17.0 ms median and 33.1 ms p95, 340 MB JS heap and 191 MB GPU allocations. Flight remains unconfirmed by this input sequence.
