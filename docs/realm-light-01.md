# Leaf planting and daylight

Local environment study for [daylight #5](https://github.com/JayDev-27/anime-world/issues/5), [street and forest #46](https://github.com/JayDev-27/anime-world/issues/46) and [performance #6](https://github.com/JayDev-27/anime-world/issues/6). See [shared measurements](realm-light.md), [village references](hidden-leaf.md) and [forest study](forest-study.md).

## Visual observations

I sampled the local video studies in references/realm-light. [Andrew Ginns](https://x.com/AndrewGinns/status/2135024192227610749), 21 December 2026, shows a shaded path at 45 seconds and low shoreline vegetation at 134 seconds. Tall, narrow highlights come through dark lower masses around tree feet. [Binkg](https://x.com/dummerspast39/status/2135021142918263068), 21 December 2026, shows a raised settlement at 14 seconds with several layers of trailing sunlit foliage in front of cool trunks. Plant species, light intensity and dimensions cannot be measured reliably from these edits. The designs below are original interpretations.

## Plan in metres

- Keep the Market Street camera at (0, 1.65, 32). Extend existing planter soil at X ±4.65, Y 0.55 with arched leaves and folded blooms. Use the same planting in Flower Street boxes and windows. Preserve drains, doors and all existing collision.
- Compare the westward forest trail at (−90, 70), the south road at (0, 69) and the interior trail near (133, 100). Use low, staggered groups at least two metres from the road centres. Fit new roots to the current tree footprint. Keep open views through the gate and towards bridges.
- Use shared meshes with warm blade ridges, cooler shade at the roots, and the existing TSL wind and light. Retain existing distance limits. Check seeded placement, normals, backtracking, WebGPU and forced WebGL2 with the same Ultra views.

The baseline at 1600 × 900 showed nearly level grass on both sides of the path, isolated sharp grass tips and little difference in value between lower and upper trunks. Market boxes read as small dark mounds at street distance.

## Build and visual review

- The shared crown buffers carry a cooler underside and lighter tips at each level of detail. Five irregular ridges rise through the flared, moss-tinted bases. The one-metre floor lattice receives diffuse root shading at build time. It uses world coordinates on both copies of every tile edge.
- Arched, folded ground leaves use the canopy TSL blade coordinates for their veins and serrated outline. Each five-petal wildflower has a tilted head and two leaves along its stem. Seeded groups fit inside the existing market boxes and Flower Street window planters. Riverbank plantings share the new geometry. The wharf landing itself is still open paving.
- The first planting pass made the forest look like a bordered garden. The second pass varies patch width and leaves sections of unbroken grass. It excludes the inner track and the stream. Small curled leaves follow the actual terrain triangles near the path edges. Each occupied tile reuses one node material and draws its leaf litter in a single batch. The distance check uses the current view setting.
- The original mesh placement streams, navigation and camera controls are unchanged. Changes are local to the planting modules. No new texture or network requests are needed. Keep the new street planter offsets in sync with market.js, districts.js and frontages.js. The forest floor sampler assumes the one-metre square grid and diagonal in outskirts.js.

### Checks

In the ignored `references/realm-light/01/` directory, compare `before-webgpu-forest.jpg`, `first-webgpu-forest.jpg` and `depth-webgpu-forest.jpg`. The other matched names are `market`, `forest-road` and `flower-street`. The `canopy`, `walk` and `forest-return` frames show interior travel and backtracking. `review.mjs` ran against the existing preview with development reloads disabled in the test tab. A transient failed import in the shared companion module cleared once the studio module appeared. The successful runs used the live modules without substitutions.

Chrome 159.0.8154.113 used an Ultra profile, 1600 × 900 buffer and a 35-interval sample at each stop, after map travel and settling. W was held for 1.25 seconds between the canopy and walk samples. Timing measures the settled views. Other work and browser checks ran concurrently. These short samples do not isolate a rendering cost or establish sustained performance.

Apple M2 host. Times below are median / p95 in ms. The first WebGPU route was recorded before the art changes. Final runs are in `depth.log` and `depth-gl.log` with matched `depth-webgl2-*.jpg` views.

| View | Before WebGPU | Final WebGPU | Forced WebGL2 |
| --- | --- | --- | --- |
| Market | 16.7 / 16.7 | 16.7 / 33.4 | 33.3 / 50.0 |
| Forest trail | 16.7 / 16.8 | 16.7 / 33.4 | 33.3 / 33.4 |
| Forest road | 33.3 / 50.1 | 33.3 / 33.4 | 33.3 / 33.4 |
| Inner trail | — | 16.7 / 33.4 | 16.7 / 16.7 |
| Forest trail return | — | 49.9 / 50.1 | 16.7 / 33.4 |
| Market return | — | 33.3 / 33.4 | 16.7 / 33.4 |

The slowest recorded interval was 50.1 ms on each final run. JS heap at the first and final market stops was 320.5 and 350.6 MB for WebGPU and 287.2 and 323.8 MB for WebGL2. A single trip does not establish a memory trend. The exact adapter, GPU memory, long sessions, mobile, 1080p and 1440p performance remain unverified here. Neither run held 60 FPS throughout. No console errors appeared on either final route. Both rendered the same new plant groupings with a clear route and no obvious floating flower beds in the sampled views.

54 tests passed with `node --test test/{realm-light-01,leaf,leaf-siege,naruto-leaf-render,trees,foliage,forest,street}.test.js`. Focused ESLint passed. New checks cover finite normals, the blade attribute, clear paths, planter registration, cross-tile colour and terrain interpolation.

## Leaf crossing courtyard · plan

Daylight #5 and traversal #46. The supplied `references/realm-light/stable-views-landing.jpg` and the current `01/court-before-webgpu-landing.jpg` show a disconnected ring, a featureless left plaster field and identical brown ground across the threshold. The close approach confirms the south border is the village wall. [Village study](hidden-leaf.md) records the gate and roof views, and the [district study](leaf-districts.md) supports weathered plaster, timber, brass and tiled coverings. The 14 s village cut in the Binkg study above informs hanging greenery and the small warm lanterns. The paving pattern and wall joinery are original interpretations, with no claim to an exact reference floor plan.

    north    Z 40.35    market side wall, red awning and three timber screens
    crossing Z 46       portal X −11 ← player X −6.5 ← market walk X −2.05
    south    Z 53.5     plaster return and village gate corner

Fit stone courses under both arch feet at Z 46 ±2.32. Reserve the portal centre and its two approaches. Keep the surface below the 22 mm contact shadow. Add timber, plaster, stone and copper relief against existing walls and support the hanging elements from real eaves. Use instanced street parts and a small number of indexed floor meshes. Test the approach from both sides, landing and close-up on the existing Ultra preview, physical transfer and the nearby resident lane.

### Courtyard review · 22 December 2026

`gate-court.js` seats the opening on two stone shoes with planted edges. Nine staggered stone courses surround a copper double line and a smaller inner band. Wear varies by block and loose stones break up the outside edge. Two indexed meshes carry the flags (9,072 triangles) and copper (1,152). Their tops stay below 19 mm. The shop and wall use the existing workshop batches, lamp builder, roof tiles, hanging runners and planted box geometry. The stone reuses the rock texture. The workshop still owns the materials and geometry for all repeated parts.

The first pass showed an overly regular outside edge and a lantern beneath the street label. The second pass varied the final course, interrupted the border plants, and moved the lantern inward in the arrival frame. The existing HUD can still overlap it as the player approaches. The camera can also intersect the shared portal when backing around the arch while still looking west. Turning to face the arch gives the reverse approach. This pass leaves the follow camera and portal code unchanged.

Evidence in `references/realm-light/01/` comes from Chrome 159.0.8154.113 at 1600 × 900, Ultra, default daylight, with HMR blocked. Compare `court-before-webgpu-landing.jpg` with `court-final-webgpu-landing.jpg` and `court-final-webgl2-landing.jpg`. Close-ups use the same names with `close` replacing `landing`. The scene starts at (−6.5, 46) facing west. W crosses into Open Sea. The opposite approach uses A to Z 49.7, W to X −14.55, D back to Z 46.3, then a half-turn and W. Both tests use normal input. An initial test incorrectly waited for a visible gate prompt after transfer. Open Sea starts in a swimming encounter, so the repeat checks the arrival scene instead.

Focused ESLint passed. All 30 tests passed across `realm-light-01`, `naruto-gate-route`, `leaf` and `street`. Coverage includes paving normals and elevation, seeded geometry, pillar contact, overhead clearance, resident lanes and the walkable side passage. Full-project performance and draw-call measurements remain with the integration pass.

Final WebGPU and forced WebGL2 runs reached the Open Sea encounter with the male slot retained. See `court-gpu.log`, `court-return.log`, `court-return-webgl2-rear.jpg` and the two `*-destination.jpg` frames. The initial reverse view without turning is recorded in `court-final-webgl2-rear.jpg`.
