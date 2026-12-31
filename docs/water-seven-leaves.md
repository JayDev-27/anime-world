# Water Seven canopy and salt scrub

31 December 2026 · [#58](https://github.com/JayDev-27/anime-world/issues/58)

## Study

The [canal study](water-seven-tides.md) records Toei's April 2005 episodes 229 and 230 at bridge and bank height. The [terrace study](water-seven-terraces.md) adds an offshore skyline. Those views set the relationship between trees, roofs and water. The precise species, shoot size and leaf veins are inferred. The owner's reference for these details is the project's [Clover foliage](../src/world/black-clover/maps/leafage.js), especially its alternating side shoots, spiral tufts and coverage-preserving mipmaps. The surveyed quays, orchards, hedges and cliff scrub use broad crowns. No conifer pass is needed here.

## Build plan

Preserve the 5.6–7.6 m quay trees, forked limbs, trunk collision, seeded folds and wind. Interleave broad fans and dense clumps on about one third of the existing folded surfaces. Make their width roughly equal to their length and keep their bases inside the original crown. Use Clover's red edge, green relief and blue individual leaf tone with Water Seven's existing sun and shadow colors. Maintain the closed lobes, garden camera thinning, reflected shells and draw counts.

Walk from Canal Café (14.9, 30.21) toward (15.5, 18.64) and tilt up. Compare Gate Gardens (769.1, 60) facing the eastern hedge, East Orchard (783.4, −18) and Cliff Garden (652, −101). Cross the 24 m port and 10/32 m garden thresholds and reverse. Check near and reflected geometry, blade attachment, seed repeatability and index counts on CPU. The coordinating chat owns the browser and timing checks.

## CPU review

The quay keeps 390 folded cards per close crown. Of these, 260 are single leaves, 65 broad fans and 65 dense clumps. Garden and scrub keep 390 close and 80 medium cards, with 200 shell triangles at distance. The original twigs, blade hinges and index order survive. The shader clips the two new spray types in shadow as well as color passes.

The focused sea leaves, follow, chart, court visibility and gardens suites passed all 18 tests. Lint passed for the changed modules and new test. Actual shader compilation, visible transitions, shadows and frame timings remain for browser review.
