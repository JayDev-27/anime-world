# Annie and the Market Street impact

17 December 2026 · [Opening milestone #28](https://github.com/JayDev-27/anime-world/issues/28) · [Previous captures and register](street-rescue.md). The owner's supplied opening at 36.4 seconds is the primary design reference. It shows a center part, a narrow brow, cheek lines, pale tendon bands on dark red, rim light and steam. The existing rescue has stiff legs, a linear strike, translucent polygon smoke and a grid of cubes for the wall.

## Reference views

Reviewed on 17 December 2026. TV anime official site, Hajime Isayama / Kodansha / Attack on Titan Production Committee, posting dates unlisted. [Episode 17, cut 1](https://www.shingeki.tv/season1/story/episode_17.php) supplies an oblique running silhouette with opposing shoulders and hips. [Episode 24, cut 3](https://www.shingeki.tv/season1/story/episode_24.php) shows the low-angle face, swept hair, dark cheeks and highlights. [Episode 25](https://www.shingeki.tv/season1/story/episode_25.php) gives urban action context, with limited evidence of foot placement. No web imagery ships. [Homecoming](https://naruto-official.com/en/anime/naruto2/list/01_445) and the [village study](hidden-leaf.md) inform wood, plaster and tile. No reference establishes the rescue choreography.

## Concept study and plan

Original side elevation, metres, +Z toward the camera. Dimensions are inferred.

    8.1   head   → gaze down and forward
    6.7   shoulder → bent elbow → sweeping fist
    4.4   pelvis                            plaster on lath
    2.2   knee                   intercept  × fracture
    0     rear foot   planted foot          sill
          z 6.6       8.7        11.74      12.25

Keep the existing stage bounds and checkpoint IDs. Fit articulated knees between pelvis and planted ankles, coordinate shoulder turn, forearm rotation, hair lag, contact and recovery from a single clock. Add a close reaction view on recognition. Keep reduced motion on a stable wide lens. Fracture the right wall at X 3.55 with irregular fitted cells, contrasting broken edges, a load-bearing timber frame and gravity-driven chips. Replace identical flames with animated procedural fire and turbulent smoke. Compare street, approach, contact and impact, check joint lengths, timing, debris settling, retry, scene disposal and the Sage transition. Profile two moving rescues in Chrome at 1440p and keep the previous matched skyline baseline for the unchanged exploration scene.

## In-game review

The [original windup](captures/street/windup.jpg) and [impact](captures/street/contact.jpg) are the starting points. The new [recognition shot](captures/strike/face.jpg) shows the eyes and fringe. Compared with the initial revision, the irises now sit farther apart and the brows are less steep. From the [street](captures/strike/approach.jpg), Annie braces and closes the fingers of her free hand. The [wide view](captures/strike/windup.jpg) pulls back to keep the raised fist visible. The [jump](captures/strike/jump.jpg), [interception](captures/strike/contact.jpg) and [flight](captures/strike/flight.jpg) share one clock. Reduced motion skips the recognition push and camera shake.

Compare the [old wall](captures/street/wall.jpg) with the [new fracture](captures/strike/wall.jpg) and [fall](captures/strike/fall.jpg). Radial breakup exposes lath behind the plaster. Lower dust opacity keeps the traveler visible as fragments settle. The [village skyline baseline](captures/street/after-skyline.jpg) remains a separate exploration view. There are no changes to exploration terrain or buildings in this pass.

## Performance

[Before](captures/strike/before.json) and [after](captures/strike/after.json) on Chrome 159.0.8154.107, Apple M2 via ANGLE Metal, 2560 × 1440 drawing buffer. Run `npm run build && node scripts/profile-strike.mjs` with Google Chrome installed. Each run loads the plea checkpoint in a fresh document, advances to the jump, triggers Space and samples animation frame intervals through the 3.55 second impact sequence. Captures were taken separately at 1440 × 810.

| Version | Frames | Median ms | p95 ms | Longest ms | JS heap MB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Before 1 | 185 | 16.7 | 33.3 | 33.4 | 131.5 |
| Before 2 | 184 | 16.7 | 33.3 | 33.4 | 148.8 |
| After 1 | 178 | 16.7 | 33.4 | 33.4 | 147.0 |
| After 2 | 179 | 16.7 | 33.4 | 33.4 | 158.5 |

Both matched runs missed some refreshes and the new version delivered fewer frames. A separate development run with another Chrome test running reached 50 ms. These short samples cannot establish sustained 60 FPS or long-term memory stability. No Windows, discrete GPU or physical mobile benchmarks were taken.

## Scope and checks

The shot is a stylized interpretation of the supplied film. The breakaway wall and choreography are specific to this rescue. The civilian and traveler stunt rigs are temporary. The final traveler models remain with the collaborator. The motion tests cover planted feet at 24, 60 and 120 Hz, reach, interception and hand reset. Additional tests check repeatable fracture coverage and resource disposal. Run `node scripts/verify-story.mjs` after the build for the dialogue, checkpoints, Sage transition and Bookmark regression check.
