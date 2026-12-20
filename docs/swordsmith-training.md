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
