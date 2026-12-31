# Realm 05 • Roadside crowns and flight

[Issue 63](https://github.com/JayDev-27/anime-world/issues/63) · Maintenance of the existing [city](bleach-plan.md) and [south road](bleach-south-road.md). Keep the avenue open in both directions, preserve landings and ground contact, and inspect the canopy from flight. The earlier study records the sources and uncertainty for the street and side views. In the lower right of the local baseline references/south-road/check.jpg, needle sprays sit in open air beyond the branches. The local JJK landscape uses Clover pine seeds 61 and 13. That procedural geometry and the shared foliage material are the owner's visual targets.

## Repair plan

One unit is one metre. Travel north from (0, 993.2) between the cherry at (9.7, 984) and the pine at (−11.3, 976), through the gate at (0, 440) below its 17.25 m lintel, then return above the wall. Repeat from the road, crown height and above the roofs. Inspect the bamboo near (168, 146) and circle the prison terrace at (−104, 19).

Keep seeded roots, bark, wind, shadow casters and cutout leaves in the same instances. Grow blossom sprays from real twigs, retain the same fork positions when reducing detail, and attach bamboo to the sampled culm. Remove the separate drifting planes. Check the camera against actual flight surfaces, keep hover and landing stable around low gates, and compare the character's world height to the camera target. Use geometry and flight regression tests, then coordinate browser checks with the integrating chat.

## Local checks

The regression in [bleach-air-and-trees.test.js](../test/bleach-air-and-trees.test.js) measures each cherry and bamboo spray base against the wood triangles with a 7 cm tolerance. It compares the roadside pine geometry with Clover's generator, checks flight reversals at 30, 60 and 120 Hz, and exercises a low gate, roof edge, overhead crossing and contact height. All 61 Bleach, flight-camera and realm-rules tests passed together. ESLint passed on the changed modules and test.

A CPU probe over 160 headings at each of seven positions used the landmark and city meshes with a 6 m arm. At the prison terrace (−104, 19), y = 19, the camera sweep alone measured 0.036 ms median and 0.106 ms p95. This excludes rendering and the rest of simulation. Browser images, GPU timing, memory and return trips remain for the coordinated browser run.

## Academy gate follow-up

The 2560 × 1440 landing audit recorded one failure at (−170, 308). The estate probe starts at 2.6 m inside the passage. North and south gate positions must follow half the estate depth. At the academy, using half the width displaced the ceiling 9 m north of the opening. Align both flight and camera with the gate, check all 16 approaches against emitted landmark triangles, and retain the solid roof from above.

The Node regression reproduced the original 11.70679988861084 m lift on the emitted academy gate. After aligning the lintel, all 16 estate probes reached 0 m and the 55 m descents stayed on or above the roof. All 62 focused tests and targeted lint passed. Six supplied browser views (deck, terrace, rings 300, 620 and 980 facing north, and border) show no obvious detached foliage at overview scale. The coordinating chat owns the repeat browser audit.
