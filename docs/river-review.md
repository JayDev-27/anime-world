# Through the Residence and beyond the village gate

[District issue #46](https://github.com/JayDev-27/anime-world/issues/46) · [Reference register and plan](river-plan.md) · 16 December 2026

[Watch the gameplay recording](captures/river/exploration.mp4). The 36-second recording uses the browser's rendered canvas. The cuts between locations use map travel. The walk through the Residence is continuous.

## Replaying the reported problems

| Route | What to check |
| --- | --- |
| M → Hokage Residence | Walk up the [six steps](captures/river/residence-steps.jpg), through the [open panels](captures/river/threshold.jpg) and into the [office](captures/river/office.jpg). Walk back to the [avenue](captures/river/porch.jpg). E or the on-screen prompt guides you through the entrance. |
| M → Forest road | From the [road](captures/river/road.jpg), hold W across the [old boundary](captures/river/border.jpg). The [trees and understory](captures/river/outskirts.jpg) continue beyond it. Turn [off the trail](captures/river/off-trail.jpg) to inspect the trunk flares, ground cover and gaps. |
| 2 → market | Watch the [closed doors](captures/river/gate.jpg) [swing open](captures/river/mainGate.jpg). Follow the [avenue](captures/river/market.jpg). The same road leads to the Residence. |
| M → Forest of Death gate | The [lattice](captures/river/forestGate.jpg) slides into the posts. Continue into the [grove](captures/river/woods.jpg) or walk to the [stream](captures/river/bridge.jpg). All 44 portals have moving panels with distinct fence collision. |

**Visual review.** The old barrier stopped movement before the first step. The same office floor, desk, shelves and door are visible from either side of the threshold. Guided travel uses the walking rig and stair slope. Upper floors still have no interior. The other 92 doorways load a separate room. The original floating rectangular terrain edge came from the exam floor starting partway across a flat ground slab. Both forest regions now share one height function, with planted verge, trailing paths and tree bases. Grass thins at distance. The scenery has a finite outer edge. The southern track reaches Z 300, previously Z 77. These tracks and gate mechanisms are interpretations of the surroundings.

## Water and encounters

Select **Naka River** and walk forward from the [near bank](captures/river/shore.jpg). The transition runs from wading into a [swim](captures/river/crossing.jpg). Stop to [tread water](captures/river/treading.jpg), jump for a [splash](captures/river/splash.jpg) and climb out [wet](captures/river/wet.jpg). The water responds to contacts, mirrors the scene on a reduced-resolution target and uses a transparent shallow shelf. The first wake had conspicuous uniform rings. The revised one breaks up along surface normals. The five custom rigs use a damp-height shader. Drips fade on shore and the wet state clears in 22 simulation seconds. Imported clips do not gain skeletal swim strokes automatically.

The [dialogue](captures/river/conversation.jpg) camera turns toward the speaker. Visitors reuse the single playable model for that identity. Change heroes to meet [Naruto](captures/river/naruto.jpg), [Sasuke](captures/river/sasuke.jpg), [Kakashi](captures/river/kakashi.jpg), [Sakura](captures/river/sakura.jpg) and [Itachi](captures/river/itachi.jpg). Their short lines belong to the alternate timeline. Cooks and other pedestrians are original designs. Their detailed rigs are local to the nearby lanes.

Compare the [previous panorama](captures/forest/panorama.jpg) with the [updated reliefs](captures/river/panorama.jpg) and [skyline](captures/river/skyline.jpg). The carving projection accounts for the depth of the foremost plates and noses. The shelf follows the shoulders more closely, the sandstone grain is softer and the ridge has denser vegetation. Hair masses, eyelids and mouths remain stylized, and the silhouette of the cliff lip differs from the supplied image.

## Checks and limitations

- 47 automated tests, including each portal's collision, both directions of the Residence crossing, the full south track, bridge rails, bank transitions at 20, 60 and 120 Hz, eye clearance on five rigs, drying and resident reuse.
- Chrome browser runs checked 93 room returns, six roof returns, all 41 marked destinations and a continuous run to the exam hall and back. The main and north exam gates were crossed both ways with real movement input. The other 43 exam portals have simulation tests. The Residence and old border were also exercised at 909 × 711. A separate [390 × 844 emulated touch check](captures/river/mobile-office.jpg) took Sakura in and back out using the prompt.
- [Frame times and memory](captures/river/checks.json) from Chrome 159 on Apple M2 using ANGLE Metal at 2560 × 1440. Three trips through the main gate approach, outer road, Naka, forest and Ichiraku, with 45 frame intervals per stop after a 320 ms settling window. Across 675 samples the median was 16.7 ms, p95 was 16.8 ms and the maximum was 33.4 ms. No sampled interval exceeded 50 ms. Forest road p95 was 33.4 ms. This misses a sustained 16.67 ms target. The earlier four-stop run under different machine load was slower at 66.7 ms median and 116.7 ms p95. The final timings exclude loading and movement between stops.
- JavaScript heap readings after each trip were 101.8, 104.5 and 106.2 MB. These are snapshots without forced collection and exclude GPU memory. Physical phones, Windows systems and other GPUs remain untested. Browser capture cadence is independent of the frame profile.

Use `npm run verify:water -- --capture` and `npm run verify:districts -- --movement --expansion` with Chrome installed. The five supplied model files remain local to the owner.
