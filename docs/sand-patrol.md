# Hidden Sand · village patrols · #46

## Reference and plan

The [official retrospective](https://naruto-official.com/en/news/01_1308) by the Naruto editorial team covers a village-wide aerial threat and defensive action. [Kazekage office study](https://pt.quizur.com/trivia/voce-conhece-naruto-naruto-shippuden-RDzx) and [village panorama](https://id.naruto.wikia.com/wiki/Sunagakure) were identified via web image search. The exterior framing, slit windows, roof rail and relationship between the central dome and surrounding drums inform the procedural treatment. These are secondary reproductions. Image authors and publication dates unverified. [Existing study](sand-references.md) and [previous local views](sand-frontier.md) are the baseline. The patrols, creatures, collapse timing and private interiors are original interpretations.

    Residence   0, -500    radius 28 m
    Market      0,   10    both rows of shops
    Gate        0,   49    northbound patrol
    Amber Well -260,505    water at local z -1

Keep the 450 surveyed sites and original numbered destinations. Audit walk-up entrances at body clearance, subdivide movement and query the same terrain for the chase camera. Use stable building IDs to remove damaged masonry and its collision together. Keep essential quest landmarks and occupied bridges safe. Pool debris and effects. Test the gate, market, residence, residential doors, flight, summoned attacks, debris recovery and camera movement on the same 1440p route.

## Play and review

Press M and then 3 to travel to the [market](captures/sand-patrol/market.jpg). Face a patrol or wall and choose 1 Wind cutter, 2 Meteor, 3 [Storm hawk](captures/sand-patrol/hawk.jpg) or 4 [Earth titan](captures/sand-patrol/titan.jpg). Hold B to guard, or move out of the red circle during the windup. The outdoor health pool recovers away from danger. The K duel remains separate.

The 52 patrols simulate nearby movement within 90 m on each axis. Distant survivors sleep. Defeated enemies return after 55 seconds of outdoor simulation once their spawn is clear. A [direct strike](captures/sand-patrol/fracture.jpg) can break one of 379 structures. Summons can also collapse adjacent buildings. The remaining 71 include protected landmarks, bridge supports and service sites. Six simultaneous collapses share 900 fragments and 180 dust sprites. [Ruins](captures/sand-patrol/ruins.jpg) rebuild after 32 seconds once the traveler is more than 14 m beyond the original footprint. Damage resets on reload.

Use E at a marked door and Q to return. The 347 private doors reuse four furnishing themes. The 60 public doors include the [residence](captures/sand-patrol/residence.jpg) and its [hall](captures/sand-patrol/hall.jpg). The 42 original shops and homes and the archive remain walk-in sites. Automated checks covered each approach and door selection, entry through the original wall openings, high-speed approaches, guard and dodge timing, cliff interception and restoration. A separate construction pass checked the initial camera position against furniture for all 407 room transfers, with text rasterization stubbed. Full manual room-by-room inspection remains untested.

The first market capture showed a buried hawk and the titan hidden by a sail. Clamping the departure animation, moving the titan toward the near side of the facade and sliding the camera sideways cleared the bodies in the repeat pass. Overhead cloth can still overlap wing tips. The [home approach](captures/sand-patrol/home.jpg) retains the narrow canyon through the rim. At [Amber Well](captures/sand-patrol/well.jpg) an initial shader compile error was corrected using the view transform. The [close view](captures/sand-patrol/water.jpg) shows the open center, bucket and moving ripples.

## Verification

Run `npm run check`, serve the production build and run `node scripts/sand-patrol.mjs http://127.0.0.1:5239/ docs/captures/sand-patrol` with the preview URL. The [recording script](../scripts/sand-patrol.mjs) measures browser animation intervals with Chrome at device scale 1. The [profile](captures/sand-patrol/profile.json) includes draw counts and heap samples. Loading, intervening screenshots and travel transitions are outside the timed windows. This short run cannot establish sustained performance, GPU memory use, or mobile behavior.

Chrome 159.0.8154.110 on Apple M2 with ANGLE Metal, 2560 × 1440.

| Sample | Frames | Median ms | p95 ms | Max ms | Over 25 ms | JS heap MB |
|---|---:|---:|---:|---:|---:|---:|
| home | 150 | 16.7 | 16.7 | 16.8 | 0 | 133.7 |
| debris | 120 | 16.7 | 16.7 | 16.8 | 0 | 136.9 |
| crossing | 135 | 16.7 | 16.8 | 16.8 | 0 | 119.4 |
| well | 120 | 16.7 | 16.8 | 16.8 | 0 | 144.1 |
| backtracking | 150 | 16.7 | 16.7 | 16.8 | 0 | 141.3 |
| meteor | 120 | 16.7 | 16.8 | 16.8 | 0 | 139.8 |
| hawk flight | 135 | 16.7 | 16.8 | 16.8 | 0 | 133.3 |
| titan strike | 150 | 16.7 | 16.8 | 16.8 | 0 | 130.2 |

The production run reported 0 console or page errors. The full check passed 282 tests. The separate campaign travel check passed and npm audit reported zero vulnerabilities.
