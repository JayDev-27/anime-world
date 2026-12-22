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

## Counterattack pass · [#46](https://github.com/JayDev-27/anime-world/issues/46)

The official Naruto editorial team's [episode 224 overview](https://naruto-official.com/en/anime/naruto2/list/01_448) describes the airborne duel above the city. Their [anniversary retrospective](https://naruto-official.com/en/news/01_1287) describes a large summon countering a transformed opponent. Publication dates uncertain. [Keisuke Jinushi's sand column](https://naruto-official.com/en/news/01_1555), 17 August 2023, discusses compacted projectiles and defensive sand at close range. These sources establish action and scale. The attack timing, creatures, camera and material response below are original design choices.

Concept section through the market at x 0, z 10, in metres

    6.15    support rail
    4.8     lowest moving sail edge
    2.6     gliding hawk, folded primaries
    1.7     traveler eye line
    0       telegraphed impact circle

Use transformed cloth bounds with wind allowance and clearance from the ground. Layer dark carapace, brass armor and bright eyes over the moving enemy casts. Lock the aim before release, allow cover and interruption, and preserve one traveler with four powers. Break the facade outwards from the strike point before settling the shell, fragments and dust. Compare market takeoff, hostile cast and collapse from the same camera and repeat the 1440p route.

### Repeat checks

The original [market flight](captures/sand-patrol/hawk.jpg) carried the primaries behind the sail. The revised flight samples transformed cloth and rigid awnings, including the motion allowance. It reduces banking and folds the wings under cover. The first clearance experiment treated a sign beyond the wingtip as an obstruction and made the bird disappear. The final solver tries narrower spans and uses the current frame's animated bounds. The test checks the entire visible assembly against the streamed overhead geometry in 252 poses across both flight directions. Where even the pivot has insufficient room, the bird can vanish into its energy effect. This check covers awnings and flags, not every possible obstacle or camera angle.

Raider attacks lock the position marked by the red ring. The smaller moving marks show time until impact. Leave the circle, block with B, get behind solid cover, or land an attack to interrupt the cast. The original melee remains available at close range. The scorpion uses an articulated tail and closing pincers. The cobra lunges from its raised hood. Both are temporary hostile effects. Strike direction now controls the delay across the masonry, the ejected stones and beams, and the fall axis. A later concussion follows the initial breach. The original protection and restoration rules remain.

[Initial measurements](captures/sand-patrol/counter/initial.json) showed 66.6 ms median during both debris and crossing, with stalls up to 516.7 ms on other samples. The one-minute system load exceeded 70 during the run. The capture timed out waiting for the scorpion after a long barrage measurement. The repeat samples the warning each animation frame and uses shorter combat windows. It also limits uploads to active enemy instances and fades dust near the lens to limit overdraw. System load and timing changed between runs, so a comparison cannot isolate the effect of these optimizations.

The [repeat profile](captures/sand-patrol/counter/profile.json) on Chrome 159.0.8154.110, Apple M2 via ANGLE Metal at 2560 × 1440 recorded zero browser errors. The 60 FPS target remains open. Intervals are in milliseconds.

| Scene | Median | p95 | Maximum |
| --- | ---: | ---: | ---: |
| [Market flight](captures/sand-patrol/counter/hawk.jpg) | 33.3 | 66.6 | 283.4 |
| [Titan](captures/sand-patrol/counter/titan.jpg) | 33.4 | 83.4 | 133.3 |
| [Debris](captures/sand-patrol/counter/subsidence.jpg) | 33.3 | 33.4 | 66.7 |
| [Crossing](captures/sand-patrol/counter/ruins.jpg) | 16.7 | 33.4 | 50.1 |
| [Barrage](captures/sand-patrol/counter/barrage.jpg) | 33.3 | 50 | 66.6 |
| [Scorpion](captures/sand-patrol/counter/scorpion.jpg) | 33.3 | 33.4 | 66.7 |
| [Cobra](captures/sand-patrol/counter/cobra.jpg) | 33.3 | 49.9 | 50 |
| Intact street after guarding | 33.3 | 50 | 66.7 |

The repeat showed the hawk beneath the fabric, amber and turquoise attack countdowns, a visible [first breach](captures/sand-patrol/counter/fracture.jpg), then dust and settling masonry. The camera stays behind the traveler, who can obscure parts of a close summon. The measured attack windows are separate from the screenshots. The intact street follows a reload. The heap after backtracking was 135.6 MB. Other devices, GPU memory and prolonged play remain unmeasured. All 291 tests passed and npm audit reported zero vulnerabilities.
