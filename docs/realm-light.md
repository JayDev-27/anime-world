# Realm light and interface study

21 December 2026 · Local work for [daylight #5](https://github.com/JayDev-27/anime-world/issues/5), [performance #6](https://github.com/JayDev-27/anime-world/issues/6), [camera #16](https://github.com/JayDev-27/anime-world/issues/16) and [opening #28](https://github.com/JayDev-27/anime-world/issues/28). Acceptance requires matched images, timing and memory on a repeated trip, motion through narrow spaces at different frame rates and evidence of the playable opening. Publication and release sign-off are outside this local pass.

## What was measured

The public posts were retrieved via their metadata and original video.twimg.com encodes. FFmpeg decoded every frame at 60 Hz. For each frame I recorded signalstats at 320 pixels wide including subframe luma percentiles, saturation and absolute luma difference from the previous frame. I reviewed one-second contact sheets across both videos and inspected continuous 20-frame strips at 66.10 and 94.05 s in the long film and 19.40 s in the short edit. The numerical analysis covers every decoded frame. The visual review sampled frames. No models, logos, names or artwork from either video belong in the game.

| Source, author and date | View and time | Observations and quality checks |
|---|---|---|
| [Andrew Ginns](https://x.com/AndrewGinns/status/2135024192227610749) · 21 Dec 2026, 1732 × 1080, 14,130 frames | 0–37 s montage, 38–55 s stream and path | Root masses cast contact darkening. Glancing light picks out wet rock through separate layers of bark, fern fans, leaf litter and flowers. Small dark forms still have edge contrast. Keep a clear strip around the ground route. |
| Same | 54–66 s lake overlook and dive, 66–94 s underwater | The camera gives space to the drop, then the colour swings to green-blue. Bright surface, falling shafts, silty distance, slow bubbles and a darker bottom give depth. In the consecutive strip, bubbles trail the moving body and branches pass at a different rate from the background. |
| Same | 94–124 s surface and cave | Wide distortions underneath fine ripples, broken vertical reflections and widening wake. Pale spray obscures the threshold only briefly. Cold pools of light on uneven wet stone guide the gaze. Check water from above and grazing incidence. |
| Same | 125–170 s return and forest | Foliage has several heights and scales. Sun hits small tips while trunks stay cool. Foreground occluders move rapidly across the frame, distant peaks hardly move. A tiny gold glint is sufficient to distinguish an interaction against dark greens. |
| Same | 170–190 s conversation, 197–228 s flight | The speaker and the text occupy separate space. The camera settles and the background recedes. A narrow top compass keeps the middle free. Flight opens the horizon. Bank is primarily in the subject and foliage parallax gives speed. |
| [Binkg](https://x.com/dummerspast39/status/2135021142918263068) · 21 Dec 2026, 1920 × 1080, 1,800 frames | 0–10 s aerial to lake, waterfall and cavern, 11–17 s village and bridge, 18–27 s fast flight | Warm lanterns echo sun breaks. Dense vegetation gives way to a clear bridge silhouette. Haze separates each ridge. The ring crossing at 19.4 s concentrates light near the player, then sheds small points. The horizon and next objective remain readable. Fast edge blur should be optional. |

Window means below are 8-bit video code values, affected by editing, compression and capture. These describe contrast and hue grouping. They cannot establish physical light output, scene scale, render passes, exact field of view, GPU or frame budget.

| Source seconds | Frames | Low / mean / high Y | Saturation | Mean adjacent Y difference |
|---|---:|---|---:|---:|
| Ginns 38–49 | 660 | 26.6 / 51.5 / 89.2 | 7.3 | 5.0 |
| Ginns 66–93 | 1,620 | 62.3 / 96.4 / 129.6 | 20.0 | 2.0 |
| Ginns 94–100 | 360 | 53.7 / 90.5 / 152.2 | 8.8 | 3.8 |
| Ginns 101–123 | 1,320 | 38.3 / 61 / 91.2 | 21.5 | 3.8 |
| Ginns 170–189 | 1,140 | 15.6 / 67 / 204.3 | 9.4 | 1.3 |
| Binkg 11.1–12.5 | 84 | 27.6 / 64.5 / 118.1 | 8.5 | 9.2 |
| Binkg 18–25 | 420 | 56.6 / 103.7 / 176 | 10.3 | 7.6 |

## UI studies

All six are front-on OpenGame Game UI Database screens, retrieved 21 December 2026 at 1920 × 1080. The individual artists and publication dates were not identified. They show composition only. Input behavior, intermediate states and motion must be designed here.

- [Title](https://opengame.io/gui?q=anime&set=storms-on-the-reliquary&screen=sunlit-meadow-relic-blade-title-screen) · large brush lettering against blue sky, arch and red blade to the left, separate hill to the right, centered narrow menu with a glowing selection line.
- [Dialogue](https://opengame.io/gui?q=anime&set=postal-skybreak&screen=timber-guild-hall-conversation-and-crisp-2025-anime-dialogue-box) · a dark inset lower panel, thin metallic corners and raised name strip, text aligned to the speaker label, advance indicator on the right.
- [Portal](https://opengame.io/gui?q=genshin&set=riverbank-elemental-swap&screen=pure-ivory-elemental-glyphs-loading-screen) · quiet warm white field, fine corner filigree, a single active symbol in a dark glyph row, separated contextual tip.
- [Companion](https://opengame.io/gui?q=genshin&set=riverbank-elemental-swap&screen=cream-and-slate-companion-menu-sidebar-hub) · anchored left rail, framed identity and progression above a grid of illustrated actions. Leave a sightline to the living world.
- [Map](https://opengame.io/gui?q=genshin&set=riverbank-elemental-swap&screen=painted-sunlit-parchment-and-emerald-open-world-map) · pale terrace faces, emerald washes and blue channels, shaded contours, contrasting travel pins and compact edge controls.
- [Settings](https://opengame.io/gui?q=genshin&set=riverbank-elemental-swap&screen=graphics-controls-and-minimap-rotation-options) · tall category tabs, pale inset surface, darker capsules on right-aligned values, clear selected state.

## Build plan and inferred views

Start at commit 8841d76. Four local 1920 × 1080 Chrome 159.0.8154.110 / Apple M2 baseline captures, plus the title, are in ignored references/realm-light. The 44-interval idle samples at default High were around 16.7 ms median and p95. That short check says little about moving Ultra scenes. The starting title has competing header and traveler labels during the reveal. The other regions use different camera settings, lighting and post processing.

Keep one world unit per metre and follow the existing [Leaf study](hidden-leaf.md), [plan](leaf-plan.md), [review](leaf-review.md), [districts](leaf-districts.md), [district review](leaf-district-review.md), [forest](forest-study.md), [forest checks](forest-review.md), [Sand](sand-plan.md), [harbour](water-seven.md) and [Swordsmith](swordsmith.md) studies. No change to landmark scale or protagonist work. Concept for the title only, with the screen split in normalized coordinates and a procedural valley looking out towards bright water.

```
 x       0            .25             .50              .75          1
 y .1    sun and clouds          two-line wordmark           clouds
   .4          arch                blue opening              peaks
   .6     planted relic         menu on water             grass ledge
   .9    near flowers          valley and mist          distant trees
```

Use the supplied indigo ramp for interaction states, pale text on dark and dark ink on warm paper. Keep keyboard and touch controls, focus return, text scaling, reduced motion, high contrast, skip and replay. Preserve previous saved slots and progression. Keep external images and footage outside the runtime.

Port materials and lights to Three r188 with scene-linear textures, weathering over base colour, micro relief, leaf transmission, shadow contact and atmospheric depth. Compare tone curves on the same camera. Use nonhistorical edge smoothing, HDR bloom, a colour lookup table, restrained grain, lens effects with a steady option, procedural wind and short-lived particles. Test both native WebGPU and WebGL 2. Use a fixed simulation tick, interpolate camera poses, snap at cuts, retract for obstructions and ease out. Recheck step height, doors, roofs, combat and returns. No new physics dependency.

Match the skyline, 1.65 m market camera at (0, 1.65, 32), close roof, river, moving route, arrival gates and interiors. Verify opening, selection, map travel, settings, browser history and re-entry at desktop and phone sizes. Log actual drawing buffer, browser, adapter, sample size, median, p95, worst frame, stalls and memory with Ultra at 1080p and the 1440p stretch target. Record unsupported and untested configurations separately.

## Second pass on the integrated scenes

At the fixed Leaf gate, the first full-resolution capture has bright sky inside the gate but bare plaster around it and a hard disk under the traveler. A matched-angle comparison on native Metal changed 26–330 pixels out of 3,686,400 when compacting instance arrays between identical frames. Stable batches kept differences within one code value on all five views. The first warm Ultra measurements with stable batches reached 38.5 FPS at the gate and 36.5 FPS on Forest Road. Keep detail through any further visibility work. The bridge reflection is rich but its time sample can lag the view when turning. The market, summit and forest need stronger separation between direct sun and canopy shade.

Use the existing directional shadow map to test light along camera rays in the first 55 m. Fit the rays to projection, distance and light direction on each draw. Gate the contribution by visibility in the shadow camera. Near the eye keep a subtle cool sky reflection on receding edges and a warm sun edge, especially on dark clothing. Soften the hard contact disk into a dense core and diffuse outer shadow without altering models. Treat light intensity as illuminance relative to the scene exposure, in linear space. Compare dawn, noon, dark interiors, wet areas, seated conversations, pause and camera rotation. Use a denser integration grid and large mirror in Cinematic and Photo mode. Retain optional motion blur and bloom separately. Check colour textures against the working space and keep scalar height/noise maps untagged.

The engine contract follows [Three r188](https://github.com/mrdoob/three.js/releases/tag/r188), [WebGPURenderer](https://threejs.org/docs/pages/WebGPURenderer.html), [RenderPipeline](https://threejs.org/docs/pages/RenderPipeline.html) and the installed TSL ShadowNode, ShadowFilterNode, RTTNode and example display nodes. The npm latest tag resolved to 0.188.0. The external declaration package is one revision behind the runtime.

## Title and traversal refinement

The first meadow capture (references/realm-light/blade.jpg) left a bare channel immediately below the horizon. Straight roof cones, uniform vines and windows with no mullions lost the sense of scale. For this original composition keep the lens near (0, 3.65, 8), a 46° vertical field, the blade in the foreground near z = 1.3, arch at z = −26 and tower at z = −23. Alternate green headlands and vertical stone between z = −28 and −86. Use lipped tiled roofs, tiny bells, bright paper screens and a tapering finial. Let distant swifts cross the opening. Keep the dark sky behind the white title, shape the clouds around the sides and leave the central lower third clear for the menu. Test at 16:9, 16:10, 19.5:9, 390 × 844 and 844 × 390. Reduced motion must hold the scene.

Keep all real destination coordinates. Collapse overlapping pins by screen-space distance on the full map, reveal them on zoom, and give every location an individual action in the index. Test typing, keyboard activation, recenter, selection, drag, returning and filter changes. Verify the scale of the free lens in each world with the neutral and adjusted slider. On the mountain road test the closest ledge from four directions and verify both directions of travel on the ridge. Control synthesized sound effects through one user-activated mixer. End local loops on every departure.

## Daylight pass, 22 December

In the first matched desert, forest and harbor captures the cuffs and folds vanished in shadow. I compared identical camera positions with a small reflected-light term derived from depth gradients. Computing the gradients before adding the camera position preserves local detail far from the origin. A depth-break mask rejects discontinuities at silhouettes. The shoulder and hood now separate from the sleeve in the shade. Check the street during turns for light leakage and the opposite bank in both mirror paths.

[Google Filament's physically based camera and light model](https://google.github.io/filament/main/filament.html) gives the reference exposure relationship, 1 / (1.2 × 2^EV100). I pre-exposed the outdoor light levels ahead of shading so HDR highlight detail, hand-painted unlit colours and lanterns can share one half-float target. Clear daylight uses 86,600–100,000 lux at normal incidence, sunset 8,200 lux, and moonlit late hours 0.116–0.22 lux. The hemisphere includes an artistic estimate of ground bounce. These are authored settings, not readings inferred from the reference clips. Interior fill and magical lights remain art-directed. The sky uses the same [light and target positions](https://threejs.org/docs/pages/DirectionalLight.html) as the shadow pass and the far-plane treatment in the installed r188 SkyMesh. The arid variant transitions through high clouds, dust and a night sky driven by the local weather clock.

## Reflection and visibility checks

The second pass on the fixed 1080p route exposed two expensive cases. At the forest road the main view submitted 5.24 million triangles. On the canal the mirror submitted 2.43 million more than the 2.39 million in the main view. Capture and compare the same time, wave, and lens, including a landing ripple and turns on both banks. Preserve all wind animation and blade coverage. Select solid geometry shaders only when no vertex has a cutout tag. Keep the original buffers for all the instances that do need a cutout.

The water tessellation already runs in rows of 25 cm. Form conservative boxes for runs of 16 rows with half a row of overlap at boundaries, expanded by 55 mm for displacement. Project visible runs through the mirror lens. Extend the resulting rectangle by a bound on the two wave slope terms, every ripple and the texture filter footprint. Set the scissor on the existing full-resolution grid and clip only wholly excluded static batches. The fallback for a near-plane crossing is a full region. Preserve the former half-plane test for arbitrary water geometry outside these two seeded ribbons. Test both clip conventions, directions, target shapes, shadow refresh, thrown renders and return visits. Compare the animated reflection to an unrestricted frame in the browser.

## Selection and launch checks

The right bank at 16:9 leaves a free strip between the waterfall and beacon. Test the current traveler seated at (2.81, 1.65, 1.76) facing back toward the arch. A mossy rock supports the shared sitting animation. Keep the menu on the centre line and the sword left of it. Hide the lookout on tall screens where it would obstruct the type. This stages an existing player model through its public pose function. The wardrobe, rig and animation stay with the character collaborator. Keep the opening camera still for reduced motion. Check both saved choices, a change using the keyboard, a phone rotation, the first story frame and the end of the title's renderer lifetime.

## Local results

The [integrated review](realm-light-results.md) supersedes the early timings and edge experiments above. It links both interface audits, the three tone curves, repeated trip measurements and the corrected frame comparison method. Those checks measure the existing playable campaign and free-roam destinations.
