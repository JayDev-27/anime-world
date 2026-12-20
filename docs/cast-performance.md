# Dialogue performance and frame pacing

17 December 2026 · [Opening route #28](https://github.com/JayDev-27/anime-world/issues/28) · [Animation #16](https://github.com/JayDev-27/anime-world/issues/16) · [Episode study](episode-one.md) · [Forest](forest-study.md) · [Village review](leaf-district-review.md)

The [next pass](episode-cast.md) uses the character reference archive supplied after these measurements.

## Comparison register

Viewed 17 December 2026. The episode attachment specifies dramatic intent. The previous uploads contain the Titan and five other models. These comparison links do not supply runtime assets or model geometry. Keep the three original performers from the episode study.

- [Hinata feature](https://naruto-official.com/en/news/01_1668), Naruto official editorial team, Masashi Kishimoto / Shueisha, December 2023. Front and profile story panels show different emotional beats. This is a manga retrospective, not a turnaround.
- [August celebration](https://naruto-official.com/en/news/01_2403), Naruto official site and Nijigen no Mori, August 2025. Promotional three-quarter portrait. The event costume is specific to this promotion.
- [Annie](https://shingeki.tv/season2/character/), Attack on Titan production committee, WIT Studio, undated Season 2 cast page. Front three-quarter portrait. The single expression gives no timing information.
- [Three.js expression example](https://threejs.org/examples/webgl_animation_skinning_morph.html), Three.js contributors, undated. Facial and body movements can be controlled independently. Keep all meshes and animation procedural.

## Original performance plan

    Front                   Profile                 Back
    brow pivot y .136       nose bridge z .12       crown follows head
    iris y .111             chin z .10              ribbon lags the turn
    mouth y .042            neck y 1.51 m           hips lead the step

Use local face coordinates in metres. Give the witness a decelerating entrance, a glance and a deliberate nod, the commander a measured gesture, and the fatigued survivor a transition to eye contact. Keep the same stage coordinates, hit zones, journal keys and traversal. Test expressions, foot motion and dialogue timing at different frame rates.

Use the default High preset, 2560 × 1440 Chrome, same checkpoint, camera and lighting. Compare the witness, survivor, briefing, rescue reaction and duel, plus two complete moving strikes. Baseline medians alone can hide uneven delivery. Check p95, mean FPS, stalls, heap and occlusion. Preserve native output, silhouettes, static shadows and dialogue legibility. Return all layer masks when the scene ends.

## Animation stills reviewed on 17 December 2026

These cuts informed the review of staging and sight lines. The linked pages do not give a publication date for the individual stills. Local reference copies stay outside the build.

- [Confessions](https://naruto-official.com/en/anime/naruto2/list/01_610), Naruto Official / Studio Pierrot, cut C236. A low side angle shows Hinata kneeling. Check whether the rescue camera separates the arms from the face. A single cut cannot establish the speed of the reaction.
- [Pain to the World](https://naruto-official.com/en/anime/naruto2/list/01_606), Naruto Official / Studio Pierrot, cut C217. High rooftop view of Tsunade. Useful for shoulder placement and posture, with little information about the eyes.
- [Episode 23](https://www.shingeki.tv/season1/story/episode_23.php), WIT Studio / Attack on Titan production committee, cuts 1 and 4. Group view and backlit profile of human Annie. Check how a small head turn reads at a distance. Lighting obscures surface colours.

## Visual review and timings

The witness slows before nodding and brings a hand to her chest. The commander punctuates the assignment with a measured gesture. The survivor lifts her gaze after the fight. Watch the eyelids and pupils before each turn. Lip shapes follow the displayed text at a fixed pace, so they will need new timing if the lines are voiced. The performers remain stylized original designs.

Run `npm run build`, then `SHOTS=/tmp/cast node scripts/profile-performances.mjs` and `node scripts/profile-strike.mjs`. Local Chrome 159.0.8154.107 on Apple M2, ANGLE Metal, default High, 2560 × 1440 drawing buffer. Each checkpoint reload samples 150 animation frame intervals after 1.2 seconds of warmup (350 ms for the duel). The linked 1440-pixel-wide previews follow each sample. Timing varies with performance, so poses may differ. The duel camera now centres the fight and the target follows the hand.

| Scene | Previous | Revised | Median ms, before → after | p95 ms, before → after |
| --- | ---: | ---: | ---: | ---: |
| Testimony | [60 FPS](captures/performances/before-witness.jpg) | [60 FPS](captures/performances/witness.jpg) | 16.7 → 16.7 | 16.7 → 16.8 |
| Forest road | [38.3 FPS](captures/performances/before-titan-5.jpg) | [60 FPS](captures/performances/titan-5.jpg) | 33.3 → 16.7 | 33.4 → 16.8 |
| Briefing | [60 FPS](captures/performances/before-request-0.jpg) | [60 FPS](captures/performances/request-0.jpg) | 16.7 → 16.7 | 16.7 → 16.7 |
| Rescue reaction | [48.1 FPS](captures/performances/before-plead.jpg) | [60 FPS](captures/performances/plead.jpg) | 16.7 → 16.7 | 33.4 → 16.7 |
| Duel | [33.6 FPS](captures/performances/before-duel.jpg) | [60 FPS](captures/performances/duel.jpg) | 33.3 → 16.7 | 33.4 → 16.7 |

The slowest revised checkpoint frame took 16.8 ms. Across two moving strikes, 188 and 189 frames became 210 each. Median stayed at 16.7 ms. The 95th percentile fell from 33.4 and 33.3 ms to 16.8 ms in both runs. Both still reached 33.4 ms on the slowest frame. JS heap after the revised strikes measured 155 and 163 MB. The five separate checkpoint readings ranged from 145 to 505 MB, subject to garbage collection. These samples exclude startup and do not establish sustained performance or memory use on long trips. Ultra, mobile and Windows remain untested.

Fixed outdoor cameras reuse colour and depth for distant scenery. Distant wind and changes to static lighting pause until invalidation. Actors, nearby foliage and sky remain live. Camera motion returns to normal rendering. Contact shading runs at half width and height with depth rejection, which can soften fine shadows. The extra colour and depth target costs about 44 MB while held, plus about 3.7 MB for contact shading at this resolution.

[Checkpoint baseline](captures/performances/before.json) · [Checkpoint revision](captures/performances/after.json) · [Moving strike baseline](captures/performances/strike-before.json) · [Moving strike revision](captures/performances/strike-after.json)
