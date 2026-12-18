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
