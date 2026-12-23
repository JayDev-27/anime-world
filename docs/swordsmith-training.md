# Northern training valley · #59

[Sparring, swimming and the new trail](#swords-swimming-and-cloud-cherry-pass) · [Current drills and controls](#practice-in-the-eight-courts) · [Eastern trail](#east-ridge-and-camera-review)

## Study and plan

The official Aniplex and ufotable 2024 Hashira Training episode guides establish the [meeting estate](https://demonslayer-anime.com/hta/story/ep01.html), [stamina training](https://demonslayer-anime.com/hta/story/ep03.html), [Tokito residence](https://demonslayer-anime.com/hta/story/ep04.html) and [mountain waterfall](https://demonslayer-anime.com/hta/story/ep06.html). These are narrative references. They give no surveyed locations, dimensions or continuous road. The [village study](swordsmith.md) supplies the street and distant valley views. The connected district below, architectural silhouettes, training implements and sightlines are original interpretations. No cast models or copied backgrounds.

Metres, north toward negative Z. Walk along X −20 from the west of the inn, rising through the gate to a central avenue. Place residences at X −42 and 2, facing the central road at Z −84, −108, −132 and −156. The audience hall closes the axis at −178. Place a waterfall in the west ravine. Keep entrances, the road and the foot of the falls clear. Use timber, copper, painted paper, slate, raked courts, shaded courtyards and low moving cloud. Check both directions across the sill including idle, retreat and touch. Inspect roofs, gardens, outdoor equipment and the skyline at oblique angles in Chrome.

## Original training route before the ridge expansion

Choose **Hashira Training · South Gate** in Travel or walk north just west of the inn. The four terraces gain 26 m. The western trail between the last two courts leads to Cloudfall. The ninth building, the meeting estate, overlooks the road from the north. The district adds 14 playable storeys, five flights and eleven travel stops. Before the bell trail the valley had 36 addresses, 64 storeys, 28 flights and 20 stops.

| Terrace Z | West | East |
| ---: | --- | --- |
| −84 | Sound · Endurance Court, drums | Water · Stillwater House, lily basins |
| −108 | Mist · Paper Crane Dojo, marked poles | Love · Blossom Pavilion, flowering trees |
| −132 | Serpent · Weaving Hall | Wind · Sparring Court |
| −156 | Stone · Mountain Hermitage, loaded logs | Butterfly · Recovery House, medicine storage |

Walk through the centre of the panels. The distance traveled drives the crossing. Releasing the key stops on either side of the sill. Walk backward to retreat. Facing straight into the house, use D to climb and A to descend, W to enter the furnished room and S to return. Movement follows the camera. Travel with M also works mid-crossing. The camera projects one scene into the other. It can still show a seam or a sleeve in front of the jamb at sharp angles. The district adds exploration and training grounds. It does not include cast likenesses, combat lessons or story progression.

## Chrome review

[South gate](captures/swordsmith/training-training.jpg) · [Upper terrace](captures/swordsmith/training-upper.jpg) · [Meeting estate](captures/swordsmith/training-estate.jpg) · [Audience room](captures/swordsmith/house-estate.jpg) · [Recovery gallery](captures/swordsmith/gallery-butterfly.jpg) · [Cloudfall approach](captures/swordsmith/training-cliffs.jpg)

[Blossom court](captures/swordsmith/training-camellia.jpg) · [Mist gate in rain](captures/swordsmith/training-mist-rain.jpg) · [Water court at dusk](captures/swordsmith/training-water-night.jpg) · [Estate at dusk](captures/swordsmith/training-hall-night.jpg) · [Looking across the village](captures/swordsmith/training-village-east.jpg) · [Snow at the kiln](captures/swordsmith/training-summit-west.jpg)

- Run `node scripts/verify-training.mjs` for the eleven menu stops and eleven additional poses. It checks position, pending work, script errors and duplicate captures. A hanging lantern obscured the traveler at the [crane court](captures/swordsmith/training-crane.jpg). The camera now checks the offset fixtures as well as their support posts. The original Water pose backed the camera into a gate. The new pose looks between the basins at the paper windows.
- Run `node scripts/verify-training-walk.mjs` for the continuous walk from the village and individual building approaches. Chrome walked the north road to Z −158, entered each new house, climbed and descended all five new flights and switched destinations mid-crossing. The straight approach test caught a misplaced lamp row at Serpent Hall. It now passes.
- Run `node scripts/verify-valley-doors.mjs` for each street approach separately. Two runs covering indices 0–17 and 18–35 returned through all 36 doors. Run `node scripts/verify-swordsmith-doors.mjs` for pauses [just inside](captures/swordsmith/sill-in.jpg) and [after reversing](captures/swordsmith/sill-reverse.jpg), including two rotated forges.
- The inn test in `scripts/verify-swordsmith-levels.mjs` covers both flights in each direction. The story test in `scripts/verify-swordsmith-story.mjs` covers ten villagers, Jin’s upstairs ledger, follow-ups and touch controls. The original north boundary pose at X −10 now meets a flowering tree at Z −103.3. The mountain test uses the road at X −20.

## Earlier twenty-stop measurement

Chrome 159.0.8154.110 headless, ANGLE Metal on Apple M2, 2560 × 1440, local development server. Run `node scripts/verify-swordsmith-travel.mjs` and compare the [travel data](captures/swordsmith/travel.json) under `training`. The first page was ready with no pending trees at 842 ms. Caching the destination footprints moves work into initial setup. Each of the 60 trips reached the coordinates with zero pending foliage in a single animation callback. Submitted triangle counts at each destination matched both returns. This verifies submission consistency. Motion, lighting and pixel output can vary.

| Circuit | Stops | Callback range | Geometries at end | Textures | JS heap MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| First | 20 | 16–22 ms | 180 | 9 | 115.1 |
| Second | 20 | 17–19 ms | 180 | 9 | 123.1 |
| Third | 20 | 17–19 ms | 180 | 9 | 121.2 |

The slowest first trip was the south gate. Some callbacks still exceeded 16.67 ms. This does not measure GPU presentation, GPU memory or shader stalls on other hardware. No forced garbage collection. Physical phones and other GPUs remain untested.

Run `node scripts/verify-swordsmith.mjs` for 40 daylight and dusk views, reload at the last destination, movement and stair samples. The [view above the village](captures/swordsmith/training-overlook.jpg) shows the low cloud layer. Haze can obscure the far rooftops from the higher eastern ridge.

| View | Samples | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Recovery House day | 12 | 16.7 | 16.7 | 16.7 |
| Recovery House dusk | 12 | 16.7 | 16.8 | 16.8 |
| Village sprint | 210 | 16.7 | 16.8 | 16.8 |
| Return sprint | 210 | 16.7 | 16.8 | 16.8 |
| Rain walk | 180 | 16.7 | 16.8 | 16.8 |
| Inn ascent | 180 | 16.7 | 16.7 | 16.8 |
| Inn descent | 180 | 16.7 | 16.7 | 16.8 |

## Residence and ridge study · #59 · 21 December 2026

I inspected the five published stills in each of the following 2024 Aniplex / ufotable episode galleries. These are cropped views. None establishes a complete plan, street orientation or exact scale.

- [3](https://demonslayer-anime.com/hta/story/ep03.html) ground-level cedar shade and gravel clearing, stamina work.
- [4](https://demonslayer-anime.com/hta/story/ep04.html) interior looking toward luminous upper lights, crossed wooden blades and outdoor paper folding.
- [5](https://demonslayer-anime.com/hta/story/ep05.html) overhead tatami, shelves behind a seated figure and a frontal view through dark lashed timber posts.
- [6](https://demonslayer-anime.com/hta/story/ep06.html) close waterfall spray in high contrast with dark trees.
- [7](https://demonslayer-anime.com/hta/story/ep07.html) eye-level view past a straw fence to tall forest.
- [Rehabilitation](https://demonslayer-anime.com/risshihen/story/24.html), Aniplex / ufotable 2019, treatment and recovery context only. [Kamikochi](https://www.japan.travel/en/japans-local-treasures/japan-alps-kamikochi-2022/), Japan National Tourism Organization, publication date unspecified, valley-to-peak landscape reference for the cool blue distance and forest edge.

### Concept study and build plan

Preserve the four terraces above. From each doorway look out along local +Z. Place a teacher at X 2, Z 10, with an open practice strip between court fixtures. At the rear of each room use the central 3 m bay for a different display, repeat its motif at the front and keep the staircase clear. Add a side trail east from (−20,−120) to a mountain bell at (58,−120), rising from 17 to 49 m. Reserve the walking strip, block posts, test both ways. Inspect oblique and reverse sill angles, low side views of the exhibits, moving practice, dusk and peak silhouettes. The instructors, activities, buildings and bell trail are original extrapolations. No campaign writes.

Two further references informed the silhouette review. [Shōzen-ji](https://4travel.jp/travelogue/11940281), kazukazu, publication date unverified, shows a hanging bell, heavy supports and a tiled roof amongst cedars. [Northern Alps](https://yamap.com/activities/12490573/article), ふくちゃん, publication date unverified, gives a distant dawn view of successive ridges and low cloud. Neither establishes a location for the fictional trail. All runtime models and surfaces are procedural.

## Practice in the eight courts

Choose a residence from Travel. F speaks with its instructor. Press T or tap the named exercise to start. Follow the direction arrow to walk through each gold circle, or press T again when the moving marker reaches gold. A mistake retries the current step. Escape, conversation or travel cancels the attempt. Each court counts once per page session. The drills are movement and timing games without a combat system or permanent campaign rewards.

| Court and room | Instructor | Activity | Room detail |
| --- | --- | --- | --- |
| [Sound](captures/swordsmith/lesson-room-27.jpg) | Nao | Drum cadence, five beats with a change of pace | Raised drum stage |
| [Water](captures/swordsmith/lesson-room-28.jpg) | Seki | Still water, four pulses while stationary | Bamboo spillway and rock pool |
| [Mist](captures/swordsmith/lesson-room-29.jpg) | Fumi | Vanishing step, three seconds per mark | Suspended paper cranes and painted screens |
| [Love](captures/swordsmith/lesson-room-30.jpg) | Hana | Petal dance, six steps in a figure eight | Flower arrangements and folded textiles |
| [Serpent](captures/swordsmith/lesson-room-31.jpg) | Ruiya | Needle path, alternate the sides of the lane | Rope bindings and staggered training posts |
| [Wind](captures/swordsmith/lesson-room-32.jpg) | Hayate | Gust parry, five irregular cues | Pinwheels and blade stands |
| [Stone](captures/swordsmith/lesson-room-33.jpg) | Iwa | Stone carry, slower loaded shuttle | Dry garden, bamboo and iron weights |
| [Butterfly](captures/swordsmith/lesson-room-34.jpg) | Kinu | Cup catch, five accelerating throws | Medicine bottles and recovery supplies |

[Talk to Hayate](captures/swordsmith/lesson-wind-talk.jpg) · [Point-to-point drill](captures/swordsmith/lesson-mist.jpg) · [Stone carry](captures/swordsmith/lesson-stone.jpg) · [Eight completions](captures/swordsmith/lesson-all.jpg)

## East Ridge and camera review

Walk east between the second and third terraces along Z −120. The paved climb from the avenue rises 32 m to the bell pavilion. Travel also offers **East Ridge · Bell of Dawn**, the twenty-first stop. A clear central lane passes between sixteen lantern posts. Look west to see the homes below the ridgeline. The bell is scenery.

[Looking down the trail](captures/swordsmith/side-valley-clear.jpg) · [Lanterns at dusk](captures/swordsmith/side-belfry-dusk.jpg) · [Blossom court in rain](captures/swordsmith/side-bloom-rain.jpg) · [Weaving Hall](captures/swordsmith/side-weave-clear.jpg) · [Meeting estate in rain](captures/swordsmith/side-hall-rain.jpg) · [Cascade](captures/swordsmith/side-rapids-dusk.jpg)

- `node scripts/verify-practice.mjs` completed all 37 steps using the game controls, including one intentionally early input, touch taps at Recovery House, a repeat canceled by travel, a conversation at each court, all eight interiors and the ridge in both directions.
- `node scripts/verify-bell-trail.mjs` captured seven oblique or reverse views in clear daylight, dusk and rain. Near lights use an approximate falloff on the paving. Background foliage and distant rocks remain stylized.
- `node scripts/verify-sill-angles.mjs` paused at three signed distances at the inn and two rotated homes. It took five yaw samples per approach, checked the stationary position and walked forward back outside. The first orbit hit the traveler's shoulder. The revised boom swings sideways near the wall. The two eyes now share a pose after the free-camera blend. See [sideways at the inn](captures/swordsmith/oblique-0-1.42.jpg) and [turning toward the water court](captures/swordsmith/oblique-28-2.36.jpg). The regular door script also passed its 18 stop and reverse positions. Interiors and exteriors still render separately. The near wall can drop out at grazing angles, and the separate body pass can put a sleeve over a post.

### Final practice build measurements

Chrome 159.0.8154.110 headless, ANGLE Metal Apple M2, 2560 × 1440 on the local development server. The [travel log](captures/swordsmith/travel.json) under `practice` records three circuits of 21 stops with repeatable submitted triangle counts. Initial readiness took 873 ms. The cold circuit reached the destination with an empty queue in 16–23 ms, the second in 16–19 ms and the third in 17–20 ms. Each took one animation callback per selection. The south gate was the slowest cold arrival. All three circuits ended with 182 geometries and nine textures, with JS heap estimates of 119.8, 109.6 and 117.5 MB respectively.

| Route | Samples | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Bell in daylight | 12 | 16.7 | 16.8 | 16.8 |
| Bell at dusk | 12 | 16.7 | 16.8 | 16.8 |
| Village sprint | 210 | 16.7 | 16.7 | 16.8 |
| Village return | 210 | 16.7 | 16.8 | 16.8 |
| Rain walk | 180 | 16.7 | 16.7 | 16.8 |
| Inn stairs up | 180 | 16.7 | 16.7 | 16.8 |
| Inn stairs down | 180 | 16.7 | 16.7 | 16.8 |

These estimates use animation callbacks from `scripts/verify-swordsmith.mjs`. Presentation latency and GPU memory remain unmeasured. Some travel callbacks exceed the 16.67 ms target. Touch was emulated in Chrome. No physical phone or second GPU was tested.

## Sparring, river and orchard plan · #59

Study recorded 21 December 2026. [Japan Guide, cherry varieties](https://www.japan-guide.com/e/e2011_species.html), undated, compares flower heads, pale to pink colour and hanging branches. [Kamikochi official walking guide](https://www.kamikochi.org/thingstodo/walking) and [Kappa Bridge](https://www.kamikochi.org/spot/kappa-bridge), undated, contrast the view over the water with wooded banks and trails. [All Japan Kendo Federation overview](https://www.kendo.or.jp/en/knowledge/), undated, supports paired practice with bamboo swords. The game uses original fantasy clothing and simplified scoring, without claiming accurate martial instruction. Keep the shared protagonists untouched.

Concept views in metres. Face the opponent from the central court, with two students drilling to the left. Test range, guard and recovery, moving away and travel. Replace the ornamental trees with rooted branching trees and clusters of five-petalled flowers. Follow the eastern pass north from (48,−120) into an orchard at (48,−186). Leave the middle strip clear. Check climbing, shade and night views. Wade from the west bank around Z 15 into the deep channel and swim across. Keep both wooden bridges dry. Inspect sprint turns, both feet on a slope and the watcher's view along the jamb.

## Swords, swimming and Cloud Cherry Pass

### Player guide

- Choose any of the eight residences from Travel. Two students practise when the court is nearby. B or **Spar** challenges one student to a first-to-three bout. Move to control the distance. K guards for a short window. J cuts. Time the guard as the rival raises the sword, then cut immediately after the parry. Alternatively step out of range and return during recovery. B or the Leave button ends the bout. Escape opens the project settings. Touch buttons perform the same actions. T still starts the instructor's drill.
- Choose **Kingfisher Bend**. Walk forward from the grass into the river. Wade into the channel, swim with WASD and hold Shift for faster strokes. Releasing movement treads water. Walk onto the far bank to resume running. The bridge decks stay dry. Swimming is limited to deep river water.
- Choose **Cloud Cherry Pass** for the upper path, or turn north on the trail just before the bell. Follow X 48 from Z −120 to −191. The path gains another 24 m in elevation, with 20 cherry trees, 20 lanterns and a roofed gate. The map now has 23 named travel stops.

### Art, animation and collision notes

The additional [weeping cherry study](https://www.pikist.com/free-photo-stzls) from Pikist, photographer and date unconfirmed, shows pale hanging sprays against thick dark wood. The two procedural tree templates vary their lower roots, branch forks, flower clusters and petal shading. Individual flowers are stylized and oversized for third-person visibility. Wind bends the sprays and grass blades. The camera softens nearby occlusion with a screen-door fade. Rock, paving and root contact remain approximations on steep ground.

The valley uses an original local swordsman with a topknot, split coat, wrapped legs, scabbard and practice sword. The shared protagonists are unchanged. Foot placement uses a stance and recovery cycle driven by distance, with the existing tread solver on stairs. Sprint ramps in and out. The river blends the surface pose with wading using channel depth. Water uses procedural reflections, a moving wake, bank foam and rain ripples. It does not reflect individual buildings or actors.

The two students are a local pair reused in the nearby courtyard. The sparring simulation checks distance and timing, with an attack interval, recovery, guard lockout, counter window and loss condition. It does not track blade-to-body collisions or award campaign progress. The first Chrome test found that a successful parry could still lock out the counter. A parry now releases that lock. The camera no longer resets an active bout on pointer-down.

### Verification

Run the following on the dev server at port 5247.

- `node scripts/verify-spar.mjs` checks a three-point win with keyboard and touch cuts, travel cancellation, both river crossings, fast uphill running, sprint release and five more poses. [Training pair](captures/swordsmith/action-students.jpg) · [Counter](captures/swordsmith/action-cut.jpg) · [Swimming](captures/swordsmith/action-crawl.jpg) · [Orchard sprint](captures/swordsmith/action-sprint.jpg)
- `node scripts/verify-sill-angles.mjs` pauses, strafes and rotates through five angles at three doors. At an oblique Sound Hall pose the camera exposed the empty space behind a hidden wall. The boom now keeps its eye clear of the cutaway and widens the view for the swordsman's topknot and feet. [Sound Hall return](captures/swordsmith/oblique-27-1.42.jpg) · [Inn porch](captures/swordsmith/oblique-0-1.42.jpg). These tests cover sampled angles. The rooms still use a separate rendering pass, so they cannot rule out every transition artifact.
- `node --test test/swordsmith-spar.test.js` checks guard and counter timing, misses, losses, grounded tree positions, dry bridge centres, the pass grade and finite bone transforms.
- `node scripts/verify-orchard.mjs` rotated the camera during a bout, confirmed the rival scored three points against an idle player and left with B. The first test used Escape, which the project settings intercept before the game. The on-screen button and keyboard shortcut both use B. [Storm over the orchard](captures/swordsmith/weather-cloud.jpg) · [Lanterns at the gate](captures/swordsmith/weather-gate.jpg) · [Rain on the river](captures/swordsmith/weather-stream.jpg)
- Angle review caught a solid mass of flowers between the camera and the runner. A proximity fade keeps the near view clear. Beyond 34 m, each bloom keeps its centre and tint but uses five triangles in place of twenty. Near shadows are limited to a 42 m radius. [Looking back through the trees](captures/swordsmith/action-lookout.jpg)

### Profiling the new route

Chrome 159.0.8154.110 headless, ANGLE Metal Apple M2, 2560 × 1440 on the local dev server. The [travel records](captures/swordsmith/travel.json) include the earlier full-detail run in `sparringBeforeLod` and the reduced distant geometry under high machine load in `sparringBusy`. The earlier build submitted 3,133,642 triangles at the pass. The revised build submitted 2,924,898. The busy run took 5,488 ms to initial readiness and up to 107 ms to the first callback on travel. There were 192 geometries and nine textures at the end of each circuit. Runs under different loads cannot establish the frame-time benefit of this change. Timings measure callbacks, not GPU presentation. No physical mobile device was tested.

The separate repeat in `sparringSolo` ran after the project checks ended. Initial readiness took 4,067 ms. The three circuits took 14–252, 31–84 and 28–79 ms per selection. JS heap at circuit end was 134.4, 123.3 and 137.5 MB. Each trip reached its target with an empty queue in one callback and matched the first triangle count. The hot spring took 252 ms on first selection. A single callback can still be slow.

The original sprint test used equal frame counts in each direction. Uneven frame rates moved the traveler from Z 38 to −41.49 and then only back to 22.85. The revised test walks to fixed coordinates instead. It runs to Z 7, returns to 37, then samples the rain route and both directions on the inn flight. It passed the route checks. The 16.67 ms budget remains unmet.

| Final 1440p sample | Frames | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Bell day | 12 | 50.0 | 66.7 | 66.7 |
| Bell dusk | 12 | 49.9 | 66.7 | 66.7 |
| Village sprint | 83 | 50.0 | 83.3 | 316.7 |
| Return sprint | 78 | 50.0 | 66.7 | 83.3 |
| Rain walk | 180 | 50.0 | 66.7 | 83.4 |
| Inn ascent | 86 | 33.3 | 50.1 | 66.7 |
| Inn descent | 92 | 33.3 | 50.0 | 66.7 |

A separate 90-frame check compared the same positions at two viewport sizes. Median / p95 in ms, including the active opponent, treading water and the [upper trail](captures/swordsmith/orchard-day.jpg). Viewports were tested in that order in the same Chrome session.

| Pose | 2560 × 1440 | 1920 × 1080 |
| --- | ---: | ---: |
| Blossom court (−8, −108) | 49.9 / 66.7 | 33.4 / 50.0 |
| River (34.3, 15) | 33.4 / 50.1 | 33.3 / 50.0 |
| Pass (48, −176) | 50.0 / 66.7 | 33.4 / 50.1 |

## Camera visibility and cherry pass follow-up

A Chrome draw trace on the pass found village woodwork, poles and the full cast still submitted outside the shot. Building batches now cover 40 × 48 m cells. Each sliding door stays in one cell with clearance for the moving leaves. A test opens every building in succession, checks the two moving panels and compares the closed matrices. Artisan patrols keep their own clocks while hidden. Far actors outside the view skip posing and instance uploads. Grass and distant crowns use their transformed bounds with margins for wind and camera movement. Near trees keep casting shadows behind the camera.

A close gate view revealed open wedges between the original trunk segments. The repaired trunk shares vertex rings through its bends. Rotated trees use one world wind direction. Branches, flowers and their shadows move in the same phase. Pink petals have warmer centers. The ridge still has visibly faceted peaks and the slope drops steeply beyond the gate. For repeat shots use the following player positions and yaw in radians.

| View | X | Z | Yaw |
| --- | ---: | ---: | ---: |
| [Morning ascent](captures/swordsmith/block-ridge.jpg) | 48.5 | −161.8 | −0.51 |
| [Side trail](captures/swordsmith/block-side.jpg) | 46.7 | −186.5 | 0.85 |
| [Return through the gate](captures/swordsmith/block-summit.jpg) | 47.73 | −192.7 | 3.46 |
| [Village dusk](captures/swordsmith/block-street.jpg) | 1 | 12 | 0.51 |

Chrome 159.0.8154.110 headless on Apple M2 via ANGLE Metal at 2560 × 1440. The [three circuits per run](captures/swordsmith/travel.json) compare the same 23 stops. Mean submitted triangles dropped from 3,030,781 in `beforeSpatialBlocks` to 2,117,291 in `afterSpatialBlocks` (30.1%). The pass went from 2,924,898 to 1,519,754. All 69 selections in the last run reached their coordinates with an empty queue in one animation callback. Repeated visits matched the first triangle count. The last run took 924 ms to readiness. Longest selection per circuit was 27, 23 and 22 ms. The preceding run (`beforeTrunkRepair`) hit 73 ms on first arrival at the training gate. First arrivals still vary. Circuit ends held 192 geometries and nine textures, with 114.8, 121.7 and 126.8 MB JS heap. Three circuits cannot rule out longer-term growth.

| Chrome route | Frames | Median ms | p95 ms | Max ms |
| --- | ---: | ---: | ---: | ---: |
| Village sprint | 206 | 16.7 | 16.7 | 50.0 |
| Return sprint | 200 | 16.7 | 16.7 | 16.8 |
| Rain walk | 180 | 16.7 | 16.7 | 16.8 |
| Inn ascent / descent | 179 / 177 | 16.7 | 16.8 | 16.8 |
| Active sparring | 90 | 16.7 | 16.8 | 16.8 |
| Treading water | 90 | 16.7 | 16.7 | 16.8 |
| Pass / side trail | 90 each | 16.7 | 16.8 / 16.7 | 16.8 |

The village, rain and inn routes preceded the trunk repair. The last four poses and travel repeat followed it. These are animation callback intervals on a lighter system load than the earlier 50 ms run. That difference prevents attributing the entire timing change to visibility work. No mobile hardware or other GPU was measured. Chrome also passed the guard and counter sequence with touch, two-way swim, pass sprint, and reversing through three doors across 15 camera poses. The loss and storm run passed before the trunk repair. Project checks passed with 288 tests, the existing bundle size warning and no audit findings.

## #59 • Alpine routes and cast study, 21 December 2026

- Kamikochi official visitor site, publication dates and individual photographers unknown. [Kappa Bridge](https://www.kamikochi.org/spot/kappa-bridge) gives an upstream view of forested shoulders, pale gravel, cold water and broken high ridges. [Taisho Pond](https://www.kamikochi.org/spot/taisho-pond) gives a lower, calmer waterline and layered mountain reflections. Apply the color relationships. The terrain and water speed are interpretations.
- Arxana04, [Morphora](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10), [StyleGuard inheritance](https://github.com/Arxana04/Morphora/blob/main/styleguard/standards/ALEX_CANONICAL_INHERITANCE.md), authoring snapshot accessed 21 December. Neutral front and side dimensions are from Alex V1 body_male_alex 1.0.0, humanoid_v1, 62 joints. SHA-256 5ef142680d4a3085b182e2996fb19767035a79c9ce681cf0ecd4f1eedd882266. Preserve source, six morphs and skinning offline. Use measurements for procedural clothes and stance. Original masked residents only. No actor likeness or StyleGuard certification inferred.

Plan in metres. Measure maximum change per metre west to east from (−20,−120) to (60,−120), then north from (48,−120) past the gate to (48,−220). Preserve fixed courtyards and bridge contact. Round narrow spines and extend the shoulder through the gate. Add moving current layers and evergreen silhouette breakup. Compare low river, lateral ridge, uphill and instructor views. Recheck scored counters and return trips under identical Chrome settings.

### Alpine route results

The gate's north side previously fell 5.08 m in a single horizontal metre. Its extended path now descends gradually. The largest one-metre change on X 48 from Z −120 to −220 is 0.53 m. The bell approach peaks at 0.85 m and the central training path at 0.83 m. Off-trail cliffs remain steep. The first two camera shots revealed a cedar in the path after the gate. The amended planting mask protects the lane and the view toward the west. A test walks all three segments against the streamed trunks.

- [West-facing break in the trees](captures/swordsmith/alpine-watershed.jpg) and [return through the gate](captures/swordsmith/alpine-return.jpg). Rounded spines, broader saddles and centered normals at shared cell edges replace the previous pointed ridges.
- [Amber Overlook](captures/swordsmith/alpine-cedars.jpg) and [swimming toward the bend](captures/swordsmith/alpine-rapids.jpg). Root flares, bark grooves, outer boughs at medium range, shallower sky reflection over gravel and moving foam seams. Reflections remain procedural.
- [Conversation at Blossom Pavilion](captures/swordsmith/alpine-instructor.jpg) and [sparring in Weaving Hall](captures/swordsmith/alpine-duel.jpg). The two students blink, alternate striking sides and react to a block. Short ribbons follow the blade transforms. Hit scoring uses reach and timing. Trails reset on pauses and travel.

Chrome 159.0.8154.110 headless, Apple M2 via ANGLE Metal, 2560 × 1440. The six views in `scripts/verify-swordsmith-alpine.mjs` ran for 90 frames each. Median 16.7 ms across the set, p95 16.7–16.8 ms. The Chrome suite also verified the timed 3–0 win using keyboard and touch, loss, cancellation, two-way swim, sprint to Z −184, and storm and evening transitions. The 15 oblique sill poses passed before the final student rig pass. No mobile GPU was tested.

[Travel evidence](captures/swordsmith/travel.json) includes `alpineBusyBefore`, `alpineFinal` and `alpinePoses`. Distant lanterns, poles, crest rings and stones use simpler silhouettes once the entire batch is beyond the detail radius. Forest bounds accumulate during buffer packing. Mean submitted triangles fell from 2,117,291 to 2,014,443 across the 23 stops. Final ready time was 1,064 ms. Each circuit matched first-visit triangle counts with no pending foliage after one callback, ending at 197 geometries and nine textures. Heap samples were 154.5, 121.6 and 128.6 MB. Worst callbacks were 36 ms at the summit and 22 ms in each warm circuit. The busy baseline had 115, 147 and 149 ms maxima under much heavier machine load. These timings cannot isolate the effect of the changes. Selection to callback does not measure presentation. The 16.67 ms budget is still exceeded on travel.

### Alex V1 authoring records

The project uses original residents with four fitted size profiles. The 18 residents and two students each have an independent Alex V1 studio configuration, using a lean foundation and separate morphs, head controls and compatible studio fitting garments. The studio garments are development assets. In-game embroidery, masks and costumes stay procedural. The shared protagonist assets are unchanged.

- Source [Morphora shared-types](https://github.com/Arxana04/Morphora/tree/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/packages/shared-types/src) and [asset registry](https://github.com/Arxana04/Morphora/blob/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/assets/registry.json), MIT, © 2026 Morphora contributors. Store the pinned male Alex GLB as `references/demon-slayer/alex_body.glb` and shared-types files `index.ts`, `portable.ts` and license under `references/demon-slayer/morphora/`. The local authoring dependency is Zod 3.25.76 under that folder only.
- On Node 24, `node scripts/fit-swordsmith.mjs` verifies the GLB digest and joint count, reads the six authored morph deltas and emits `alex-fit.json`. V1 lacks intermediate torso sections in the sampled surface. Garment widths bridge waist and collar. Measurements drive the procedural limb lengths, foot placement and garment dimensions. The renderer does not load the canonical skin or GLB.
- `node scripts/export-swordsmith-fits.mjs` creates 20 JSON files in the ignored Morphora cast folder. Each passed Morphora CharacterConfigSchema before writing and after reading. The local archive includes the license. These are experimental authoring configurations. The following review covers local GLB export and motion checks. Studio reimport, sculpt undo, full StyleGuard inheritance and independent visual approval remain unverified.

### Fitting and travel review · 21 December 2026

The local reference finder at `references/demon-slayer/character-images.html` covers 120 image links. The official US galleries from Aniplex of America and ufotable were accessed on 21 December 2026. Individual illustration dates and artists are unspecified. [Hashira Training](https://demonslayer-anime.com/hta/character/) and [Swordsmith Village](https://demonslayer-anime.com/sva/character/) cover costume silhouettes and facial framing. [Infinity Castle](https://demonslayer-anime.com/infinitycastle/character/), [Unwavering Resolve](https://demonslayer-anime.com/risshihen/character/), [Mugen Train](https://demonslayer-anime.com/mugentrainarc/character/) and [Entertainment District](https://demonslayer-anime.com/eda/character/) supplement the portrait and standing views. Some poses recur and back views are incomplete. No linked art is loaded by the game. The finder can package user-selected local files by character. Two images survived a Chrome ZIP export and byte comparison, including a folder name containing Unicode punctuation.

#### Offline cast

- The authoring tools use [Morphora's Alex inheritance standard](https://github.com/Arxana04/Morphora/blob/3c266e44414ebfb5ae30fb71573de05e0d5ffc10/styleguard/standards/ALEX_CANONICAL_INHERITANCE.md). StyleGuard 0.7.0 and its reference data are local to `references/demon-slayer/morphora/node_modules/@morphora/styleguard`. The academy shirt failed technical validation, including 299 out-of-range vertex colors. The charcoal and gakuran tops and trousers passed the technical gate. All three require review. On the pinned Alex body each flagged 105 samples across ten clips including self-contact. Skin contact was flagged on 15, 26 and 18 samples respectively. Missing skin regions limit clearance estimates. These source garment checks do not certify the assembled characters.
- Run `node scripts/export-swordsmith-fits.mjs` followed by `node scripts/assemble-swordsmith.mjs` with the local source garments and motion reports installed. The assembler verifies the body and garment digests, joint order and bind transforms. It preserves the canonical source and writes independent sculpted, tinted and clothed copies. All 20 models passed Khronos file validation with zero errors and warnings. Chrome loaded four skinned primitives with 62 joints per model. The local `swordsmith-morphora.zip` includes both MIT notices, configurations, rigs, hashes and source motion reports.
- The two students have mirrored three-second wooden sword exercises. The other 18 are rest-pose studies. `node scripts/verify-swordsmith-fits.mjs` samples the two exports at 120 Hz through Three.js in Chrome. Accounting for Alex's arm and hand scales reduced maximum palm anchor separation from 25 mm to 0.55 mm. This test does not measure individual finger or fabric contact. The live game uses its own procedural geometry, layered collars, facial contours and moving fringes. Its two-handed solver kept both anchors within 1 mm over 360 test poses.

#### Browser evidence

Chrome 159.0.8154.110 headless on Apple M2 via ANGLE Metal at 2560 × 1440. Six fixed views over 90 frames each yielded a 16.7 ms median and 16.7–16.8 ms p95. Additional 1600 × 900 checks covered [the ridge between lanterns](captures/swordsmith/fitting-ridge.jpg), [near blossoms and root contact](captures/swordsmith/fitting-trees.jpg), [the gravel bank facing the bridge](captures/swordsmith/fitting-water.jpg) and [a guard at Blossom Pavilion](captures/swordsmith/fitting-guard.jpg). The pass added blue snow gullies, moss on low slopes, finer petal contours, fading stamens and veins, reeds, downstream ripple shear and broken foam. Water reflections are procedural. The orchard view rose from 1.62 to 2.11 million submitted triangles with the denser near petals.

The forest now indexes shared tile references for named arrivals. Scenery shaders compile on the initial offscreen paint. [Travel results](captures/swordsmith/travel.json) under `alexFittings` cover three fresh launches with three 23-stop circuits apiece. Ready times were 965, 956 and 942 ms. All 207 selections cleared the queue in one animation callback. Each stop kept its submitted triangle count on return. The worst cold callbacks were 50, 23 and 33 ms. Warm maxima were 21–23 ms. Counts held at 200 geometries and nine textures. End-of-run JS heaps were 133.6, 135.4 and 133.5 MB. A previous run reached 71 ms at the training gate. Machine load varies and these callbacks exclude display latency. Travel still exceeds the 16.67 ms target. Mobile hardware is untested.

The Chrome suite covered keyboard and touch sparring, loss and cancellation, swimming both ways, sprinting to the pass, weather changes, stair reversal, conversation and a street return from each of 36 doors. The dedicated stair route climbed the inn to level two and returned on foot. The door sweep checked entries and exits at ground level.

### Training cast plan · 21 December 2026

The supplied character-references.zip contains 120 stills with source URLs in Sources.csv. The front and three-quarter portraits from Hashira Training (001–004 and 007–014) and Mugen Train (119) establish hair shapes, eyes, masks and collar colors. The rear panels and costume hems are interpretations. Use the Alex limb measurements and a procedural mesh per animated region. Place the eight active teachers on their existing practice marks, the four visitors in pairs on the gate avenue and the flame mentor on the meeting terrace as a non-story appearance. Keep a clear central lane. Verify each face, talk trigger, return trip, shadows, frame times and geometry counts.

### Training cast review · 21 December 2026

> On 23 December 2026 Morphora bodies replaced these 13 sculpted ones, and `export-swordsmith-corps.mjs` was removed. See the [cast plan](cast-plan.md#swordsmith-village-fighters). The notes and pictures below record the earlier version.

[Lineup at normalized heights](captures/swordsmith/cast-review.jpg) · [Tanjiro at the gate](captures/swordsmith/corps-tanjiro.jpg) · [Mitsuri in the orchard court](captures/swordsmith/corps-love.jpg) · [Gyomei in the mountain court](captures/swordsmith/corps-stone.jpg)

All 13 have unique dialogue entry points. The main four stand along the avenue between the first two courts. Rengoku appears by the meeting estate as an optional training encounter outside the story timeline. Eight teachers retain their replayable drills. The in-game models use Alex lower-limb measurements and original segmented Three.js geometry. The static poses have moving shoulders, head turns, blinking and breathing. They are stylized interpretations based on the attached stills. The shared traveler and student opponents retain their own rigs.

Run `node scripts/verify-swordsmith-corps.mjs` with the local server on port 5247. Chrome opened all 13 conversations, selected the first response and exited each. `node scripts/export-swordsmith-corps.mjs` exports the same 13 models for review with a four-second Conversation animation. Khronos validation reported zero errors and warnings. These copies use animated scene nodes and contain no full skeleton or combat clips.

Chrome 159 on Apple M2 at 2560 × 1440 recorded a median of 16.7 ms and p95 of 16.7–16.8 ms across the six fixed views. All 69 travel selections cleared in one callback with repeatable triangle counts. Maxima were 44, 20 and 21 ms. Resource counts held at 278 geometries and nine textures. Heap samples were 125.0, 126.5 and 126.0 MB. Cold travel remains over budget.

### Offline Alex garment follow-up

The original 20 studio fittings remain separate from the 13 in-game characters. Use StyleGuard's garment-fitting CLI with the male_lean preset and --relax on the three original garments, with output folders relax-charcoal, relax-gakuran and relax-trousers. Apply `node scripts/ease-swordsmith.mjs` to provide extra clearance at the shirt and trouser seat. Validate each ease variant with StyleGuard validate --motion --json into its motion.log before export and assembly. Retain the relaxed jacket. Full weight transfer and further relaxation regressed fit. The assembly check rejects increases in sampled skin contact, shorts contact, stretch, collapse and maximum edge ratio. The samples compare each garment with the reference body.

| Garment | Skin contact frames | Stretch frames | Peak edge ratio |
| --- | --- | --- | --- |
| Charcoal shirt | 15 → 14 | 56 → 52 | 9.349 → 7.329 |
| Gakuran | 26 → 22 | 61 → 57 | 8.948 → 6.983 |
| Trousers | 18 → 16 | 45 → 36 | 2.744 → 2.394 |

All three still require review. Self-contact persists in 105 of 105 samples per garment. The jacket has 633 implicated triangles compared with 629 originally. Fabric collapse and potential shorts breakthrough remain open. StyleGuard rejected a visibility mask, so the underlying body remains intact. The two exported practice clips retained a maximum palm anchor error below 0.55 mm in Chrome.

### Alex combat rebuild plan

Use the pinned Alex V1 neutral pose (62 joints), six body measurements and the supplied close-ups from the US galleries above. Rebuild body panels around the hip, spine and shoulder anchors, with independently weighted trouser knees, cuffs and haori hems. Use the fitted limb lengths for two-handed attacks, with the right grip ahead of the left. Check lowered guard, side cuts, block, stagger and foot recovery. Retain visitor positions and all 13 talk prompts. Inspect three-quarter portraits and moving third-person combat, run the StyleGuard CLI separately from glTF validation and distinguish body, garment and assembly results.

### Summit shrine and valley atlas

The gate stands at (−38, 32, 148), yaw π/2, on the western side of Charcoal Ridge. Arrival at (−33.5, 32, 148) faces west. From the kiln yard at (0, 142) follow the trail south six metres, then turn west before the cabin. The basalt path, lanterns and fourteen snow cedars mark the approach. The old street verge no longer reserves a gate clearing.

Press M or select Map to open the field atlas. The terrain uses the walking elevation grid and the travel pins use world X and Z. The teal ring shows position and heading. Indoors the map uses the exterior doorway. Outside the mapped 420 m square, coordinates replace the ring. Choose a numbered marker to preview, then use Travel, or choose a list entry directly. Return to the last nearby stop with the lower button. Return, M or Escape resumes play. Escape in the open world opens Settings.

### #59 cast and shrine verification

The 13 trainers and visitors use the local Alex V1 rest hierarchy, 62 joints, procedural skinned garments and a shared two-handed practice system. The browser generates its own meshes. The review exports in references/demon-slayer/training-cast.zip include the fitted Alex body, a conversation clip and three sword sequences sampled at 60 Hz per character. Static tracks are omitted. All 39 sword sequences retained upper and lower limbs, hands, feet and blade tracks. Khronos validation reported zero errors and warnings on all 13 exports.

The 13 master and 13 reduced body inputs passed the StyleGuard technical check and remain REVIEW_REQUIRED. These results cover bodies only. Inspect intersections at cuffs, elbows and hands on the assembled exports, particularly Giyu's elbow. The costumes and poses still need human art review. The shared training moves do not cover individual signature techniques.

With the local preview running, use node scripts/verify-swordsmith-corps.mjs to visit all 13 actors, converse, start sparring, guard and score one counter against each. A separate verify-spar run reached a 3–0 victory at Love. Use F to speak, Escape to close, B to start or leave, K to guard and J to counter.

Use ?realm=demon-slayer&gate=swordsmith then W to cross, or press Enter. Brackets cycle targets. The Chrome check in scripts/verify-swordsmith-shrine.mjs tests both transfer methods, day and night arrival, map suppression, return travel, Settings, the 390 × 844 layout and the uphill route from the kiln yard. It intercepts the destination request and checks the traveler slot. Loading the destination scene is outside this test.

All 40 focused tests passed. Three 24-stop Chrome circuits at 2560 × 1440 settled in one callback each with identical submitted geometry per stop and stable counts of 358 geometries and 29 textures. First callback median was 18 ms each round, p95 was 29, 20 and 20 ms, with maxima of 37, 22 and 21 ms. Shrine callbacks took 20, 17 and 17 ms. Reported JS heap was 216, 161 and 168 MB. Two runs were interrupted by reloads, so the final measurement blocked the local Vite WebSocket in the test browser. This is callback timing, not presentation time. See references/demon-slayer/atlas-{node,chrome,travel}.log.

### Historical street gate benchmark before relocation

Chrome 159.0.8154.110 on Apple M2 via ANGLE Metal at 2560 × 1440 measured 16.7 ms median and 16.8 ms p95 over 120 animation frame intervals each at the gate and during Love sparring. Three circuits of 23 stops settled in one callback each. First-callback median was 18 ms in each round, with p95 of 33, 21 and 22 ms and maxima of 42, 23 and 22 ms. This measures callback timing, not presentation. Counts held at 353 geometries and 22 textures, with reported JS heap of 164, 146 and 151 MB. Other hardware and sustained thermal performance are untested. Local evidence is in references/demon-slayer under rig-frames.log, rig-travel.log, corps-combat.log, shrine.log and shrine-{road,day,night}.jpg.
