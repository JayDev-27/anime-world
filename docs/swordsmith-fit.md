# Swordsmith Valley · tree silhouettes and cast fit

Local follow-up to [issue 59](https://github.com/JayDev-27/anime-world/issues/59), 30 December 2026. Preserve the 13 existing fighters in both Party and the training terraces. Keep the walkable forest and quick returns between named stops.

## Reference study

- The [woodland study](swordsmith-forest.md) records the overhead village still and the path through flowering branches, with credits and dates. Retain the dark ridge, lighter broadleaf canopy and hanging flower clusters. Tree species and heights are interpretations.
- The official [Hashira Training character index](https://demonslayer-anime.com/hta/character/) and [episode gallery](https://demonslayer-anime.com/hta/story/), Aniplex and ufotable, 2024 arc, reviewed 30 December 2026, identify the ensemble in individual views and the action context. The pages do not establish metric rig dimensions. Use the [supplied models and cast plan](cast-plan.md) for every measurement, including the owner's 2.35 m Stone override. Use front, side and reverse renders of those files to resolve the missing angles. No external artwork goes into the game.
- Compare the local Clover oak with the pine in Jujutsu Kaisen's woods. The current cedar tip changes from 14.35 m to 16.18 m. The far maple loses three of ten branches and replaces the others with opaque lobes.

## Build plan

Keep the original trunk coordinates and radii. Use Clover branches, folded leaf masks, bark, needle fans and snow with a common seed at each distance. Aim for 7 m tall maples and 14.4 m cedars, around 3.8 and 3.1 m crown radius. Keep the 30 m and 75 m transitions, one instanced draw per species and distance, with shadow lists behind the camera.

Compare sole, hip, head and skin crown against the roster in metres. Fit gear to the animated joints, keep the hilt clear of cloth in idle and guard, and test the coarse body. Check the training court, skyline, snow, grove and return shot in Chrome. Verify the route, geometry and contact in focused tests.

## Local checks and open risks

The initial cedar crown lost 1.83 m approaching the camera. Each cedar now reaches 14.4 m before instance scaling. Ridge pines use the Jujutsu Kaisen level 2 fans after a first level 3 trial showed too much sky through the timber. The smaller tree bands retain the same roots and use the Clover leaf atlas. Flowering wisteria uses the oak scaffold with the valley's hanging clusters. The existing specialist cherry blossoms retain their own petal geometry.

The local chrome sheets in `references/demon-slayer/` show the supplied 13 in front, side, reverse and guard views. The standing shoes originally intersected the ground by 27–44 mm. Matching fitted ankle clearance restored contact. The rig now fits build and accessories as a unit, including the Sound belt whose large dimensions came from passing colour constants instead of width and depth. `node --test test/swordsmith-fit.test.js` measures the real dressed models at two breathing phases with 4 mm sole and 9 mm skin-crown tolerances. The two new tests and 12 forest and building tests passed. The latter logged the existing Node local-file loader warnings.

Chrome 160.0.8195.19 WebGPU, Apple Metal 3, 1100 × 620, Vite development server. The first tree pass returned through Training, Village, Grove, Summit and Training without page errors or queued trees at the shots. Grove and Summit screenshots show the flower curtains and snow retained. Training initially submitted 6.19 M triangles versus 6.89 M before, both 875 draws. These are preliminary submission counts. They predate the denser ridge fans and final outfit changes. The 2560 × 1440 attempt lost its browser execution context to navigation before collecting valid frame timings. The final party stride and clothing fit still need a live check. No claim of meeting 16.67 ms. Other devices and GPU memory remain untested.

Local recheck with the Vite server on 5174 and the machine's Chrome for Testing installed: `PATH="$PWD/references/bin:$PATH" node references/demon-slayer/run.mjs final`. The ignored harness writes four comparison sheets, model measurements and an out-and-back valley route. It prints village callback median, p95, worst time in milliseconds and used JS heap bytes. Use a quiet checkout for the measurement.
