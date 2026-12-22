# Hidden Sand frontier · #46

## Study and plan

[PR 86](https://github.com/JayDev-27/anime-world/pull/86), Mahi, December 2026. [Old approach](captures/sand/apron.jpg) and [pass](captures/sand/pass.jpg) show the vertical cut, flagged trail and clear central axis. Follow the [existing image register](sand-references.md) for the ring city. [Arches geological formations](https://www.nps.gov/arch/learn/nature/geologicformations.htm), US National Park Service, date uncertain, provides an erosion analogy for layered fins. Bed thickness, leeward color, far dunes and costumes are inferred, not measured. No runtime image assets.

    z  48   gate sentry
    z  53–313   paired cliff faces, keep gap(z) clear
    z 362   player at x 0, training arena to the east
    beyond former square   shared 8 m lattice, 256 m tiles

Concept section from the east, in metres. Sink the cliff toes below grade. Anchor platforms at 13 m and taper ledges toward the canyon floor. Use sediment bands, fracture seams and weathered plaster. Check arrival, up-pass, lateral, overhead, residence and moving market views, seam heights, camera reversals, dust and battle. Keep training separate from progression. Compare Chrome timings at 1440p.

## Local verification

Open `?realm=sand`. Use M then 1 for arrival, O for residence, T twice for a storm and F for flight. In flight use 1 for the approach, 2 for the pass and 0 for the aerial. Press K outdoors to start sparring, A/D to sidestep, B to guard and 1–3 to build three hits for 4. R starts a rematch once the result appears. K leaves the match. Verified victory with 70 health remaining, rematch and return. This is an optional encounter, separate from the raider quest.

Compared against the first captures, the cliff shader no longer moves the rock. The paired ridges have buried ends, fixed platform supports, erosion bands and flanking rubble. The elevated sand patch tapers to grade. The camera inspection covered [spawn](captures/sand-frontier/arrival.jpg), [approach](captures/sand-frontier/approach.jpg), [pass](captures/sand-frontier/pass.jpg), [residence](captures/sand-frontier/residence.jpg) and [skyline](captures/sand-frontier/skyline.jpg). Also checked [market](captures/sand-frontier/market.jpg), [walk](captures/sand-frontier/walk.jpg), [storm](captures/sand-frontier/storm.jpg), [cast](captures/sand-frontier/eclipse.jpg) and [impact](captures/sand-frontier/impact.jpg). The external panorama did not load directly in this session. The visual comparison used project captures and the existing study.

The four square barriers are removed. The desert streams on a shared height grid, with unchanged authored destinations. Very distant coordinates remain subject to floating-point precision. The atlas covers the authored area. Repeated travel and negative tile seams have automated coverage.

### Performance

[Production run](captures/sand-frontier/profile.json) using Chrome 159.0.8154.110, Apple M2 via ANGLE Metal, 2560 × 1440 at device scale 1. To repeat, run a Vite preview after building and pass its URL to `node scripts/sand-frontier.mjs`. The default output goes to the ignored references folder. These are browser animation frame intervals, not GPU timer queries.

| Sample | Frames | Median ms | p95 ms | Max ms | JS heap MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Arrival | 240 | 16.7 | 16.7 | 16.8 | 87.3 |
| Market | 240 | 16.7 | 16.7 | 16.8 | 76.3 |
| Walking | 240 | 16.7 | 16.7 | 16.8 | 82.6 |
| Storm | 240 | 16.7 | 16.8 | 16.8 | 86.4 |
| Duel | 240 | 16.7 | 16.7 | 16.8 | 94.7 |
| Return from duel | 90 | 16.7 | 16.7 | 16.8 | 80.4 |
| After repeat trips | 240 | 16.7 | 16.7 | 16.8 | 116.8 |

The table covers settled views and motion. A separate cold takeoff probe exposed one 183.4 ms frame. After limiting distant ring construction to six tiles per frame and revealing the horizon as each ring fills, the same probe recorded a 16.8 ms maximum for takeoff over 80 frames, 16.7 ms for landing over 80 frames and 16.8 ms for duel entry over 81 frames. No frame exceeded 25 ms in those three retests. The view distance expands during takeoff. No render resolution reduction was applied. Mobile, other GPUs, extreme-distance precision, uninterrupted long runs and GPU memory were not measured.

## Second pass

From the [approach](captures/sand-frontier/approach.jpg), paired bed silhouettes repeated too closely. Offset the erosion profiles, break the southern ends into buttresses and place a sagging rope crossing between the existing posts at z 254. Keep all spans above the walkable route. Test frontal and lateral views. For the [sparring ring](captures/sand-frontier/eclipse.jpg), preserve the four slots and controls. Differentiate wind blades, a fire wheel, rising glass and the eclipse. Use the opponent's current position for impacts, test dodging a second attack pattern and check a full rematch at 1440p.

The [second approach](captures/sand-frontier/review/approach.jpg) separates the silhouettes and the [arrival view](captures/sand-frontier/review/arrival.jpg) shows the crossing. This is an overhead watch bridge with no player access. The new ring encounter alternates sides and telegraphs a jumping quake every third strike. Evade it by moving to either edge. Health bars shrink toward the outside of the screen.

[Second production sample](captures/sand-frontier/review/profile.json) on the same hardware and settings recorded 16.7 ms median and 16.8 ms p95 across the seven views. No animation interval exceeded 25 ms in the 1,530 sampled frames. JS heap after backtracking was 122.6 MB. This is a short run and excludes loading and scripted waits.

Clicked all four techniques in Chrome while guarding. [Gale lance](captures/sand-frontier/review/gale.jpg), [Sun wheel](captures/sand-frontier/review/sun.jpg), [Glass thorn](captures/sand-frontier/review/glass.jpg) and [Eclipse](captures/sand-frontier/review/eclipse.jpg) all landed. Victory left 94 health. R restarted the match and K exited. The market courier was available after travel.
