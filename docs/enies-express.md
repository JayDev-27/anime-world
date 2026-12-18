# Sea railway and Falls Gallery · [#58](https://github.com/JayDev-27/anime-world/issues/58)

18 December 2026. Continue the [sea train study](water-seven-terraces.md) and [coastal route](enies-tide.md). Original procedural additions to the railway preview.

## Views and interpretation

- [OPwiki profile](https://opwiki.org/wiki?filetimestamp=20111204164633&title=Datei%3APuffingTom.png), revision 4 December 2011, Toei animation, individual artist unknown. Broadside against the sky. Dark green engine, flared chimney, brass edges, paired arched windows, tender lettering, trailing grey plume and churning water conceal the lower wheels. Local study in references/sea/ref-train.png.
- [Community gallery](https://onepiece.fandom.com/wiki/Puffing_Tom), Toei still, uploader date uncertain, consulted 18 December. Three-quarter view in rain. Red trim and spray at the wheels. Daylight and sea conditions follow the playable map.
- [Chapter 322 overview](https://www.grandlinearchives.com/chapters/322), Grand Line Archives, publication date unknown, consulted 18 December. Supports the submerged track, paddle propulsion, passenger and postal service. [Sea train overview](https://fictionhorizon.com/what-is-the-sea-train-in-one-piece/) provides a second description of the consist. Exact drive mechanics, cabin, signalling, camera and timings below are design choices.

## Build plan

    Blue Station, x 40      →     Judicial Pier, x 760
    ocean at y 0     rail centre z 96     platform y 2.54

Keep a 27 second trip, with time for doors and slowing at each end. Give the traveler a third-person aisle view with actual exterior scenery, an exterior inspection view and working boarding in both directions. Follow the original civic references for façades, vegetation and uniforms. Drive wheels from distance travelled. Relate smoke and spray to velocity. Use collision bounds for the cabin. Verify boarding, arrival, a return trip, both camera modes, interaction recovery and the view from the platform.

The gallery camera at (705.25, −204) sees Water Seven across the falls. Keep the skyline from the actual building transforms, the landmark basins, rooflines and falling water. Do not draw street furniture hundreds of metres away. Check the main and reflected passes at unchanged pixel ratio, antialiasing and shadows. Repeat the avenue route and the third-person destination and water tests.

## Implementation and review · 19 December

At Blue Station or Judicial Pier, press E to board. The platform side opens, then the doors close before the wheels turn. Walk the central coach with WASD, drag to look, and use C or the view button for the exterior. The camera returns to the traveler on approach. The return trip reverses the direction, the boarding side and the wheel motion. This is a passenger shuttle with one accessible coach. The engine and other cars are exterior scenery. The whistle is synthesized locally on boarding, uses the game volume and has no loop or external audio file.

The signals originally obscured the locomotive during the exterior shot. Moving them to the shore side keeps the sea view clear. A steam plume replaces the line of solid spheres. Passenger poses run in carriage space and wheel rotation follows rail distance. The inspector stamps tickets and signals beside the platform. The shore-facing walls of the rear keep now have framed windows above and beside the passage. Citrus branches share the original tree seed.

### Rendering

The old detailed port visibility expression could return null. Three.js only skips an object when visibility is explicitly false. The gallery was submitting the distant city's street geometry, sometimes again in the reflection. An early instrumented frame showed 4.95 million triangles and 714 calls before reflection. The new distance check selects a skyline built from the city's own transforms. The ocean mesh now stops at the falls instead of shading and discarding fragments across the entire basin. A winding test caught four nearly collapsed edge triangles, so the rim now eases back into the grid.

The camera rejects batches wholly behind masonry. The open arcade stays outside those occluders. The reflection pass omits batches when the eye and bounds are inside the dry circle, with a margin from the lip. Closed distant canopies share 120 vertices instead of 600 for the same 200 triangles. The near canopy retains all 2,360 triangles. Resolution, antialiasing, shadow-map size and reflection texture resolution are unchanged.

### Repeat the checks

Run `npm ci`, `npm run check` and `npm audit --audit-level=high`. Start `node_modules/.bin/vite preview --port 5220 --strictPort` and run the following separately with Chrome installed.

- `node scripts/verify-gallery.mjs` measures 150 frame intervals at Falls Gallery and fails above 17 ms p95.
- `node scripts/verify-avenue.mjs` records moving and stationary samples, both covered walks, the court reporter interaction and backtracking. The timing file records browser frame intervals and sampled JS heap, not GPU timings or VRAM.
- `node scripts/verify-tide.mjs` checks third-person movement at the destination stops, ten representative interiors, three swimming entries and a different landing.
- `node scripts/verify-express.mjs` checks both directions, aisle movement, view switching, arrival, a second boarding and a reload. Set `SEA` to the deployed site URL with a trailing slash for a live run.

### Measurements

Chrome 159.0.8154.110, Apple M2 via ANGLE Metal, 2560 × 1440 drawing buffer. The isolated gallery baseline was 33.3 ms median and 33.4 ms p95. On the revised build the separate gallery test recorded 16.7 ms median, 33.4 ms p95 and 50.1 ms maximum, with no interval over 100 ms. Its 17 ms p95 target was missed. System load varied between runs. The full route below includes the gallery after both covered walks.

| Segment | Intervals | Median ms | p95 ms | Max ms | Over 100 ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Judicial Avenue | 149 | 16.7 | 16.7 | 16.8 | 0 | 99 |
| Courthouse | 150 | 16.7 | 49.9 | 50 | 0 | 107 |
| Court Lookout | 150 | 16.7 | 16.8 | 33.3 | 0 | 102 |
| Judicial Avenue | 149 | 16.7 | 16.7 | 16.8 | 0 | 95 |
| Reporter to stairway | 153 | 16.7 | 16.7 | 33.3 | 0 | 91 |
| Gallery descent | 81 | 33.3 | 33.4 | 50 | 0 | 101 |
| East covered walk 1 | 102 | 16.7 | 33.4 | 50 | 0 | 92 |
| East covered walk 2 | 110 | 16.7 | 33.4 | 33.4 | 0 | 112 |
| East covered walk 3 | 149 | 16.7 | 16.7 | 33.4 | 0 | 88 |
| West covered walk 1 | 107 | 16.7 | 33.4 | 50 | 0 | 112 |
| West covered walk 2 | 106 | 16.7 | 33.4 | 33.4 | 0 | 104 |
| West covered walk 3 | 115 | 16.7 | 33.4 | 33.4 | 0 | 100 |
| Falls Gallery | 150 | 16.7 | 50.1 | 66.7 | 0 | 108 |
| Return | 117 | 16.7 | 49.9 | 50.1 | 0 | 93 |

[Route data](captures/water-seven/express/timings.json) · [Gallery](captures/water-seven/express/Falls-Gallery.jpg) · [Avenue](captures/water-seven/express/Judicial-Avenue.jpg) · [Coach](captures/water-seven/express/coach.jpg) · [Train at sea](captures/water-seven/express/express.jpg)

The route covers representative views. Stable 60 fps throughout the map remains unconfirmed. GPU memory, extended sessions, physical mobile devices and other GPUs are untested. The shared trees bundle still exceeds Vite’s chunk-size advisory.

## Second pass plan · 19 December · #58

Continue the [frontal and aerial study](enies-approach.md) and the profile and three-quarter train sources above. The gold fittings, stair lighting and coach hardware are original interpretations. The references do not specify the interior.

    Local x −54.75, z −204   west balcony, looking over the lip
    Local x +22.75, z −202 → −226   landing → stairs → tower garden
    Sea train z +96   polished brass and enamel above a clear central aisle

Test the same standing view and the full moving descent twice in Chrome at 2560 × 1440. Keep the same shadow and reflection targets, MSAA, waves and near planting. Check whether separating the reflection pass avoids interrupting the main framebuffer. Inspect the rail and step transitions in third person. Keep added fixtures outside both walking lines. Recheck both train directions and coastal movement.

### Results from the second pass

- Camera bounds select complete ocean tiles. An unchanged selection reuses the existing index buffer. The 195,005-triangle ocean submits 65,512 triangles for the west balcony camera at (710, 9, −202), 36,864 above the descent at (782, 9, −204) and 34,558 near its foot at (782, 5, −224). These are synthetic camera checks with a 61° vertical field of view, 16∶9 aspect and −0.12 radian pitch. They count geometry, not frames per second.
- The mirror still has 896 × 504 texels. Inside the abyss, only the rows between the horizon and the closest possible wave can contribute to the reflection. The scissor extends beyond both edges to accommodate distortion. Swimming, close water and panorama views retain the full target. An experiment moving the reflection before the main draw did not improve the timings and was reverted.
- Far across the bay, Water Seven’s channels use a second set of triangle indices over the same animated vertices. The jet apex, ends, channel width and material stay aligned. Distant arches and columns use fewer segments. The close city is unchanged. Sky, waterfalls and ocean sample a single red channel instead of two identical RGBA noise textures. Filtering, mipmaps and anisotropy are unchanged.
- The stair lanterns stand just outside the walking path. Green newel posts mark the overlook. The ground floor of the tower has blue glazing, pale sills and brass trim. On the train, walk a couple of steps from the centre doors and press E at the seat prompt. Press E again to stand. Braking returns the traveler to the aisle before the doors open, even if the exterior camera is active.

[Balcony](captures/water-seven/gallery/Gallery.jpg) · [Tower garden](captures/water-seven/gallery/Garden.jpg) · [Window seat](captures/water-seven/gallery/Window.jpg)

### Repeatability

The updated `scripts/verify-gallery.mjs` runs both segments twice. Use `HEADED=1` for a visible window. Chrome 159.0.8154.110 on an Apple M2 via ANGLE Metal, 2560 × 1440. Each cell gives median / p95 milliseconds in order. Measurements include other active applications and concurrent browser workloads.

| Run | Gallery 1 | Descent 1 | Gallery 2 | Descent 2 |
| --- | ---: | ---: | ---: | ---: |
| [Prior commit](captures/water-seven/gallery/base.json) | 33.4 / 66.7 | 16.7 / 33.3 | 16.8 / 66.7 | 16.7 / 16.7 |
| [Revised build](captures/water-seven/gallery/shared.json) | 50 / 66.7 | 33.3 / 66.7 | 33.3 / 50.1 | 16.7 / 33.4 |
| [Visible Chrome](captures/water-seven/gallery/visible.json) | 49.1 / 67.2 | 33.4 / 50.2 | 33.5 / 66.7 | 33.3 / 50.9 |

The revised headless sample peaked at 100 ms and used 83–103 MiB of JS heap, ending at 84 MiB. Visible Chrome peaked at 83.3 ms with 83–105 MiB sampled, ending at 83 MiB. No interval exceeded 100 ms in these two runs. Neither met the 17 ms p95 test. The measurements show substantial variability and do not establish a frame-rate gain. Retest with an idle GPU. Physical mobile devices, Windows and GPU memory remain unmeasured.

The subsequent [third-person route](captures/water-seven/gallery/avenue.json) recorded 16.7 ms median and 33.4 ms p95 at both locations. The longest frame was 50 ms on the 22.5 m descent and 33.4 ms at Falls Gallery. Blank controls before and after the route held 16.7 ms p95. This run still missed the frame budget.
