# Realm 07 · Spruce and coastal scrub

[Issue 65](https://github.com/JayDev-27/anime-world/issues/65) · [existing Red Gate and Jeju studies](solo-depth.md). The Yama-kei 5 trail and Jeju Environment Daily 5 details show green tips below heavy snow. Expedia 2 shows separated maritime clusters. Fan spacing, needle length and the lee direction are design choices. No new reference imagery is needed for this foliage refinement.

## Plan

Retain the 12 m spruce and 6 m pine templates, surveyed root heights, tree transforms and trunk collisions. Keep the snow shells. Replace disconnected tip triangles with paired folds attached to the side boughs. Use Clover's seeded crown distribution around the Jeju pine tufts and low scrub, translated into solid geometry on the JJK Builder for the existing canopy material. Keep ridge scrub anchored to each shelf, with tips following the lip. Avoid another draw or transparent layer.

| Template | Original near / middle / far triangles | Original vertices |
| --- | --- | --- |
| Red Gate | 5644 / 1066 / 190 | 15928 / 3188 / 560 |
| Jeju | 2264 / 386 / 170 | 5662 / 1006 / 430 |

Check finite geometry and folds, unchanged middle and far cost, six instance batches, return trips, shadow retention, tree-line clearance and 80k / 35k local limits. Inspect both sides of the snowy trail from (600,94) to (600,52) at X 596.28 and 603.72. Approach the Jeju scrub from (0,692), head along X ±9 to Z 629 and look up at the shelf near Z 611. Turn around and check the trees across 16–18 m and 44–46 m switches in both directions.

## CPU results

All 34 tests in `node --test test/solo-*.test.js` and scoped ESLint passed. The close spruce retains 5,644 triangles and 15,928 vertices. All 666 folded shoots share a root with the underlying geometry. The close pine has 167 folded shoots, 2,262 triangles and 5,662 vertices. Middle and far counts are unchanged for both species. The ridge replaces four old grass triangles per scrub section with two folded tips on the same material. The tests check repeatability and the root bounds for every shelf seed. The existing shader, instancing, distance switching, shadows and collision remain in place. Browser appearance, GPU frame time and memory await the integrated review.
