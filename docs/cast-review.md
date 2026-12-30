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

## Secondary motion and facial variation

The first-pass portraits are in `references/expression-all`, including neutral, fully closed and active eyes. Design and angle evidence remain in [the realm studies](reference-cast.md). Comparing those portraits with the supplied turnarounds, several swept or jagged cuts still shared a nearly identical outline and long locks followed the torso as a rigid surface. The next pass keeps the rest shape and all wearable sockets. In eye-relative millimetres, pin the roots, use separate left and right pivots around y +92 and hand off long tails to a pivot behind the upper back around y −180. Limit forward motion beside the eyes. Keep hair weights off face paint, gear, crowns without hair and creature rigs. Check nominal speed, turns, sprint, flight, landing and interrupted attacks at 30, 60 and 120 Hz. Use front, side and rear captures for each revised style.

For portraits compare the angle of the upper lid, pupil size, brow taper, nose plane, expression at each mouth corner and cheek contour. Preserve special markings and independent eyes, including through a blink. Keep alternate expressions on the current atlas. Test the same facial material with close and full-body framing and with a powered look active. Stylized motion and any hidden detail are design interpretations.

### Long locks and costume clearance

Compare `references/hair-fits`, `references/hair-fits4` and `references/hair-arc3`. The first change in shape kept Milim's tails clear of the wings but the upper section folded on a sprint. The rear pivot now compensates for the angle of the neck. Links through the nape retain their length much better. The shortest measured one on Milim's turn went from 11% of rest length to 49%. The same check covers swimming.

Run `node scripts/inspect-cast-drape.mjs` to compare posed hair against the back of the actual skinned clothes across eight poses. The two numbers per pose are the percentage of rear hair samples more than 3 mm behind the visible cloth surface and the deepest overlap in mm at the working scale. Negative depth means clearance. Folds and intentional tucks need visual review. The tool uses chest-space projection, so it also reports hair framed by a scarf or a high collar. It excludes the fringe and does not certify arbitrary attacks or angles.

The revised coats, wings, braid and tails pass the eight-pose test for Frieren, Shion, Milim, Edward, Power, Yoruichi, Kenpachi, Noelle and Nacht. In the walking view Yoruichi went from 14.6% hidden to zero. Keep Aizawa's and Mikasa's scarf tucks and Robin's purple collar. Smaller intersections can still occur at the tips as cloth moves. The measurements and images are local review files, outside the shipped game. The head and chest tests include wrapped yaw, sprinting, flight, landing and return to rest at 30, 60 and 120 Hz.

### Crown and profile plan

Compare the owner's Face, Front, Side and Back images in roster order with the baseline portraits. The temporary `references/guides-*` sheets place the model in the fifth column. Use the multi-angle sheets in preference to a conflicting search thumbnail. For example, Stark's Face example visibly differs from his red-haired turnaround. Consult the [realm-by-realm source notes](reference-cast.md) for attribution and uncertainty. No source image enters the game.

Use the existing centre between the eyes as the origin in mm. Draw the outside locks individually from left temple over the crown to the right temple, then shape rear locks against a second profile in (height, depth). Root the locks inside the existing scalp, offset the middle point in the direction of the part, taper and fork select ends. Preserve costumes, ears, headbands, lashes, the eye opening and each hero's own proportions. The shapes behind the head are interpretations where the back is hidden. Keep the original rig, single colored skin and matching outline. Compare frontal, elevated, profile, rear and moving frames at matched framing, including headgear and powered looks. Validate the original costume's mesh budgets, finiteness and animation tests.

### Profile check

The uniform radial spike generator has been retired. There are 25 distinct sets of authored contours across 23 heroes and alternate cuts for Jinwoo and Gojo. The other looks retain those heroes' respective silhouettes. Compare the early and revised turntables in `references/cut-1-1` through `references/cut-6-1`. In the first pass Kenpachi's new nape crossed his haori on a turn. Tapering the bottom row toward the back of the neck brought occluded samples back to zero. Check the undercuts, side parts, scarf edges, ribbons, headbands, horns and the scroll independently of the fringe. At close range the model is still stylized and hair remains a set of tapered, textured sections. The fallback WebGL2 sweep saved a face, side, rear portrait and moving rear view for each of the 122 designs in `references/cuts-gl-122`. Focused tests passed on pose and shape, followed by the contour check in `test/cast-hair.test.js`.

### Face and speech check

The angle of the eyelids, leading and trailing corners of the mouth, iris and pupil, nose plane and cheek shading vary by portrait. On 21 of the supplied designs a second control tracks the chin through preparation, release and recovery. An interrupted attack relinquishes its expression before a new party member takes over. The old projectile keeps its original trajectory. These changes apply to cast members only. No audio-to-lip synchronization is implied.

Chrome WebGPU contact sheets in `references/ink-voice` cover a neutral view and four beats of each call. WebGL2 action shots are in `references/voice-gl-hit`. The face, pose and interruption tests include switching while the jaw is open. The Storm Blast check exposed an empty charge interval, tracked separately below.

### Reading the beginning of a move

Sampling the first scheduled effect found 27 techniques with no visible effects until at least 78% of the preparation time had elapsed. Four are deliberate weapon releases. Winry holds the spanner and Riza's short shots use the equipped sidearm until firing. Her two long braces have a small glint. Among the other changes, two sleeves of wind contract around Veldora's fist, Eren exhales, Juuzou holds the first blade, and the bolt spells charge at their casting point. The release of a left-hand orb now uses the same socket. The signal round's glow is smaller while close to the face.

Chrome captured the 610 moves from behind on WebGL2 in `references/all-angles-gl2`, plus the charge, release and impact of two powers on each of the 21 speaking faces in `references/voice-gl2` and `references/voice-gpu-f`. The latter is a side view after the flare adjustment. Re-run with `scripts/verify-cast-actions.mjs`. Both device paths passed the 126-frame checks. This checks socket positions, rendering and shader validation in a studio, without establishing open-world frame rates.
