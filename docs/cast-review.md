# Cast close-ups and field tests

[Campaign continuity, issue 25](https://github.com/JayDev-27/anime-world/issues/25) · [Owner-supplied figures](cast-plan.md) · [The 122 studies](reference-cast.md) · [Technique research](cast-actions.md)

## Comparing the earlier companions

Reviewed 30 December 2026. The owner’s existing GLBs and Three.js designs determine each cut, its silhouette, outfit and headgear. The 13 Corps models are explicitly listed as the reference set in `references/Character-References/03-demon-slayer/README.md`. The following sites provide secondary context. Their stills and descriptions cannot determine bone weights or exact head dimensions. No downloaded artwork is part of a game material.

| Reference and publisher | Date | Viewpoint and use | Limits |
| --- | --- | --- | --- |
| [Hashira Training character entries](https://demonslayer-anime.com/hta/character/), Aniplex and ufotable | 2024 season | Front and three-quarter portraits, companions and head accessories. Preserve the snake, bandages and headpieces. | Profile lengths are inferred from the supplied meshes. |
| [Kyojuro](https://demonslayer-anime.com/eda/character/?id=06), Aniplex and ufotable | Entertainment District release, 2021–22 | Character treatment and flame colors. Use the two colors in the existing Corps palette. | Shade transitions across each individual lock are an interpretation. |
| [Squad 7](https://naruto-official.com/en/anime/naruto2/list/01_805), Naruto Official, Shueisha and Studio Pierrot | Publication day not stated | Group and episode framing, recognizable silhouette around the face and forehead protector. | Ages and costumes vary. Keep the supplied gameplay versions. |
| [Cadets](https://www.shingeki.tv/season1/character/), Attack on Titan production committee | 2013 season | Cast identification for the cadet silhouette. Check the swept hair and bun against the existing Annie mesh. | Page presentation is not an orthographic turntable. |

### Plan

The fixed camera uses 20° vertical field of view at the head joint, raising the target 50–90 mm to include the crown. Render front, 46°, 89°, back and overhead at exactly the same stage time. For the running view turn about 144°, then exercise the same motion live. The rotated samples must actually differ. Baselines are in `references/legacy-views/`. Use the owner's Morphora head, hair and tie bones. Keep the face, eyes, hands, headbands, scarves, masks and non-hair meshes out of any hair pass. Taper root-to-tip weights and keep a fixed hairline. Draw the fine fibers in the existing cloth pass, fading the narrowest strokes with projected pixel width. Inspect backlighting, small scalp gaps, hair against collars, model swaps and touch layouts on WebGPU and WebGL2. Keep the two traveler models outside this change.

### Party picker

At 320 × 568 the old party header intersected the gallery button and the party rail covered skills. At 690 × 369 long technique names could break after one letter. Compare `references/roster-original/` with `references/picker-2/` and `references/picker-gl/`. The new preview uses the measured aperture between the controls. The touch party has two slots and the desktop party has four. Touch play retains the global landscape orientation check. A narrow desktop window can show the portrait layout.

Run `node scripts/verify-cast-picker.mjs` with `ORIGIN` pointing at the server. Test the default WebGPU path and `BACKEND=webgl2`. Both passed the picker's touch and desktop flows. The checks include a portrait rotation and return, an empty result, series and move queries, keyboard focus, a party swap, reading all five tips, going into the gallery and returning to the roster. `test/cast-find.test.js` checks every name and attack.

### Hair findings

The real GLBs shared disconnected locks in a single cloth primitive. The Hair joint was already present below Head in each skeleton, but no hair vertices moved with it. The joint now receives a graded fraction of each lock, with head-bound roots, minimal movement near the eyes and a stronger follow-through on longer locks. In the large front and rear crops, slivers of skin showed through the crown of several dark cuts. A small clearance limited to the cap above the temples removed those slivers. The pale scars, painted fingernails, eye parts, cords and hat details carried by the same mesh are excluded. The near geometry uses a two-byte coordinate per vertex, the existing ink and cloth passes and the same triangle counts as the original files. Distant costumes share the rig and retain the original shader.

At first the turntable reused the same time and smoothed the old yaw into each later shot. Resetting the heading before each exposure restored the independent camera angles. See the five-direction baselines under `references/legacy-views/`, then `references/legacy-cut-fin/` and `references/legacy-cuts-gl/`. The 17 Morphora cuts now include filtered fine strokes and shaped highlights. For the two hand-built costumes, Annie's bun has a spiral of interleaved ends and Sasuke's front part follows the forehead underneath the bangs. A larger first attempt covered too much of the fringe and was discarded. Both attach to the existing joint batches and keep one costume material. The high-detail views for Annie and Sasuke measured 48,595 and 41,742 triangles, respectively.

`test/cast-hair.test.js` reads the real GLBs, checks joint names and total weights, untouched non-hair vertices, the moving end and stationary root of a long lock, the near/far split and shared material. `test/performances.test.js` checks gesture and costume disposal. All 885 tests, lint, types and the production build passed this checkpoint.
