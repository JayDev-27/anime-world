# Captain fitting for [realm 02, #58](https://github.com/JayDev-27/anime-world/issues/58)

30 December 2026. Use the supplied Luffy.glb, also used by the open-sea rescue. The original file remains playable in that sequence. [Arxana04, Morphora](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/review/anime/one-piece/v2) supplied seven skins and no action clips. The assembled fighter needs one indexed skin, shared jaw, hand controls and live wrist sockets.

## Study

Consulted 30 December 2026. Web images are planning references only.

* [Official character profile, ONE PIECE.com](https://one-piece.com/character/luffy/), undated. The 174 cm height is anatomical. The hat adds to it.
* [Turnaround repost on Pinterest](https://www.pinterest.com/pin/582160689376916993/), unattributed, undated. Front, profile and back show a lean frame, exposed chest, red jacket, knee cuffs, sash tail, black waves and sandals. Pose and source edition uncertain.
* [Dangelman, Medium](https://medium.com/@dangelman/is-one-piece-ryuo-unrealistic-hesh-projectiles-that-work-following-the-physics-of-the-flow-c841d6c9a699), date unknown. Three-quarter action view, warm scar edges, dark forearm, red highlights. Illustration may differ from broadcast.
* ONE PIECE.com editorial episode guides for [219](https://one-piece.com/anime/219/index.html), [273](https://one-piece.com/anime/273/index.html), [370](https://one-piece.com/anime/370/index.html), [565](https://one-piece.com/anime/565/index.html) and [566](https://one-piece.com/anime/566/index.html) support the repeated Gatling strikes, two-handed Jet Bazooka, Pistol and Red Hawk. Names and broad action only. Timing and impact reach are design choices.

## Concept and plan

A 1720 mm bind figure scales to 174 cm. Use the supplied 487 × 542 mm brim with a slight rear tilt. Align eye height to 1580 mm, shoulders at 1367, hips at 950 and ankles at 93. Fit the supplied headwear and garment sections to cast bones, sculpt a matching animated face and moving fingers and clear the brim at raised arm angles. Use woven straw, red cloth folds, stitched left-eye scar, chest cross, sash and sandal straps. Check front, profile, back and both attack extremes. Use original clips for Pistol, Gatling, Jet Bazooka, Red Hawk and Elephant Gun. Keep hand effects between live grips and the resolved target. Check indexed skin, shape dimensions, finite keyframes, attack timing and cleanup.

## Fitting and review · 31 December 2026

The supplied archive's 02-one-piece README explicitly points to the local Luffy.glb. The other nine pirates have separate folders. The [official episode 525 synopsis](https://one-piece.com/anime/525/) associates the enlarged arm with Gear Third, and [episode 914](https://one-piece.com/anime/o5271/) names Elephant Gun. Both are ONE PIECE.com editorial pages consulted 31 December 2026. Attack volumes are inferred for play.

Run `node src/world/one-piece/character/fit-captain.mjs` to regenerate captain-fit.json from the supplied binary. The extraction preserves indexed hair, hat and sash geometry, plus one half of the vest for a mirrored, opened jacket. The working skin adds its own clothing lining, collar, sleeves, seam stitches, scar, shared expressive face, cuffs, fingers, toes and sandals. The playable rig has 37,914 triangles. The source file and its separate rescue binding are unchanged.

The first three orthographic CPU views showed the original single-sided cast shader losing half of the mirrored vest. The new rear yoke and symmetrical lapels restored coverage. In the 15 first browser views in references/review-uncanon/captain, the brim, shoulders and sash still had patches of black outline, and the oversized finisher crowded the front view. The next fitting added separate reversed lining normals, a tapered stretching forearm and a Red Hawk flame following the wrist. Inspect the silhouette with a side view as well as face-on. At full reach a fist can obscure a head-on camera.

All seven clips share the gameplay target and travel clock. Gatling has eight visual extensions with a single registered combat impact, matching the existing attack controller. The tests in test/one-piece-captain.test.js check head binding, dimensions, clip uniqueness and live wrist attachment across changing targets, including the return. The existing Water Seven field-cast tests cover interruption and cleanup. GPU timings belong to the coordinating browser run.

## Tenth crew post · 31 December 2026

Use the supplied model's existing fitted cast skin, pose and eyes for the speaking captain. Set the post at (−38, 2.54, 89.2), between the landing and the Merry, facing the gate. This leaves the pedestrian lanes at z 80 and 86, Franky's post, the gangplank and the station prompts clear. Test the full approach circle and the hat in a portrait view. Keep the original sailor skin in the rescue and play the traveler named by the subtitles until disembarkation. Verify that the selected party member persists and the shared visitor filter suppresses a second captain.

The ten posts now match the playable Water Seven roster in order. From Going Merry walk 7 m east along the quay. The captain talks about the Merry, gives gangplank directions and has four daily tasks. His shore post uses the fitted skin. Boarding and the voyage retain the original GLB binding for the castaway. The selected ally stays in the party throughout.

CPU checks passed for all 103 sea, voyage and captain tests. The new checks include the 32-point approach circle, hat and face projection at 9:16 and 16:9, selecting Luffy twice and completing the rescue with him selected. Browser framing and timing remain for the coordinator.
