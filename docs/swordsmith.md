# Realm 03 • Swordsmith Valley

## Local follow-up for #59

Keep the [architecture study](swordsmith-architecture.md) and [interior study](swordsmith-interiors.md) as the basis for the existing 3.2 m storeys. At the inn test the 16 treads both ways, sightlines through rails and clear landings. Inspect the workshop lane from (0,38) and the inn from (0,−30) at dusk. Vary the transmission of light through paper, add surface grain and wet street reflections, and preserve doorway collisions. These material treatments and local stories are interpretations. Test resident recall across travel without granting campaign rewards. Compare three circuits of all nine stops at 1440p with identical settings, counting pending foliage and checking return views.

[Milestone 9, issue 59](https://github.com/JayDev-27/anime-world/issues/59). Standalone exploration before the attack. The ten-ring campaign remains separate. The proposed anomaly is an unlit forge still ringing after dark. A future investigation should award realm-3 once through the shared journal.

## View study • accessed 20 December 2026

- [Swordsmith Village overhead](https://kimetsu-no-yaiba.fandom.com/wiki/Swordsmith_Village), ufotable animation, 2023, reproduced by Kimetsu wiki contributors. Sun across silver roof planes, tight parallel rows, white infill, brown street and steep warm rock close behind. No survey scale or reverse angle.
- [Mountain home](https://qma-lira.tistory.com/12), episode 1 still, ufotable 2019, reproduced on qma-lira. Snowy foreground, wood on a raised plinth, shadowed deep eaves. It does not imply the two locations are adjacent.
- [Bath approach and village sequence](https://ameblo.jp/moody0523/entry-12800590934.html), ufotable, 2023, Moody episode review. Supports the bathing stop. No reliable cardinal direction.

## Build plan

Metres, north is negative Z. Concept studies are speculative. Compress the opening mountain and wisteria into a single continuous trail for the preview. River, distances and adjacencies are design choices.

    N    inn (0,-52)             spring (49,-38)
         | shops |               |
    grove (-51,10) — forge lane — bridge (31,0)
         | shops |
         gate (0,51)
         cedar climb
         snow cabin (0,148)

Use procedural rock and moss, snow by elevation, tiled timber and lime, emissive paper and animated flowing water. Ground height drives foot contact, third-person camera boom and stream. Block building footprints and tall trunks, keep streets and bridge open. Check the pass, gate, inn and return at daylight and dusk, reload and travel in both directions. Sample at 2560×1440.

## Standalone exploration

Run `npm run dev` and open `/?realm=demon-slayer`. Travel with M, walk using WASD, sprint with Shift, jump with Space and drag to orbit. Walk through the centre of a door to enter or leave. The [northern training valley](swordsmith-training.md) starts west of the inn. Use T or the exercise button in a courtyard to practise. Use B for a sword bout. The [river and Cloud Cherry Pass](swordsmith-training.md#swords-swimming-and-cloud-cherry-pass) bring the route to 23 stops. Dusk and Daylight change the sky, fog, lamps and windows. Select Rain for a shower or snowfall on the ridge. Reload restores the chosen stop and light via the URL. There is no campaign write.

### Cross-checks against other angles

[Architecture](swordsmith-architecture.md) and [woodland](swordsmith-forest.md) list individual sources. Reviewed the five sets of official episode stills alongside [Moody’s episode 1 gallery](https://ameblo.jp/moody0523/entry-12800590934.html) (ufotable, April 2023). In gallery order, 15–16 show an uphill stair and lamps over the boulder pool, 38 shows warm paper screens at the veranda, 61 and 63 show the view down the valley and back toward the inn wings, and 69 shows patchy ochre earth and uneven shrubs. The two generated concept boards in the local references directory interpret missing angles only. No image is loaded by the renderer.

The first grove arrival placed the lens inside flowers. The revised clearing and reverse yaw frame the hanging racemes. A steeper camera at the pass looks downhill through the torii. The inn gained lateral wings, paving and a planted edge. The pool has inset stone treads, a much shallower grade than the stairs in the episode. The town is still more regular than the reference. Roof weathering, cliff geometry, canopy silhouettes and workshop variation need further art review.

[Village](captures/swordsmith/village-day.jpg) · [Inn](captures/swordsmith/inn-dusk.jpg) · [Grove](captures/swordsmith/grove-day.jpg) · [Summit](captures/swordsmith/summit-day.jpg) · [Pass](captures/swordsmith/pass-day.jpg) · [Bath](captures/swordsmith/spring-dusk.jpg) · [Bridge](captures/swordsmith/bridge-day.jpg)

### Measurement • 20 December 2026

Run `node scripts/verify-swordsmith.mjs` against the dev server on port 5247 or set VALLEY to its base URL. Chrome 159.0.8154.110 headless, Apple M2 via ANGLE Metal, 2560 × 1440. Nine stops visited in each light. Bridge after the second trip held 93 geometries, 7 textures and approximately 115 MB JS heap, up from 83 MB on the first round. No forced collection or GPU memory reading. Recheck with longer sessions.

| RAF sample | Frames | Median | p95 | Max |
| --- | ---: | ---: | ---: | ---: |
| Bridge, day and dusk | 12 each | 16.7 ms | 16.7 ms | 16.7 ms |
| Village sprint forward | 210 | 16.7 ms | 16.7 ms | 16.8 ms |
| Village sprint back | 210 | 16.7 ms | 16.7 ms | 16.8 ms |

No long frames in these samples. Loading, first shader compilation and travel transitions are outside the samples. No mobile, Windows or sustained frame-rate claim. Node tests sample the walking line from the inn to the ridge, west clearing, both crossings and bath. Simplified collision around props and rocks, and the pending campaign anomaly and ring remain open under #59.

## Mountain and interior review

There is no longer a stop plane at X ±97 or Z −101 and 178. Terrain streams in 80 m cells with a 1 m grid near the traveler. The outer ridges use procedural geology, not surveyed locations. Visit [Windward Crown](captures/swordsmith/crown-day.jpg) and [Amber Overlook](captures/swordsmith/overlook-day.jpg). The first canopy pass obscured both views, so the sightlines now open downhill and the camera rises to clear the terrain. Slope motion now blends toward a climbing pose. The earlier timings above predate this change.

[Interior study](swordsmith-interiors.md) · [Artisan study](swordsmith-artisans.md) · [Inn](captures/swordsmith/room-0.jpg) · [Forge](captures/swordsmith/room-2.jpg) · [Weaver](captures/swordsmith/room-3.jpg) · [Bathhouse](captures/swordsmith/room-24.jpg) · [Rain](captures/swordsmith/village-rain.jpg)

Run the following scripts from the repo root against the dev server on port 5247. Each saves named images in the ignored local reference directory.

- `node scripts/verify-mountains.mjs` starts just inside each old boundary and runs across and back using movement controls. It saves eight crossing frames plus five destination views, compares file bytes and reports the actual position.
- `node scripts/verify-valley-doors.mjs` places the camera and traveler at each of 36 entrances. It walks inside, checks room identity, reverses through the door and checks the exterior coordinates. The rooms use separate scenes connected by a live doorway view and share furnishings by trade. This test does not navigate door to door.
- `node scripts/verify-swordsmith.mjs` measures the daylight and dusk route above. Rain and border crossings have separate visual checks and are outside the timing sample.

## Local floor and travel review

The 36 building addresses now contain 64 playable storeys, including the northeast forge archive and western council chamber. Walk directly onto the stairs. With the camera facing straight in, D leads up the first flight and W takes you into the furnished room. The inn has another flight across the middle gallery. Return to the ground floor before leaving. Use F to talk, number keys for responses and Escape to dismiss the exchange. See the [dialogue plan](swordsmith-conversations.md), [conversation](captures/swordsmith/talk.jpg), [stair flight](captures/swordsmith/climb.jpg), [guest gallery](captures/swordsmith/landing-1.jpg) and [pavilion](captures/swordsmith/landing-2.jpg).

### Earlier baseline

The terrain cache retains the union of the nine stop footprints. This adds startup work and memory. The forest starts with nearby collision trees and uses a bounded queue for distant cover, cancelling the previous queue when the destination changes. On Chrome at 1500 × 880 on the development server, the second run of `node scripts/verify-swordsmith-levels.mjs` saw 18–26 ms to the next animation callback and 69–334 ms until the forest queue was empty. These are callback intervals, not GPU presentation measurements. The 26 ms peak at the hot spring exceeds one 60 Hz frame. Long-distance trips outside the cached stops can still stall. The script visits all three inn levels both ways, walks on each floor and tests a smith exchange. The room tests separately validate construction and the clear arrival line for every upper floor.

### Local review · 20 December 2026

The [stair review](swordsmith-stairs.md) covers the connected floors, camera, foot placement and reproducible tests. All storeys in a building remain in one scene. Chrome walked 46 flights across 23 upper floors, exited all 27 buildings and verified the street return positions. A separate touch run stopped and reversed on the stairs, then traveled directly to the bridge. The [ledger](captures/swordsmith/ledger.jpg) in Jin’s upstairs archive connects to [Gen’s account](captures/swordsmith/gen.jpg). The [conversation route](swordsmith-conversations.md) uses session history only. No campaign reward is issued.

[Lane in daylight](captures/swordsmith/village-day.jpg) · [Lane at dusk](captures/swordsmith/village-dusk.jpg) · [Rain at dusk](captures/swordsmith/rain-dusk.jpg) · [Inn in rain](captures/swordsmith/inn-rain.jpg)

The inn remains visible from the lane as light fades. Shōji vary in transmission, fiber pattern and flicker. The first rainy shot showed dry paving interrupting the reflected lamps. The revised courtyard and road share the same projected lantern reflections and wetness response. The reflections approximate the two lamp rows on a flat plane. They omit characters, buildings and exact occlusion. Boulder wetness fades out toward snow. Upper rooms reuse trade furnishings, with a separate writing desk in Jin’s archive. The preview uses original procedural geometry throughout.

### Street detail and weather

The [forge cats](captures/swordsmith/cat.jpg) watch nearby travelers from the raised timber deck. Twelve sparrows leave the road for the stone lanterns when a traveler approaches or rain starts. Six walkers carry [paper umbrellas](captures/swordsmith/umbrella.jpg) in a shower. Each canopy follows the posed hand, leaving the other arm free to gesture. The smiths stay under the eaves. These original animals and props have no quest or collision effects.

The reference views inform the blue distance haze, grazing light across fired tiles and warmer, irregular grass at the edge of the road. Procedural grass bends with the storm, rain produces small rings on the wet lane, and brackets, copper shoes and rain chains break up the long storefronts. The four main weather checks cover the [daylight street](captures/swordsmith/village-day.jpg), [dusk street](captures/swordsmith/village-dusk.jpg), [rainy inn](captures/swordsmith/inn-rain.jpg) and [snowy ridge](captures/swordsmith/ridge-snow.jpg).

### Earlier nine-stop performance · 2560 × 1440

Chrome 159.0.8154.110 headless on Apple M2 via ANGLE Metal, development server, 60 Hz. Run `node scripts/verify-swordsmith.mjs` for matched captures of all nine stops in both lights, reload, sprint and return. Timings use animation callback timestamps. The steady samples exclude travel, shader compilation and loading.

| View | Samples | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Bridge daylight | 12 | 16.7 | 16.7 | 16.7 |
| Bridge dusk | 12 | 16.7 | 16.8 | 16.8 |
| Dusk village sprint | 210 | 16.7 | 16.8 | 33.3 |
| Dusk return sprint | 210 | 16.7 | 16.7 | 16.8 |
| Rain walk, recheck | 180 | 16.7 | 16.8 | 16.8 |
| Inn ascent, recheck | 180 | 16.7 | 16.7 | 16.8 |
| Inn descent, recheck | 180 | 16.7 | 16.7 | 16.8 |

The 33.3 ms frame on the first forward sprint did not recur in the second run. Both repeat sprints peaked at 16.8 ms. The script also checks that weather survives a reload.

Run `node scripts/verify-swordsmith-travel.mjs` for three consecutive circuits. The [comparison data](captures/swordsmith/travel.json) includes the original harness before and after the changes, plus the latest walkable gallery run with resource counts. The timer begins after initial scene load and measures selection to a callback with the correct coordinates and an empty visible foliage queue. Background prefetch can continue. No GPU presentation timing was collected.

| Nine-stop circuit | Prior range to empty queue | Revised range | Revised longest callback |
| --- | ---: | ---: | ---: |
| First | 17–335 ms | 17–118 ms | 23 ms |
| Second | 68–336 ms | 18–19 ms | 19 ms |
| Third | 68–336 ms | 18–19 ms | 19 ms |

A bounded cache retains overlapping named destinations. Stable frames prepare up to four tiles. Fast frames near the cache can process additional queued foliage. A changed destination cancels the visible queue. The forest test compares per-instance transforms, colors and trunk collision on all nine returns after interrupted trips. The second and third circuits needed one callback per arrival. Resource counts at the bridge stayed at 142 geometries and seven textures, with 106.7, 91.8 and 100.6 MB of JS heap after successive circuits. No forced collection or GPU memory reading. Frame times near 16.7 ms leave little margin. Cold trips still exceed the 16.67 ms target, particularly the ridge. Sustained sessions outside the cache, physical mobile hardware and Windows remain unmeasured.

## Threshold and mountain pass plan

Keep the dimensions and references above. Align the street sill at 0.4 m with the ground floor, with the gallery entry at local X −3.06 and single-storey entry at X 0. Project the far scene onto the opening while the traveler crosses. Follow the camera through and check both directions in Chrome. Suppress only foreground rail fragments near the traveler. Check all nine cold destinations against repeated visits. The original training clearing near Cedar Pass and charcoal yard near the snowy cabin are speculative additions. Keep the trail centre open and test solid landmarks, layered rock, snow, rope, timber and wind-driven detail from both approaches.


## Street to gallery

Walk through the centre of the panels with the movement keys or touch pad. Stop, turn or reverse at any point. The live view projects between separate scenes while the traveler straddles the sill. The lens widens at close range. Follow the same path out through the ground floor. See the [latest controls and measurements](swordsmith-training.md).

- Run `node scripts/verify-swordsmith-doors.mjs` for six stops including two reversals at the inn and two rotated forges. The test also checks that no blackout overlay is present.
- Run `node scripts/verify-swordsmith-landmarks.mjs` for thirteen distinct camera poses across the map. It rejects byte-identical captures. The viewpoints include the training stone on the west side of Cedar Pass, the kiln beside the cabin, a votive rack under the wisteria, the spring deck, dusk in the market and a wet bridge.
- Run `node --test test/swordsmith-threshold.test.js` for signed distances, rotated openings, clearance and alignment.

### Visual decisions

The blue valley study informed the layers of haze below the ridgeline. Wind breaks up the light on the road. Cool foliage shadows contrast with warm roofs and paper lamps. The earlier overhead views lost the town beneath the near lip of the slope. The final camera compromise shows more of the distant skyline than the old steeply pitched view. The two mountainside clearings, kiln, split stone, votive rack, bath and lantern spans are original interpretations. Their location and spacing serve this route. They have no quest or inventory rewards.

The first light pass placed multiple halos at the origin. Each glow now takes the world transform of its own light. The last ridge lamp was moved across the path to reveal the hot coals. The test now checks that light positions reach the kiln and all three market rows.

### Earlier Chrome review before free movement and the northern expansion

Check the [inbound view](captures/swordsmith/enter.jpg) and [outbound view](captures/swordsmith/exit.jpg). The first return test exposed a partial silhouette as the traveler intersected the aperture. The body now uses a separate depth pass for the middle of the crossing. That pass keeps the room lights and temporarily removes foreground occlusion. At extreme angles a sleeve may appear in front of a jamb. The inn and both forge orientations were inspected again. Chrome returned to all 27 street addresses across two runs. The first run lost the exit prompt at address 23, then the recheck from 23 through 26 passed.

The [ridge after dark](captures/swordsmith/summit-dusk.jpg), [morning market](captures/swordsmith/village-day.jpg), [shrine](captures/swordsmith/grove-day.jpg) and [training approach](captures/swordsmith/pass-day.jpg) show the new lighting. A depth comparison inks silhouettes. Neighbouring colour samples soften the edge and spread bright highlights. Shadow colours lean toward blue and direct light toward amber. These effects operate on the rendered view, without changes to the traveler model.

The [travel records](captures/swordsmith/travel.json) under `liveDoors` and `liveDoorsBusy` cover three nine-stop circuits each on Chrome 159.0.8154.110, Apple M2, ANGLE Metal, 2560 × 1440. The finite foliage atlas now prepares during setup and uses cached integer heights from the terrain meshes. The first frame submits both precipitation shaders. Off-route walking still streams with bounded work. Setup takes more memory and moves work to page load. The latest run reached the initial ready condition at 942 ms from navigation. The earlier busy run took 2927 ms.

| Circuit | Latest selection to empty queue | Earlier busy run | Latest JS heap |
| --- | ---: | ---: | ---: |
| Cold | 16–23 ms | 12–48 ms | 122.7 MB |
| Repeat | 17–19 ms | 16–30 ms | 108.3 MB |
| Repeat | 17–18 ms | 9–29 ms | 118.9 MB |

Every selection reached its coordinates with full foliage in one animation callback. Repeated triangle counts matched each first visit. Bridge counts stayed at 156 geometries and nine textures. These are submission measurements. GPU presentation and memory were not measured. The previous worst cold queue was 118 ms. Single callbacks still exceed the 16.67 ms target.

| Latest movement sample | Frames | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Day bridge | 12 | 16.7 | 16.8 | 16.8 |
| Dusk bridge | 12 | 16.7 | 16.7 | 16.7 |
| Outbound sprint | 210 | 16.7 | 16.8 | 16.8 |
| Return sprint | 210 | 16.7 | 16.7 | 16.8 |
| Rain walk | 180 | 16.7 | 16.8 | 16.8 |
| Inn upstairs | 180 | 16.7 | 16.7 | 16.8 |
| Inn downstairs | 180 | 16.7 | 16.7 | 16.8 |

The initial multisampled depth pass hit 50.1 ms in the return sprint. The current pass uses adjacent texture samples instead. During high machine load, the revised renderer also had a slow run with 33.4 ms sprint p95, an 83.3 ms peak on the outbound run and a 66.7 ms peak in rain. The latest recheck above did not reproduce those times. The results do not isolate contention from rendering costs. Check sustained motion on physical phones and Windows before drawing conclusions on those devices.

[Gateway](captures/swordsmith/gate.jpg) · [Cedar Pass](captures/swordsmith/cut.jpg) · [Votive rack](captures/swordsmith/prayers.jpg) · [Cedar tub](captures/swordsmith/bath.jpg) · [Amber Overlook](captures/swordsmith/heights.jpg) · [Lantern lane](captures/swordsmith/market.jpg) · [Wet bridge](captures/swordsmith/drizzle.jpg) · [Snowfall](captures/swordsmith/flurry.jpg)
