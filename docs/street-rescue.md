# Market rescue and street movement

17 December 2026 · [#46](https://github.com/JayDev-27/anime-world/issues/46) and [#16](https://github.com/JayDev-27/anime-world/issues/16). The existing [region study](hidden-leaf.md), [terrain study](forest-study.md) and [shot log](river-detail.md) provide the source register. Checked [Homecoming](https://naruto-official.com/en/anime/naruto2/list/01_445) (shopfront) and [Formation](https://naruto-official.com/en/anime/naruto2/list/01_478) (roofline) again on 17 December. Kishimoto / Shueisha / TV Tokyo / Pierrot, individual dates unknown. Foreground perspective conceals exact widths. The original X post by el.cine did not reopen, so the following uses its earlier time log and the local 28.6-second village preview (uncredited, date unknown, sampled once per second). No video is bundled.

| Local seconds | Earlier X study | Match and remaining difference |
| --- | --- | --- |
| 0–3 | 0–9 and 50–60 | Elevated colored roofs below the escarpment. Keep five reliefs and vary the even ridge vegetation. |
| 3–5 | no matching shot | Timber gate and cabled approach. Preserve gate swing clearance. |
| 5–10 | 9–15 | The market has signs and lanterns but bare shop edges. Add planting, drainage, weathered trim and physical pedestrian spacing. |
| 10–14 | 15–22 and 44–50 | Existing arched span and boats. No bridge relocation implied by the cut. |
| 14–18 | 22–37 | Counter and bowl. Keep the cook and tasting camera clear. |
| 18–20 | 50–60 | Tower disk in front of stone portraits. Maintain the sight line. |
| 20–22 | none | The earlier atlas omits newer neighborhoods. Keep the larger layout. |
| 22–28.6 | none | A green road with repeated trunks at sunset. Extend undergrowth visibility and vary silhouette. |
| absent | 37–44 | Existing produce scatter. Keep the walking lane clear. |

## Proposed blocking in metres

Original staging concept, looking north along negative Z. The first-person approach runs from Z 32 to 15. Switch to a tracking wide shot for the jump. Stage an original armored stone guardian near (−1,7), a market resident near (1,12) and a borrowed resident rig as the temporary player double. Keep collaborator meshes untouched. Raise the fist, intercept near (0,12), recoil into a breakable plaster and timber wall on the right, release chips and dust, then fade. Use a constrained camera for reduced motion. Preserve saved beat IDs and text. Batch static rubble and moving embers. Use one pedestrian simulation for render and player collision with a clearance radius over 0.6 m. Exercise high speed, stationary obstruction, backtracking, jump, repeated input, reload, and chapter transition.

Compare 2560 × 1440 Chrome samples along skyline, moving street, close shop, gate and wake-up twice under matched light. Baseline [samples](captures/street/before.json) show 33.3 ms p95 at wake in the first round. Protect resolution, four-sample rendering and close vegetation.

## Updated source and blocking

The owner supplied the completed 45-second opening after the first prototype. The frontal view at 36.4 s supersedes the basalt guardian concept. Use this supplied Annie design with tapered blonde hair, dark eye mask, pale fascial bands over red muscle, and a separate moving jaw line. [Episode 17](https://www.shingeki.tv/season1/story/episode_17.php) cut 1 gives a distant action silhouette and [episode 24](https://www.shingeki.tv/season1/story/episode_24.php) cut 3 a low three-quarter face. Official TV anime site, Hajime Isayama / Kodansha / Attack on Titan Production Committee, dates unlisted, viewed 17 December 2026. The [episode 21](https://www.shingeki.tv/season1/story/episode_21.php) thumbnails are reaction shots, unsuitable for inferring limb lengths. No site images enter the app.

Adapt to a roughly ten-metre silhouette with a three-metre shoulder span in the narrow market. Use two linked arm segments driven by the shoulder and fist, ball joints with fitted muscle layers, and an articulated neck. The rear hairline and bent elbow are inferred. Test at contact, midflight and after wall break. Preserve separate traveler slots, a temporary player double and the original civilian in the rescue role. The film does not show Hinata.

## Implementation and review

[Opening](captures/street/opening.jpg) · [Alex and Anya](captures/street/selection.jpg) · [Settings](captures/street/settings.jpg) · [Approach](captures/street/approach.jpg) · [Jump](captures/street/jump.jpg) · [Contact](captures/street/contact.jpg) · [Wall](captures/street/wall.jpg)

Alex retains the male save key and Anya retains the female save key. Their names replace the speaker tag MC. The script lines remain unchanged. Open the URL with `?rehearse` for an unsaved mission replay. The shared player double and original civilian are placeholders. The impact animation uses a shared clock for the fist, jump, flight, masonry, sound cues and camera. The wide shot initially clipped the top of the Titan's head and obscured the player behind the fist. Moved the third-person camera back, shifted the strike toward the player's side and reduced the action prompt.

The owner supplied hf_20261216_193424_97aac029-8459-48d0-8b55-498fef6e371c.mp4 on 17 December 2026 for the game opening. Preserved the original soundtrack, sequence, 24 fps and 45.04 second running time. Lanczos resampling from 848 × 480 to 1920 × 1080, light sharpening and short audio and picture fades. Encoded H.264 with AAC stereo and the streaming index at the start. This is an upscale. Fine source detail remains limited. The original remains outside the repository. The opening plays muted once per tab, with unmute, pause, skip, replay and failure recovery. Direct village links bypass the media player.

Run `npm run check` then `node scripts/verify-opening.mjs`, `node scripts/verify-launch.mjs`, and `node scripts/verify-story.mjs` separately. The opening check exercises a missing video and persisted camera preferences. The launch test checks each traveler's dialogue label. The story test confirms all 22 lines and a timed Bookmark across reload. The traffic unit tests cover a sprint against a walker, retreat, a stationary player and a blocked verge at 10, 30, 60 and 120 updates per second.

## Street measurements

[Before](captures/street/before.json) · [After](captures/street/after.json) · [Skyline](captures/street/after-skyline.jpg) · [Moving market](captures/street/after-market.jpg) · [Shop](captures/street/after-shop.jpg) · [Gate](captures/street/after-gate.jpg) · [Ruins](captures/street/after-wake.jpg)

Run `node scripts/profile-street.mjs --capture` after building. Chrome 159 on Apple M2, Metal, 2560 × 1440, 45 frame intervals after 1.35 seconds per stop, two fresh loads per stop. This measures requestAnimationFrame cadence. First compilation and long-session memory growth require separate testing. Physical mobile devices and other GPUs remain untested.

Kept four-sample rendering and resolution. Batched roof tiles, rubble and sparks. The ruined street excludes distant static instances behind dense smoke while the daytime map draws farther grass, bushes and pedestrians. Restored the original opaque draw order after a custom sort increased the skyline's worst measured p95 to 50.1 ms. The resident simulation shares positions with player collision. Tight clusters of walkers may still overlap one another. The 60 fps target remains hardware and scene dependent.

| Stop | Median both trips (ms) | p95 first / second (ms) | JS heap first / second (MB) |
| --- | --- | --- | --- |
| Skyline | 16.7 | 16.7 / 16.7 | 180 / 128 |
| Moving market | 16.7 | 33.4 / 33.4 | 134 / 137 |
| Tea shop | 16.7 | 16.7 / 33.4 | 134 / 135 |
| Gate | 16.7 | 33.3 / 33.3 | 129 / 132 |
| Wake | 16.7 | 33.4 / 33.4 | 142 / 149 |

The longest sampled interval was 33.4 ms. The moving street and gate missed frames more often than the earlier baseline. A strict 16.67 ms budget is still open.
