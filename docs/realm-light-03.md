# Swordsmith Valley, outdoor light

Local plan for #59, #5 and #6. [Realm light study](realm-light.md) and [woodland study](swordsmith-forest.md) cover the reference provenance. Andrew Ginns, 21 December 2026, path and stream at 38–55 s, shows overlapping leaf scales, cool root shadows and small flowers. Binkg, 21 December 2026, village approach at 11–17 s, keeps the path visible between darker banks. Reviewed the local ginns-02 and binkg-01 sheets. These observations inform colour and scale only.

At street (0,38), the lamp view (3.12,25), Cedar Pass (0,91) and Hollow (−49,7), inspect the walkable strip, plant contact and ridge separation. Reuse the seeded trunk layout for soft ground shading, with shade confined to the canopy and warm gaps that fade with weather. Add leaf silhouettes to the near bush crowns and curve fern fans and flowering stems along the borders, 0.18–0.62 m high. Preserve route clearance, tree seeds, collision, daylight controls and the original distant bands. Compare matched captures and return geometry on both renderer backends.

## Result

Forest now registers its fixed stems with woodland.js. The landscape uses one 512² red channel with filtered mip levels to anchor trunk contact and mask breaks in the existing TSL light pattern. Rain and dusk reduce the warm component. Variable cedar tips change the skyline without moving roots. The change to mountainGround and canopyWind is confined to those two functions. Understory.js shares the verge's wind material across five spatial batches. Folded leaves, paired fern leaflets, ivory, violet and peach blooms pick out the lanterns, pass and hollow. The grass gap at the former street gate is filled.

Chrome 159.0.8154.113 at 1440 × 900 confirmed the canvas backend as webgpu and webgl2. Local captures and logs are in references/realm-light/03/. Run node references/realm-light/03/check.mjs final webgpu, then repeat for webgl2. Substitute weather for final to check the ridge and rain. The browser test blocks the local reload WebSocket to isolate concurrent edits.

| Daylight view | Prior draws | Current draws | Prior triangles | Current triangles |
| --- | ---: | ---: | ---: | ---: |
| Street | 631 | 633 | 3092189 | 3136725 |
| Cedar Pass | 615 | 617 | 2966527 | 3018823 |
| Hollow | 221 | 224 | 2263723 | 2325807 |
| Lamp | 623 | 625 | 3161879 | 3201007 |

Both backends matched current geometry counts at all sampled poses. The dry street return repeated 633 draws and 3136725 triangles with 269 resident geometries and 42 textures after the circuit. The return during rain fade still drew the precipitation batch. Both backends showed clear walking lanes. The gate and mountain silhouettes stay legible through the foliage. Fine flowers merge into colour accents at distance. The most visible improvement is close to the lamps. Dark interiors of the hollow and broad smooth patches on distant slopes remain. Static root coverage is limited to the central forest and does not track streamed trees beyond it. No renderer, camera, travel or collision changes.

ESLint and 16 tests passed across realm-light-03, swordsmith-route, swordsmith-forest and swordsmith-highlands. Geometry counts are not frame timing. Whole-project timing, memory profiling and device coverage remain with the coordinator.

## High ground follow-up · #5 and #6

Reviewed the snowy approach and Swordsmith overview in [Woodland study](swordsmith-forest.md), the mist-separated layers in the Binkg aerial view at 18–27 s and the dark wet stone in the Andrew Ginns stream view at 38–55 s in [Realm light](realm-light.md). These studies guide value separation and the scale of edge details. The rock formations below are an original placement study. The source views do not establish local geology.

The baseline at Amber (−112,−26), Crown (122,63) and its reverse (121,63) shows uninterrupted aprons and faint, smooth walls beyond. Keep the view axis open between low chipped stone lips. Outside the walking route, cluster tilted outcrops along steep contour lines. Use the same anchor lattice for both detail levels. Reuse the ground node material and existing tile lifetime. Preserve the 1 m walk triangles, 80 m tile boundaries and landmark heights. Check the kiln at (0,142), village at (0,38), reverse slope and negative coordinate crossing, then return on both backends.

### Mountain result

The new scree module emits original seven-sided fractures and stepped ledges. The upper faces follow a shared tilted bed, with cool recessed flanks and small pale caps. Highland tiles own the extra vertices and indices, sharing the existing ground material and disposal path. The main shelves use the same 4 m anchors at both resolutions. The two overlooks and kiln have separate fine-only chips that follow the walking surface, with less than 20 cm of relief in the tested cells. The first visual pass had thick block-like lips on the Crown. The revision lowered them, varied their angles and sampled each chip vertex against the walking triangles.

Chrome 159.0.8154.113 at 1440 × 900 on native WebGPU and forced WebGL2 traversed the East Ridge at X 48 from Z −155 past −175 and back beyond −147. Both returned to the street with 635 draws and 3,175,473 triangles, matching the initial street on each run. The first Crown captures differed by 15,788 triangles. Five later samples per backend agreed at 2,651,144. We did not isolate the transient difference. At Amber, the street-facing skyline retains the main saddles and now has visible snow breaks. The most distant faces still lose contrast in mist. The additions are decorative. Off the marked routes, walking directly into a steep shelf can intersect it because navigation uses the unchanged ground surface.

Run node references/realm-light/03/peaks.mjs peaks webgpu and repeat with webgl2. Use settle for the Crown sampling. The local folder contains baseline-webgpu, study-webgpu, peaks-webgpu and peaks-webgl2 captures plus peaks-node.log, peaks-gpu.log, peaks-gl.log and settle logs. Browser hot reload was blocked. ESLint and 18 focused tests passed, covering reproducibility, LOD placement, footing, disposal, route clearance and terrain seams. Frame cost and release builds remain with integration.

### Shelf contact plan

Reuse the fixed 4 m rock anchors and their rendered triangles for movement and camera tests. Keep the near-only loose chips traversable. Test ground-relative clearance on the uphill and downhill sides, negative cell boundaries, the kiln, marked climbs, direct arrivals and cache eviction. The horizontal query will use a bounded rolling anchor cache independent of terrain streaming.

### Shelf contact result

Import `screeObstacle` from `./maps/scree.js` in game.js. Include `screeObstacle(a, b)` in the outdoor movement predicate and `screeObstacle(u, v, 0.16)` in the horizontal boom predicate. Coordinates are world X and Z in metres. The default radius is 0.27 m. The query returns true for a disc intersecting a ledge at least 0.22 m above the ground at its centre. This is a horizontal obstruction test. It does not model jumping onto a shelf or crossing above one. The game hooks belong to the coordinator.

The 32 × 32 direct-mapped cache regenerates individual 4 m anchor cells from the same seeded geometry used by both LODs. The village interior has a fast rejection. Low talus is ignored. Neither rendered geometry nor travel anchors changed in this follow-up.

25 focused Node tests and scoped ESLint passed. A ray test compared the zero-radius query against the actual shelf cap at (−160,−56). The initial east probe began inside an adjacent shelf at 2.5 m, so all four probes now begin in the clear gap at 2.1 m. Chrome WebGPU and forced WebGL2 agreed at 2.5 cm sampling resolution. Player hits occurred at 1.175, 1.925, 0.950 and 1.725 m in the +X, −X, +Z and −Z directions. Both browser runs verified 24 clear arrivals and reproducibility after cache replacement. They climbed East Ridge across Z −160 in both directions and returned to the village. Browser probes called the export directly. Integrated movement and camera response remain to be checked once wired. See references/realm-light/03/contact.mjs and contact-{node,gpu,gl}.log.

### Integrated follow-up

Movement now calls the shelf test with the default 0.27 m radius. The horizontal camera sweep uses a 0.15 m margin plus the near-plane probes. A continuous shoulder lift replaces the sudden change of camera height at a short arm length. The [integrated review](realm-light-results.md) covers four approaches and return trips on WebGPU and WebGL 2. Run `scripts/verify-lens.mjs` on the development server to repeat them.
