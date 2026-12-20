# Realm 03 • Swordsmith Valley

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

Run `npm run dev` and open `/?realm=demon-slayer`. Travel with M, walk using WASD, sprint with Shift, jump with Space and drag to orbit. Use E or the doorway prompt to enter and return. Dusk and Daylight change the sky, fog, lamps and windows. Select Rain for a shower or snowfall on the ridge. Reload restores the chosen stop and light via the URL. There is no campaign write.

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
- `node scripts/verify-valley-doors.mjs` places the camera and traveler at each of 27 entrances. It presses E, walks inside, checks room identity, uses the exit button and checks the exterior coordinates. The rooms use separate scenes with a short fade and share furnishings by trade. This test does not navigate door to door.
- `node scripts/verify-swordsmith.mjs` measures the daylight and dusk route above. Rain and border crossings have separate visual checks and are outside the timing sample.

## Local floor and travel review

The 27 building addresses contain 48 playable storeys. R ascends and G descends wherever a flight is available. These are animated scene transitions. Use E for a building, F to talk, number keys for responses and Escape to dismiss the exchange. See the [dialogue plan](swordsmith-conversations.md), [conversation](captures/swordsmith/talk.jpg), [stair flight](captures/swordsmith/climb.jpg), [guest gallery](captures/swordsmith/landing-1.jpg) and [pavilion](captures/swordsmith/landing-2.jpg).

The terrain cache retains the union of the nine stop footprints. This adds startup work and memory. The forest starts with nearby collision trees and uses a bounded queue for distant cover, cancelling the previous queue when the destination changes. On Chrome at 1500 × 880 on the development server, the second run of `node scripts/verify-swordsmith-levels.mjs` saw 18–26 ms to the next animation callback and 69–334 ms until the forest queue was empty. These are callback intervals, not GPU presentation measurements. The 26 ms peak at the hot spring exceeds one 60 Hz frame. Long-distance trips outside the cached stops can still stall. The script visits all three inn levels both ways, walks on each floor and tests a smith exchange. The room tests separately validate construction and the clear arrival line for every upper floor.
