# Water Seven surface study · #58, daylight #5 and performance #6

Use the [two film studies and their credited frame ranges](realm-light.md), [canal views](water-seven-tides.md), [pier section](enies-tide.md) and [voyage](sea-rescue.md). Local Ginns surface and Binkg lake contact sheets suggest dark blue-green depth, reflections broken at several scales and pale spray concentrated near moving objects. These are cues for an original procedural surface. Exact water optics, depth and light intensity are unknown.

## Plan

Keep one metre per unit and the collision surface at zero. No camera or route changes.

    Canal centres x = −60, 0, 60       banks 7 / 10 / 7 m
    Bridge centres z = 5, 38, 69       deck y ≥ 2.54
    Train z = 96                       court rim (760, −128), radius 150
    Rescue (−23, 388)                  hull runs north along x = −29

Retain the existing displaced grid, tile culling, 896 × 504 mirror and simulated wakes. Layer long swell, travelling wind ripples, shallow turquoise and blue-green absorption, camera-relative reflection distortion, contact lines and directionally lit glints. Reduce unresolved detail at the horizon. Keep immersion, motion and foam on the simulation clock.

Compare Grand Canal, R entry, W stroke, E return, Panorama and the open-sea voyage in Chrome on both backends at 1440 × 900. Check mouth of canal and ship wake, same morning light, along with the existing rail, tide, visibility and movement tests. Local frames and the capture driver live in references/realm-light/02. The coordinator owns full benchmarks.

## Changes and comparison

The baseline at Grand Canal had large white bands and a pale circular patch that followed the traveler. The first pass restored the reflected arch and the warm façades but clustered some glints into parallel bars. A second, finer world-space ripple now interrupts those bars. Under the bridge, the surface darkens around its actual span. Moorings use the launch transforms and tapered beam. The ship's bow pressure line, spreading wake and the train's existing wake share the illuminated foam colour. The Enies rim retains its cutout and moving white lip.

Six reusable wake samples follow the simulation clock. Each deposit stays in world space and its strength multiplies the entire falloff. The previous expression left an inactive sample at full strength. Exits, clock resets and teleports clear the history. The latest direction shapes the bow wash and a smaller transparent region keeps submerged limbs visible. The underwater environment and camera are unchanged.

Changes are confined to the ocean nodes in material-nodes.js and the uniforms and wake history in water.js. No additional render target, geometry pass or image asset is required. The surface uses extra filtered samples of the existing noise and mirror textures.

## Checks

Chrome 159.0.8154.113 on Apple M2 at 1440 × 900, default preview settings. Each sample records 50 consecutive requestAnimationFrame intervals immediately after releasing W at the first canal. Main-thread scheduling, concurrent work and hot reload can affect these samples. JavaScript heap is a single reading, excluding GPU resources. This is not a sustained frame-rate or memory certification.

| Pass | Median ms | p95 ms | Peak ms | JS heap MiB |
| --- | ---: | ---: | ---: | ---: |
| WebGPU baseline | 16.7 | 33.3 | 33.4 | 138.1 |
| WebGPU checked | 16.7 | 16.8 | 16.8 | 131.4 |
| WebGL 2 checked before interrupted navigation | 33.3 | 50.0 | 50.1 | 138.4 |
| WebGL 2 repeat | 33.3 | 50.0 | 50.1 | 193.3 |

The fallback missed the 16.67 ms target. A prior iteration measured 16.7 ms for the same short fallback route, so the sample alone cannot isolate shader cost. The heavier samples included visible uneven motion. There were no intervals over 100 ms in those 50-frame samples. Repeat-trip heap growth, Ultra, 1440p, physical mobile and Windows remain untested here.

Capture names under the ignored folder use before-webgpu, checked-webgpu and repeat-webgl2 with street, canal, swim, sky, ocean and ship suffixes. The baseline ocean still caught the transition overlay. Use the ship views for the open-sea comparison. The first WebGPU trial reloaded during swimming and an intermediate run logged an unidentified HTTP 500. A WebGL 2 navigation was interrupted after the panorama. The complete checked WebGPU and repeat WebGL 2 logs contain no resource or shader errors. The final small adjustment limits the bridge shadows to the three real crossings, removing the possibility of a repeated shadow at negative Z.

The final 1280 × 800 Outer Jetty and Grand Canal return check ran on both backends. The jetty horizon remained clear with continuous reflected clouds, small glints and no repeated bridge shade. E returned to the canal bridge at (1.60, 67.80) on WebGPU and (1.60, 66.59) on WebGL 2. See jetty.log, jetty-*.jpg and return-*.jpg. The crossing time differs across runs, so the strokes and sky patterns are not phase-locked. Canal reflections still use the existing 46 ms refresh interval. Fast rotation can reveal the delay.

Focused ESLint passed. All 74 tests from `node --test test/realm-light-02.test.js test/sea-*.test.js` passed, including turns, sample reuse and history resets. No camera, control, hero, UI or shared renderer edits.

## Grand Canal tidal zone · daylight #5 and performance #6

22 December 2026 local follow-up. Sources are the project's morning bridge view at references/realm-light/stable-views-canals.jpg and the swim view at references/realm-light/02/checked-webgpu-swim.jpg. The pale rails, striped piles, low stone courses, arched span, white edge wash and clear sightline to the upper falls are visible. The submerged stone, species and fitting construction are original interpretations. The [credited canal study](water-seven-tides.md) covers external bridge and boat viewpoints. No reference imagery enters the game.

### Section and plan

Use the existing origin, world metres and reflected daylight. The following section is mirrored across the canal.

    x = 0          main channel
        8.985      inner edge of existing bridge feet
        9.2        timber pile centres every 7.26 m
        9.38       swim centre limit along the bank
        9.765      stone rib face
       10          wall centre, courses at 0.476 m intervals
    y = 0          water level
        2.18       underside of the existing coping
    z = 5, 38, 69  crossings, outer pier supports at ±2.99

Use chamfered stone, an irregular water-darkened base, olive growth, vertical salt trails, sparse attached shells and bronze or iron fittings. Keep additions below the coping. Keep each bridge opening, launch lane and exit intact. Batch the detail by material, simplify reflected work and hide it at skyline distances. Compare the bridge, R entry, swim to z 59, east foot near (6.8, 44), quay close-up, through the covered bridge to z 32, Canal Café and return to Grand Canal. Use the existing 5184 preview with WebSockets blocked on each test page and both renderer backends.

### Tidal zone implementation and review

The two banks share one indexed mesh (31,104 triangles including plates, studs and pile bands). Another batch instances 612 fluted shells at 54 triangles each. Both receive shadows. Neither casts an extra shadow pass. The mirror omits the shells and drops the stone beyond 34 m from its bounds. Main view distances are 20 m for shells and 85 m for stone. The backing wall and the existing mooring eyes remain in place. The TSL finish follows world height around the pier corners and attenuates fine pores with screen footprint. The first wall comparison showed too many long dark tracks in dry stone. Reducing streak contrast kept damp patches near the foam more prominent.

Local evidence in `references/realm-light/02/` includes `before-tide-webgpu-wall.jpg` for the plain green band and `tide-webgpu-wall.jpg` for the stronger streaks. The helper `tide.mjs` blocks HMR sockets, checks the renderer and closes Chrome after each run. The original 9.2 second wait sometimes expired returning from the east wall while boat traffic passed. The repeat allows 60 seconds per movement, with the same swim controls and unchanged boat collisions.

`node --test test/realm-light-02.test.js test/sea-*.test.js` passed 76 tests including repeatable geometry, pier clearance and visibility restoration. Scoped ESLint passed. Frame time, memory and full project checks belong to the coordinating run.

Final Chrome 159.0.8154.113 runs at 1440 × 900 on WebGPU and forced WebGL2 both completed the planned route. See `checked-tide-{webgpu,webgl2}.log` and corresponding `checked-tide-*-{bridge,surface,swim,foot,wall,cross,street,return}.jpg` under the same evidence directory. Both reached (1.66, 32.00) through the arch and returned to (1.60, 67.80) with the dive prompt available and no recorded warnings, page errors or HTTP failures. The wet band wraps the pier foot and the attached shells appear as small light clusters above the foam. The starting bridge rail largely hides this detail. A moving boat can briefly occupy the edge of the side view. No new obstruction was visible along this route. Other devices were not checked.
