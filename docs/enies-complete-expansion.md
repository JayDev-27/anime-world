# Enies Lobby expansion · [#58](https://github.com/JayDev-27/anime-world/issues/58)

## Survey and build plan

Base 0ac6980, 29 December 2026. One supplied concept sheet is available. Its cutaway is a design suggestion. No second sheet or character turnarounds were attached. The existing [frame register](water-seven-civic.md) covers the approach and overhead views. Additional story references reviewed on 29 December 2026, ONE PIECE.com editorial team, individual frame artists unknown:

- [Episode 272](https://one-piece.com/anime/272/) establishes rooftop combat at the courthouse. The synopsis does not specify roof dimensions.
- [Episode 302](https://one-piece.com/anime/302/index.html) links the flooded underground route to the bridge. [Episode 304](https://one-piece.com/anime/304/index.html) places combat in a bridge support. Treat the cutaway basement as an approach and leave room at the pier for the fight. Neither source establishes storey numbers.

Concept section in metres, looking west. World X equals 760 plus local X.

    Z    86     13    -36   -145…-177    -186…-226     -247     -262…-318.5    -382
         pier → gate → gate → courthouse → crossing → tower → rear bridge → shore
    Y   2.54                            ↗ 7.22 ↘
        0 sea                           side galleries
      -112 foam at the foot of the 114 m waterfall, radius 151 at Z -128

Keep the ivory and jade arcade, gold reveals, timber deck and mist. Derive deck boundaries and gallery heights from the dimensions used to build them. Keep the existing 0.2 m movement substeps and guard checks. Resolve stacked surfaces by foot height and clearance before choosing a floor. Preserve the sea-level swim path under raised decks. Blend sunlight along the railway and at sea without modifying local schedules. Check the pier, avenue, gallery stairs, both directions of train travel and the port at night before exterior work.

The existing route joins street collision in route.js and precinct.js to gallery elevations in steps.js. The separate room controller in access.js has local coordinates. The guard callback in justice.js is a second veto on walking. Camera framing and rendering visibility must remain independent of walkability. The bridge terrace is fixed and tower tiers are solid.

## Baseline

Half-metre four-neighbour flood from (762,86) with the sea-civic test bounds reached 123,119 samples, or 30,779.75 m². There are 44 civic room IDs, 84 door approaches and 30 destinations including Judicial Pier. The avenue, express and tide suites passed all 22 tests.


## Implementation and review

Changes preserve the existing transforms. The waterfall, gate centres, gallery endpoints and both crossings now share dimensions in maps/enies/layout.js. The sunlight field has a 175 m inner radius around the pier-to-shore axis and fades out at 330 m. At sea the coach position drives the blend. The world clock still drives shop schedules. The [night departure](captures/enies/expansion/train/departure.jpg), [daylit pier](captures/enies/expansion/train/judicial-pier.jpg) and [night return](captures/enies/expansion/train/return.jpg) show the same fixed time setting. Run node scripts/verify-enies.mjs against the production preview on port 5220.

A 0.2 m axis sweep samples supporting slabs using a 0.23 m step and 1.86 m clearance. The original street query still owns the horizontal footprint. Two gallery flights reach 7.22 m. The swim camera limits its boom against the rear deck's 0.926 m underside, with 0.14 m clearance. Unit tests cover stacked slabs and moving heights. No new stacked building has been connected to the avatar or camera yet.

### Night comparison

Chrome 159.0.8154.113, Apple M3, WebGPU, 2560 × 1440. Each row covers 90 animation frame intervals. Walk forward on the avenue and hold at the gallery. Times in milliseconds, median / p95 / maximum.

| View | [Before](captures/enies/expansion/before/timings.json) | [After lighting](captures/enies/expansion/after/timings.json) |
| --- | --- | --- |
| Judicial Avenue | 33.3 / 66.6 / 99.9 | 16.8 / 50 / 83.3 |
| Falls Gallery | 33.2 / 33.4 / 66.7 | 16.7 / 33.4 / 50 |
| Avenue return | 33.3 / 50 / 66.7 | 33.3 / 50 / 50.1 |

Launch overlay removal took 37.86 s before and 4.61 s after. Cache warmup and other workloads were uncontrolled. Sampled JS heap grew from 211 to 221 MiB before and 295 to 306 MiB after. These short runs cannot establish a leak or a speedup. Both missed the 16.7 ms target. GPU memory, draw calls, triangles, long sessions, M2 and mobile remain unmeasured in this comparison.

[Before](captures/enies/expansion/before/Judicial%20Avenue.jpg) and [after](captures/enies/expansion/after/Judicial%20Avenue.jpg) show the same avenue. At 23:00 the cream stone and green panels remain sunlit. At this baseline the courthouse still had a stepped green silhouette rather than the supplied triangular pediment. [Gallery comparison](captures/enies/expansion/after/Falls%20Gallery.jpg) shows the existing crossing.

## Expansion status

| Scope | Status |
| --- | --- |
| Local daylight at night, return to Water Seven by train | Complete and verified on the tested route |
| Shared layout, geography, floor-aware walking, camera clearance and visibility | Partially implemented |
| Gatehouses, upper floors, active locks and moving gate collision | Partially implemented. Watch routes and sliding gates verified. No complete gatehouse interior network |
| Named giant cast | Blocked pending supplied character material |
| Original giant guards | Partially implemented. Distinct articulated rigs, conversation and collision. No full combat or stair routing |
| Town expansion and rooftop circulation | Partially implemented. Three connected office roofs tested. Other roofs lack complete connections |
| Courthouse stairs and roof | Complete and verified for six levels and return |
| Courthouse chambers and exterior detail | Partially implemented. Central core accessible. Some wings remain solid |
| Moving drawbridge and bank controls | Complete and verified for raising, blocking and lowering |
| Tower F1–F8, B1 and roof circulation | Complete and verified on the stair routes |
| CP9 combat environments | Partially implemented. Paired rooms, service floor and underground arena. No scripted fights, full NPC paths, dynamic mirrors or wet-floor physics |
| Physical transfer passage, flooding, stair exits | Complete and verified on dry and high-water routes. Partial depth covered by simulation |
| Escape bridge, docks and boarding | Partially implemented. Hinge, escort and berth simulated. No playable ship-to-ship handoff |
| Offshore gates, currents and whirlpools | Partially implemented. Chrome tested controls. Simulated hull and swimmer clearance. No volumetric displacement |
| Security and evacuation | Partially implemented. Seven levels, patrol speed, dialogue and access change. No stair-aware fleeing AI |
| Buster Call, ships, alarm and aftermath | Partially implemented. Six stages and offshore effects. Fleet uses visual hulls and is not boardable |
| Damage, debris, fire and smoke | Partially implemented. Selected walls, barricades and cargo. Permanent shells, structural supports and many fixtures stay intact. No spreading fire |
| Save and developer reset | Partially implemented. Event, damage and mechanical choices persist. No saved player coordinates or moving-leaf transforms |
| Mechanical and alarm effects | Implemented but unverified by listening |
| Visual and performance verification | Partially implemented. 60 FPS target unmet. No mobile or M2 verification |

These are route-level results. Central floor plans and arena placement follow the supplied design sheet, with proportions adapted to the existing shells. Original separate interiors remain on their original addresses.

### Verification log

- npm ci and npm audit --audit-level=high passed with zero vulnerabilities. npm run check passed with 792 tests, lint, type checks and build. Some unrelated test actors fell back after fetch failures. Vite warned about chunks above 500 kB.
- scripts/verify-tide.mjs passed on the daylight build across the piers, shore and remaining destinations. The later footing change has separate Node coverage. scripts/verify-enies.mjs passed a night train round trip.
- verify:interface passed both backends. The first water and renderer checks timed out or had insufficient frames. Their scripts passed on isolated retries. verify:motion failed twice at scripts/verify-motion.mjs line 56 waiting for the Naruto market jump button to become disabled. Cause unresolved.
- [Two portal laps](captures/enies/expansion/portal.json) at 1080p on battery with Low Power Mode enabled reached 25.19 and 28.72 FPS at Enies Lobby. Both medians were 33.3 ms. P95 was 83.2 then 50.1 ms. The first lap had one interval above 100 ms. Peak draw calls were 1,091 with up to 4,348,151 triangles. Tracked GPU allocation was 258.26 MiB. This is renderer accounting, not total device usage.
- [First instrumented 1440p run](captures/enies/expansion/profile-incomplete.json) measured six intervals over 100 ms on the avenue and timed out selecting the return destination. Do not pool these submitted-frame measurements with the initial animation-frame comparison.
- [Completed 1440p retry](captures/enies/expansion/profile.json) via node scripts/verify-enies-profile.mjs measured median / p95 / maximum in ms of 33.4 / 50.1 / 83.3 on Judicial Avenue, 33.3 / 50 / 50.1 at Falls Gallery and 33.4 / 66.7 / 116.6 on return. One return frame exceeded 100 ms. Peak geometry was 2.59 million triangles. The gallery took comparable time with fewer draws, so geometry counts alone cannot establish the cause.

### Phase 1 follow-up plan · layered movement

Concept section for the unillustrated reverse of the first arch. Keep the gate guards at local X ±3.62. At X ±18, climb from Z −10 to 2 over 30 half-height stone risers (0.18 m rise, 0.4 m run). The landing at Y 7.94 extends to the rear wall above an open ground route. Use ivory treads, teal stringers, gilded rails and recessed stone supports. Test ascent, side contact, jumps under the stairs, the camera below the landing, reverse descent and return from the gallery. No source establishes these stair dimensions. The two observational decks are original additions.

The [East Watch Stairs](captures/enies/expansion/levels/ascent.jpg) are a new destination appended after the existing IDs. The indexed movement sweep retains the current floor on either terrace and clips a jump against the first overhead slab. In Chrome, eye height reached 9.63 m on the [landing](captures/enies/expansion/levels/landing.jpg) and 4.23 m on the [same ground route below](captures/enies/expansion/levels/under.jpg). The original inner test route intersected the tree at X 15, Z −7. The route now passes the outer stringer and under the bridge without clearing that tree. Run scripts/verify-enies-levels.mjs on the production preview. Tests cover both sides, ceiling, rail, steep slope rejection and landing from a fall.

Tower footings now have four courses of limestone ledges below the promenade. Distant circular ornaments and cone batches have lower tessellation. [Repeat profile](captures/enies/expansion/levels/timings.json) on Apple M3 WebGPU at 1440p measured 33.35 / 50.1 ms on the avenue, 33.3 / 66.7 ms at Falls Gallery and 33.4 / 66.7 ms on return. The 60 FPS target remains unmet. No intervals exceeded 100 ms. The 795 tests, lint, type checks and build passed.

### Phase 2 plan · gate controls and town roofs

The [official episode register](https://one-piece.com/anime/index.html?category=enieslobby&page=4&sort=desc) (ONE PIECE.com editorial team, checked 29 December 2026, episode 266) distinguishes the second gate. It supplies no mechanical dimensions. Keep gate planes at +15 and −36. Two opposing brass-bound leaves slide into the stone at each opening. Door travel, lateral clearance, camera limits and pinch protection use the same gap. Put controls beside each opening. The existing bypasses must stay available.

Use the existing barracks coordinates and gable slope 5.52 / width. Check the tile plane, crest, chimney and dormer at foot level. The flat office roofs at local X 39, Z −80 and −102 rise three metres between cornices. Add a timber flight set into the parapets and access ladders on the outer faces. Preserve the address and front threshold of each building. Compare street and high views and walk in both directions. The supplied terrace view informs the terracotta colour and balustrades, not the roof plan.

Phase 2 route results. The [main arch](captures/enies/expansion/roofs/main-open.jpg) and [island arch](captures/enies/expansion/roofs/island-open.jpg) opened and were crossed in Chrome. Locked, partially open, occupied and damaged transitions have unit coverage. The original guards remain stationed away from the leaf sweep. [Courthouse approach](captures/enies/expansion/roofs/courthouse.jpg) retains both clerk doors. A deep triangular pediment and eight fluted columns now stand in front of the upper tiers. Both tower faces have stepped corner pilasters.

Select Dispatch Ladder and use F. Follow the [first rooftop](captures/enies/expansion/roofs/roof.jpg) north along the east side of the loft. Cross the wooden flights to the [middle](captures/enies/expansion/roofs/middle.jpg) and [upper](captures/enies/expansion/roofs/high.jpg) offices. Descend the second ladder with F. The Chrome route measured eye heights of 15.62, 18.63 and 21.63 m, returning to 4.23 m. The ladder uses the existing climbing view and traversal animation. Hand contacts have not been verified. Sloped roofs are available from flight. Only the three specified offices are linked by stairs. Their IDs and both civic addresses are unchanged. The full set of sloped roofs has not been tested individually.

### Phase 3 plan

Keep the 40 m judicial crossing centred on Z −206. Two 20 m timber leaves pivot around the existing stone ends at −186 and −226. Fit iron spines, hinge collars, capstans and stay cables. Use a 5.5 s throw, occupancy interlock and controls on both banks. Keep the original rail and mast elements with the moving spans. Check closed and raised return routes, camera and obstruction against the live transform. The split is an original interpretation of the sheet's single raised span.

Retain the existing arch corridors at the courthouse and tower. Build physical stairs, continuous landings, rooms and roof slabs with the same spatial index as the gate terraces. Keep civic door IDs and the gallery stairs. Validate ascending and descending walks at the same X/Z on each level and check the bridge controls after returning.

Bridge verification. From Tower of Justice on the route menu, step back toward the courthouse and right to the brass winch and press F. The [raised deck](captures/enies/expansion/bridge/raised.jpg) stopped the traveler at Z −185.53. After lowering, the traveler reached Z −229.27 and [returned to −184.67](captures/enies/expansion/bridge/returned.jpg). Unit tests check the moving panel at 20, 60 and 144 steps per second. The occupancy check watches the traveler. The current guard routes do not cross this span.

Interior section. Use X 8.15 and 10.95 for the paired stair axes. Both leave a shared landing at local Z +6.8 and turn at −6.8 relative to the courthouse (−161) or tower (−247). Each run is 10.8 m long. Tower floors rise from 2.56 through 14, 23, 32, 41, 50, 59, 68 and 78.87 m. The courthouse uses 2.56, 12, 20, 28, 37.4, 47.1 and 56.81 m. These are designed heights. Keep the main public corridor and door addresses. The rear tower to basement connection is reserved for the escape route.

Basement detail plan. The west stair at X −9 descends from Z −241 to −252. Keep the west civic doorway at −245 on the main passage. The vaulted lower floor at Y −3.46 reaches the first support of the Bridge of Hesitation. A second stair at X −3.66 rises to Z −274.5, before the waterfall edge. Cut the real slabs around the two stairs. The eastern bridge lane and the original swimmer route outside the falls must remain open. The enclosed part of the service route ends before the falls rather than passing through the falling water.

### Vertical circulation and B1

East stairs use two 10.8 m flights and an intermediate landing per level. Court elevations in metres are 2.56, 12, 20, 28, 37.4, 47.1 and 56.81. Tower elevations are 2.56, 14, 23, 32, 41, 50, 59, 68 and 78.87. The existing public passages serve as F1. Rear windows, layered pilasters and lights frame a central room on each upper floor. The galley, paired bath and training areas, paired stone and timber halls and B1 provide arena space. These areas do not script named boss fights.

Chrome descended from Justice Stairs at X 751, crossed the vault at Z −255 and emerged at X 756.47, Z −276.1. The return eye height matched 4.23 m. The stair simulation covers both buildings and tests the paired rooms with their fixtures present. See [the courtroom](captures/enies/expansion/halls/tribunal-1.jpg) and [the dry vault](captures/enies/expansion/halls/vault.jpg).

A Chrome sprint reached the roof but stalled at world X 766.53, Z −152.86. A turret blocked the exit lane at the parapet. Moving its centre from 7.48 to 4.02 m off the building centreline cleared the path on the rerun. The new test includes the turret even without a renderer. The [roof](captures/enies/expansion/halls/tribunal-6.jpg) and [archives](captures/enies/expansion/halls/tribunal-3.jpg) are taken from the stair entrance.

Tower combat uses the same floor query as walking for strikes. B1, the roofs and the paired rooms have separate breakable IDs and collision. Hits crack an object, then replace it with low debris. Damage tests exercise the state and collision, not a complete fight.

### Escape and ocean plan

Keep the axial view clear from Keep Shore. Put transfer berthing east of the axis, the water control west of the tower hall, and paired leaves at Z −460 with a clear 50 m shipping lane. Use the same gate aperture for swimmers, hulls and riders. Test both travel directions under flood, the gate interlock, and current strength beside each leaf. Stage the event only via an explicit developer control. Preserve normal patrol IDs and provide an independent reset.

### Operating the escape route

Use F on the west side of Justice Stairs (751, −240) to cycle dry, shallow, partial and deep flooding. Water rises at 0.88 m/s. The high setting retains breathing room. The avatar uses the ordinary dive state, stroke movement, camera and pose. Approach either sloping stair to regain footing. The first deep-water capture showed an arch across the swimmer. The revised springline reserves space for the camera below the arches.

The Bridge of Hesitation has two hinged 6 m sections. F at (764, −286.5) or (764, −302.5) toggles them. Continue north to Keep Shore and use F beside the control to move the sea gates. [Closed](captures/enies/expansion/escape/closed.jpg) and [open](captures/enies/expansion/escape/open.jpg) show the same viewpoint. A berth at (782, −393) connects to the timber pier at X 775, using the original ship's starboard gangway. The ship must be sailed there. The central outflow and paired vortices respond to aperture, with local drift on the swimmer, mount and keel.

The focused sea and Enies suites passed 111 tests. The original verge test now permits the timber dock footprint and checks another 18 metres offshore. The berth, gate closure interlock, hull passage and changes of depth have simulation coverage. A complete boarding voyage from Water Seven remains unverified.

The second Chrome run showed the [swimmer and exit](captures/enies/expansion/escape/vault.jpg) unobstructed at the high setting of 3.18 m. It tested the [raised](captures/enies/expansion/escape/span-1.00.jpg) and [lowered](captures/enies/expansion/escape/span-0.00.jpg) leaves, crossed the joint and swam back. The corrected tower run reached every level including [the roof](captures/enies/expansion/halls/justice-8.jpg), returning to 4.23 m at Justice Stairs. Reducing the footprint of the training room cabinets made the turn at F5 usable.

### Island Watch

Brass and Sorrel are original gatekeepers designed for this project. The reference shows the gateway and no character designs. Their hip heights are 3.65 and 4.46 m above the road, with 3.84 and 3.12 m shoulders. The rigid bone hierarchy connects head, chest, arms, wrists, thighs and boots. Each patrol stays at local X ±7 near Z −25.5 and stops for visitors. Use T near either guard. Impacts escalate suspicion, alert and lockdown, then the watch stands down. Manual locks survive stand-down. The original patrols speed up during alerts and change the directions they give visitors. Non-watch residents are hidden during lockdown. They do not navigate a physical evacuation route.

### Event plan

Use a developer URL flag and separate trigger and reset keys. Store phase time, mechanical targets, individual lock choices and damaged assembly IDs in a versioned local snapshot. Keep an earlier snapshot for recovery. Use authored damage, emissive flame, pooled smoke and moving ships east and west of the waterfall. Verify reset after reload and preserve the original normal entry when the event has never been requested.

### Buster Call and recovery

Open the Water Seven realm with `?realm=water-seven&stop=enies-lobby&eniesDev=1`. Press B to trigger the event while exploring the island. Press R to return to Judicial Avenue and reset island changes. Both keys require the developer flag. The event takes 49 simulation seconds to pass through warning, siege, damage and evacuation into aftermath. Leaving the island pauses progression. A fresh session without saved island data is peaceful.

The version 1 record at `aw:enies:world` stores the phase, elapsed time, manual locks, mechanical targets, escort distance, flood setting and damage by ID. The previous record guards against unreadable data. Unavailable storage leaves a session-only simulation. The existing train station selection remains separate. A normal reset clears the backup and restores the original collision and controls. The existing audio mixer gates the synthesized mechanism and alarm effects.

Chrome opened [Brass's conversation](captures/enies/expansion/watch/brass.jpg), started the event, reached [damage](captures/enies/expansion/watch/damage.jpg) and [aftermath](captures/enies/expansion/watch/aftermath.jpg), reloaded the aftermath and verified [reset](captures/enies/expansion/watch/reset.jpg). Run EVENT=1 node scripts/verify-enies-watch.mjs. The first effects pass used many similar smoke shapes. The second batches the cones, smoke and debris into three instanced draws and reduces red light intensity.

### Final profile and regression evidence

[Raw 1440p profile](captures/enies/expansion/final-profile.json) on Apple M3, Chrome 159.0.8154.113 WebGPU, 2560 × 1440, 90 intervals at each location. Launch overlay removal took 5.449 seconds. The sequence uses the same night clock and route as the earlier measured build.

| Location | Median ms | p95 ms | Max ms | Peak draws | Peak triangles | Heap MiB | Renderer MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Judicial Avenue | 33.3 | 50.1 | 83.3 | 737 | 2,715,000 | 168.0 | 299.5 |
| Falls Gallery | 33.3 | 33.4 | 50.1 | 253 | 1,949,597 | 188.4 | 316.2 |
| Avenue return | 33.4 | 66.6 | 116.7 | 742 | 2,736,656 | 178.8 | 316.2 |

The return had one interval above 100 ms. The 16.7 ms target is unmet. The avenue peak increased from 591 draws in the initial traversal profile to 742 on return. The gallery submitted fewer draws at a similar median, so these measurements alone cannot separate GPU, submission and display pacing costs. The renderer reports tracked resources only. A single return cannot establish long-session memory stability. No direct GPU residency, M2 or mobile data is available.

The final npm run check passed type checking, lint, 815 tests and the production build, including the additional boarding and escort tests. The audit reported zero vulnerabilities. Vite still reports chunks larger than 500 kB. The transfer test boards at Dock One, moves across the deck to the helm, starts sailing, then positions the ship off the new berth for the final approach. It verifies mooring, disembarking onto a walkable surface and returning over the gangway. It skips long-distance steering.

### Escort and return checks

At Justice Stairs follow the street north to (764, −258). Use F at the escort post to begin prisoner transfer. Two guards and a prisoner follow the bridge, pass through the keep and turn east to the pier. They pause for the player, a conversation, lockdown or an open span. The original interlock included the waiting area and stopped the leaves from lowering. The new integration test advances the party in 1/30 s increments, checks pavement at every station and verifies that the operator can lower the empty bridge but cannot lift it under the party. The escort ends on the pier. Transport beyond the dock is available to the player only.

The repeated night train test on the event build passed with Water Seven at night, the judicial pier in daylight and Water Seven at night again. The performance run and train verification precede the last escort and particle colour adjustments.

Chrome started [the transfer](captures/enies/expansion/watch/escort.jpg) at the rear post and observed the escort entering the crossing. The next dialogue check timed out during a busy run. The script now waits for the named interaction prompt before sending the talk key.

The rerun reached the named interaction and opened Brass's conversation. A [Cliff Garden view](captures/enies/expansion/watch/fleet.jpg) shows the fleet beyond the falls. The first WebGPU instancing pass rendered the flames white because the warning frame compiled before the instance colours existed. Creating the colour attribute before that frame restored warm reds and yellows in the damage view. Fire still has a noticeably angular silhouette.

The [shoreline run](captures/enies/expansion/shoreline.txt) passed the alternate landing, all three swim returns and visits to the existing civic stops. The log contains no separate room entries, so it does not prove every original room loads. Untested scope also includes long-session play, device-specific audio, exact animation foot contact, every possible flight landing and a real-time end-to-end sea voyage.

The [combined Chrome rerun](captures/enies/expansion/watch/route.txt) passed all event stages, restored the aftermath on reload and returned to normal on reset.
