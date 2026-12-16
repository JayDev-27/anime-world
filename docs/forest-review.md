# Walking from the market to Training Ground 44

16 December 2026 · [Issue #46](https://github.com/JayDev-27/anime-world/issues/46) · [Reference study, source credits and plan](forest-study.md) · [Earlier district review](leaf-district-review.md) · [Video](captures/forest/route.mp4)

The 27-second silent gameplay capture uses the in-game canvas at 1280 × 720. It shows the overlook, market, forest, original form changes, a roof leap and dusk. It uses map jumps between areas. The separate keyboard check walks the gate route in both directions.

## A route through the build

1. Start at **3**. Watch the cooks at Ichiraku, walk past the market and take a side street. The [road](captures/forest/market.jpg) has two lanes of foot traffic. Street activity includes 50 original walkers on eight loops, plus two staff behind the [counter](captures/forest/counter.jpg). Their movements use procedural joint poses. They have no dialogue, navigation AI or player collision.
2. Open **M**. The [village](captures/forest/village-map.jpg) and [Ground 44](captures/forest/forest-map.jpg) maps use the same coordinates. The directory searches both. The 40 numbered destinations include 24 buildings and 16 outdoor views. Another 69 lots have names in the directory. All 93 lots have an entrance, one furnished room and a roof destination.
3. Select **Forest of Death gate**. Walk forward through the [gate](captures/forest/woods.jpg) between the trees. Follow the [central path](captures/forest/canopy.jpg) to the [tower](captures/forest/exam-tower.jpg), or follow a side trail through the [grove](captures/forest/old-growth.jpg). The forest uses a compressed 102 m radius. Of the 44 perimeter openings, one is accessible and 43 are closed.
4. Press **E** at the door to visit the [exam hall](captures/forest/inside-exam-tower.jpg). The upper galleries and tower bays are scenery. Press **E** again to face the return route. To see the [roof](captures/forest/roof-exam-tower.jpg), face the tower at the door and press **Space**. Press **X** to descend. The return trip to the [road](captures/forest/gate-return.jpg) needs no loading zone.
5. Follow a trail around the tower to the [stream](captures/forest/ravine.jpg). Cross one of three bridges to the [south clearing](captures/forest/south-bank.jpg). These are separate from the three arched crossings inside the village.
6. Compare the five reliefs with **7**, then use **8** for the reverse view. Walk the crest and press **E** to return to the trailhead. The [2172 × 724 view](captures/forest/panorama.jpg) uses the owner's image dimensions. The sculpted relief has perspective and depth. Its central eye plane follows the image measurements. The source pixels are absent from the build.

## Visual review

| View | Comparison | Finding |
| --- | --- | --- |
| Daylight avenue | [Earlier](captures/districts/market.jpg) · [Current](captures/forest/market.jpg) · [Dusk](captures/forest/dusk.jpg) | Walkers and the noren move. The middle of the street remains clear for the tracking camera. Shading on distant people is simple. |
| Ichiraku | [Earlier](captures/districts/ichiraku.jpg) · [Current](captures/forest/ichiraku.jpg) | The open recess now has split white cloth, a blue canopy, red lanterns, five stools and moving steam. The camera was moved away from the opposite tea house entrance after it triggered the wrong prompt. The side walls and kitchen layout are inferred. |
| Rock and ridge | [Earlier](captures/districts/monument.jpg) · [Current](captures/forest/monument.jpg) · [Summit](captures/forest/summit.jpg) | The camera is lower and centred on the supplied panorama. The first ridge revision obstructed the summit camera. Lowering the lip and checking the line of sight restored the view over the roofs. The surface is more granular than the supplied drawing. |
| Overlook and rooftops | [Overlook](captures/forest/skyline.jpg) · [Terrace](captures/forest/roof.jpg) · [Plaza](captures/forest/plaza.jpg) | The tower and reliefs retain a shared axis. The streets and residential blocks are still regular and the exterior silhouettes repeat. |
| Moving along the avenue | [First](captures/forest/walk-1.jpg) · [Second](captures/forest/walk-2.jpg) · [Third](captures/forest/walk-3.jpg) | The shots use the automatic path and daylight. Pedestrian phase and clouds vary across runs. |
| Forest | [Entry](captures/forest/woods.jpg) · [Tower roof](captures/forest/roof-exam-tower.jpg) · [Crossing](captures/forest/ravine.jpg) | Removed bars across the approach and restored the missing tower lanterns and tank. Finer nearby foliage replaces oversized leaf triangles at roof height. River shading now varies with the viewing angle and wave normals. Distant hills and vegetation remain simplified. |

## Verification

Run on Node 24 with Chrome installed.

```sh
npm ci
npm run check
npm audit --audit-level=high
npm run verify:leaf -- --expansion --profile --capture
npm run verify:districts -- --expansion --capture
```

All 22 tests passed and the audit reported zero vulnerabilities. Tests include a flood fill covering every destination and lot, swept movement at the crossings, the 425 forest trunks, reversible roof travel, alignment of the five stone eye centres, summit clearance, crowd paths and geometry reuse. The [Chrome route](captures/forest/checks.json) exercises every entrance and marked destination, six roof returns and a continuous round trip from the gate through the exam hall. It also covers local form controls, a malformed file, switching to first person and the [portrait map](captures/forest/forest-mobile.jpg). In a fresh 390 × 844 Chrome context with touch emulation, taps opened the map, selected a door, entered a room and left it at the exam tower, ramen shop, academy and apartment. Original costumes use a shared rig. Existing [animation notes](leaf-forms.md) describe the scope. No external model files or anime stills ship.

## Rendering budget

A repeatable geometry test for the village tree generator counted 500,760 leaf triangles at full detail, 295,810 at the street camera and 155,775 from the distant tower position. These counts exclude other geometry and precede frustum culling. Approaching a grove selects a more detailed shared mesh. Grass and ferns disappear beyond their local cells. The contact-shadow pass keeps nine opposite pairs near the camera and samples fewer distant points. Static shadows use a cached 4096² map. The village and forest stay resident. Only the current room is loaded on demand.

Headless Chrome 159.0.8154.107 on Apple M2, ANGLE Metal, macOS. The timed route follows the central avenue out and back three times with a 2560 × 1440 drawing buffer and four-sample antialiasing. These are browser frame intervals, including scheduling. The JavaScript heap samples omit GPU memory.

| Run | Median | p95 | Worst | Frames over 33.34 ms | JS heap after each return |
| --- | ---: | ---: | ---: | ---: | --- |
| [Before the expansion](captures/districts/profile-darwin.json) | 33.3 ms | 66.6 ms | 100 ms | 1,364 / 3,588 | 35.11, 35.49, 35.36 MB |
| [First forest build](captures/forest/profile-darwin-first.json) | 16.7 ms | 33.4 ms | 50.1 ms | 568 / 5,476 | 41.89, 41.85, 42.38 MB |
| [After ridge, foliage, water and shading changes](captures/forest/profile-darwin.json) | 16.7 ms | 66.6 ms | 683.3 ms | 1,010 / 4,330 | 42.76, 44.06, 43.13 MB |

The **16.67 ms target remains unmet**. The final sample contains a conspicuous pause. System load rose and free disk space was below 4 GB during testing. Multiple visual changes and machine load varied between runs. This comparison cannot establish a speedup from a particular change. The next performance review should isolate the full-screen filters, multisampling and distant geometry on the same idle machine. The route does not measure sustained forest play, room-loading pauses, startup or other GPUs. The production build reports a 716 kB main chunk before gzip. Windows, phones and tablets remain untested on actual hardware.

The layout interprets incomplete anime views. The study identifies what was observed and inferred. The village is stylized and bounded. Undepicted streets and buildings, full apartment floors, a seamless interior transition and other entrances around the forest are outside this build. Repeated room plans, close-up resident features, distant terrain, collision with small decorations and cloth intersections still need art and play review. The ordinary protagonists remain with the collaborator.
