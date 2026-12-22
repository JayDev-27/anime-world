# Sunagakure streets • [issue 46](https://github.com/JayDev-27/anime-world/issues/46)

For the current 450-building revision see [Street layers](sand-terraces.md). The following measurements describe the earlier 433-building pass.

## What changed

The [engine and reuse matrix](street-detail-engine.md) takes the [approved layout](sand-urban.md) as input. All 433 buildings keep their positions, dimensions and IDs. The roof network, 103 accessible sites, quest addresses, basin and desert stay in place. No new housing or scatter pass runs. The 42 walk-in homes and shops and the 60 public entrances have automated approach checks. The archive has a separate courier walkthrough.

The [inventory](sand-street-assets.md) describes 40 archetypes, 309 procedural configurations and 194 selected shapes. Across nine [profiles](sand-district-profiles.md) the seed yields 2,498 descriptors including 159 physical interactive clusters, 1,723 wall or overhead fittings, 30 roof aerials and 581 ground patches. 149 activity locations support 53 [additional workers](sand-npc-activities.md). See [street interactions](sand-street-interactions.md), [scenes and sound](sand-environmental-storytelling.md) and [reference observations](sand-street-references.md).

## Visual review

The same drone poses were captured at 2560 × 1440 in Chrome, typically 1.65 m above grade. The [first slice](captures/streets/slice/1.jpg) used the market and major institutions before the full pass. The hospital supply camera moved back from the cart for both comparison runs. The new gate inspection stalls were rejected at the old tower location and now flank the plaza at X ±4.6, Z 46.2. The red sign at the gateway and the large civic silhouettes remain visible.

| Camera | Before | After | Observation |
|---|---|---|---|
| Main street | [Empty edge](captures/streets/before/0.jpg) | [Street](captures/streets/after/0.jpg) | The central walking lane stays clear. |
| Food stall | [Wall](captures/streets/before/1.jpg) | [Side stall](captures/streets/after/1.jpg) | Shade poles hold up a striped roof beside the curved wall. |
| Shop | [Counter](captures/streets/before/2.jpg) | [Prices](captures/streets/after/2.jpg) | Stacked produce has small display cards. |
| Clinic | [Forecourt](captures/streets/before/8.jpg) | [Delivery](captures/streets/after/8.jpg) | The pharmacy shade, cart, plants and medic leave the hospital door open. |
| Government | [Approach](captures/streets/before/9.jpg) | [Guard post](captures/streets/after/10.jpg) | The civic square remains open. |
| Workshop | [Front](captures/streets/before/12.jpg) | [Joint display](captures/streets/after/12.jpg) | A small demonstration bench occupies the right side. |
| Night | [Market](captures/streets/before/22.jpg) | [Lanterns](captures/streets/after/22.jpg) | Amber ground lighting and closed stalls mark the evening. |

The full [before](captures/streets/before) and [after](captures/streets/after) sequences include the residential street, doorway, lane and court (3–6), main hospital entrance (7), vault (11), school, drill, aviary and gardens (13–16), entrance, roof and footprints (17–19), day, dusk, night, storm and emergency supplies (20–24). The drill view uses the academy approach. Street wear is static and remains subtle on light sand. In the quiet courts fewer props survive navigation checks. No new terrain texture is required.

## 1440p measurements

Chrome 159.0.8154.110 on Apple M3 via ANGLE Metal. Each fixed stop uses 90 animation frame intervals. All timing columns are milliseconds. In-frame counts use the 69° camera and primitive centers before occlusion. The active column counts streamed descriptors. Parts counts individual submitted street instances. The last column records the total scene draw count.

| View | Before median / p95 | After median / p95 | Worst after | Active | Parts | In frame | Draws before → after |
|---|---|---|---:|---:|---:|---:|---:|
| Market | 16.6 / 17.8 | 16.6 / 18.9 | 22.1 | 108 | 1,381 | 858 | 330 → 338 |
| Hospital | 16.7 / 18.2 | 16.6 / 18.3 | 19.0 | 116 | 1,276 | 381 | 160 → 168 |
| Residence | 16.5 / 17.9 | 16.6 / 18.4 | 20.0 | 133 | 1,299 | 342 | 143 → 152 |

The 16.67 ms target held at the median. The slowest 5% exceeded it. The first slice had a 35.7 ms market spike. An earlier full run measured 21.6 ms market p95. Final heap samples were 65.9, 59.9 and 67.2 MB with no forced collection. During the route integration pass, repeated travel recorded 69.7, 72.8 and 75.9 MB, then 59.9 MB while moving. Movement median and p95 were 16.8 and 21.7 ms. These short samples do not establish a long-term memory bound. Other devices remain untested.

## Checks and remaining work

* Implemented and verified — npm ci, npm run check (203 passing tests, production build with chunk-size warning), npm audit --audit-level=high (zero vulnerabilities), deterministic descriptors, clear door corridors, worker paths, all roof links, emergency shifts, transaction reload and instance pool teardown. The browser walked from the checkpoint through the market, completed the courier route, climbed a roof, visited 34 neighborhood doors, traded and reloaded. The [hospital](captures/streets/routes/phase2/critical.jpg) and [residence](captures/streets/routes/phase2/office.jpg) upper floors and all 60 atlas interiors passed. The browser harness now stops movement on the first matching HUD frame to avoid overshooting the middle doors.
* Implemented but unverified — spatial audio balance, every individual decorative fitting and individual work gestures across all clock and weather combinations.
* Partial — shared arm poses, short work paths and scheduled visibility approximate full shifts. Seating restores health without a seated rig. Ambient sound uses synthesis without recorded conversation. No persistent tracks, detailed facial performance or dynamic damage simulation. Lamp pools approximate reflected light. Geometry variations include different part counts and arrangements. The suggested category quotas were not individually met.
* Planned — longer memory soak and independent GPU and audio reviews. No public deployment or external submission.

## Additional route evidence

* [Aerial at 330 m](captures/streets/routes/aerial.jpg) shows the retained footprint and crown sightline. At that altitude the small street geometry has streamed out.
* The [checkpoint board](captures/streets/routes/orders.jpg) reported the current mission. The walk script turned on wind and street audio, visited the market, muted audio and returned to the gate.
* The district run visited all eight service counters, [engaged the raider](captures/streets/routes/sand/pursuit.jpg), completed the pursuit, saved in a storm and recovered the completed mission on reload.
* The exercise run completed a [drill](captures/streets/routes/sand/training.jpg), [joint fitting](captures/streets/routes/sand/bench.jpg), guest-room rest and cooking. The [roof climb](captures/streets/routes/sand/roof.jpg) and gate-to-market walk used normal controls.
* Hidden Leaf passed its 15 camera views, input, lighting and resize checks. The separate river regression script timed out at the office on the first run and after jumping in the river on the second. No Leaf runtime files changed.
* Water Seven passed scripts/verify-sea.mjs on the production preview, including both rides, room interaction, climbing and mobile travel. The earlier development-server attempt timed out during startup.
