# Cedar Hollow autumn crowns

31 December 2026 · [Realm 06 issue 61](https://github.com/JayDev-27/anime-world/issues/61) · [Village and route](realm-06.md)

## Reference study

The existing plan plants 166 woodland trees, including 42 autumn oaks. Their positions and rotations already match the collision map. Seed 22 at Clover level 2 includes 220 opaque triangles per oak in the middle of the foliage. From below, the material thins individual leaves near the camera while the solid shapes remain.

- [NC State Extension, northern red oak](https://plants.ces.ncsu.edu/plants/quercus-rubra/). Jim Robbins, full form, and pverdonk, branch with leaves. Undated, reviewed 31 December. The side silhouette and branch view suggest open space between attached sprays. This is a shape reference, with no species identification implied for the village.
- [NC State Extension, sawtooth oak](https://plants.ces.ncsu.edu/plants/quercus-acutissima/). Jim Robbins, fall colour form and leaf and bud detail. Undated, reviewed 31 December. Copper and yellow upper leaves inform the existing palette. The exact colour under game lighting is uncertain.

## Build plan

Keep one metre per unit, the 9.6 m nominal oak, 0.42 m trunk radius, fork at 27 percent height, planted scales, path clearance, sky, wind and route boundaries. Use Clover's full twig geometry and folded broadleaf sprays up close. Use its masked branch clusters at a distance. Both use the same seed and mossy bark, and neither includes an opaque crown. Switch by distance to the canopy with hysteresis. Use the main view to select detail and keep the same crowns in reflections. Retain instanced batches, culling and shadow coverage. No changes to other trees or Clover's generator.

At `/?realm=jujutsu-kaisen&measure`, compare `jjkPose(-22.286,-14,0,-0.26)` toward the oak at (−22.286, −20) and `jjkPose(11.895,48.47,0,-0.2)` toward (11.895, 42.47). Back out to z = 85, then return. Inspect lower branches, skyline and contact shadows with the same light and camera. Test the generated leaf channels, batch positions and repeated detail changes in Node. Leave device measurements to the coordinated browser run.

## Verification

The coordinating browser run at 2560 × 1440 on WebGPU showed angular brown cores at the training gate in `references/review-uncanon/city-before/maple.jpg`. In the first repair, the gate, portal, distant and return views under `city-oak` showed forked branches and open leaf edges. The first run recorded 33.4 ms median and 50.1 ms p95 during movement. That exceeds the frame target. The two shots at the portal had different draw counts, with water reflections active. Individual frame counts include the reflection pass when it runs.

The subsequent refinement retains all 16 original oak cells. Each tree enters full detail within 22 m of its crown and returns to the clustered version beyond 26 m. A CPU replay with an approximate 5 m camera arm counted 2, 2, 3, 3, 0, 2 and 0 close trees on the gate, portal, grove, side, distant, return and Shibuya views. These used 16 to 18 nonempty batches before frustum culling. This probe does not measure GPU time.

The new test checks the emitted wood and leaf channels, both colour and shadow masks, all 42 unique planting positions, a reflected view and repeated threshold crossings. It passed alongside 26 existing route tests. ESLint passed for the affected modules and test.
