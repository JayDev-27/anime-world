# Village training and weather

[Issue 46](https://github.com/JayDev-27/anime-world/issues/46) · 21 December 2026 · [Existing district plan](leaf-districts.md) · [Forest](forest-study.md)

## Study

Sampled twelve frames per clip, with dates in UTC from the post metadata. These views support composition and timing cues. They do not establish simulation rules or exact durations.

- Vlad Shumov, [20 Dec showcase](https://x.com/VladShumovv/status/2134704728944882167). Street-level glowing soles, cut to frontal hands, split reaction shots, high street axis and contrasting warm and cool attacks. [Browser entry](https://www.vladshumov.com/konoha), undated, viewed 21 Dec. Green gate frames a sunlit avenue, foliage has dark scalloped undersides. Only the entry screen was verified live.
- @andyautomates, [20 Dec overview](https://x.com/andyautomates/status/2134520338373300403). First-person palms against lanterns, pale trails around a turquoise core, roof debris and saturated orchard crowns. Third-person readability needs testing independently.
- @andyautomates, [20 Dec bonus](https://x.com/andyautomates/status/2134521171995406845). Low frontal view and side leap followed by expanding dust and fragments. Borrow the rhythm for landing feedback. No copied summon or footage.

## Build plan and concept projection

Keep the avenue and original courier scale. Concept side projection in metres, looking north from the market. All attack distances are design estimates.

    camera z36   courier z32   palm y1.3     practice seals z24 / 20 / 16
       2.4 m        1.78 m         --->       floating above street, no solid collider

Use a brief lens push on windup, shoulder and elbow extension, filament cage, fading wake and ballistic fragments. Trace the street footprint before release. Only practice seals score. Reset on cuts and leave saves, civilian actors and campaign rewards alone. Layer directional canopy tint and bark relief under moving weather, preserving seeded tree placement. Compare market idle, cast, flight, jump, forest and skyline. Test interruption, hit order, walls, jump recovery, return trips and 1440p Chrome frame intervals.

## Play review

Run the development server and open `/?view=market`. L places three seals down an open lane. Try U, O, U with a short wait for each recovery bar. The third impact cuts to a low angle when the lane is long enough. Move or turn to return immediately. Space produces a pair of sole trails. On compact displays tap the icons. Forms without compatible procedural joints do not expose the drill.

- [Before](captures/leaf-tempest/before.jpg) and [after](captures/leaf-tempest/after.jpg). Corrected the fixed button width inherited from the global HUD. The [compact check](captures/leaf-tempest/small.jpg) moved the controls out of the target line.
- [Charge](captures/leaf-tempest/windup.jpg), [impact](captures/leaf-tempest/impact.jpg), [finish](captures/leaf-tempest/finale.jpg), [return](captures/leaf-tempest/return.jpg). The first and second targets overlap down the centre line by design. Movement [cancels the shot](captures/leaf-tempest/skip.jpg). [Reduced motion](captures/leaf-tempest/reduce.jpg) skips both lens effects. Switching to the skyline during a cast hid the controls and cleared the effect.
- [Open sky](captures/leaf-tempest/sky.jpg) and [cloud cover](captures/leaf-tempest/cloud.jpg). Haze softens the reliefs considerably at peak cover. The approximately 72-second cycle changes cloud density, sun, fog and gust strength. Day and dusk remain selectable with T.
- [Summit thicket](captures/leaf-tempest/trees.jpg), [forest before](captures/leaf-tempest/forest.jpg), [after bark and vine pass](captures/leaf-tempest/grove.jpg), [moving jump](captures/leaf-tempest/run.jpg). The forest floor remains dark. Trunk texture differences are subtle under dense canopy. Trails resolve into separate diamonds on a fast ascent.

### Local measurements

Chrome 159.0.8154.110 headless with GPU enabled, Apple M2 via ANGLE Metal. 1280 × 720 CSS at device scale 2, 2560 × 1440 drawing buffer. Intervals between animation frames in milliseconds. Screenshots saved at CSS scale.

| Route | Samples | Median | p95 | Longest |
| --- | ---: | ---: | ---: | ---: |
| Market before | 90 | 16.7 | 33.4 | 33.4 |
| Market after three gate, overlook and market loops | 90 | 16.7 | 33.4 | 33.4 |
| Three casts with final shot and screenshot capture | 262 | 16.7 | 33.4 | 66.7 |
| Forest after moving jump at `?site=canopy` | 90 | 33.3 | 33.4 | 33.4 |

Sampled JS heap after each loop was 151.7, 149.2 and 146.6 MB. This excludes GPU allocations. The market loops preceded the final camera and forest changes. The drill sample includes capture overhead. The forest misses the 16.67 ms target consistently. No physical touch device, Windows or discrete GPU tested.

Local npm ci, npm run check (204 passing tests) and npm audit --audit-level=high passed. Vite warns about the Three.js chunk. This is outdoor practice only. The trace uses horizontal pedestrian clearance, so walls can block airborne casts. Pedestrians may walk through effects. No campaign damage, summons, persistent destruction or new rewards.
